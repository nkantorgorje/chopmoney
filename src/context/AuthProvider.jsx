import { useCallback, useMemo, useState } from 'react'
import { AuthContext } from './authContext'
import { request } from '../api/http'
import { fetchLatestAllowance } from '../api/allowances'

const STORAGE_KEY = 'chopmoney.user'
const REMEMBER_KEY = 'chopmoney.remember'

function readStoredUser() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) || sessionStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    return parsed && typeof parsed === 'object' ? parsed : null
  } catch {
    return null
  }
}

function readRemembered() {
  try {
    return localStorage.getItem(REMEMBER_KEY) === 'true'
  } catch {
    return false
  }
}

function saveUser(user, remember = readRemembered()) {
  try {
    if (!user) {
      localStorage.removeItem(STORAGE_KEY)
      sessionStorage.removeItem(STORAGE_KEY)
      localStorage.removeItem(REMEMBER_KEY)
      return
    }

    const payload = JSON.stringify(user)
    localStorage.setItem(REMEMBER_KEY, String(remember))

    if (remember) {
      localStorage.setItem(STORAGE_KEY, payload)
      sessionStorage.removeItem(STORAGE_KEY)
    } else {
      sessionStorage.setItem(STORAGE_KEY, payload)
      localStorage.removeItem(STORAGE_KEY)
    }
  } catch {
    // A blocked storage must not stop the user from signing in for this visit.
  }
}

function withoutPassword(user) {
  if (!user) return null
  const safe = { ...user }
  delete safe.password
  return safe
}

function normalizeUser(result) {
  const account = withoutPassword(result?.user || result)
  if (!account?.id) {
    throw new Error('The server did not return an account. Please try again.')
  }
  return {
    ...account,
    role: account.role === 'admin' ? 'admin' : 'student',
    onboarded: Boolean(account.onboarded),
  }
}

async function withOnboardingState(account) {
  if (account.role === 'admin') return { ...account, onboarded: true }

  try {
    const allowance = await fetchLatestAllowance(account.id)
    return { ...account, onboarded: Boolean(allowance), allowance }
  } catch {
    // The profile still works if the demo API is asleep; keep the stored flag.
    return account
  }
}

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(readStoredUser)

  const signIn = useCallback(async (email, password, { remember = true } = {}) => {
    let result
    try {
      result = await request('/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      })
    } catch (error) {
      if (error.status === 400) {
        throw new Error('Email or password is incorrect.', { cause: error })
      }
      throw error
    }
    const account = await withOnboardingState(normalizeUser(result))
    saveUser(account, remember)
    setUser(account)
    return account
  }, [])

  const signUp = useCallback(async ({ name, email, password, campus, remember = true }) => {
    const result = await request('/register', {
      method: 'POST',
      body: JSON.stringify({
        name,
        email,
        password,
        campus,
        role: 'student',
        theme: null,
      }),
    })
    const account = { ...normalizeUser(result), onboarded: false }
    saveUser(account, remember)
    setUser(account)
    return account
  }, [])

  const signOut = useCallback(() => {
    saveUser(null)
    setUser(null)
  }, [])

  const setSession = useCallback((patch) => {
    setUser((current) => {
      if (!current) return current
      const next = { ...current, ...patch }
      saveUser(next)
      return next
    })
  }, [])

  const value = useMemo(
    () => ({ user, signIn, signUp, signOut, setSession }),
    [user, signIn, signUp, signOut, setSession],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

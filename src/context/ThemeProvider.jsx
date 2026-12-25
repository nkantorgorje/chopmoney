import { useEffect, useMemo, useState } from 'react'
import { ThemeContext } from './themeContext'

const STORAGE_KEY = 'chopmoney-theme'
const CHOICES = ['system', 'light', 'dark']

function readSavedChoice() {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY)
    return CHOICES.includes(saved) ? saved : 'system'
  } catch {
    return 'system'
  }
}

export default function ThemeProvider({ children }) {
  const [choice, setChoice] = useState(readSavedChoice)

  useEffect(() => {
    const root = document.documentElement
    if (choice === 'system') {
      root.removeAttribute('data-theme')
    } else {
      root.setAttribute('data-theme', choice)
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, choice)
    } catch {
      // storage blocked: the choice still works until the page closes
    }
  }, [choice])

  const value = useMemo(() => ({ choice, setChoice }), [choice])

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}
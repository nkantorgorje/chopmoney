const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3001').replace(/\/$/, '')

export const API_BASE_URL = API_URL

export class ApiError extends Error {
  constructor(message, status = 0, data = null) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.data = data
  }
}

function messageFor(response, data) {
  if (data && typeof data === 'object') {
    if (typeof data.message === 'string') return data.message
    if (typeof data.error === 'string') return data.error
  }
  if (typeof data === 'string' && /already exists/i.test(data)) {
    return 'An account with this email already exists. Try signing in.'
  }
  if (response.status === 401) return 'That email and password do not match.'
  if (response.status === 409) return 'An account with this email already exists.'
  return 'Something went wrong. Please try again.'
}

/**
 * One fetch wrapper for the JSON-server API. Keeps a single timeout and turns
 * every failure into a message the UI can show next to the form.
 */
export async function request(path, { timeout = 10000, ...options } = {}) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeout)

  try {
    const response = await fetch(`${API_URL}${path}`, {
      ...options,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
    })

    const text = await response.text()
    let data = null
    if (text) {
      try {
        data = JSON.parse(text)
      } catch {
        data = text
      }
    }

    if (!response.ok) {
      throw new ApiError(messageFor(response, data), response.status, data)
    }

    return data
  } catch (error) {
    if (error instanceof ApiError) throw error
    throw new ApiError(
      "Couldn't reach the server. Check your connection and try again.",
      0,
    )
  } finally {
    clearTimeout(timer)
  }
}

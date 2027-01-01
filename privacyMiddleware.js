// Keeps password hashes and the full user list out of API responses.
//
// This is the first step only. The app does not send the login token with its
// requests yet, so rules that need a token (each student can only see their own
// jars, fees and so on) cannot be switched on without changing the front end too.

// Matches /users, /users/, /USERS and the /666/users style paths json-server-auth accepts.
const USER_LIST = /^(\/[0-9]{3})?\/users\/*$/i

export function withoutPasswords(value) {
  if (Array.isArray(value)) return value.map(withoutPasswords)
  if (value && typeof value === 'object') {
    const clean = {}
    for (const [key, inner] of Object.entries(value)) {
      if (key !== 'password') clean[key] = withoutPasswords(inner)
    }
    return clean
  }
  return value
}

export function privacyMiddleware() {
  return (req, res, next) => {
    if (req.method === 'GET' && USER_LIST.test(req.path)) {
      return res.status(403).json({ error: 'The list of users is private.' })
    }
    const json = res.json.bind(res)
    const jsonp = res.jsonp.bind(res)
    res.json = (body) => json(withoutPasswords(body))
    res.jsonp = (body) => jsonp(withoutPasswords(body))
    return next()
  }
}

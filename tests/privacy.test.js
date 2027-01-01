import { describe, expect, it } from 'vitest'
import { privacyMiddleware, withoutPasswords } from '../privacyMiddleware.js'

function run(method, path) {
  const result = { nextCalled: false }
  const res = {
    status(code) { result.status = code; return this },
    json(payload) { result.payload = payload; return this },
    jsonp(payload) { result.payload = payload; return this },
  }
  privacyMiddleware()({ method, path }, res, () => { result.nextCalled = true })
  return { result, res }
}

describe('privacy middleware', () => {
  it('refuses the list of users', () => {
    const { result } = run('GET', '/users')
    expect(result.status).toBe(403)
    expect(result.nextCalled).toBe(false)
  })

  it('also refuses the odd spellings of the same path', () => {
    for (const path of ['/users/', '/USERS', '/666/users', '/660/users/']) {
      expect(run('GET', path).result.status).toBe(403)
    }
  })

  it('lets other requests through, including one user and registration', () => {
    expect(run('GET', '/users/2').result.nextCalled).toBe(true)
    expect(run('GET', '/jars').result.nextCalled).toBe(true)
    expect(run('POST', '/register').result.nextCalled).toBe(true)
  })

  it('removes passwords from every response', () => {
    const { res, result } = run('POST', '/login')
    res.json({ accessToken: 'abc', user: { id: 1, email: 'a@b.c', password: 'hash' } })
    expect(result.payload).toEqual({ accessToken: 'abc', user: { id: 1, email: 'a@b.c' } })
    res.jsonp([{ id: 1, password: 'hash' }])
    expect(result.payload).toEqual([{ id: 1 }])
  })

  it('leaves other data alone', () => {
    expect(withoutPasswords({ a: [1, { b: 2 }], c: null })).toEqual({ a: [1, { b: 2 }], c: null })
  })
})

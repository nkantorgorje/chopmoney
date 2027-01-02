import jsonServer from 'json-server'
import { describe, expect, it } from 'vitest'
import { ensureGroupCodes, generateGroupCode } from '../groupCodes.js'
import { communityMiddleware } from '../communityMiddleware.js'

describe('public group codes', () => {
  it('retries a duplicate code', () => {
    let draws = 0
    const code = generateGroupCode(['CMAAAAAA'], () => (++draws <= 6 ? 'A' : 'B'))
    expect(code).toBe('CMBBBBBB')
  })
  it('fills missing and duplicate codes without changing valid unique ones', () => {
    const { db } = jsonServer.router({ susuGroups: [
      { id: 1, code: 'CMABC234' }, { id: 2, code: 'CMABC234' }, { id: 3 },
    ] })
    ensureGroupCodes(db)
    const codes = db.get('susuGroups').value().map((group) => group.code)
    expect(codes[0]).toBe('CMABC234')
    expect(new Set(codes).size).toBe(3)
    expect(codes.every((code) => /^CM[A-Z2-9]{6}$/.test(code))).toBe(true)
    ensureGroupCodes(db)
    expect(db.get('susuGroups').value().map((group) => group.code)).toEqual(codes)
  })
  it('assigns a code on creation and preserves it on update', () => {
    const { db } = jsonServer.router({ susuGroups: [{ id: 1, code: 'CMABC234' }] })
    const middleware = communityMiddleware(db)
    const create = { method: 'POST', path: '/susuGroups', body: {
      name: 'Circle', payoutOrder: [1, 2], frequencyDays: 7, contributionAmount: 1000, startDate: '2027-01-01', code: 'CUSTOM',
    } }
    middleware(create, {}, () => {})
    expect(create.body.code).toMatch(/^CM[A-Z2-9]{6}$/)
    expect(create.body.code).not.toBe('CMABC234')
    const update = { method: 'PATCH', path: '/susuGroups/1', body: { name: 'Updated', code: 'CUSTOM' } }
    middleware(update, {}, () => {})
    expect(update.body.code).toBe('CMABC234')
  })
})

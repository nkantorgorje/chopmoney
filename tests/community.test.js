import jsonServer from 'json-server'
import { describe, expect, it } from 'vitest'
import { communityMiddleware, communitySummary } from '../communityMiddleware.js'
import { campusReport } from '../reportingMiddleware.js'

const group = { id: 1, name: 'Campus circle', payoutOrder: [1, 2, 3], frequencyDays: 7, contributionAmount: 1000, startDate: '2026-12-01' }

describe('community calculations', () => {
  it('deletes an empty group and reports missing groups', () => {
    const { db } = jsonServer.router({ susuGroups: [group], susuContributions: [], bills: [], settlements: [] })
    const middleware = communityMiddleware(db)
    function remove() {
      const result = {}
      const response = { status(code) { result.status = code; return this }, json(value) { result.body = value; return result } }
      return middleware({ method: 'DELETE', path: '/susuGroups/1' }, response, () => {})
    }
    expect(remove().body).toEqual({ deleted: true })
    expect(db.get('susuGroups').value()).toEqual([])
    expect(remove().status).toBe(404)
  })
  it.each(['susuContributions', 'bills', 'settlements'])('preserves groups with %s', (collection) => {
    const { db } = jsonServer.router({ susuGroups: [group], susuContributions: [], bills: [], settlements: [], [collection]: [{ id: 1, groupId: 1 }] })
    const result = {}
    const response = { status(code) { result.status = code; return this }, json(value) { result.body = value; return result } }
    communityMiddleware(db)({ method: 'DELETE', path: '/susuGroups/1' }, response, () => {})
    expect(result.status).toBe(409)
    expect(db.get('susuGroups').value()).toHaveLength(1)
  })
  it('summarizes the current round and bill settlements', () => {
    const result = communitySummary(group, [{ groupId: 1, round: 1, payerId: 2 }],
      [{ groupId: 1, payerId: 1, amount: 3000, splitBetween: [1, 2, 3] }], [], '2026-12-08')
    expect(result).toMatchObject({ round: 1, recipientId: 2, unpaid: [1, 3], balances: { 1: 2000, 2: -1000, 3: -1000 } })
    expect(result.suggestedSettlements).toHaveLength(2)
  })
  it('records a contribution and its balance transaction once', () => {
    const { db } = jsonServer.router({ susuGroups: [group], susuContributions: [], transactions: [], bills: [], settlements: [] })
    const middleware = communityMiddleware(db)
    const body = { groupId: 1, payerId: 2, round: 1, amount: 1000, date: '2026-12-08' }
    function submit() {
      const result = {}
      const response = { status(code) { result.status = code; return this }, json(value) { result.body = value; return result } }
      return middleware({ method: 'POST', path: '/susuContributions', body }, response, () => {})
    }
    expect(submit().status).toBe(201)
    expect(submit().status).toBe(400)
    expect(db.get('transactions').value()).toHaveLength(1)
  })
  it('reports category totals for campuses with at least five students', () => {
    const users = Array.from({ length: 5 }, (_, index) => ({ id: index + 1, campus: 'Campus A' }))
    users.push({ id: 6, campus: 'Campus B' })
    expect(campusReport(users, [{ userId: 1, category: 'Food', amount: 1000, momoFee: 10 }, { userId: 6, category: 'Food', amount: 500 }]))
      .toEqual([{ campus: 'Campus A', students: 5, categories: [{ category: 'Food', amount: 1010 }] }])
  })
})

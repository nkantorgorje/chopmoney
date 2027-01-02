import jsonServer from 'json-server'
import { describe, expect, it } from 'vitest'
import { communityMiddleware } from '../communityMiddleware.js'

const group = { id: 1, name: 'Circle', payoutOrder: [1, 2], frequencyDays: 7, contributionAmount: 5000, startDate: '2027-01-01' }

describe('group activity views', () => {
  it('returns a student display name without account details', () => {
    const { db } = jsonServer.router({ users: [{ id: 2, name: 'Ama', email: 'example', password: 'example' }] })
    const result = {}
    communityMiddleware(db)({ method: 'GET', path: '/susuMembers/2' }, { json(value) { result.body = value } }, () => {})
    expect(result.body).toEqual({ id: 2, name: 'Ama' })
  })
  it('returns the selected group contribution history and current owing status', () => {
    const { db } = jsonServer.router({ susuGroups: [group], bills: [], settlements: [], susuContributions: [
      { id: 1, groupId: 1, payerId: 1, amount: 5000, date: '2027-01-01', round: 0, recordedAt: '2027-01-01T10:00:00Z' },
      { id: 2, groupId: 2, payerId: 2, amount: 5000, date: '2027-01-01', round: 0 },
    ] })
    let body
    communityMiddleware(db)({ method: 'GET', path: '/susuGroups/1/activity', query: { date: '2027-01-02' } },
      { json(value) { body = value } }, () => {})
    expect(body.unpaid).toEqual([2])
    expect(body.contributions).toHaveLength(1)
    expect(body.contributions[0].recordedAt).toBe('2027-01-01T10:00:00Z')
  })
})

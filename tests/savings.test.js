import jsonServer from 'json-server'
import { describe, expect, it } from 'vitest'
import { savingsMiddleware } from '../savingsMiddleware.js'

function setup() {
  const { db } = jsonServer.router({
    jars: [{ id: 1, userId: 2, target: 10000, saved: 2000 }],
    fees: [{ id: 2, userId: 2, amount: 50000, saved: 0 }],
    transactions: [],
  })
  const middleware = savingsMiddleware(db)
  function deposit(body) {
    const result = {}
    const response = {
      status(code) { result.status = code; return this },
      json(payload) { result.payload = payload; return result },
    }
    return middleware({ method: 'POST', path: '/savings/deposit', body }, response, () => {})
  }
  return { db, deposit }
}

describe('savings deposits', () => {
  it('updates the goal and records a matching transaction', () => {
    const { db, deposit } = setup()
    const result = deposit({ kind: 'jar', refId: 1, userId: 2, amount: 1000, date: '2026-12-28' })
    expect(result.status).toBe(201)
    expect(db.get('jars').value()[0].saved).toBe(3000)
    expect(db.get('transactions').value()[0]).toMatchObject({ kind: 'jar', refId: 1, amount: 1000 })
  })
  it('rejects deposits greater than the remaining fee', () => {
    const { db, deposit } = setup()
    expect(deposit({ kind: 'fee', refId: 2, userId: 2, amount: 50001, date: '2026-12-28' }).status).toBe(400)
    expect(db.get('transactions').value()).toHaveLength(0)
  })
})

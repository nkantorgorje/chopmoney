import jsonServer from 'json-server'
import { describe, expect, it } from 'vitest'
import { catalogMiddleware, validateCatalog } from '../catalogMiddleware.js'

const rate = { id: 1, provider: 'Test', txType: 'send', minAmount: 1, maxAmount: 10000, percentBp: 100, flat: 0, cap: null }

function setup() {
  const { db } = jsonServer.router({ categories: [{ id: 1, name: 'Food' }], momoRates: [rate], budgets: [{ id: 1, category: 'Food' }], transactions: [{ id: 1, category: 'Food' }] })
  const middleware = catalogMiddleware(db)
  function call(method, path, body, query = {}) {
    const result = {}
    const response = { status(code) { result.status = code; return this }, json(value) { result.body = value; return result } }
    return middleware({ method, path, body, query }, response, () => {})
  }
  return { db, call }
}

describe('catalog updates', () => {
  it('rejects overlapping bands', () => {
    expect(validateCatalog([{ id: 1, name: 'Food' }], [rate, { ...rate, id: 2, minAmount: 10000 }])).toMatch(/overlap/)
  })
  it('uses the latest rate for quotes and updates category references on rename', () => {
    const { db, call } = setup()
    const updated = call('PUT', '/catalog', { categories: [{ id: 1, name: 'Meals' }], rates: [{ ...rate, percentBp: 200 }] })
    expect(updated.body.categories[0].name).toBe('Meals')
    expect(db.get('budgets').value()[0].category).toBe('Meals')
    expect(db.get('transactions').value()[0].category).toBe('Meals')
    expect(call('GET', '/catalog/quote', null, { provider: 'Test', txType: 'send', amount: '1000' }).body.fee).toBe(20)
  })
  it('rejects removal of a category still in use', () => {
    const { call } = setup()
    expect(call('PUT', '/catalog', { categories: [] }).status).toBe(400)
  })
})

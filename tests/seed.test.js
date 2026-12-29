import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { momoFee } from '../src/lib/money.js'

const seed = JSON.parse(readFileSync(new URL('../db.json', import.meta.url), 'utf8'))

describe('demonstration data', () => {
  it('contains twelve collections and links financial records to existing profiles', () => {
    expect(Object.keys(seed)).toHaveLength(12)
    const ids = new Set(seed.users.map((user) => user.id))
    for (const row of [...seed.allowances, ...seed.budgets, ...seed.transactions]) {
      expect(ids.has(row.userId)).toBe(true)
    }
  })
  it('uses the supplied MTN and AT send bands', () => {
    expect(momoFee(seed.momoRates, 'MTN', 'send', 5000)?.fee).toBe(38)
    expect(momoFee(seed.momoRates, 'MTN', 'send', 5001)?.fee).toBe(38)
    expect(momoFee(seed.momoRates, 'MTN', 'send', 100000)?.fee).toBe(750)
    expect(momoFee(seed.momoRates, 'AT', 'send', 5000)?.fee).toBe(50)
    expect(momoFee(seed.momoRates, 'AT', 'send', 10000)?.fee).toBe(100)
  })
  it('uses the supplied Telecel bands and standard transfer types', () => {
    expect(new Set(seed.momoRates.map((rate) => rate.txType))).toEqual(new Set(['send', 'cashout', 'merchant']))
    expect(momoFee(seed.momoRates, 'Telecel', 'send', 1000)?.fee).toBe(0)
    expect(momoFee(seed.momoRates, 'Telecel', 'send', 1001)?.fee).toBe(6)
    expect(momoFee(seed.momoRates, 'Telecel', 'send', 10001)?.fee).toBe(75)
    expect(momoFee(seed.momoRates, 'Telecel', 'cashout', 10000)?.fee).toBe(100)
    expect(momoFee(seed.momoRates, 'Telecel', 'merchant', 10000)?.fee).toBe(0)
  })
})

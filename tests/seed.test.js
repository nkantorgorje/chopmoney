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
  it('provides explicitly illustrative MoMo bands', () => {
    expect(seed.momoRates.filter((rate) => rate.provider === 'Demo MoMo').every((rate) => rate.illustrative)).toBe(true)
    expect(momoFee(seed.momoRates, 'Demo MoMo', 'send', 10000)?.rateId).toBe(1)
    expect(momoFee(seed.momoRates, 'Demo MoMo', 'send', 10001)?.rateId).toBe(2)
  })
  it('covers published Telecel off-net and cash-out boundaries', () => {
    expect(momoFee(seed.momoRates, 'Telecel Cash', 'send off-net', 10000)?.fee).toBe(0)
    expect(momoFee(seed.momoRates, 'Telecel Cash', 'send off-net', 100000)?.fee).toBe(500)
    expect(momoFee(seed.momoRates, 'Telecel Cash', 'send off-net', 100001)?.fee).toBe(500)
    expect(momoFee(seed.momoRates, 'Telecel Cash', 'cash-out', 5000)?.fee).toBe(50)
    expect(momoFee(seed.momoRates, 'Telecel Cash', 'cash-out', 200001)?.fee).toBe(2000)
  })
})

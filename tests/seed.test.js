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
    expect(seed.momoRates.every((rate) => rate.illustrative)).toBe(true)
    expect(momoFee(seed.momoRates, 'Demo MoMo', 'send', 10000)?.rateId).toBe(1)
    expect(momoFee(seed.momoRates, 'Demo MoMo', 'send', 10001)?.rateId).toBe(2)
  })
})

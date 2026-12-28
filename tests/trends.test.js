import { describe, expect, it } from 'vitest'
import { categoryWhatIf, spendingTrends } from '../src/lib/trends.js'

const allowance = { amount: 10000, receivedOn: '2026-12-01', nextExpectedOn: '2026-12-15' }
const transactions = [
  { amount: 1000, momoFee: 10, category: 'Food', date: '2026-12-07', kind: 'expense' },
  { amount: 1000, category: 'Transport', date: '2026-12-08', kind: 'expense' },
  { amount: 500, category: 'Food', date: '2026-12-08', kind: 'income' },
  { amount: 900, category: 'Food', date: '2026-12-01', kind: 'expense' },
]

describe('spending trends', () => {
  it('groups the last seven days and categories with fees, excluding income', () => {
    const trends = spendingTrends(transactions, allowance, '2026-12-08')
    expect(trends.days).toHaveLength(7)
    expect(trends.days.at(-2)).toEqual({ date: '2026-12-07', amount: 1010 })
    expect(trends.categories).toEqual([{ category: 'Food', amount: 1010 }, { category: 'Transport', amount: 1000 }])
  })
  it('estimates days gained when cutting a category', () => {
    const result = categoryWhatIf(transactions, allowance, '2026-12-08', 'Food', 50)
    expect(result.newDaysLeft).toBeGreaterThan(result.oldDaysLeft)
    expect(result.daysGained).toBe(result.newDaysLeft - result.oldDaysLeft)
  })
  it('handles a missing allowance', () => {
    expect(categoryWhatIf(transactions, null, '2026-12-08', 'Food', 50)).toBeNull()
  })
})

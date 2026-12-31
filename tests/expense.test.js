import { describe, expect, it } from 'vitest'
import { expenseCost, expenseFields } from '../src/lib/expense.js'
import { homeSummary } from '../src/lib/money.js'

const rates = [{ id: 1, provider: 'MTN', txType: 'send', minAmount: 100, maxAmount: 100000, percentBp: 100, flat: 0, cap: 500 }]

describe('expense fields', () => {
  it('includes MoMo fees in spending totals and excludes income', () => {
    expect(expenseCost({ amount: 2500, momoFee: 25, kind: 'expense' })).toBe(2525)
    expect(expenseCost({ amount: 5000, kind: 'income' })).toBe(0)
    expect(expenseCost({ amount: 1000 })).toBe(1000)
  })
  it('records cash without a fee', () => {
    expect(expenseFields({ amount: 2500, category: 'Food' })).toMatchObject({ kind: 'expense', method: 'Cash', momoFee: 0 })
  })
  it('uses the matching MoMo rate and includes the fee in the summary', () => {
    const fields = expenseFields({ amount: 2500, category: 'Food', method: 'MoMo', provider: 'MTN', txType: 'send' }, rates)
    expect(fields).toMatchObject({ momoFee: 25, momoRateId: 1 })
    const summary = homeSummary({
      allowance: { amount: 10000, receivedOn: '2026-12-28', nextExpectedOn: '2027-01-11' },
      transactions: [{ ...fields, amount: 2500, date: '2026-12-28' }],
      today: '2026-12-28',
    })
    expect(summary.balance).toBe(7475)
    expect(summary.daysLeft).toBe(2)
  })
  it('rejects a missing rate or invalid amount', () => {
    expect(() => expenseFields({ amount: 100, category: 'Food', method: 'MoMo' }, rates)).toThrow('No matching')
    expect(() => expenseFields({ amount: 0, category: 'Food' })).toThrow('Amount')
  })
})

import { momoFee } from './money.js'

export function expenseCost(transaction) {
  if (transaction.kind && transaction.kind !== 'expense') return 0
  return Number(transaction.amount || 0) + Number(transaction.momoFee || 0)
}

// Build the expense fields used by the balance and countdown calculations.
export function expenseFields(input, rates = []) {
  if (!Number.isSafeInteger(input.amount) || input.amount <= 0) {
    throw new Error('Amount must be a positive whole number of pesewas.')
  }
  if (typeof input.category !== 'string' || !input.category.trim()) {
    throw new Error('A category is required.')
  }
  const method = input.method || 'Cash'
  if (method !== 'Cash' && method !== 'MoMo') {
    throw new Error('Choose Cash or MoMo.')
  }
  let fee = 0
  let rateId = null
  if (method === 'MoMo') {
    const result = momoFee(rates, input.provider, input.txType, input.amount)
    if (!result) throw new Error('No matching MoMo fee rate is configured.')
    fee = result.fee
    rateId = result.rateId
  }
  return { kind: 'expense', method, momoFee: fee, momoRateId: rateId }
}

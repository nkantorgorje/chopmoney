import { addDays, burnInWindow, computeBalance, daysBetween, whatIf } from './money.js'
import { expenseCost } from './expense.js'

// Charts use the last seven days, limited to the current allowance period.
export function spendingTrends(transactions, allowance, today) {
  const start = allowance?.receivedOn && allowance.receivedOn > addDays(today, -6)
    ? allowance.receivedOn : addDays(today, -6)
  const days = []
  for (let date = start; date <= today; date = addDays(date, 1)) days.push({ date, amount: 0 })
  const byDate = new Map(days.map((day) => [day.date, day]))
  const categories = new Map()
  const expenses = transactions.filter((tx) => (!tx.kind || tx.kind === 'expense') && byDate.has(tx.date))
  for (const tx of expenses) {
    const amount = expenseCost(tx)
    const category = tx.category || 'Other'
    byDate.get(tx.date).amount += amount
    categories.set(category, (categories.get(category) || 0) + amount)
  }
  return {
    days,
    categories: [...categories].map(([category, amount]) => ({ category, amount })).sort((a, b) => b.amount - a.amount),
  }
}

export function categoryWhatIf(transactions, allowance, today, category, percent) {
  if (!allowance?.receivedOn || !allowance?.nextExpectedOn) return null
  const normalized = transactions.map((tx) => ({ ...tx, kind: tx.kind || 'expense', categoryId: tx.category || 'Other' }))
  const burn = burnInWindow(normalized, allowance.receivedOn, today)
  return whatIf({
    balance: computeBalance(allowance, normalized), burn, categoryId: category, percent,
    daysToNext: daysBetween(today, allowance.nextExpectedOn),
  })
}

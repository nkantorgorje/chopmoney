/* Pure ChopMoney calculations, in whole pesewas.
   Source: ChopMoney Design Document, "Core calculations" (pages 9-10). */

const DAY_MS = 24 * 60 * 60 * 1000
const BURN_WINDOW_DAYS = 7
const LATE_FALLBACK_DAYS = 7

export const STATUS_META = {
  ok: { tone: 'ok', icon: 'check', label: 'On track' },
  warn: { tone: 'warn', icon: 'alert', label: 'Slow down' },
  danger: { tone: 'danger', icon: 'runningOut', label: 'Running out' },
}

function parseDay(value) {
  if (!value) return null
  const date = value instanceof Date ? new Date(value) : new Date(`${value}T00:00:00`)
  if (Number.isNaN(date.getTime())) return null
  date.setHours(0, 0, 0, 0)
  return date
}

function daysBetween(from, to) {
  return Math.round((parseDay(to).getTime() - parseDay(from).getTime()) / DAY_MS)
}

function addDays(date, days) {
  return new Date(date.getTime() + days * DAY_MS)
}

function outgoingCost(transaction) {
  return (Number(transaction?.amount) || 0) + (Number(transaction?.momoFee) || 0)
}

function inPeriod(day, start, end) {
  if (!day || day > end) return false
  if (start && day < start) return false
  return true
}

/** balance = latest allowance + income since arrival - outgoing (amount + momoFee) */
export function calculateBalance({ allowance, transactions = [], today = new Date() }) {
  const start = parseDay(allowance?.receivedOn)
  const end = parseDay(today)
  let balance = Number(allowance?.amount) || 0

  for (const tx of transactions) {
    const day = parseDay(tx?.date)
    if (!inPeriod(day, start, end)) continue
    if (tx.type === 'income') balance += Number(tx.amount) || 0
    else balance -= outgoingCost(tx)
  }

  return Math.round(balance)
}

/** Everyday spending in the last 7 days (clipped to allowance arrival), excluding oneOff. */
export function calculateDailyBurn({ allowance, transactions = [], today = new Date() }) {
  const start = parseDay(allowance?.receivedOn)
  const end = parseDay(today)
  const elapsed = start ? Math.max(0, daysBetween(start, end)) : BURN_WINDOW_DAYS - 1
  const windowDays = Math.min(BURN_WINDOW_DAYS, elapsed + 1)
  const windowStart = addDays(end, -(windowDays - 1))
  const windowStartBound = start && start > windowStart ? start : windowStart

  let windowSpend = 0
  for (const tx of transactions) {
    if (tx?.type === 'income' || tx?.oneOff) continue
    const day = parseDay(tx?.date)
    if (!inPeriod(day, windowStartBound, end)) continue
    windowSpend += outgoingCost(tx)
  }

  return {
    dailyBurn: windowSpend / windowDays,
    windowDays,
    windowSpend: Math.round(windowSpend),
  }
}

/** daysLeft = floor(balance / dailyBurn); null when there is not enough spending yet. */
export function calculateDaysLeft(balance, dailyBurn) {
  if (!Number.isFinite(dailyBurn) || dailyBurn <= 0) return null
  return Math.max(0, Math.floor(balance / dailyBurn))
}

/** safeToday = max(0, floor((balance - reserved) / daysToNext)), rounded down to the pesewa.
    A late allowance falls back to 7 days until the expected date is updated. */
export function calculateSafeToday(balance, reserved, daysToNext) {
  const divisor = Number.isFinite(daysToNext) && daysToNext > 0 ? daysToNext : LATE_FALLBACK_DAYS
  return Math.max(0, Math.floor((balance - (Number(reserved) || 0)) / divisor))
}

/** Green >= 1.0 (or no spending yet with positive balance), amber >= 0.8, red otherwise. */
export function calculateStatus({ daysLeft, daysToNext, balance }) {
  if (balance <= 0) return 'danger'
  if (daysLeft === null) return 'ok'

  const divisor = Number.isFinite(daysToNext) && daysToNext > 0 ? daysToNext : LATE_FALLBACK_DAYS
  const ratio = daysLeft / divisor
  if (ratio >= 1) return 'ok'
  if (ratio >= 0.8) return 'warn'
  return 'danger'
}

function wholeMonthsUntil(dueDate, today) {
  const due = parseDay(dueDate)
  if (!due) return 1
  const end = parseDay(today)
  return Math.max(1, (due.getFullYear() - end.getFullYear()) * 12 + (due.getMonth() - end.getMonth()))
}

/** This month's set-aside for each fee and jar with no deposit since the allowance arrived. */
export function calculateReserved({
  fees = [],
  jars = [],
  transactions = [],
  allowance,
  today = new Date(),
} = {}) {
  const start = parseDay(allowance?.receivedOn)
  const end = parseDay(today)

  function hasDeposit(id) {
    return transactions.some((tx) => {
      if (tx?.feeId !== id && tx?.jarId !== id && tx?.targetId !== id) return false
      return inPeriod(parseDay(tx?.date), start, end)
    })
  }

  let reserved = 0
  for (const fee of fees) {
    if (hasDeposit(fee.id)) continue
    const monthsLeft = wholeMonthsUntil(fee.dueDate, end)
    const setAside =
      fee.setAside ?? Math.ceil(Math.max(0, (Number(fee.amount) || 0) - (Number(fee.saved) || 0)) / monthsLeft)
    reserved += Math.max(0, Math.round(setAside))
  }
  for (const jar of jars) {
    if (hasDeposit(jar.id)) continue
    reserved += Math.max(0, Math.round(Number(jar.setAside) || 0))
  }
  return reserved
}

export function calculateMoney({ allowance, transactions = [], reserved = 0, today = new Date() } = {}) {
  const end = parseDay(today)
  const next = parseDay(allowance?.nextExpectedOn)
  const daysToNext = next ? daysBetween(end, next) : null
  const late = daysToNext !== null && daysToNext <= 0

  const balance = calculateBalance({ allowance, transactions, today: end })
  const { dailyBurn, windowDays, windowSpend } = calculateDailyBurn({
    allowance,
    transactions,
    today: end,
  })
  const daysLeft = calculateDaysLeft(balance, dailyBurn)
  const safeToday = calculateSafeToday(balance, reserved, daysToNext)
  const status = calculateStatus({ daysLeft, daysToNext, balance })
  const divisor = Number.isFinite(daysToNext) && daysToNext > 0 ? daysToNext : LATE_FALLBACK_DAYS

  return {
    balance,
    dailyBurn,
    windowDays,
    windowSpend,
    daysLeft,
    daysToNext,
    late,
    reserved: Number(reserved) || 0,
    safeToday,
    status,
    statusMeta: STATUS_META[status],
    ratio: daysLeft === null ? null : daysLeft / divisor,
  }
}

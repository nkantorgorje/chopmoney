import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  calculateBalance,
  calculateDailyBurn,
  calculateDaysLeft,
  calculateMoney,
  calculateReserved,
  calculateSafeToday,
  calculateStatus,
} from './money'

function freeze(date) {
  vi.useFakeTimers()
  vi.setSystemTime(new Date(date))
}

afterEach(() => {
  vi.useRealTimers()
})

const KOFI_ALLOWANCE = {
  amount: 120000, // GH₵ 1,200.00
  receivedOn: '2026-03-01',
  nextExpectedOn: '2026-03-31',
}

const KOFI_TRANSACTIONS = [
  // 7-day window (5-11 March): GH₵ 280.00 everyday spend => dailyBurn GH₵ 40.00
  { date: '2026-03-06', amount: 10000, category: 'Food', type: 'expense' },
  { date: '2026-03-08', amount: 8000, category: 'Transport', type: 'expense' },
  { date: '2026-03-10', amount: 10000, category: 'Data & airtime', type: 'expense' },
  // One-off outside the window: brings total spend to GH₵ 450.00
  { date: '2026-03-03', amount: 17000, category: 'Books & supplies', type: 'expense', oneOff: true },
]

describe('ChopMoney calculations (Kofi worked example, design doc page 10)', () => {
  it('matches 18 days left, amber (Slow down) and GH₵ 32.50 safe today', () => {
    freeze('2026-03-11T09:00:00')

    const result = calculateMoney({
      allowance: KOFI_ALLOWANCE,
      transactions: KOFI_TRANSACTIONS,
      reserved: 10000, // GH₵ 100.00 hostel set-aside
    })

    expect(result.balance).toBe(75000)
    expect(result.windowDays).toBe(7)
    expect(result.windowSpend).toBe(28000)
    expect(result.dailyBurn).toBe(4000)
    expect(result.daysLeft).toBe(18)
    expect(result.daysToNext).toBe(20)
    expect(result.ratio).toBe(0.9)
    expect(result.status).toBe('warn')
    expect(result.statusMeta).toEqual({ tone: 'warn', icon: 'alert', label: 'Slow down' })
    expect(result.safeToday).toBe(3250)
  })

  it('derives Kofi’s GH₵ 100.00 reserved set-aside from an undeposited yearly fee', () => {
    freeze('2026-03-11T09:00:00')
    const fees = [
      {
        id: 1,
        amount: 230000,
        saved: 110000,
        dueDate: '2027-03-01', // GH₵ 1,200.00 left over 12 months => GH₵ 100.00 per month
      },
    ]

    const reserved = calculateReserved({ fees, allowance: KOFI_ALLOWANCE, transactions: KOFI_TRANSACTIONS })
    expect(reserved).toBe(10000)
    expect(
      calculateMoney({ allowance: KOFI_ALLOWANCE, transactions: KOFI_TRANSACTIONS, reserved }),
    ).toMatchObject({ daysLeft: 18, status: 'warn', safeToday: 3250 })
  })

  it('stops reserving once a deposit is made after the allowance arrived', () => {
    freeze('2026-03-11T09:00:00')
    const fees = [{ id: 1, setAside: 10000 }]
    const transactions = [
      ...KOFI_TRANSACTIONS,
      { date: '2026-03-09', amount: 10000, feeId: 1, type: 'feeDeposit' },
    ]

    expect(calculateReserved({ fees, transactions, allowance: KOFI_ALLOWANCE })).toBe(0)
  })
})

describe('individual money rules', () => {
  it('includes MoMo fees and income in balance, ignores future rows', () => {
    freeze('2026-03-11T09:00:00')
    const transactions = [
      { date: '2026-03-05', amount: 10000, momoFee: 150, type: 'expense' },
      { date: '2026-03-07', amount: 5000, type: 'income' },
      { date: '2026-03-12', amount: 9000, type: 'expense' },
      { date: '2026-02-20', amount: 3000, type: 'expense' },
    ]

    expect(calculateBalance({ allowance: KOFI_ALLOWANCE, transactions })).toBe(114850)
  })

  it('clips the burn window to the allowance arrival day (at least one day)', () => {
    freeze('2026-03-11T09:00:00')
    const allowance = { ...KOFI_ALLOWANCE, receivedOn: '2026-03-09' }
    const transactions = [{ date: '2026-03-09', amount: 9000, type: 'expense' }]

    const result = calculateDailyBurn({ allowance, transactions })
    expect(result.windowDays).toBe(3)
    expect(result.windowSpend).toBe(9000)
    expect(result.dailyBurn).toBe(3000)
  })

  it('returns null daysLeft and green status when there is no everyday spending', () => {
    freeze('2026-03-11T09:00:00')
    expect(calculateDaysLeft(75000, 0)).toBeNull()
    expect(calculateStatus({ daysLeft: null, daysToNext: 20, balance: 75000 })).toBe('ok')
    expect(calculateMoney({ allowance: KOFI_ALLOWANCE, transactions: [] })).toMatchObject({
      daysLeft: null,
      status: 'ok',
      safeToday: 6000,
    })
  })

  it('uses green for ratio >= 1 and red for ratio < 0.8 or empty balance', () => {
    expect(calculateStatus({ daysLeft: 20, daysToNext: 20, balance: 75000 })).toBe('ok')
    expect(calculateStatus({ daysLeft: 14, daysToNext: 20, balance: 75000 })).toBe('danger')
    expect(calculateStatus({ daysLeft: 16, daysToNext: 20, balance: 75000 })).toBe('warn')
    expect(calculateStatus({ daysLeft: null, daysToNext: 20, balance: 0 })).toBe('danger')
  })

  it('uses 7 days for safeToday and flags late when the next allowance date has passed', () => {
    freeze('2026-04-02T09:00:00')
    const result = calculateMoney({
      allowance: KOFI_ALLOWANCE,
      transactions: [],
      reserved: 0,
    })

    expect(result.daysToNext).toBe(-2)
    expect(result.late).toBe(true)
    expect(calculateSafeToday(75000, 10000, -2)).toBe(9285)
  })

  it('never returns a negative safe-to-spend amount', () => {
    expect(calculateSafeToday(5000, 10000, 20)).toBe(0)
  })
})

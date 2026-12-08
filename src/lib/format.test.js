import { afterEach, describe, expect, it, vi } from 'vitest'
import { allowanceCountdown, daysFromToday, daysUntil } from './format'

function freeze(date) {
  vi.useFakeTimers()
  vi.setSystemTime(new Date(date))
}

afterEach(() => {
  vi.useRealTimers()
})

describe('allowance countdown', () => {
  it('counts whole days to the next allowance', () => {
    freeze('2026-03-11T09:00:00')

    expect(daysFromToday('2026-03-31')).toBe(20)
    expect(daysUntil('2026-03-31')).toBe(20)
    expect(allowanceCountdown('2026-03-31')).toEqual({
      days: 20,
      tone: 'soon',
      value: '20 days',
      label: 'until your next allowance',
    })
  })

  it('uses singular wording for one day', () => {
    freeze('2026-03-30T09:00:00')

    expect(allowanceCountdown('2026-03-31')).toMatchObject({
      days: 1,
      tone: 'soon',
      value: '1 day',
    })
  })

  it('shows today when the allowance is due today', () => {
    freeze('2026-03-31T09:00:00')

    expect(allowanceCountdown('2026-03-31')).toMatchObject({
      days: 0,
      tone: 'today',
      value: 'Today',
    })
  })

  it('flags a late allowance instead of clamping to zero', () => {
    freeze('2026-04-02T09:00:00')

    expect(daysFromToday('2026-03-31')).toBe(-2)
    expect(daysUntil('2026-03-31')).toBe(0)
    expect(allowanceCountdown('2026-03-31')).toMatchObject({
      days: -2,
      tone: 'late',
      value: 'Late',
    })
  })

  it('returns null when no usable date is supplied', () => {
    freeze('2026-03-11T09:00:00')

    expect(daysFromToday('')).toBeNull()
    expect(daysFromToday(null)).toBeNull()
    expect(daysFromToday('not-a-date')).toBeNull()
    expect(allowanceCountdown(undefined)).toBeNull()
  })
})

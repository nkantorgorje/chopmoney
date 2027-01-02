import { describe, expect, it } from 'vitest'
import { appendMember, memberId, memberOrder } from '../src/lib/susu.js'

describe('Susu member selection', () => {
  it('keeps the creator first and preserves payout order', () => {
    expect(memberOrder(4, ' 7, 2 ')).toEqual([4, 7, 2])
    expect(memberOrder(4)).toEqual([4])
  })
  it('rejects invalid and duplicate IDs', () => {
    expect(memberId('1.5')).toBeNull()
    expect(memberId('0')).toBeNull()
    expect(() => memberOrder(4, '7, 4')).toThrow()
    expect(() => memberOrder(4, '7,')).toThrow()
    expect(() => appendMember([4, 7], '7')).toThrow()
    expect(appendMember([4, 7], '2')).toEqual([4, 7, 2])
  })
})

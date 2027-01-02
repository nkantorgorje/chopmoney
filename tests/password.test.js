import { describe, expect, it } from 'vitest'
import { isPasswordAcceptable, passwordChecks, passwordStrength } from '../src/lib/password.js'

describe('password rules', () => {
  it('marks each rule as it is met', () => {
    expect(passwordChecks('abc').map((rule) => rule.met)).toEqual([false, true, false])
    expect(passwordChecks('abcdefg1').every((rule) => rule.met)).toBe(true)
  })

  it('only accepts passwords that meet every rule', () => {
    expect(isPasswordAcceptable('short1')).toBe(false)
    expect(isPasswordAcceptable('longenoughbutnonumber')).toBe(false)
    expect(isPasswordAcceptable('12345678')).toBe(false)
    expect(isPasswordAcceptable('Test1234!')).toBe(true)
  })

  it('rates strength in three steps', () => {
    expect(passwordStrength('')).toEqual({ level: 0, label: '' })
    expect(passwordStrength('abc')).toEqual({ level: 1, label: 'Weak' })
    expect(passwordStrength('abcdefg1')).toEqual({ level: 2, label: 'Okay' })
    expect(passwordStrength('Abcdefg1')).toEqual({ level: 3, label: 'Strong' })
    expect(passwordStrength('abcdefghij12')).toEqual({ level: 3, label: 'Strong' })
  })
})

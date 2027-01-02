// Password rules shown live on the sign-up screen.
// Keep the list short: each rule is one thing the student can act on.
export const PASSWORD_RULES = [
  { id: 'length', label: 'At least 8 characters', test: (value) => value.length >= 8 },
  { id: 'letter', label: 'A letter', test: (value) => /[A-Za-z]/.test(value) },
  { id: 'number', label: 'A number', test: (value) => /\d/.test(value) },
]

export function passwordChecks(value = '') {
  return PASSWORD_RULES.map((rule) => ({ id: rule.id, label: rule.label, met: rule.test(value) }))
}

export function isPasswordAcceptable(value = '') {
  return passwordChecks(value).every((rule) => rule.met)
}

// 0 = nothing typed, 1 = weak, 2 = okay, 3 = strong.
// "Okay" means every rule is met. "Strong" adds length 12+, or upper and lower case, or a symbol.
export function passwordStrength(value = '') {
  if (!value) return { level: 0, label: '' }
  if (!isPasswordAcceptable(value)) return { level: 1, label: 'Weak' }
  const extra = value.length >= 12 || (/[a-z]/.test(value) && /[A-Z]/.test(value)) || /[^A-Za-z0-9]/.test(value)
  return extra ? { level: 3, label: 'Strong' } : { level: 2, label: 'Okay' }
}

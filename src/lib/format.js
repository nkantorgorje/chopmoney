const DAY_MS = 24 * 60 * 60 * 1000

export function getInitials(name = '') {
  const initials = String(name)
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('')

  return initials || '?'
}

export function formatMoney(pesewas = 0, { withSymbol = false } = {}) {
  const amount = Number(pesewas) / 100
  const text = (Number.isFinite(amount) ? amount : 0).toLocaleString('en-GH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })

  return withSymbol ? `GH₵ ${text}` : text
}

export function formatDate(value, options) {
  if (!value) return '—'
  const date = new Date(`${value}T00:00:00`)
  if (Number.isNaN(date.getTime())) return '—'

  return date.toLocaleDateString(
    'en-GB',
    options || { day: 'numeric', month: 'short', year: 'numeric' },
  )
}

export function daysFromToday(value) {
  if (!value) return null
  const target = new Date(`${value}T00:00:00`)
  if (Number.isNaN(target.getTime())) return null

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  return Math.round((target.getTime() - today.getTime()) / DAY_MS)
}

export function daysUntil(value) {
  const days = daysFromToday(value)
  return days === null ? null : Math.max(0, days)
}

export function allowanceCountdown(value) {
  const days = daysFromToday(value)
  if (days === null) return null

  if (days < 0) {
    return {
      days,
      tone: 'late',
      value: 'Late',
      label: 'Your allowance is overdue. Update the expected date.',
    }
  }

  if (days === 0) {
    return {
      days,
      tone: 'today',
      value: 'Today',
      label: 'Your allowance arrives today.',
    }
  }

  return {
    days,
    tone: 'soon',
    value: `${days} ${days === 1 ? 'day' : 'days'}`,
    label: 'until your next allowance',
  }
}

export function todayISO() {
  const date = new Date()
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
    date.getDate(),
  ).padStart(2, '0')}`
}

export function addDaysISO(days) {
  const date = new Date()
  date.setDate(date.getDate() + days)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
    date.getDate(),
  ).padStart(2, '0')}`
}

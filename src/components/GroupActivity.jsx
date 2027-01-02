import { useEffect, useState } from 'react'
import { fetchGroupActivity, recordContribution } from '../api/community'
import { formatDate, formatMoney, todayISO } from '../lib/format'
import { susuRound } from '../lib/money'

function localMinute() {
  const now = new Date()
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
}

function recordedTime(row) {
  if (!row.recordedAt) return `${formatDate(row.date)} · Time not recorded`
  const timestamp = new Date(row.recordedAt)
  return Number.isNaN(timestamp.getTime()) ? formatDate(row.date) : timestamp.toLocaleString('en-GB')
}

export default function GroupActivity({ group, names }) {
  const [activity, setActivity] = useState(null)
  const [error, setError] = useState('')
  const [payer, setPayer] = useState(String(group.payoutOrder[0] || ''))
  const [when, setWhen] = useState(localMinute)
  const [version, setVersion] = useState(0)
  const [busy, setBusy] = useState(false)
  const today = todayISO()
  const label = (id) => names[id] || `Member ${id}`

  useEffect(() => {
    let active = true
    fetchGroupActivity(group.id, today).then((data) => { if (active) setActivity(data) })
      .catch((failure) => { if (active) setError(failure.message) })
    return () => { active = false }
  }, [group.id, today, version])

  async function record(event) {
    event.preventDefault()
    setError('')
    setBusy(true)
    try {
      const date = when.slice(0, 10)
      const timestamp = new Date(when)
      if (!date || date < group.startDate || date > today || Number.isNaN(timestamp.getTime()) || timestamp > new Date()) {
        throw new Error('Choose a past or current time on or after the group start date.')
      }
      await recordContribution({ groupId: group.id, payerId: Number(payer), amount: group.contributionAmount,
        date, recordedAt: timestamp.toISOString(), round: susuRound(group, date).round })
      setWhen(localMinute())
      setVersion((current) => current + 1)
    } catch (failure) { setError(failure.message) } finally { setBusy(false) }
  }

  const unpaid = new Set((activity?.unpaid || []).map(String))
  return <section className="spend-summary" aria-label={`${group.name} contribution activity`}>
    <h4>Contribution status</h4>
    {!activity && !error && <p>Loading contributions…</p>}
    {activity && <ul>{group.payoutOrder.map((id) => <li key={id}>
      {label(id)} · {today < group.startDate ? 'Not started' : unpaid.has(String(id)) ? 'Owing' : 'Paid'}
    </li>)}</ul>}
    <form className="form-grid" onSubmit={record}>
      <h4>Record a contribution</h4>
      <label className="field">Member<select value={payer} onChange={(event) => setPayer(event.target.value)}>
        {group.payoutOrder.map((id) => <option key={id} value={id}>{label(id)}</option>)}
      </select></label>
      <p>Amount {formatMoney(group.contributionAmount, { withSymbol: true })}</p>
      <label className="field">Date and time<input type="datetime-local" value={when} min={`${group.startDate}T00:00`} max={localMinute()} onChange={(event) => setWhen(event.target.value)} required /></label>
      <button className="btn btn--secondary" disabled={busy || today < group.startDate}>Record paid</button>
    </form>
    {error && <p className="form-alert" role="alert">{error}</p>}
    <h4>Contribution history</h4>
    {activity && !activity.contributions.length && <p>No contributions recorded yet.</p>}
    {activity && <ul>{[...activity.contributions].sort((a, b) =>
      (b.recordedAt || b.date).localeCompare(a.recordedAt || a.date)).map((row) => <li key={row.id}>
      {label(row.payerId)} · {formatMoney(row.amount, { withSymbol: true })} · {recordedTime(row)}
    </li>)}</ul>}
  </section>
}

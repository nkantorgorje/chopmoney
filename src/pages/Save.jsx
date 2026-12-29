import { useEffect, useState } from 'react'
import AmountInput from '../components/AmountInput'
import { createGoal, depositToGoal, fetchGoals } from '../api/savings'
import { useAuth } from '../hooks/useAuth'
import { formatDate, formatMoney, todayISO } from '../lib/format'
import { monthlySetAside, toPesewas } from '../lib/money'

function GoalSection({ kind, goals, onCreate, onDeposit }) {
  const jar = kind === 'jar'
  const [name, setName] = useState('')
  const [amount, setAmount] = useState('')
  const [contribution, setContribution] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [deposits, setDeposits] = useState({})
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function create(event) {
    event.preventDefault()
    setError('')
    const value = toPesewas(amount)
    const monthly = toPesewas(contribution)
    if (!name.trim() || !Number.isSafeInteger(value) || value <= 0 ||
      (jar ? !Number.isSafeInteger(monthly) || monthly <= 0 : !dueDate || dueDate < todayISO())) {
      setError('Enter a name, a positive amount and a monthly contribution or future due date.')
      return
    }
    setBusy(true)
    try {
      await onCreate(kind, jar
        ? { name: name.trim(), target: value, monthlyContribution: monthly, saved: 0 }
        : { name: name.trim(), amount: value, dueDate, saved: 0 })
      setName(''); setAmount(''); setContribution(''); setDueDate('')
    } catch (failure) { setError(failure.message) } finally { setBusy(false) }
  }

  async function deposit(event, goal) {
    event.preventDefault()
    setError('')
    const value = toPesewas(deposits[goal.id])
    if (!Number.isSafeInteger(value) || value <= 0) { setError('Enter a positive deposit amount.'); return }
    setBusy(true)
    try {
      await onDeposit({ kind, refId: goal.id, amount: value, date: todayISO() })
      setDeposits((current) => ({ ...current, [goal.id]: '' }))
    } catch (failure) { setError(failure.message) } finally { setBusy(false) }
  }

  return (
    <section className="card">
      <h2>{jar ? 'Savings jars' : 'Yearly fees'}</h2>
      {error && <p className="form-alert" role="alert">{error}</p>}
      {!goals.length && <p>{jar ? 'No jars yet.' : 'No fees planned.'}</p>}
      {goals.map((goal) => {
        const target = jar ? goal.target : goal.amount
        const saved = goal.saved || 0
        return <div className="spend-summary" key={goal.id}>
          <h3>{goal.name}</h3>
          <p>{formatMoney(saved, { withSymbol: true })} of {formatMoney(target, { withSymbol: true })}</p>
          <progress value={saved} max={target} aria-label={`${goal.name} progress`} />
          {!jar && <p>Due {formatDate(goal.dueDate)} · Set aside {formatMoney(monthlySetAside(goal, todayISO()), { withSymbol: true })} monthly</p>}
          {jar && <p>Monthly contribution {formatMoney(goal.monthlyContribution, { withSymbol: true })}</p>}
          {saved < target && <form className="form-grid" onSubmit={(event) => deposit(event, goal)}>
            <AmountInput label={`Deposit to ${goal.name}`} value={deposits[goal.id] || ''} onChange={(value) => setDeposits((current) => ({ ...current, [goal.id]: value }))} />
            <button className="btn btn--secondary" disabled={busy}>Record deposit</button>
          </form>}
        </div>
      })}
      <form className="form-grid" onSubmit={create}>
        <h3>{jar ? 'Create a jar' : 'Plan a fee'}</h3>
        <label className="field">Name<input value={name} maxLength={80} onChange={(event) => setName(event.target.value)} required /></label>
        <AmountInput label={jar ? 'Savings target' : 'Total fee'} value={amount} onChange={setAmount} />
        {jar ? <AmountInput label="Monthly contribution" value={contribution} onChange={setContribution} /> :
          <label className="field">Due date<input type="date" min={todayISO()} value={dueDate} onChange={(event) => setDueDate(event.target.value)} required /></label>}
        <button className="btn btn--primary" disabled={busy}>{jar ? 'Create jar' : 'Save fee'}</button>
      </form>
    </section>
  )
}

export default function Save() {
  const { user } = useAuth()
  const [goals, setGoals] = useState(null)
  const [error, setError] = useState('')
  useEffect(() => {
    let active = true
    if (user?.id) fetchGoals(user.id).then(([jars, fees]) => { if (active) setGoals({ jar: jars, fee: fees }) })
      .catch(() => { if (active) setError('Could not load your savings goals.') })
    return () => { active = false }
  }, [user?.id])

  async function addGoal(kind, data) {
    const goal = await createGoal(kind, { ...data, userId: user.id })
    setGoals((current) => ({ ...current, [kind]: [...current[kind], goal] }))
  }
  async function deposit(data) {
    const { goal } = await depositToGoal({ ...data, userId: user.id })
    setGoals((current) => ({ ...current, [data.kind]: current[data.kind].map((row) => row.id === goal.id ? goal : row) }))
  }
  return <div className="page">
    <header className="page-head"><div><p className="eyebrow">Save</p><h1>Jars and fees</h1>
      <p className="page-sub">Set money aside for goals and upcoming bills.</p></div></header>
    {error && <p role="alert">{error}</p>}
    {!goals && !error && <p role="status">Loading savings goals…</p>}
    {goals && <div className="grid-2">
      <GoalSection kind="jar" goals={goals.jar} onCreate={addGoal} onDeposit={deposit} />
      <GoalSection kind="fee" goals={goals.fee} onCreate={addGoal} onDeposit={deposit} />
    </div>}
  </div>
}

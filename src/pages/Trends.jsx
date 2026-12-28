import { useEffect, useState } from 'react'
import { fetchLatestAllowance } from '../api/allowances'
import { fetchTransactions } from '../api/transactions'
import { useAuth } from '../hooks/useAuth'
import { formatDate, formatMoney, todayISO } from '../lib/format'
import { categoryWhatIf, spendingTrends } from '../lib/trends'

function BarChart({ title, rows, label }) {
  const max = Math.max(1, ...rows.map((row) => row.amount))
  return (
    <section className="card">
      <h2>{title}</h2>
      {rows.length ? <ul className="trend-list">{rows.map((row) => (
        <li key={label(row)}>
          <div className="trend-label"><span>{label(row)}</span><strong>{formatMoney(row.amount, { withSymbol: true })}</strong></div>
          <div className="trend-track" aria-hidden="true"><span style={{ width: `${row.amount / max * 100}%` }} /></div>
        </li>
      ))}</ul> : <p>No spending recorded in this period.</p>}
    </section>
  )
}

export default function Trends() {
  const { user } = useAuth()
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [category, setCategory] = useState('')
  const [percent, setPercent] = useState(10)
  useEffect(() => {
    let active = true
    if (user?.id) Promise.all([fetchTransactions(user.id), fetchLatestAllowance(user.id)])
      .then(([transactions, allowance]) => { if (active) setData({ transactions: Array.isArray(transactions) ? transactions : [], allowance }) })
      .catch(() => { if (active) setError('Could not load spending trends.') })
    return () => { active = false }
  }, [user?.id])

  const today = todayISO()
  const trends = data ? spendingTrends(data.transactions, data.allowance, today) : null
  const selected = category || trends?.categories[0]?.category || ''
  const result = data && selected ? categoryWhatIf(data.transactions, data.allowance, today, selected, percent) : null
  return (
    <div className="page">
      <header className="page-head"><div><p className="eyebrow">Spending</p><h1>Spending trends</h1>
        <p className="page-sub">Explore the last seven days of your current allowance.</p></div></header>
      {error && <p role="alert">{error}</p>}
      {!data && !error && <p role="status">Loading trends…</p>}
      {trends && <>
        <div className="grid-2">
          <BarChart title="Spend by day" rows={trends.days} label={(row) => formatDate(row.date)} />
          <BarChart title="Spend by category" rows={trends.categories} label={(row) => row.category} />
        </div>
        <section className="card">
          <h2>What if you cut spending?</h2>
          {!data.allowance ? <p>Set an allowance to estimate days gained.</p> : !selected ? <p>Log an expense to try a category cut.</p> : <>
            <label className="field">Category
              <select value={selected} onChange={(event) => setCategory(event.target.value)}>
                {trends.categories.map((row) => <option key={row.category} value={row.category}>{row.category}</option>)}
              </select>
            </label>
            <label className="field">Cut by {percent}%
              <input type="range" min="0" max="100" step="5" value={percent} onChange={(event) => setPercent(Number(event.target.value))} />
            </label>
            <p role="status">{result?.daysGained == null ? 'No finite days-gained estimate for this selection.' : `Estimated days gained ${result.daysGained}.`}</p>
            <p className="card-note">The estimate uses everyday spending and excludes one-off expenses.</p>
          </>}
        </section>
      </>}
    </div>
  )
}

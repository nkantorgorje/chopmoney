import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import AmountInput from '../components/AmountInput'
import EmptyState from '../components/EmptyState'
import CategoryIcon from '../components/CategoryIcon'
import Icon from '../components/Icon'
import ProgressBar from '../components/ProgressBar'
import { createBudget, fetchBudgets, updateBudget } from '../api/budgets'
import { request } from '../api/http'
import { momoFee } from '../lib/money'
import { expenseCost } from '../lib/expense'
import { fetchLatestAllowance } from '../api/allowances'
import { createTransaction, fetchTransactions } from '../api/transactions'
import { useAuth } from '../hooks/useAuth'
import { DEFAULT_CATEGORIES } from '../lib/categories'
import { formatMoney, todayISO } from '../lib/format'

function toPesewas(value) {
  return Math.round(Number(value) * 100)
}

export default function Spend() {
  const { user } = useAuth()
  const [budgets, setBudgets] = useState([])
  const [transactions, setTransactions] = useState([])
  const [allowanceStart, setAllowanceStart] = useState('')
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [limitDrafts, setLimitDrafts] = useState({})
  const [savingCategory, setSavingCategory] = useState('')
  const [expense, setExpense] = useState({
    amount: '',
    category: DEFAULT_CATEGORIES[0],
    note: '',
    date: todayISO(),
    method: 'Cash',
    provider: '',
    txType: '',
  })
  const [rates, setRates] = useState([])
  const [rateError, setRateError] = useState('')
  useEffect(() => {
    let active = true
    request('/momoRates').then((rows) => {
      if (active) setRates(Array.isArray(rows) ? rows : [])
    }).catch(() => {
      if (active) setRateError('Could not load MoMo rates.')
    })
    return () => { active = false }
  }, [])
  const feePreview = expense.method === 'MoMo'
    ? momoFee(rates, expense.provider, expense.txType, toPesewas(expense.amount))
    : null
  const [expenseError, setExpenseError] = useState('')
  const [expenseBusy, setExpenseBusy] = useState(false)

  useEffect(() => {
    let cancelled = false
    async function load() {
      setLoading(true)
      setLoadError('')
      try {
        const [budgetRows, txRows, allowance] = await Promise.all([
          fetchBudgets(user.id),
          fetchTransactions(user.id),
          fetchLatestAllowance(user.id),
        ])
        if (cancelled) return
        setBudgets(Array.isArray(budgetRows) ? budgetRows : [])
        setTransactions(Array.isArray(txRows) ? txRows : [])
        setAllowanceStart(allowance?.receivedOn || '')
      } catch (error) {
        if (!cancelled) setLoadError(error.message || 'Could not load spending data.')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    if (user?.id) load()
    return () => {
      cancelled = true
    }
  }, [user?.id])

  const spentByCategory = useMemo(() => {
    const totals = {}
    for (const tx of transactions) {
      if (!tx?.category || (allowanceStart && tx.date < allowanceStart)) continue
      totals[tx.category] = (totals[tx.category] || 0) + expenseCost(tx)
    }
    return totals
  }, [transactions, allowanceStart])

  const rows = useMemo(() => {
    return DEFAULT_CATEGORIES.map((category) => {
      const budget = budgets.find((item) => item.category === category)
      const limit = Number(budget?.limit || 0)
      const spent = Number(spentByCategory[category] || 0)
      const ratio = limit > 0 ? spent / limit : 0
      return { category, budget, limit, spent, ratio }
    })
  }, [budgets, spentByCategory])

  const alerts = rows.filter((row) => row.limit > 0 && row.ratio >= 0.8)

  async function saveLimit(category) {
    const draft = limitDrafts[category]
    const value = Number(draft)
    if (!draft || !Number.isFinite(value) || value <= 0) return
    setSavingCategory(category)
    try {
      const limit = toPesewas(value)
      const existing = budgets.find((item) => item.category === category)
      const saved = existing
        ? await updateBudget(existing.id, { limit })
        : await createBudget({ userId: user.id, category, limit })
      setBudgets((current) => {
        const rest = current.filter((item) => item.category !== category)
        return [...rest, saved]
      })
      setLimitDrafts((current) => ({ ...current, [category]: '' }))
    } catch (error) {
      setLoadError(error.message || 'Could not save limit.')
    } finally {
      setSavingCategory('')
    }
  }

  async function handleAddExpense(event) {
    event.preventDefault()
    setExpenseError('')
    const value = Number(expense.amount)
    if (!expense.amount || !Number.isFinite(value) || value <= 0) {
      setExpenseError('Enter an amount greater than zero.')
      return
    }
    if (!expense.category) {
      setExpenseError('Choose a category.')
      return
    }
    if (expense.method === 'MoMo' && !feePreview) {
      setExpenseError('Choose a MoMo provider and transfer type with a configured rate.')
      return
    }
    setExpenseBusy(true)
    try {
      const saved = await createTransaction({
        userId: user.id,
        amount: toPesewas(value),
        category: expense.category,
        note: expense.note.trim(),
        date: expense.date || todayISO(),
        method: expense.method,
        provider: expense.provider,
        txType: expense.txType,
      })
      setTransactions((current) => [saved, ...current])
      setExpense({ amount: '', category: expense.category, note: '', date: todayISO(), method: expense.method, provider: expense.provider, txType: expense.txType })
    } catch (error) {
      setExpenseError(error.message || 'Could not save expense.')
    } finally {
      setExpenseBusy(false)
    }
  }

  const totalSpent = transactions.reduce((sum, tx) =>
    allowanceStart && tx.date < allowanceStart ? sum : sum + expenseCost(tx), 0)

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <p className="eyebrow">Spend</p>
          <h1>Spending</h1>
          <p className="page-sub">Set limits per category and get alerts before money runs out.</p>
        </div>
      </header>

      {loadError && <p className="form-alert" role="alert">{loadError}</p>}

      {alerts.length > 0 && (
        <section className="card" aria-labelledby="budget-alerts-title">
          <div className="card-head">
            <div>
              <p className="eyebrow">Alerts</p>
              <h2 id="budget-alerts-title">Budget alerts</h2>
              <p>In-app alerts when a category reaches 80% or 100% of its limit.</p>
            </div>
            <span className="card-icon" aria-hidden="true">
              <Icon name="alert" size={22} />
            </span>
          </div>
          <div className="budget-alerts">
            {alerts.map((row) => {
              const danger = row.ratio >= 1
              return (
                <p
                  key={row.category}
                  className={`budget-alert ${danger ? 'budget-alert--danger' : 'budget-alert--warn'}`}
                  role="status"
                >
                  <strong>{row.category}:</strong>{' '}
                  {danger
                    ? `You have reached 100% of your limit (${formatMoney(row.spent, { withSymbol: true })} of ${formatMoney(row.limit, { withSymbol: true })}).`
                    : `You have reached ${Math.min(100, Math.round(row.ratio * 100))}% of your limit (${formatMoney(row.spent, { withSymbol: true })} of ${formatMoney(row.limit, { withSymbol: true })}).`}
                </p>
              )
            })}
          </div>
        </section>
      )}

      <div className="grid-2">
        <section className="card" aria-labelledby="limits-title">
          <div className="card-head">
            <div>
              <h2 id="limits-title">Category limits</h2>
              <p>Set a spending limit for each category. Alerts show at 80% and 100%.</p>
            </div>
            <span className="card-icon" aria-hidden="true">
              <Icon name="spend" size={22} />
            </span>
          </div>

          {loading ? (
            <p className="card-note">Loading limits…</p>
          ) : (
            <div className="budget-list">
              {rows.map((row) => (
                <div key={row.category} className="budget-row">
                  <div className="budget-row__head">
                    <div className="with-icon">
                      <CategoryIcon category={row.category} />
                      <div>
                        <p className="budget-row__name">{row.category}</p>
                        <p className="budget-row__meta">
                          {row.limit > 0
                            ? `${formatMoney(row.spent, { withSymbol: true })} spent of ${formatMoney(row.limit, { withSymbol: true })}`
                            : 'No limit set'}
                        </p>
                      </div>
                    </div>
                    {row.limit > 0 && (
                      <span className={`badge ${row.ratio >= 1 ? 'badge--danger' : row.ratio >= 0.8 ? 'badge--warn' : 'badge--ok'}`}>
                        {Math.min(100, Math.round(row.ratio * 100))}%
                      </span>
                    )}
                  </div>

                  {row.limit > 0 && (
                    <ProgressBar
                      value={row.spent}
                      max={row.limit}
                      label={`${row.category} limit`}
                    />
                  )}

                  <div className="budget-row__actions">
                    <label className="field budget-row__field">
                      <span className="sr-only">Limit for {row.category}</span>
                      <input
                        type="number"
                        min="1"
                        step="0.01"
                        inputMode="decimal"
                        placeholder={row.limit > 0 ? `Update (GH₵ ${(row.limit / 100).toFixed(2)})` : 'Limit (GH₵)'}
                        value={limitDrafts[row.category] ?? ''}
                        onChange={(e) => setLimitDrafts((current) => ({ ...current, [row.category]: e.target.value }))}
                      />
                    </label>
                    <button
                      type="button"
                      className="btn btn--secondary"
                      onClick={() => saveLimit(row.category)}
                      disabled={savingCategory === row.category}
                    >
                      {savingCategory === row.category ? 'Saving…' : row.limit > 0 ? 'Update' : 'Set limit'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="card" aria-labelledby="add-expense-title">
          <div className="card-head">
            <div>
              <h2 id="add-expense-title">Add expense</h2>
              <p>Log spending to track your limits in real time.</p>
            </div>
            <span className="card-icon" aria-hidden="true">
              <Icon name="plus" size={22} />
            </span>
          </div>

          <form className="form-grid" onSubmit={handleAddExpense}>
            <Link className="text-link" to="/spend/trends">View spending trends</Link>
            <Link className="text-link" to="/momo-fees">Calculate a MoMo fee</Link>
            {expenseError && <p className="form-alert" role="alert">{expenseError}</p>}
            <AmountInput
              label="Amount"
              value={expense.amount}
              onChange={(value) => setExpense((current) => ({ ...current, amount: value }))}
            />
            <label className="field">
              Category
              <select
                value={expense.category}
                onChange={(e) => setExpense((current) => ({ ...current, category: e.target.value }))}
              >
                {DEFAULT_CATEGORIES.map((category) => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
            </label>
            <label className="field">
              Date
              <input
                type="date"
                value={expense.date}
                max={todayISO()}
                onChange={(e) => setExpense((current) => ({ ...current, date: e.target.value }))}
              />
            </label>
            <label className="field">
              Payment method
              <select value={expense.method} onChange={(e) => setExpense((current) => ({ ...current, method: e.target.value }))}>
                <option value="Cash">Cash</option>
                <option value="MoMo">MoMo</option>
              </select>
            </label>
            {expense.method === 'MoMo' && (
              <>
                {rates.some((rate) => rate.provider === expense.provider && rate.illustrative) && <p className="card-note">These demo rates are illustrative.</p>}
                <label className="field">
                  Provider
                  <select value={expense.provider} onChange={(e) => setExpense((current) => ({ ...current, provider: e.target.value, txType: '' }))}>
                    <option value="">Choose provider</option>
                    {[...new Set(rates.map((rate) => rate.provider))].map((provider) => <option key={provider} value={provider}>{provider}</option>)}
                  </select>
                </label>
                <label className="field">
                  Transfer type
                  <select value={expense.txType} onChange={(e) => setExpense((current) => ({ ...current, txType: e.target.value }))}>
                    <option value="">Choose type</option>
                    {[...new Set(rates.filter((rate) => rate.provider === expense.provider).map((rate) => rate.txType))].map((type) => <option key={type} value={type}>{type}</option>)}
                  </select>
                </label>
                <p role="status">{rateError || (feePreview
                  ? `Fee ${formatMoney(feePreview.fee, { withSymbol: true })} · Total ${formatMoney(feePreview.total, { withSymbol: true })}`
                  : rates.length ? 'Select a matching rate and amount.' : 'MoMo rates have not been configured yet.')}</p>
              </>
            )}
            <label className="field">
              Note (optional)
              <input
                type="text"
                value={expense.note}
                onChange={(e) => setExpense((current) => ({ ...current, note: e.target.value }))}
                placeholder="e.g. waakye"
                maxLength={80}
              />
            </label>
            <button type="submit" className="btn btn--primary" disabled={expenseBusy}>
              <Icon name="plus" size={20} />
              {expenseBusy ? 'Saving…' : 'Add expense'}
            </button>
          </form>

          <div className="spend-summary">
            <h3>This allowance</h3>
            <dl className="detail-list">
              <div>
                <dt>Spent so far</dt>
                <dd>{formatMoney(totalSpent, { withSymbol: true })}</dd>
              </div>
              <div>
                <dt>Transactions</dt>
                <dd>{transactions.length}</dd>
              </div>
            </dl>
          </div>
        </section>
      </div>

      <section className="card" aria-labelledby="recent-title">
        <div className="card-head">
          <div>
            <h2 id="recent-title">Recent activity</h2>
            <p>Your latest expenses.</p>
          </div>
          <span className="card-icon" aria-hidden="true">
            <Icon name="receipt" size={22} />
          </span>
        </div>
        {transactions.length === 0 ? (
          <EmptyState
            icon="receipt"
            title="No spending yet"
            description="Log an expense to see spending here and trigger budget alerts."
          />
        ) : (
          <ul className="tx-list">
            {transactions.slice(0, 10).map((tx) => (
              <li key={tx.id} className="tx-item">
                <div>
                  <p className="tx-item__name">{tx.category}</p>
                  <p className="tx-item__meta">{tx.note || tx.method || 'Expense'} · {tx.date}</p>
                  {tx.method === 'MoMo' && <p className="tx-item__meta">Fee {formatMoney(tx.momoFee || 0, { withSymbol: true })}</p>}
                </div>
                <p className="tx-item__amount">{formatMoney(tx.amount, { withSymbol: true })}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}

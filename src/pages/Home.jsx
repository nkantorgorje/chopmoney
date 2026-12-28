import { Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { fetchTransactions } from '../api/transactions'
import { fetchLatestAllowance } from '../api/allowances'
import { fetchGoals } from '../api/savings'
import EmptyState from '../components/EmptyState'
import Icon from '../components/Icon'
import { useAuth } from '../hooks/useAuth'
import { allowanceCountdown, formatDate, formatMoney, todayISO } from '../lib/format'
import { homeSummary } from '../lib/money'

const QUICK_LINKS = [
  { to: '/spend/trends', label: 'Spending trends', icon: 'spend' },
  { to: '/momo-fees', label: 'MoMo fee calculator', icon: 'spend' },
  { to: '/spend', label: 'Add expense', icon: 'plus' },
  { to: '/save', label: 'Save to a jar', icon: 'jar' },
  { to: '/groups', label: 'Split a bill', icon: 'users' },
  { to: '/more', label: 'Your account', icon: 'more' },
]

export default function Home() {
  const { user } = useAuth()
  const [allowance, setAllowance] = useState(user?.allowance || null)
  const [transactions, setTransactions] = useState([])
  const [goals, setGoals] = useState({ jars: [], fees: [] })
  const [loadError, setLoadError] = useState('')
  useEffect(() => {
    let active = true
    if (user?.id) {
      Promise.all([fetchLatestAllowance(user.id), fetchTransactions(user.id), fetchGoals(user.id)]).then(([latest, rows, [jars, fees]]) => {
        if (active) {
          setAllowance(latest)
          setTransactions(Array.isArray(rows) ? rows : [])
          setGoals({ jars: Array.isArray(jars) ? jars : [], fees: Array.isArray(fees) ? fees : [] })
          setLoadError('')
        }
      }).catch((error) => { if (active) setLoadError(error.message) })
    }
    return () => { active = false }
  }, [user?.id])
  const summary = allowance?.receivedOn && allowance?.nextExpectedOn
    ? homeSummary({ allowance, ...goals, transactions: transactions.map((tx) => ({ ...tx, kind: tx.kind || 'expense' })), today: todayISO() })
    : null
  const countdown = allowanceCountdown(allowance?.nextExpectedOn)
  const firstName = user?.name?.trim().split(/\s+/)[0] || 'there'
  const today = new Date().toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })

  return (
    <div className="page home">
      <header className="page-head">
        <div>
          <p className="eyebrow">Akwaaba</p>
          <h1>Hello, {firstName}</h1>
          <p className="page-sub">
            {user?.campus ? `${user.campus} · ` : ''}
            {today}
          </p>
        </div>
        <Link to="/spend" className="btn btn--primary">
          <Icon name="plus" size={20} />
          Add expense
        </Link>
      </header>

      <div className="grid-2">
        <section className="card status-hero" aria-labelledby="days-title">
          <div className="status-hero__top">
            <p className="eyebrow">Days until broke</p>
            <span className="badge">{summary?.status.label || 'Set allowance'}</span>
          </div>
          <p className="status-hero__number" id="days-title">
            {summary?.daysLeft ?? '—'}
          </p>
          <p className="status-hero__text">
            {summary ? `Balance ${formatMoney(summary.balance, { withSymbol: true })} · Safe today ${formatMoney(summary.safeToday, { withSymbol: true })}` : 'Set your allowance to start your countdown.'}
          </p>
          <div className="status-hero__track" aria-hidden="true">
            <span style={{ width: '0%' }} />
          </div>
          <Link to="/spend" className="btn btn--light status-hero__action">
            Log spending
            <Icon name="arrow" size={20} />
          </Link>
        </section>

        <section className="card" aria-labelledby="next-allowance-title">
          <div className="card-head">
            <div>
              <p className="eyebrow">Next allowance</p>
              <h2 id="next-allowance-title">
                {allowance ? 'Your next payday' : 'Allowance not set'}
              </h2>
            </div>
            <span className="card-icon" aria-hidden="true">
              <Icon name="calendar" size={22} />
            </span>
          </div>

          {allowance ? (
            <>
              <p className="card-amount">{formatMoney(allowance.amount, { withSymbol: true })}</p>
              {countdown && (
                <div className={`allowance-countdown allowance-countdown--${countdown.tone}`}>
                  <strong className="allowance-countdown__value">{countdown.value}</strong>
                  <span className="allowance-countdown__label">{countdown.label}</span>
                </div>
              )}
              <p className="card-note">
                {countdown?.tone === 'late' ? 'Expected ' : 'Next on '}
                {formatDate(allowance.nextExpectedOn)}
                {countdown?.tone === 'late' && (
                  <>
                    {' · '}
                    <Link to="/more" className="text-link">
                      Update allowance
                    </Link>
                  </>
                )}
              </p>
            </>
          ) : (
            <>
              <p className="card-note">
                Add your allowance and next payday so Home can count down with you.
              </p>
              <Link to="/more" className="text-link">
                Set your allowance
                <Icon name="arrow" size={16} />
              </Link>
            </>
          )}

          <dl className="detail-list">
            <div>
              <dt>Campus</dt>
              <dd>{user?.campus || 'Not set'}</dd>
            </div>
            <div>
              <dt>Last allowance</dt>
              <dd>{allowance ? formatMoney(allowance.amount, { withSymbol: true }) : '—'}</dd>
            </div>
            <div>
              <dt>Received on</dt>
              <dd>{allowance ? formatDate(allowance.receivedOn) : '—'}</dd>
            </div>
          </dl>
        </section>
      </div>

      <section className="card" aria-labelledby="recent-title">
        <div className="card-head">
          <div>
            <h2 id="recent-title">Recent spending</h2>
            <p>Your latest transactions will appear here.</p>
          </div>
          <Link to="/spend" className="text-link">
            See all
            <Icon name="arrow" size={16} />
          </Link>
        </div>
        {loadError && <p role="alert">{loadError}</p>}
        {transactions.length ? (
          <ul className="tx-list">{transactions.slice(0, 5).map((tx) => (
            <li key={tx.id} className="tx-item">
              <div>
                <p className="tx-item__name">{tx.category || (tx.kind === 'jar' ? 'Jar deposit' : tx.kind === 'fee' ? 'Fee deposit' : 'Transaction')}</p>
                <p className="tx-item__meta">{tx.date}{tx.method === 'MoMo' ? ` · MoMo fee ${formatMoney(tx.momoFee || 0, { withSymbol: true })}` : ''}</p>
              </div>
              <p className="tx-item__amount">{formatMoney(tx.amount, { withSymbol: true })}</p>
            </li>
          ))}</ul>
        ) : <EmptyState
          icon="receipt"
          title="No spending yet"
          description="Log a MoMo or cash expense to start tracking where your money goes."
          action={
            <Link to="/spend" className="btn btn--primary">
              Add expense
            </Link>
          }
        />}
      </section>

      <div className="grid-2">
        <section className="card" aria-labelledby="quick-actions-title">
          <h2 id="quick-actions-title">Quick actions</h2>
          <div className="quick-grid">
            {QUICK_LINKS.map((link) => (
              <Link key={link.to} to={link.to} className="quick-link">
                <span className="quick-link__icon" aria-hidden="true">
                  <Icon name={link.icon} size={20} />
                </span>
                <span>{link.label}</span>
              </Link>
            ))}
          </div>
        </section>

        <section className="card" aria-labelledby="jars-title">
          <div className="card-head">
            <div>
              <h2 id="jars-title">Savings jars</h2>
              <p>Put something aside for what matters.</p>
            </div>
            <Link to="/save" className="text-link">
              Open
              <Icon name="arrow" size={16} />
            </Link>
          </div>
          <EmptyState
            compact
            icon="jar"
            title="No jars yet"
            description="Create a jar for rent, books or a rainy day."
            action={
              <Link to="/save" className="btn btn--secondary">
                Create a jar
              </Link>
            }
          />
        </section>
      </div>
    </div>
  )
}

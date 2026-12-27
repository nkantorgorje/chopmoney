import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import EmptyState from '../components/EmptyState'
import Icon from '../components/Icon'
import { fetchFees, fetchJars } from '../api/holdings'
import { fetchTransactions } from '../api/transactions'
import { useAuth } from '../hooks/useAuth'
import { allowanceCountdown, formatDate, formatMoney } from '../lib/format'
import { calculateMoney, calculateReserved } from '../lib/money'

const QUICK_LINKS = [
  { to: '/spend', label: 'Add expense', icon: 'plus' },
  { to: '/save', label: 'Save to a jar', icon: 'jar' },
  { to: '/groups', label: 'Split a bill', icon: 'users' },
  { to: '/more', label: 'Your account', icon: 'more' },
]

function plural(count, singular) {
  return `${count} ${count === 1 ? singular : singular + 's'}`
}

export default function Home() {
  const { user } = useAuth()
  const allowance = user?.allowance
  const countdown = allowanceCountdown(allowance?.nextExpectedOn)
  const firstName = user?.name?.trim().split(/\s+/)[0] || 'there'
  const today = new Date().toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })
  const [transactions, setTransactions] = useState([])
  const [fees, setFees] = useState([])
  const [jars, setJars] = useState([])
  const [loadError, setLoadError] = useState('')

  useEffect(() => {
    let cancelled = false
    if (!user?.id) return undefined

    Promise.all([
      fetchTransactions(user.id),
      fetchFees(user.id).catch(() => []),
      fetchJars(user.id).catch(() => []),
    ])
      .then(([txRows, feeRows, jarRows]) => {
        if (cancelled) return
        setTransactions(Array.isArray(txRows) ? txRows : [])
        setFees(Array.isArray(feeRows) ? feeRows : [])
        setJars(Array.isArray(jarRows) ? jarRows : [])
      })
      .catch((error) => {
        if (!cancelled) setLoadError(error.message || 'Could not load your spending.')
      })

    return () => {
      cancelled = true
    }
  }, [user?.id])

  const reserved = calculateReserved({ fees, jars, transactions, allowance })
  const money = calculateMoney({ allowance, transactions, reserved })
  const status = money.statusMeta
  const hasDays = money.daysLeft !== null
  const trackPercent = Math.min(100, Math.round((money.ratio ?? 0) * 100))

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

      {loadError && (
        <p className="form-alert" role="alert">
          {loadError}
        </p>
      )}

      <div className="grid-2">
        <section className={`card status-hero status-hero--${money.status}`} aria-labelledby="days-title">
          <div className="status-hero__top">
            <p className="eyebrow">Days until broke</p>
            <span className={`badge badge--${money.status}`}>
              <Icon name={status.icon} size={16} />
              {status.label}
            </span>
          </div>
          <p className={`status-hero__number${hasDays ? '' : ' status-hero__number--empty'}`} id="days-title">
            {hasDays ? plural(money.daysLeft, 'day') + ' left' : 'Not enough spending yet'}
          </p>
          <p className="status-hero__text">
            {!hasDays
              ? 'Log your first MoMo or cash expense and your countdown starts right away.'
              : money.late
                ? 'Your allowance is late. Update the expected date.'
                : `Next allowance in ${plural(money.daysToNext, 'day')} · ${formatMoney(money.dailyBurn, { withSymbol: true })} average spend per day`}
          </p>
          <div className="status-hero__track" aria-hidden="true">
            <span style={{ width: `${trackPercent}%` }} />
          </div>
          <Link to="/spend" className="btn btn--primary status-hero__action">
            Log spending
            <Icon name="arrow" size={20} />
          </Link>
        </section>

        <section className={`card safe-card safe-card--${money.status}`} aria-labelledby="safe-title">
          <div className="card-head">
            <div>
              <p className="eyebrow">Safe to spend today</p>
              <h2 id="safe-title">Your daily limit</h2>
            </div>
            <span className={`card-icon card-icon--${money.status}`} aria-hidden="true">
              <Icon name={status.icon} size={22} />
            </span>
          </div>

          <p className="safe-card__amount">{formatMoney(money.safeToday, { withSymbol: true })}</p>
          <p className={`safe-card__status safe-card__status--${money.status}`}>
            <Icon name={status.icon} size={18} />
            <span>{status.label}</span>
          </p>
          <p className="card-note">
            {money.late
              ? 'Your allowance is late. Using 7 days until you update the expected date.'
              : allowance
                ? `Balance ${formatMoney(money.balance, { withSymbol: true })}${
                    money.reserved > 0 ? ` minus ${formatMoney(money.reserved, { withSymbol: true })} reserved` : ''
                  }, spread over ${plural(money.daysToNext ?? 7, 'day')} until your next allowance.`
                : 'Set your allowance to see what you can safely spend today.'}
          </p>
          {!allowance && (
            <Link to="/more" className="text-link">
              Set your allowance
              <Icon name="arrow" size={16} />
            </Link>
          )}
        </section>
      </div>

      <div className="grid-2">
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

        <section className="card" aria-labelledby="recent-title">
          <div className="card-head">
            <div>
              <h2 id="recent-title">Recent spending</h2>
              <p>Your latest transactions.</p>
            </div>
            <Link to="/spend" className="text-link">
              See all
              <Icon name="arrow" size={16} />
            </Link>
          </div>
          {transactions.length === 0 ? (
            <EmptyState
              icon="receipt"
              title="No spending yet"
              description="Log a MoMo or cash expense to start tracking where your money goes."
              action={
                <Link to="/spend" className="btn btn--primary">
                  Add expense
                </Link>
              }
            />
          ) : (
            <ul className="tx-list">
              {transactions.slice(0, 4).map((tx) => (
                <li key={tx.id} className="tx-item">
                  <div>
                    <p className="tx-item__name">{tx.category || 'Expense'}</p>
                    <p className="tx-item__meta">{tx.note || tx.method || 'Spending'} · {tx.date}</p>
                  </div>
                  <p className="tx-item__amount">{formatMoney(tx.amount, { withSymbol: true })}</p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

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

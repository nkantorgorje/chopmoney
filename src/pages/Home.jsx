import { useEffect, useState } from 'react'
import { fetchLatestAllowance } from '../api/allowances'
import { Link } from 'react-router-dom'
import EmptyState from '../components/EmptyState'
import CategoryIcon from '../components/CategoryIcon'
import Icon from '../components/Icon'
import { fetchFees, fetchJars } from '../api/holdings'
import { fetchTransactions } from '../api/transactions'
import { useAuth } from '../hooks/useAuth'
import { allowanceCountdown, formatDate, formatMoney, todayISO } from '../lib/format'
import { homeSummary } from '../lib/money'

/* dev's money.js reports green/amber/red with tick/warning/alert icons;
   Home's surface-based status colours use ok/warn/danger tones. */
const TONE = { green: 'ok', amber: 'warn', red: 'danger' }
const STATUS_ICON = { tick: 'check', warning: 'alert', alert: 'runningOut' }

function normalizeTransaction(tx) {
  const kind =
    tx.kind ||
    (tx.type === 'income' ? 'income' : null) ||
    (tx.feeId ? 'fee' : null) ||
    (tx.jarId ? 'jar' : null) ||
    'expense'
  return { ...tx, kind, refId: tx.refId ?? tx.feeId ?? tx.jarId }
}

const QUICK_LINKS = [
  { to: '/spend/trends', label: 'Spending trends', icon: 'spend' },
  { to: '/momo-fees', label: 'MoMo fee calculator', icon: 'spend' },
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
  const [allowance, setAllowance] = useState(user?.allowance || null)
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
      fetchLatestAllowance(user.id),
      fetchTransactions(user.id),
      fetchFees(user.id).catch(() => []),
      fetchJars(user.id).catch(() => []),
    ])
      .then(([latest, txRows, feeRows, jarRows]) => {
        if (cancelled) return
        setAllowance(latest)
        setTransactions(Array.isArray(txRows) ? txRows : [])
        setFees(Array.isArray(feeRows) ? feeRows : [])
        setJars(Array.isArray(jarRows) ? jarRows : [])
        setLoadError('')
      })
      .catch((error) => {
        if (!cancelled) setLoadError(error.message || 'Could not load your spending.')
      })

    return () => {
      cancelled = true
    }
  }, [user?.id])

  const money = allowance
    ? homeSummary({
        allowance,
        transactions: transactions.map(normalizeTransaction),
        fees,
        jars,
        today: todayISO(),
      })
    : null
  const tone = TONE[money?.status.level || 'green']
  const status = money?.status || { icon: 'tick', label: 'On track' }
  const statusIcon = STATUS_ICON[status.icon] || 'check'
  const hasDays = money !== null && money.daysLeft !== null
  const effectiveDays = money?.daysToNext > 0 ? money.daysToNext : 7
  const ratio = money === null || hasDays === false ? 1 : money.daysLeft / effectiveDays
  const trackPercent = Math.min(100, Math.round(ratio * 100))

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
        <section className={`card status-hero status-hero--${tone}`} aria-labelledby="days-title">
          <div className="status-hero__top">
            <p className="eyebrow">Days until broke</p>
            <span className={`badge badge--${tone}`}>
              <Icon name={statusIcon} size={16} />
              {status.label}
            </span>
          </div>
          <p className={`status-hero__number${hasDays ? '' : ' status-hero__number--empty'}`} id="days-title">
            {hasDays ? plural(money.daysLeft, 'day') + ' left' : 'Not enough spending yet'}
          </p>
          <p className="status-hero__text">
            {!hasDays
              ? 'Log your first MoMo or cash expense and your countdown starts right away.'
              : money?.allowanceLate
                ? 'Your allowance is late. Update the expected date.'
                : `Next allowance in ${plural(money?.daysToNext ?? 7, 'day')} · ${formatMoney(money?.dailyBurn, { withSymbol: true })} average spend per day`}
          </p>
          <div className="status-hero__track" aria-hidden="true">
            <span style={{ width: `${trackPercent}%` }} />
          </div>
          <Link to="/spend" className="btn btn--primary status-hero__action">
            Log spending
            <Icon name="arrow" size={20} />
          </Link>
        </section>

        <section className={`card safe-card safe-card--${tone}`} aria-labelledby="safe-title">
          <div className="card-head">
            <div>
              <p className="eyebrow">Safe to spend today</p>
              <h2 id="safe-title">Your daily limit</h2>
            </div>
            <span className={`card-icon card-icon--${tone}`} aria-hidden="true">
              <Icon name={statusIcon} size={22} />
            </span>
          </div>

          <p className="safe-card__amount">{formatMoney(money?.safeToday, { withSymbol: true })}</p>
          <p className={`safe-card__status safe-card__status--${tone}`}>
            <Icon name={statusIcon} size={18} />
            <span>{status.label}</span>
          </p>
          <p className="card-note">
            {money?.allowanceLate
              ? 'Your allowance is late. Using 7 days until you update the expected date.'
              : allowance
                ? `Balance ${formatMoney(money?.balance, { withSymbol: true })}${
                    money && money.reserved > 0 ? ` minus ${formatMoney(money.reserved, { withSymbol: true })} reserved` : ''
                  }, spread over ${plural(money?.daysToNext ?? 7, 'day')} until your next allowance.`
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
              {transactions.slice(0, 5).map((tx) => (
                <li key={tx.id} className="tx-item">
                  <div className="with-icon">
                    <CategoryIcon category={tx.category} />
                    <div>
                      <p className="tx-item__name">{tx.category || 'Expense'}</p>
                      <p className="tx-item__meta">
                        {tx.note || tx.method || 'Spending'} · {tx.date}
                        {String(tx.method || '').toLowerCase() === 'momo'
                          ? ` · MoMo fee ${formatMoney(tx.momoFee || 0, { withSymbol: true })}`
                          : ''}
                      </p>
                    </div>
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

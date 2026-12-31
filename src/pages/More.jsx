import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AmountInput from '../components/AmountInput'
import Icon from '../components/Icon'
import ThemeToggle from '../components/ThemeToggle'
import { createAllowance } from '../api/allowances'
import { useAuth } from '../hooks/useAuth'
import { addDaysISO, formatDate, formatMoney, getInitials, todayISO } from '../lib/format'
export default function More() {
  const { user, setSession, signOut } = useAuth()
  const navigate = useNavigate()
  const currentAllowance = user?.allowance
  const [amount, setAmount] = useState(
    currentAllowance?.amount ? String(currentAllowance.amount / 100) : '',
  )
  const [nextExpectedOn, setNextExpectedOn] = useState(
    currentAllowance?.nextExpectedOn || addDaysISO(14),
  )
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [busy, setBusy] = useState(false)

  function updateAmount(value) {
    setAmount(value)
    setErrors((current) => ({ ...current, amount: '' }))
  }

  async function handleAllowanceSubmit(event) {
    event.preventDefault()
    setFormError('')

    const nextErrors = {}
    const value = Number(amount)

    if (!amount || !Number.isFinite(value) || value <= 0) {
      nextErrors.amount = 'Enter the allowance you received.'
    } else if (value > 100000) {
      nextErrors.amount = 'Enter GH₵ 100,000 or less.'
    }

    if (!nextExpectedOn || nextExpectedOn < todayISO()) {
      nextErrors.nextExpectedOn = 'Choose today or a later date.'
    }

    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    setBusy(true)
    const pesewas = Math.round(value * 100)
    const receivedOn = todayISO()

    try {
      const allowance = await createAllowance({
        userId: user.id,
        amount: pesewas,
        receivedOn,
        nextExpectedOn,
      })

      setSession({
        onboarded: true,
        allowance: {
          id: allowance?.id,
          amount: pesewas,
          receivedOn,
          nextExpectedOn,
        },
      })
      navigate('/', { replace: true })
    } catch (error) {
      setFormError(error.message || 'Could not save your allowance. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  function handleSignOut() {
    signOut()
    navigate('/login', { replace: true })
  }

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <p className="eyebrow">Account</p>
          <h1>More</h1>
          <p className="page-sub">Your profile, allowance, campus and session.</p>
        </div>
      </header>

      {user?.role !== 'admin' && (
        <section className="card allowance-card" aria-labelledby="allowance-title">
          <div className="card-head">
            <div>
              <p className="eyebrow">Allowance</p>
              <h2 id="allowance-title">Record your allowance</h2>
              <p>Saving a new allowance starts a fresh countdown on Home.</p>
            </div>
            <span className="card-icon" aria-hidden="true">
              <Icon name="calendar" size={22} />
            </span>
          </div>

          {currentAllowance && (
            <p className="card-note">
              Latest: {formatMoney(currentAllowance.amount, { withSymbol: true })} · next{' '}
              {formatDate(currentAllowance.nextExpectedOn)}
            </p>
          )}

          <form className="allowance-form" onSubmit={handleAllowanceSubmit} noValidate>
            {formError && (
              <p className="form-alert" role="alert">
                {formError}
              </p>
            )}

            <AmountInput
              label="Allowance amount"
              value={amount}
              onChange={updateAmount}
              error={errors.amount}
            />

            <label className="field" htmlFor="more-allowance-date">
              Next allowance date
              <input
                id="more-allowance-date"
                name="nextExpectedOn"
                type="date"
                min={todayISO()}
                value={nextExpectedOn}
                onChange={(event) => {
                  setNextExpectedOn(event.target.value)
                  setErrors((current) => ({ ...current, nextExpectedOn: '' }))
                }}
                aria-invalid={errors.nextExpectedOn ? 'true' : undefined}
                aria-describedby={
                  errors.nextExpectedOn ? 'more-allowance-error' : 'more-allowance-hint'
                }
                required
              />
              {errors.nextExpectedOn ? (
                <small id="more-allowance-error" className="field-error">
                  {errors.nextExpectedOn}
                </small>
              ) : (
                <small id="more-allowance-hint">
                  Home counts down to this date as soon as you save.
                </small>
              )}
            </label>

            <button type="submit" className="btn btn--primary" disabled={busy}>
              <Icon name="check" size={20} />
              {busy ? 'Saving…' : 'Save allowance'}
            </button>
          </form>
        </section>
      )}

      <div className="grid-2">
        <section className="card profile-card" aria-labelledby="profile-title">
          <span className="avatar avatar--xl" aria-hidden="true">
            {getInitials(user?.name)}
          </span>
          <div>
            <h2 id="profile-title">{user?.name || 'ChopMoney user'}</h2>
            <p>{user?.email || 'No email saved'}</p>
          </div>
          <span className={`badge${user?.role === 'admin' ? ' badge--warn' : ''}`}>
            {user?.role === 'admin' ? 'Admin' : 'Student'}
          </span>
          <dl className="detail-list">
            <div>
              <dt>Campus</dt>
              <dd>{user?.campus || 'Not set'}</dd>
            </div>
           
            <div>
              <dt>Currency</dt>
              <dd>Ghana cedi (GH₵)</dd>
            </div>
          </dl>
        </section>

        <section className="card" aria-labelledby="session-title">
          <h2 id="session-title">Session</h2>
          <p className="card-note">
            You are signed in on this device. Signing out clears the saved demo session.
          </p>

          {user?.role === 'admin' && (
            <Link to="/admin" className="btn btn--secondary">
              <Icon name="chart" size={20} />
              Open admin dashboard
            </Link>
          )}

          <button type="button" className="btn btn--danger" onClick={handleSignOut}>
            <Icon name="logout" size={20} />
            Sign out
          </button>

          <div className="session-note">
            <Icon name="lock" size={18} />
            <p>
              This is a course demo. Use a test password you do not use for anything else.
            </p>
          </div>
        </section>
      </div>

            <section className="card" aria-labelledby="appearance-title">
        <h2 id="appearance-title">Appearance</h2>
        <p className="card-note">
          Choose light or dark, or let the app follow your device.
        </p>
        <ThemeToggle />
      </section>
      <section className="card" aria-labelledby="about-title">
        <h2 id="about-title">About ChopMoney</h2>
        <p className="card-note">
          ChopMoney tells a Ghanaian student how many days their allowance will last and
          how much they can safely spend today. Built by CSM399 Group 44.
        </p>
      </section>
    </div>
  )
}

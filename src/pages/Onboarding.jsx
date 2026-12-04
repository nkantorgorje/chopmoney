import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import AmountInput from '../components/AmountInput'
import AuthLayout from '../components/AuthLayout'
import Icon from '../components/Icon'
import { createAllowance } from '../api/allowances'
import { patchUser } from '../api/users'
import { useAuth } from '../hooks/useAuth'
import { CAMPUSES } from '../lib/campuses'
import { addDaysISO, todayISO } from '../lib/format'

export default function Onboarding() {
  const { user, setSession } = useAuth()
  const navigate = useNavigate()
  const [amount, setAmount] = useState('')
  const [nextExpectedOn, setNextExpectedOn] = useState(addDaysISO(14))
  const [campus, setCampus] = useState(user?.campus || '')
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [busy, setBusy] = useState(false)

  function updateAmount(value) {
    setAmount(value)
    setErrors((current) => ({ ...current, amount: '' }))
  }

  async function handleSubmit(event) {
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

    if (!campus) {
      nextErrors.campus = 'Choose your campus.'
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

      // Campus is a profile detail, so a rejected patch must not undo the allowance.
      await patchUser(user.id, { campus }).catch(() => null)

      setSession({
        campus,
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

  return (
    <AuthLayout
      wide
      eyebrow="One-time setup"
      title="Set up your allowance"
      description="Tell us what came in and when the next one lands."
      asideTitle="Your allowance, made clear."
      asideText="Once this is saved, Home counts down the days and works out what is safe to spend."
      asidePoints={[
        'Enter money in cedis, not pesewas',
        'Change it any time from your account',
        'Nothing is linked to a real MoMo wallet',
      ]}
    >
      <form className="auth-form onboarding-form" onSubmit={handleSubmit}>
        {formError && (
          <p className="form-alert" role="alert">
            {formError}
          </p>
        )}

        <section className="onboarding-section" aria-labelledby="allowance-section-title">
          <div className="onboarding-section__head">
            <h3 id="allowance-section-title">Your allowance</h3>
            <p>The money you have to spend until the next payday.</p>
          </div>

          <AmountInput
            label="Allowance amount"
            value={amount}
            onChange={updateAmount}
            error={errors.amount}
          />

          <label className="field" htmlFor="next-allowance-date">
            Next allowance date
            <input
              id="next-allowance-date"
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
                errors.nextExpectedOn ? 'next-allowance-error' : 'next-allowance-hint'
              }
              required
            />
            {errors.nextExpectedOn ? (
              <small id="next-allowance-error" className="field-error">
                {errors.nextExpectedOn}
              </small>
            ) : (
              <small id="next-allowance-hint">
                We use this to count down. No money moves from here.
              </small>
            )}
          </label>
        </section>

        <section className="onboarding-section" aria-labelledby="campus-section-title">
          <div className="onboarding-section__head">
            <h3 id="campus-section-title">Your campus</h3>
            <p>This keeps campus totals useful without naming anyone.</p>
          </div>

          <label className="field" htmlFor="onboarding-campus">
            Campus
            <select
              id="onboarding-campus"
              name="campus"
              value={campus}
              onChange={(event) => {
                setCampus(event.target.value)
                setErrors((current) => ({ ...current, campus: '' }))
              }}
              required
            >
              <option value="">Choose your campus</option>
              {CAMPUSES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
            {errors.campus && <small className="field-error">{errors.campus}</small>}
          </label>

          <p className="setup-note">
            <Icon name="shield" size={18} />
            <span>
              Admins see category totals only, and only for campuses with at least five
              students.
            </span>
          </p>
        </section>

        <button type="submit" className="btn btn--primary btn--full" disabled={busy}>
          {busy ? 'Saving your allowance…' : 'Save and go home'}
        </button>

        <p className="auth-note">
          You can update your allowance, payday and campus later from your account.
        </p>
      </form>
    </AuthLayout>
  )
}

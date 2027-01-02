import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import AmountInput from '../components/AmountInput'
import AuthLayout from '../components/AuthLayout'
import Icon from '../components/Icon'
import { createAllowance } from '../api/allowances'
import { patchUser } from '../api/users'
import { useAuth } from '../hooks/useAuth'
import { CAMPUSES } from '../lib/campuses'
import { addDaysISO, formatDate, formatMoney, todayISO } from '../lib/format'

function initialCampus(value) {
  if (!value) return { campus: '', campusOther: '' }
  if (CAMPUSES.includes(value)) return { campus: value, campusOther: '' }
  return { campus: 'Other campus', campusOther: value }
}

export default function Onboarding() {
  const { user, setSession } = useAuth()
  const navigate = useNavigate()
  const panelRef = useRef(null)
  const [step, setStep] = useState(1)
  const [amount, setAmount] = useState('')
  const [nextExpectedOn, setNextExpectedOn] = useState(addDaysISO(14))
  const initial = initialCampus(user?.campus)
  const [campus, setCampus] = useState(initial.campus)
  const [campusOther, setCampusOther] = useState(initial.campusOther)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    panelRef.current?.focus()
  }, [step])

  function updateAmount(value) {
    setAmount(value)
    setErrors((current) => ({ ...current, amount: '' }))
  }

  function validateAllowance() {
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
    return Object.keys(nextErrors).length === 0
  }

  function handleContinue(event) {
    event.preventDefault()
    setFormError('')
    if (!validateAllowance()) return
    setStep(2)
  }

  function handleBack() {
    setFormError('')
    setErrors({})
    setStep(1)
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setFormError('')

    if (!campus) {
      setErrors({ campus: 'Choose your campus.' })
      return
    }

    const campusValue =
      campus === 'Other campus' ? campusOther.trim() || 'Other campus' : campus

    setBusy(true)
    const value = Number(amount)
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
      await patchUser(user.id, { campus: campusValue }).catch(() => null)

      setSession({
        campus: campusValue,
        onboarded: true,
        allowance: {
          id: allowance?.id,
          amount: pesewas,
          receivedOn,
          nextExpectedOn,
        },
      })
      try {
        sessionStorage.setItem('cm-welcome', '1')
      } catch {
        /* no storage: just skip the confetti */
      }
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
      title="Two quick steps,"
      accent="then you are in"
      description="Tell us what came in and where you study. Home does the maths from there."
    >
      <ol className="auth-steps" aria-label="Setup progress">
        <li
          className={`auth-step${step === 1 ? ' is-active' : ' is-done'}`}
          aria-current={step === 1 ? 'step' : undefined}
        >
          <span className="auth-step__dot" aria-hidden="true">
            {step > 1 ? <Icon name="check" size={14} /> : '1'}
          </span>
          Allowance
        </li>
        <li
          className={`auth-step${step === 2 ? ' is-active' : ''}`}
          aria-current={step === 2 ? 'step' : undefined}
        >
          <span className="auth-step__dot" aria-hidden="true">
            2
          </span>
          Campus
        </li>
      </ol>

      <form
        className="auth-form auth-form--setup"
        onSubmit={step === 1 ? handleContinue : handleSubmit}
        noValidate
      >
        {formError && (
          <p className="auth-alert" role="alert">
            {formError}
          </p>
        )}

        {step === 1 ? (
          <>
            <div className="auth-panel-head">
              <h2 ref={panelRef} tabIndex={-1}>
                Your allowance
              </h2>
              <p>The money you have to spend until the next payday.</p>
            </div>

            <AmountInput
              label="Allowance amount"
              value={amount}
              onChange={updateAmount}
              error={errors.amount}
            />

            <label className="auth-field" htmlFor="next-allowance-date">
              <span className="auth-field__label">Next allowance date</span>
              <input
                id="next-allowance-date"
                className="auth-input"
                name="nextExpectedOn"
                type="date"
                min={todayISO()}
                value={nextExpectedOn}
                onChange={(event) => {
                  setNextExpectedOn(event.target.value)
                  setErrors((current) => ({ ...current, nextExpectedOn: '' }))
                }}
                aria-invalid={errors.nextExpectedOn ? 'true' : undefined}
                aria-describedby={errors.nextExpectedOn ? 'next-allowance-error' : 'next-allowance-hint'}
                required
              />
              {errors.nextExpectedOn ? (
                <span id="next-allowance-error" className="auth-hint auth-hint--error">
                  {errors.nextExpectedOn}
                </span>
              ) : (
                <span id="next-allowance-hint" className="auth-hint">
                  We use this to count down. No money moves from here.
                </span>
              )}
            </label>

            <button type="submit" className="auth-submit">
              Continue
              <Icon name="arrow" size={18} />
            </button>

            <p className="auth-note">
              You can change your allowance and payday later from your account.
            </p>
          </>
        ) : (
          <>
            <div className="auth-panel-head">
              <h2 ref={panelRef} tabIndex={-1}>
                Your campus
              </h2>
              <p>This keeps campus totals useful without naming anyone.</p>
            </div>

            <div className="auth-summary">
              <span>Allowance</span>
              <strong>{formatMoney(Math.round(Number(amount) * 100), { withSymbol: true })}</strong>
              <span>Next expected on {formatDate(nextExpectedOn)}</span>
            </div>

            <label className="auth-field" htmlFor="onboarding-campus">
              <span className="auth-field__label">Campus</span>
              <span className="auth-input-wrap">
                <Icon name="building" size={18} />
                <select
                  id="onboarding-campus"
                  className="auth-select"
                  name="campus"
                  value={campus}
                  onChange={(event) => {
                    setCampus(event.target.value)
                    setErrors((current) => ({ ...current, campus: '' }))
                  }}
                  aria-invalid={errors.campus ? 'true' : undefined}
                  required
                >
                  <option value="">Choose your campus</option>
                  {CAMPUSES.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </span>
              {errors.campus && (
                <span className="auth-hint auth-hint--error">{errors.campus}</span>
              )}
            </label>

            {campus === 'Other campus' && (
              <label className="auth-field" htmlFor="onboarding-campus-other">
                <span className="auth-field__label">Campus name (optional)</span>
                <span className="auth-input-wrap">
                  <Icon name="building" size={18} />
                  <input
                    id="onboarding-campus-other"
                    className="auth-input"
                    name="campusOther"
                    type="text"
                    autoComplete="organization"
                    placeholder="Type your campus name"
                    value={campusOther}
                    onChange={(event) => setCampusOther(event.target.value)}
                    maxLength={80}
                  />
                </span>
                <span className="auth-hint">Optional. Helps keep campus totals accurate.</span>
              </label>
            )}

            <p className="auth-setup-note">
              <Icon name="shield" size={18} />
              <span>
                Admins see category totals only, and only for campuses with at least five
                students.
              </span>
            </p>

            <div className="auth-actions">
              <button type="button" className="auth-back" onClick={handleBack}>
                <Icon name="back" size={18} />
                Back
              </button>
              <button type="submit" className="auth-submit" disabled={busy}>
                {busy ? 'Saving your allowance…' : 'Save and go home'}
              </button>
            </div>

            <p className="auth-note">
              You can update your allowance, payday and campus later from your account.
            </p>
          </>
        )}
      </form>
    </AuthLayout>
  )
}

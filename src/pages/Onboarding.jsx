import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import AmountInput from '../components/AmountInput'
import AuthLayout from '../components/AuthLayout'
import Icon from '../components/Icon'
import { createAllowance } from '../api/allowances'
import { patchUser } from '../api/users'
import { useAuth } from '../hooks/useAuth'
import { CAMPUSES } from '../lib/campuses'
import { addDaysISO, todayISO } from '../lib/format'

function initialCampus(value) {
  if (!value) return { campus: '', campusOther: '' }
  if (CAMPUSES.includes(value)) return { campus: value, campusOther: '' }
  return { campus: 'Other campus', campusOther: value }
}

function FieldError({ id, children }) {
  if (!children) return null
  return (
    <span id={id} className="auth-hint auth-hint--error">
      <Icon name="alert" size={16} />
      {children}
    </span>
  )
}

export default function Onboarding() {
  const { user, setSession } = useAuth()
  const navigate = useNavigate()
  const panelRef = useRef(null)
  const [step, setStep] = useState(1)
  const [name, setName] = useState(user?.name || '')
  const initial = initialCampus(user?.campus)
  const [campus, setCampus] = useState(initial.campus)
  const [campusOther, setCampusOther] = useState(initial.campusOther)
  const [amount, setAmount] = useState('')
  const [receivedOn, setReceivedOn] = useState(todayISO())
  const [nextExpectedOn, setNextExpectedOn] = useState(addDaysISO(14))
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    panelRef.current?.focus()
  }, [step])

  function clear(field) {
    setErrors((current) => ({ ...current, [field]: '' }))
  }

  function focusFirstError(nextErrors) {
    window.setTimeout(() => {
      document.querySelector('.auth-field.is-invalid input, .auth-field.is-invalid select')?.focus()
    }, 0)
    return Object.keys(nextErrors).length === 0
  }

  function validateProfile() {
    const nextErrors = {}
    if (!name.trim()) nextErrors.name = 'Tell us what to call you.'
    if (!campus) nextErrors.campus = 'Choose your campus.'
    setErrors(nextErrors)
    return focusFirstError(nextErrors)
  }

  function validateAllowance() {
    const nextErrors = {}
    const value = Number(amount)
    const today = todayISO()

    if (!amount || !Number.isFinite(value) || value <= 0) {
      nextErrors.amount = 'Enter the allowance you received.'
    } else if (value > 100000) {
      nextErrors.amount = 'Enter GH₵ 100,000 or less.'
    }

    if (!receivedOn || receivedOn > today) {
      nextErrors.receivedOn = 'Choose today or an earlier date.'
    }

    if (!nextExpectedOn || nextExpectedOn < today) {
      nextErrors.nextExpectedOn = 'Choose today or a later date.'
    } else if (receivedOn && nextExpectedOn <= receivedOn) {
      nextErrors.nextExpectedOn = 'This must be after the day you received it.'
    }

    setErrors(nextErrors)
    return focusFirstError(nextErrors)
  }

  function handleContinue(event) {
    event.preventDefault()
    setFormError('')
    if (validateProfile()) setStep(2)
  }

  function handleBack() {
    setFormError('')
    setErrors({})
    setStep(1)
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setFormError('')
    if (!validateAllowance()) return

    const campusValue =
      campus === 'Other campus' ? campusOther.trim() || 'Other campus' : campus
    const pesewas = Math.round(Number(amount) * 100)

    setBusy(true)
    try {
      const allowance = await createAllowance({
        userId: user.id,
        amount: pesewas,
        receivedOn,
        nextExpectedOn,
      })

      // Profile details must not undo a saved allowance if the patch is rejected.
      await patchUser(user.id, { name: name.trim(), campus: campusValue }).catch(() => null)

      setSession({
        name: name.trim(),
        campus: campusValue,
        onboarded: true,
        allowance: { id: allowance?.id, amount: pesewas, receivedOn, nextExpectedOn },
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
      title={step === 1 ? 'About you' : 'Your allowance'}
      description={
        step === 1
          ? 'Two quick questions so we can greet you properly.'
          : 'Home does the maths from these three details.'
      }
    >
      <ol className="auth-steps" aria-label="Setup progress">
        <li
          className={`auth-step${step === 1 ? ' is-active' : ' is-done'}`}
          aria-current={step === 1 ? 'step' : undefined}
        >
          1. About you
        </li>
        <li
          className={`auth-step${step === 2 ? ' is-active' : ''}`}
          aria-current={step === 2 ? 'step' : undefined}
        >
          2. Allowance
        </li>
      </ol>

      <div className="auth-setup-icon" aria-hidden="true">
        <Icon name={step === 1 ? 'user' : 'receipt'} size={28} />
      </div>
      <h2 ref={panelRef} tabIndex={-1} className="sr-only">
        {step === 1 ? 'About you' : 'Your allowance'}
      </h2>

      <form
        className="auth-form"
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
            <div className={`auth-field${errors.name ? ' is-invalid' : ''}`}>
              <label className="auth-field__label" htmlFor="setup-name">
                What should we call you?
              </label>
              <span className="auth-input-wrap">
                <input
                  id="setup-name"
                  className="auth-input"
                  name="name"
                  type="text"
                  autoComplete="name"
                  placeholder="Ama Mensah"
                  value={name}
                  onChange={(event) => {
                    setName(event.target.value)
                    clear('name')
                  }}
                  maxLength={80}
                  aria-invalid={errors.name ? 'true' : undefined}
                />
              </span>
              <FieldError id="setup-name-error">{errors.name}</FieldError>
            </div>

            <div className={`auth-field${errors.campus ? ' is-invalid' : ''}`}>
              <label className="auth-field__label" htmlFor="setup-campus">
                Your campus
              </label>
              <span className="auth-input-wrap">
                <select
                  id="setup-campus"
                  className="auth-select"
                  name="campus"
                  value={campus}
                  onChange={(event) => {
                    setCampus(event.target.value)
                    clear('campus')
                  }}
                  aria-invalid={errors.campus ? 'true' : undefined}
                >
                  <option value="">Choose your campus</option>
                  {CAMPUSES.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </span>
              <FieldError id="setup-campus-error">{errors.campus}</FieldError>
              {!errors.campus && (
                <span className="auth-hint">Only used for anonymous campus totals.</span>
              )}
            </div>

            {campus === 'Other campus' && (
              <div className="auth-field">
                <label className="auth-field__label" htmlFor="setup-campus-other">
                  Campus name (optional)
                </label>
                <span className="auth-input-wrap">
                  <input
                    id="setup-campus-other"
                    className="auth-input"
                    name="campusOther"
                    type="text"
                    autoComplete="organization"
                    value={campusOther}
                    onChange={(event) => setCampusOther(event.target.value)}
                    maxLength={80}
                  />
                </span>
              </div>
            )}

            <button type="submit" className="auth-submit">
              Continue
            </button>
          </>
        ) : (
          <>
            <div className={errors.amount ? 'auth-field is-invalid' : 'auth-field'}>
              <AmountInput
                label="How much did you receive?"
                value={amount}
                onChange={(value) => {
                  setAmount(value)
                  clear('amount')
                }}
                error={errors.amount}
              />
            </div>

            <div className={`auth-field${errors.receivedOn ? ' is-invalid' : ''}`}>
              <label className="auth-field__label" htmlFor="setup-received">
                Day you received it
              </label>
              <span className="auth-input-wrap">
                <input
                  id="setup-received"
                  className="auth-input"
                  name="receivedOn"
                  type="date"
                  max={todayISO()}
                  value={receivedOn}
                  onChange={(event) => {
                    setReceivedOn(event.target.value)
                    clear('receivedOn')
                  }}
                  aria-invalid={errors.receivedOn ? 'true' : undefined}
                />
              </span>
              <FieldError id="setup-received-error">{errors.receivedOn}</FieldError>
            </div>

            <div className={`auth-field${errors.nextExpectedOn ? ' is-invalid' : ''}`}>
              <label className="auth-field__label" htmlFor="setup-next">
                Day you expect the next one
              </label>
              <span className="auth-input-wrap">
                <input
                  id="setup-next"
                  className="auth-input"
                  name="nextExpectedOn"
                  type="date"
                  min={todayISO()}
                  value={nextExpectedOn}
                  onChange={(event) => {
                    setNextExpectedOn(event.target.value)
                    clear('nextExpectedOn')
                  }}
                  aria-invalid={errors.nextExpectedOn ? 'true' : undefined}
                />
              </span>
              <FieldError id="setup-next-error">{errors.nextExpectedOn}</FieldError>
              {!errors.nextExpectedOn && (
                <span className="auth-hint">We count down to this day. No money moves.</span>
              )}
            </div>

            <div className="auth-actions">
              <button type="button" className="auth-back" onClick={handleBack}>
                <Icon name="back" size={18} />
                Back
              </button>
              <button type="submit" className="auth-submit" disabled={busy}>
                {busy ? 'Saving…' : 'Save and go home'}
              </button>
            </div>
          </>
        )}
      </form>
    </AuthLayout>
  )
}

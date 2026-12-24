import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AuthLayout from '../components/AuthLayout'
import Icon from '../components/Icon'
import { useAuth } from '../hooks/useAuth'
import { CAMPUSES } from '../lib/campuses'

export default function Signup() {
  const { signUp } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({
    name: '',
    email: '',
    campus: '',
    campusOther: '',
    password: '',
    confirm: '',
  })
  const [remember, setRemember] = useState(true)
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    if (form.password.length < 6) {
      setError('Use at least 6 characters for your password.')
      return
    }

    if (form.password !== form.confirm) {
      setError('The two passwords do not match.')
      return
    }

    setBusy(true)
    const campus =
      form.campus === 'Other campus'
        ? form.campusOther.trim() || 'Other campus'
        : form.campus

    try {
      await signUp(
        {
          name: form.name.trim(),
          email: form.email.trim(),
          campus,
          password: form.password,
        },
        { remember },
      )
      navigate('/onboarding', { replace: true })
    } catch (signUpError) {
      setError(signUpError.message || 'Could not create your account. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthLayout
      eyebrow="New account"
      title="Create your"
      accent="ChopMoney account"
      description="Start with your allowance. It takes about two minutes."
    >
      <form className="auth-form" onSubmit={handleSubmit}>
        {error && (
          <p className="auth-alert" role="alert">
            {error}
          </p>
        )}

        <label className="auth-field" htmlFor="signup-name">
          <span className="auth-field__label">Full name</span>
          <span className="auth-input-wrap">
            <Icon name="user" size={18} />
            <input
              id="signup-name"
              className="auth-input"
              name="name"
              type="text"
              autoComplete="name"
              placeholder="Ama Mensah"
              value={form.name}
              onChange={(event) => update('name', event.target.value)}
              required
            />
          </span>
        </label>

        <label className="auth-field" htmlFor="signup-email">
          <span className="auth-field__label">Email address</span>
          <span className="auth-input-wrap">
            <Icon name="mail" size={18} />
            <input
              id="signup-email"
              className="auth-input"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={(event) => update('email', event.target.value)}
              required
            />
          </span>
        </label>

        <label className="auth-field" htmlFor="signup-campus">
          <span className="auth-field__label">Campus</span>
          <span className="auth-input-wrap">
            <Icon name="building" size={18} />
            <select
              id="signup-campus"
              className="auth-select"
              name="campus"
              value={form.campus}
              onChange={(event) => update('campus', event.target.value)}
              required
            >
              <option value="">Choose your campus</option>
              {CAMPUSES.map((campus) => (
                <option key={campus} value={campus}>
                  {campus}
                </option>
              ))}
            </select>
          </span>
        </label>

        {form.campus === 'Other campus' && (
          <label className="auth-field" htmlFor="signup-campus-other">
            <span className="auth-field__label">Campus name (optional)</span>
            <span className="auth-input-wrap">
              <Icon name="building" size={18} />
              <input
                id="signup-campus-other"
                className="auth-input"
                name="campusOther"
                type="text"
                autoComplete="organization"
                placeholder="Type your campus name"
                value={form.campusOther}
                onChange={(event) => update('campusOther', event.target.value)}
                maxLength={80}
              />
            </span>
            <span className="auth-hint">Optional. Helps keep campus totals accurate.</span>
          </label>
        )}

        <label className="auth-field" htmlFor="signup-password">
          <span className="auth-field__label">Password</span>
          <span className="auth-input-wrap">
            <Icon name="lock" size={18} />
            <input
              id="signup-password"
              className="auth-input auth-input--secret"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              placeholder="At least 6 characters"
              value={form.password}
              onChange={(event) => update('password', event.target.value)}
              minLength={6}
              required
            />
            <button
              type="button"
              className="auth-reveal"
              onClick={() => setShowPassword((value) => !value)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              aria-pressed={showPassword}
            >
              <Icon name={showPassword ? 'eyeOff' : 'eye'} size={20} />
            </button>
          </span>
          <span className="auth-hint">Do not reuse a real password. This demo is for coursework.</span>
        </label>

        <label className="auth-field" htmlFor="signup-confirm">
          <span className="auth-field__label">Confirm password</span>
          <span className="auth-input-wrap">
            <Icon name="lock" size={18} />
            <input
              id="signup-confirm"
              className="auth-input auth-input--secret"
              name="confirm"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              placeholder="Type it again"
              value={form.confirm}
              onChange={(event) => update('confirm', event.target.value)}
              required
            />
          </span>
        </label>

        <label className="auth-check">
          <input
            type="checkbox"
            checked={remember}
            onChange={(event) => setRemember(event.target.checked)}
          />
          Keep me signed in on this device
        </label>

        <button type="submit" className="auth-submit" disabled={busy}>
          {busy ? 'Creating account…' : 'Create account'}
          {!busy && <Icon name="arrow" size={18} />}
        </button>
      </form>

      <p className="auth-switch">
        Already have an account? <Link to="/login">Sign in</Link>
      </p>
      <p className="auth-note">
        No bank or MoMo linking. Your campus totals stay anonymous.
      </p>
    </AuthLayout>
  )
}

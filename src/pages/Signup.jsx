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
    password: '',
    confirm: '',
  })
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
    try {
      await signUp({
        name: form.name.trim(),
        email: form.email.trim(),
        campus: form.campus,
        password: form.password,
      })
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
      title="Create your account"
      description="Start with your allowance. It takes about two minutes."
      asideTitle="Small choices, calmer weeks."
      asideText="ChopMoney turns your allowance into a daily number you can actually use."
      asidePoints={[
        'No bank or MoMo linking needed',
        'Your campus total stays anonymous',
        'Group money stays separate from yours',
      ]}
    >
      <form className="auth-form" onSubmit={handleSubmit}>
        {error && (
          <p className="form-alert" role="alert">
            {error}
          </p>
        )}

        <label className="field" htmlFor="signup-name">
          Full name
          <input
            id="signup-name"
            name="name"
            type="text"
            autoComplete="name"
            placeholder="Ama Mensah"
            value={form.name}
            onChange={(event) => update('name', event.target.value)}
            required
          />
        </label>

        <label className="field" htmlFor="signup-email">
          Email address
          <input
            id="signup-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={form.email}
            onChange={(event) => update('email', event.target.value)}
            required
          />
        </label>

        <label className="field" htmlFor="signup-campus">
          Campus
          <select
            id="signup-campus"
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
        </label>

        <label className="field" htmlFor="signup-password">
          Password
          <span className="password-field">
            <input
              id="signup-password"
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
              className="password-toggle"
              onClick={() => setShowPassword((value) => !value)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              <Icon name={showPassword ? 'eyeOff' : 'eye'} size={20} />
            </button>
          </span>
          <small>Do not reuse a real password. This demo is for coursework only.</small>
        </label>

        <label className="field" htmlFor="signup-confirm">
          Confirm password
          <input
            id="signup-confirm"
            name="confirm"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            placeholder="Type it again"
            value={form.confirm}
            onChange={(event) => update('confirm', event.target.value)}
            required
          />
        </label>

        <button type="submit" className="btn btn--primary btn--full" disabled={busy}>
          {busy ? 'Creating account…' : 'Create account'}
        </button>
      </form>

      <p className="auth-switch">
        Already have an account? <Link to="/login">Sign in</Link>
      </p>
    </AuthLayout>
  )
}

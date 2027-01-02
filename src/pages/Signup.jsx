import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AuthLayout from '../components/AuthLayout'
import Icon from '../components/Icon'
import { useAuth } from '../hooks/useAuth'
import { isPasswordAcceptable, passwordChecks, passwordStrength } from '../lib/password'

export default function Signup() {
  const { signUp } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const checks = passwordChecks(password)
  const strength = passwordStrength(password)
  const emailError = submitted && !email.trim() ? 'Enter your email address.' : ''
  const passwordError = submitted && !isPasswordAcceptable(password) ? 'Your password needs to meet every rule below.' : ''

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSubmitted(true)
    if (!email.trim() || !isPasswordAcceptable(password)) {
      document.querySelector('.auth-field.is-invalid input')?.focus()
      return
    }

    setBusy(true)
    try {
      await signUp({ email: email.trim(), password, remember: true })
      navigate('/onboarding', { replace: true })
    } catch (signUpError) {
      setError(signUpError.message || 'Could not create your account. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthLayout title="Create your account" description="Just an email and a password. You set up the rest next.">
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        {error && (
          <p className="auth-alert" role="alert">
            {error}
          </p>
        )}

        <div className={`auth-field${emailError ? ' is-invalid' : ''}`}>
          <label className="auth-field__label" htmlFor="signup-email">
            Email
          </label>
          <span className="auth-input-wrap">
            <input
              id="signup-email"
              className="auth-input"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              aria-invalid={emailError ? 'true' : undefined}
              aria-describedby={emailError ? 'signup-email-error' : undefined}
            />
          </span>
          {emailError && (
            <span id="signup-email-error" className="auth-hint auth-hint--error">
              <Icon name="alert" size={16} />
              {emailError}
            </span>
          )}
        </div>

        <div className={`auth-field${passwordError ? ' is-invalid' : ''}`}>
          <label className="auth-field__label" htmlFor="signup-password">
            Password
          </label>
          <span className="auth-input-wrap">
            <input
              id="signup-password"
              className="auth-input"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              aria-invalid={passwordError ? 'true' : undefined}
              aria-describedby="signup-rules"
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
          {passwordError && (
            <span className="auth-hint auth-hint--error">
              <Icon name="alert" size={16} />
              {passwordError}
            </span>
          )}
        </div>

        <div id="signup-rules" aria-live="polite">
          <ul className="auth-rules">
            {checks.map((rule) => (
              <li key={rule.id} className={`auth-rule${rule.met ? ' is-met' : ''}`}>
                <span className="auth-rule__dot" aria-hidden="true">
                  <Icon name="check" size={12} />
                </span>
                <span className="auth-rule__text">{rule.label}</span>
                <span className="sr-only">{rule.met ? ' (done)' : ' (not yet)'}</span>
              </li>
            ))}
          </ul>
        </div>

        {password && (
          <div className="auth-meter" data-level={strength.level}>
            <span className="auth-meter__bars" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            <span className="auth-meter__label">{strength.label}</span>
          </div>
        )}

        <button type="submit" className="auth-submit" disabled={busy}>
          {busy ? 'Creating account…' : 'Create account'}
        </button>
      </form>

      <p className="auth-switch">
        Already have an account? <Link to="/login">Sign in</Link>
      </p>
    </AuthLayout>
  )
}

import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import AuthLayout from '../components/AuthLayout'
import Icon from '../components/Icon'
import { useAuth } from '../hooks/useAuth'

export default function Login() {
  const { signIn } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const emailError = submitted && !email.trim() ? 'Enter your email address.' : ''
  const passwordError = submitted && !password ? 'Enter your password.' : ''

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSubmitted(true)
    if (!email.trim() || !password) {
      document.querySelector('.auth-field.is-invalid input')?.focus()
      return
    }
    setBusy(true)

    try {
      const account = await signIn(email.trim(), password, { remember: true })
      const defaultPath =
        account.role === 'admin' ? '/admin' : account.onboarded ? '/' : '/onboarding'
      const from = location.state?.from
      const next = from && from !== '/login' ? from : defaultPath
      navigate(next, { replace: true })
    } catch (signInError) {
      setError(signInError.message || 'Could not sign in. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthLayout title="Sign in" description="Welcome back.">
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        {error && (
          <p className="auth-alert" role="alert">
            {error}
          </p>
        )}

        <div className={`auth-field${emailError ? ' is-invalid' : ''}`}>
          <label className="auth-field__label" htmlFor="login-email">
            Email
          </label>
          <span className="auth-input-wrap">
            <input
              id="login-email"
              className="auth-input"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              aria-invalid={emailError ? 'true' : undefined}
              aria-describedby={emailError ? 'login-email-error' : undefined}
            />
          </span>
          {emailError && (
            <span id="login-email-error" className="auth-hint auth-hint--error">
              <Icon name="alert" size={16} />
              {emailError}
            </span>
          )}
        </div>

        <div className={`auth-field${passwordError ? ' is-invalid' : ''}`}>
          <label className="auth-field__label" htmlFor="login-password">
            Password
          </label>
          <span className="auth-input-wrap">
            <input
              id="login-password"
              className="auth-input"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              aria-invalid={passwordError ? 'true' : undefined}
              aria-describedby={passwordError ? 'login-password-error' : undefined}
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
            <span id="login-password-error" className="auth-hint auth-hint--error">
              <Icon name="alert" size={16} />
              {passwordError}
            </span>
          )}
        </div>

        <button type="submit" className="auth-submit" disabled={busy}>
          {busy ? 'Signing in…' : 'Sign in'}
        </button>
      </form>

      <p className="auth-switch">
        New to ChopMoney? <Link to="/signup">Create an account</Link>
      </p>
    </AuthLayout>
  )
}

import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import AuthLayout from '../components/AuthLayout'
import Icon from '../components/Icon'
import { useAuth } from '../hooks/useAuth'

const RESET_NOTICE =
  'Password reset is not part of this demo. Create a new account if you are locked out.'
const SOCIAL_NOTICE =
  'Google and Apple sign-in are not available in this demo. Use your email and password.'

export default function Login() {
  const { signIn } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(true)
  const [showPassword, setShowPassword] = useState(false)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setNotice('')
    setBusy(true)

    try {
      const account = await signIn(email.trim(), password, { remember })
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
    <AuthLayout
      eyebrow="Welcome back"
      title="Sign in,"
      accent="stay in control"
      description="Pick up your allowance countdown, spending and savings exactly where you left them."
    >
      <form className="auth-form" onSubmit={handleSubmit}>
        {error && (
          <p className="auth-alert" role="alert">
            {error}
          </p>
        )}

        <label className="auth-field" htmlFor="login-email">
          <span className="auth-field__label">Email address</span>
          <span className="auth-input-wrap">
            <Icon name="mail" size={18} />
            <input
              id="login-email"
              className="auth-input"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </span>
        </label>

        <label className="auth-field" htmlFor="login-password">
          <span className="auth-field__label">Password</span>
          <span className="auth-input-wrap">
            <Icon name="lock" size={18} />
            <input
              id="login-password"
              className="auth-input auth-input--secret"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="Your password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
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
        </label>

        <div className="auth-row">
          <label className="auth-check">
            <input
              type="checkbox"
              checked={remember}
              onChange={(event) => setRemember(event.target.checked)}
            />
            Remember me
          </label>
          <button type="button" className="auth-link" onClick={() => setNotice(RESET_NOTICE)}>
            Forgot password?
          </button>
        </div>

        <button type="submit" className="auth-submit" disabled={busy}>
          {busy ? 'Signing in…' : 'Sign in'}
          {!busy && <Icon name="arrow" size={18} />}
        </button>
      </form>

      <div className="auth-divider">
        <span>or continue with</span>
      </div>

      <div className="auth-social">
        <button
          type="button"
          className="auth-social__btn"
          onClick={() => setNotice(SOCIAL_NOTICE)}
        >
          <Icon name="google" size={18} />
          Google
        </button>
        <button
          type="button"
          className="auth-social__btn"
          onClick={() => setNotice(SOCIAL_NOTICE)}
        >
          <Icon name="apple" size={18} />
          Apple
        </button>
      </div>

      {notice && (
        <p className="auth-hint" role="status">
          {notice}
        </p>
      )}

      <p className="auth-switch">
        New to ChopMoney? <Link to="/signup">Create an account</Link>
      </p>
      <p className="auth-note">
        This is a course demo. Use a test password you do not use anywhere else.
      </p>
    </AuthLayout>
  )
}

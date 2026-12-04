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
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setBusy(true)

    try {
      const account = await signIn(email.trim(), password)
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
      title="Sign in"
      description="Use your ChopMoney account to pick up where you left off."
      asideTitle="Know where your allowance goes."
      asideText="A clear countdown, an honest daily limit and savings that actually happen."
      asidePoints={[
        'Days until broke, at a glance',
        'Safe-to-spend for today',
        'Susu and shared bills with friends',
      ]}
    >
      <form className="auth-form" onSubmit={handleSubmit}>
        {error && (
          <p className="form-alert" role="alert">
            {error}
          </p>
        )}

        <label className="field" htmlFor="login-email">
          Email address
          <input
            id="login-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </label>

        <label className="field" htmlFor="login-password">
          Password
          <span className="password-field">
            <input
              id="login-password"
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
              className="password-toggle"
              onClick={() => setShowPassword((value) => !value)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              <Icon name={showPassword ? 'eyeOff' : 'eye'} size={20} />
            </button>
          </span>
        </label>

        <button type="submit" className="btn btn--primary btn--full" disabled={busy}>
          {busy ? 'Signing in…' : 'Sign in'}
        </button>
      </form>

      <p className="auth-switch">
        New to ChopMoney? <Link to="/signup">Create an account</Link>
      </p>
      <p className="auth-note">
        This is a course demo. Use a test password you do not use anywhere else.
      </p>
    </AuthLayout>
  )
}

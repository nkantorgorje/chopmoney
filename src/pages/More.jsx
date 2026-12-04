import { Link, useNavigate } from 'react-router-dom'
import Icon from '../components/Icon'
import { useAuth } from '../hooks/useAuth'
import { getInitials } from '../lib/format'

export default function More() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()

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
          <p className="page-sub">Your profile, campus and session.</p>
        </div>
      </header>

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
              <dt>Appearance</dt>
              <dd>Follows this device</dd>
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

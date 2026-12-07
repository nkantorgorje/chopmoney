import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import BottomTabBar from './BottomTabBar'
import Brand from './Brand'
import ErrorBoundary from './ErrorBoundary'
import SideNav from './SideNav'
import { useAuth } from '../hooks/useAuth'
import { activeNavItem, navItemsForRole } from '../lib/navigation'
import { getInitials } from '../lib/format'
import './AppShell.css'

export default function AppShell() {
  const { user, signOut } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const items = navItemsForRole(user?.role)
  const current = activeNavItem(items, location.pathname)
  const homePath = user?.role === 'admin' ? '/admin' : '/'

  function handleSignOut() {
    signOut()
    navigate('/login', { replace: true })
  }

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>

      <header className="app-header">
        <div className="app-header__inner">
          <Link to={homePath} className="app-header__brand" aria-label="ChopMoney home">
            <Brand />
          </Link>

          <div className="app-header__right">
            <span className="app-header__section">{current?.label || 'ChopMoney'}</span>
            <NavLink to="/more" className="avatar app-header__avatar" aria-label="Account">
              {getInitials(user?.name)}
            </NavLink>
          </div>
        </div>
      </header>

      <div className="app-body">
        <SideNav items={items} user={user} onSignOut={handleSignOut} />

        <main id="main-content" className="app-main" tabIndex={-1}>
          <div className="app-main__inner">
            <ErrorBoundary resetKey={location.pathname}>
              <Outlet />
            </ErrorBoundary>
          </div>
        </main>
      </div>

      <BottomTabBar items={items} />
    </div>
  )
}

import { useEffect, useRef, useState } from 'react'
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom'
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
  const [accountOpen, setAccountOpen] = useState(false)
  const accountRef = useRef(null)

  useEffect(() => {
    if (!accountOpen) return undefined

    function onPointerDown(event) {
      if (!accountRef.current?.contains(event.target)) setAccountOpen(false)
    }
    function onKeyDown(event) {
      if (event.key === 'Escape') {
        setAccountOpen(false)
        accountRef.current?.querySelector('button')?.focus()
      }
    }

    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [accountOpen])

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
            <div className="account-menu" ref={accountRef}>
              <button
                type="button"
                className="avatar app-header__avatar"
                aria-label="Account menu"
                aria-haspopup="dialog"
                aria-expanded={accountOpen}
                aria-controls="account-menu-panel"
                onClick={() => setAccountOpen((open) => !open)}
              >
                {getInitials(user?.name)}
              </button>
              {accountOpen && (
                <div className="account-menu__panel" id="account-menu-panel" role="dialog" aria-label="Account info">
                  <p className="account-menu__name">{user?.name || 'ChopMoney user'}</p>
                  <p className="account-menu__meta">{user?.email || 'No email saved'}</p>
                  <p className="account-menu__meta">{user?.campus || 'Campus not set'}</p>
                  <div className="account-menu__actions">
                    <Link to="/more" className="btn btn--secondary account-menu__link" onClick={() => setAccountOpen(false)}>
                      Account page
                    </Link>
                    <button type="button" className="btn btn--danger account-menu__signout" onClick={handleSignOut}>
                      Sign out
                    </button>
                  </div>
                </div>
              )}
            </div>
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

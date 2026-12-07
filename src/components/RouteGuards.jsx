import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

function nextPathFor(user) {
  if (user?.role === 'admin') return '/admin'
  return user?.onboarded ? '/' : '/onboarding'
}

export function RequireAuth({ children }) {
  const { user } = useAuth()
  const location = useLocation()

  if (!user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: `${location.pathname}${location.search}` }}
      />
    )
  }

  return children || <Outlet />
}

export function PublicOnly({ children }) {
  const { user } = useAuth()

  if (user) return <Navigate to={nextPathFor(user)} replace />
  return children || <Outlet />
}

export function RequireAdmin({ children }) {
  const { user } = useAuth()

  if (user?.role !== 'admin') return <Navigate to={nextPathFor(user)} replace />
  return children || <Outlet />
}

export function RequireStudent({ children }) {
  const { user } = useAuth()

  if (user?.role === 'admin') return <Navigate to="/admin" replace />
  return children || <Outlet />
}

export function RequireOnboarded({ children }) {
  const { user } = useAuth()

  if (user?.role !== 'admin' && !user?.onboarded) {
    return <Navigate to="/onboarding" replace />
  }

  return children || <Outlet />
}

export function OnboardingOnly({ children }) {
  const { user } = useAuth()

  if (user?.role === 'admin') return <Navigate to="/admin" replace />
  if (user?.onboarded) return <Navigate to="/" replace />
  return children || <Outlet />
}

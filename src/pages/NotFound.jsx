import { Link } from 'react-router-dom'
import Brand from '../components/Brand'
import { useAuth } from '../hooks/useAuth'

export default function NotFound() {
  const { user } = useAuth()
  const home = !user ? '/login' : user.role === 'admin' ? '/admin' : '/'

  return (
    <main className="not-found">
      <Brand />
      <p className="not-found__code">404</p>
      <h1>Page not found</h1>
      <p>The link may be old, or the page may have moved.</p>
      <Link to={home} className="btn btn--primary">
        {user ? 'Go to home' : 'Go to sign in'}
      </Link>
    </main>
  )
}

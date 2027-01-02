import Brand from './Brand'
import './AuthLayout.css'

// Calm two-part screen: a quiet green panel on the left (desktop only) and the
// form on the right. One gentle animation, the ring drawing itself.
export default function AuthLayout({ title, description, children }) {
  return (
    <div className="auth-layout">
      <aside className="auth-side" aria-hidden="true">
        <Brand size="lg" />
        <p className="auth-side__line">Know exactly how far your allowance goes.</p>
        <div className="auth-side__ring">
          <svg viewBox="0 0 120 120">
            <circle className="auth-side__track" cx="60" cy="60" r="52" />
            <circle className="auth-side__bar" cx="60" cy="60" r="52" />
          </svg>
          <div className="auth-side__label">
            <strong>14</strong>
            <span>days left</span>
          </div>
        </div>
      </aside>

      <main className="auth-main">
        <div className="auth-card">
          <div className="auth-card__brand">
            <Brand size="lg" />
          </div>

          <header className="auth-card__head">
            <h1>{title}</h1>
            {description && <p>{description}</p>}
          </header>

          {children}
        </div>

        <p className="auth-legal">Course demo, CSM399 Group 44. Please do not use a real password.</p>
      </main>
    </div>
  )
}

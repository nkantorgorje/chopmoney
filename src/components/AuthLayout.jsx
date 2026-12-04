import Brand from './Brand'
import Icon from './Icon'
import './AuthLayout.css'

export default function AuthLayout({
  eyebrow,
  title,
  accent,
  description,
  wide = false,
  children,
}) {
  return (
    <div className="auth-layout">
      <div className="auth-aura" aria-hidden="true">
        <span className="auth-aura__ribbon auth-aura__ribbon--gold" />
        <span className="auth-aura__ribbon auth-aura__ribbon--jade" />
        <span className="auth-aura__ribbon auth-aura__ribbon--deep" />
      </div>

      <main className="auth-main">
        <div className={`auth-card${wide ? ' auth-card--wide' : ''}`}>
          <div className="auth-card__brand">
            <Brand />
          </div>

          <header className="auth-card__head">
            {eyebrow && <p className="auth-card__eyebrow">{eyebrow}</p>}
            <h1>
              {title}
              {accent && <span className="auth-card__accent"> {accent}</span>}
            </h1>
            {description && <p className="auth-card__description">{description}</p>}
          </header>

          {children}
        </div>

        <p className="auth-legal">
          <Icon name="shield" size={14} />
          CSM399 Group 44 · Demo project
        </p>
      </main>
    </div>
  )
}

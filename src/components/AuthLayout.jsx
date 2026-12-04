import Brand from './Brand'
import Icon from './Icon'
import './AuthLayout.css'

export default function AuthLayout({
  eyebrow = 'ChopMoney',
  title,
  description,
  asideTitle,
  asideText,
  asidePoints = [],
  wide = false,
  children,
}) {
  return (
    <div className="auth-layout">
      <aside className="auth-aside">
        <div className="auth-aside__brand">
          <Brand />
        </div>

        <div className="auth-aside__copy">
          <p className="eyebrow eyebrow--light">{eyebrow}</p>
          <p className="auth-aside__title">{asideTitle}</p>
          <p>{asideText}</p>
          {asidePoints.length > 0 && (
            <ul className="auth-aside__points">
              {asidePoints.map((point) => (
                <li key={point}>
                  <Icon name="check" size={18} />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <p className="auth-aside__foot">
          <Icon name="shield" size={16} />
          CSM399 Group 44 · Demo project
        </p>

        <span className="auth-aside__ring" aria-hidden="true" />
      </aside>

      <main className="auth-main">
        <div className={`auth-card${wide ? ' auth-card--wide' : ''}`}>
          <div className="auth-card__brand">
            <Brand />
          </div>
          <div className="auth-card__head">
            <h1>{title}</h1>
            <p>{description}</p>
          </div>
          {children}
        </div>
      </main>
    </div>
  )
}

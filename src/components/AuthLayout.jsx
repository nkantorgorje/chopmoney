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

      <aside className="auth-showcase" aria-hidden="true">
        <div className="auth-showcase__copy">
          <p className="auth-showcase__tag">Made for students in Ghana</p>
          <p className="auth-showcase__title">
            Know exactly how far your <span>allowance</span> goes.
          </p>
          <p className="auth-showcase__sub">
            Days left, a safe amount for today, and MoMo fees worked out before you send.
          </p>
        </div>

        <div className="auth-showcase__stage">
          <div className="showcase-card">
            <div className="showcase-card__top">
              <span>Days until broke</span>
              <span className="showcase-card__badge">On track</span>
            </div>
            <div className="showcase-card__body">
              <div className="showcase-ring">
                <svg viewBox="0 0 120 120">
                  <defs>
                    <linearGradient id="showcase-grad" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#ffe08a" />
                      <stop offset="100%" stopColor="#e0a526" />
                    </linearGradient>
                  </defs>
                  <circle className="showcase-ring__track" cx="60" cy="60" r="54" />
                  <circle className="showcase-ring__bar" cx="60" cy="60" r="54" />
                </svg>
                <div className="showcase-ring__label">
                  <strong className="showcase-ring__num" />
                  <small>days left</small>
                </div>
              </div>
              <div className="showcase-card__facts">
                <p>Safe to spend today</p>
                <strong>GH₵ 35.71</strong>
                <div className="showcase-bars">
                  <i style={{ '--h': '46%' }} />
                  <i style={{ '--h': '72%' }} />
                  <i style={{ '--h': '38%' }} />
                  <i style={{ '--h': '88%' }} />
                  <i style={{ '--h': '58%' }} />
                  <i style={{ '--h': '30%' }} />
                  <i style={{ '--h': '64%' }} />
                </div>
              </div>
            </div>
          </div>

          <div className="showcase-chip showcase-chip--a">
            <span>🍲</span> Waakye <b>−GH₵ 15.00</b>
          </div>
          <div className="showcase-chip showcase-chip--b">
            <span>📱</span> MoMo fee <b>GH₵ 0.75</b>
          </div>
          <div className="showcase-chip showcase-chip--c">
            <span>🚌</span> Trotro <b>−GH₵ 6.00</b>
          </div>
          <span className="showcase-coin showcase-coin--1">₵</span>
          <span className="showcase-coin showcase-coin--2">₵</span>
          <span className="showcase-coin showcase-coin--3">₵</span>
        </div>

        <div className="auth-showcase__stripe" />
      </aside>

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

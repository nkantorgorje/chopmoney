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
            <span className="showcase-chip__img showcase-chip__img--food">
              <svg viewBox="0 0 48 48">
                <ellipse cx="24" cy="38" rx="19" ry="5" fill="rgba(0,0,0,.25)" />
                <path d="M5 26h38c0 9-8 14-19 14S5 35 5 26z" fill="#f5efe2" />
                <path d="M5 26h38" stroke="#d9cfba" strokeWidth="1.5" />
                <path d="M9 25c2-11 11-15 15-15s13 4 15 15z" fill="#5a2a1d" />
                <circle cx="17" cy="19" r="1.6" fill="#8a4a2e" />
                <circle cx="24" cy="15" r="1.6" fill="#8a4a2e" />
                <circle cx="31" cy="19" r="1.6" fill="#8a4a2e" />
                <circle cx="22" cy="22" r="1.4" fill="#8a4a2e" />
                <path d="M26 24c0-5 4-8 9-6 2 3 1 7-3 8z" fill="#fffaf0" />
                <circle cx="31" cy="22" r="2.6" fill="#f2b630" />
                <path d="M12 24c3-4 6-3 8-1-2 3-5 4-8 1z" fill="#c1272d" />
                <path d="M33 8c4 1 6 4 6 8-4 0-7-3-6-8z" fill="#2f8f4e" />
              </svg>
            </span> Waakye <b>−GH₵ 15.00</b>
          </div>
          <div className="showcase-chip showcase-chip--b">
            <span className="showcase-chip__img showcase-chip__img--phone">
              <svg viewBox="0 0 48 48">
                <rect x="13" y="4" width="22" height="40" rx="5" fill="#1b2420" />
                <rect x="15.5" y="8" width="17" height="30" rx="2.5" fill="#ffcc00" />
                <circle cx="24" cy="19" r="5.5" fill="#0b1f17" />
                <path d="M20.5 19.5l2.5 2.5 4.5-5" fill="none" stroke="#ffcc00" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                <rect x="18" y="28" width="12" height="2.4" rx="1.2" fill="#0b1f17" opacity=".75" />
                <rect x="20" y="32" width="8" height="2.4" rx="1.2" fill="#0b1f17" opacity=".5" />
                <rect x="21" y="5.8" width="6" height="1.4" rx=".7" fill="#4a5750" />
              </svg>
            </span> MoMo fee <b>GH₵ 0.75</b>
          </div>
          <div className="showcase-chip showcase-chip--c">
            <span className="showcase-chip__img showcase-chip__img--bus">
              <svg viewBox="0 0 48 48">
                <ellipse cx="24" cy="39" rx="19" ry="3" fill="rgba(0,0,0,.25)" />
                <path d="M4 33V19c0-3 2-5 5-5h19c3 0 5 1 7 4l6 7c1 1 3 2 3 5v3H4z" fill="#f2b630" />
                <path d="M4 26h40" stroke="#17663f" strokeWidth="3" />
                <path d="M8 18h8v7H8zM18 18h8v7h-8zM28 18h4c1 0 2 .6 3 1.7l3 4.3H28z" fill="#cfe8f5" />
                <circle cx="14" cy="34" r="5" fill="#1b2420" />
                <circle cx="14" cy="34" r="2" fill="#9aa5a0" />
                <circle cx="36" cy="34" r="5" fill="#1b2420" />
                <circle cx="36" cy="34" r="2" fill="#9aa5a0" />
                <rect x="41" y="28" width="3" height="3" rx="1" fill="#fff6cc" />
              </svg>
            </span> Trotro <b>−GH₵ 6.00</b>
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

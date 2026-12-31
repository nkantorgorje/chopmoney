import { useEffect, useState } from 'react'

const COLORS = ['#f2c14e', '#e0a526', '#17663f', '#4cc38a', '#b3261e', '#ffffff']
const FLAG = 'cm-welcome'

/* Same pieces every time: a tiny hash of the index stands in for random. */
function spread(i, salt) {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453
  return x - Math.floor(x)
}

const PIECES = Array.from({ length: 70 }, (_, i) => ({
  id: i,
  left: spread(i, 1) * 100,
  delay: spread(i, 2) * 0.6,
  duration: 2.6 + spread(i, 3) * 1.6,
  drift: (spread(i, 4) - 0.5) * 240,
  spin: 360 + spread(i, 5) * 720,
  size: 7 + spread(i, 6) * 7,
  color: COLORS[i % COLORS.length],
  round: i % 3 === 0,
}))

/* A short burst of confetti, shown once after onboarding is finished.
   Onboarding sets sessionStorage 'cm-welcome'; this plays once, then clears it.
   (The flag is cleared at the end, not the start, so React StrictMode's
   double-run in development doesn't swallow it.) */
export default function Confetti() {
  const [show, setShow] = useState(false)

  useEffect(() => {
    let timer
    let hide
    try {
      if (sessionStorage.getItem(FLAG)) {
        const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
        if (reduce) {
          sessionStorage.removeItem(FLAG)
        } else {
          timer = setTimeout(() => setShow(true), 0)
          hide = setTimeout(() => {
            setShow(false)
            sessionStorage.removeItem(FLAG)
          }, 4500)
        }
      }
    } catch {
      /* storage unavailable: skip the celebration */
    }
    return () => {
      clearTimeout(timer)
      clearTimeout(hide)
    }
  }, [])

  if (!show) return null

  return (
    <div className="confetti" aria-hidden="true">
      {PIECES.map((p) => (
        <i
          key={p.id}
          style={{
            left: `${p.left}%`,
            width: p.size,
            height: p.round ? p.size : p.size * 0.55,
            background: p.color,
            borderRadius: p.round ? '50%' : '2px',
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
            '--drift': `${p.drift}px`,
            '--spin': `${p.spin}deg`,
          }}
        />
      ))}
    </div>
  )
}

import { useEffect, useRef, useState } from 'react'

const NUMBER = /-?\d[\d,]*(?:\.\d+)?/

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3)
}

/* Counts the first number in `text` up from 0 when it appears, e.g.
   "GH₵ 35.71" or "9 days left". Everything else in the text stays put.
   With reduced motion, or if the text has no number, it just shows the text. */
export default function CountUp({ text, duration = 1100 }) {
  const value = String(text ?? '')
  const match = value.match(NUMBER)
  const [shown, setShown] = useState(match ? 0 : null)
  const frame = useRef(0)

  useEffect(() => {
    if (!match) return undefined
    const target = Number(match[0].replace(/,/g, ''))
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (!Number.isFinite(target)) return undefined
    const total = reduce ? 0 : duration
    const start = performance.now()
    const tick = (now) => {
      const progress = total === 0 ? 1 : Math.min((now - start) / total, 1)
      setShown(target * easeOutCubic(progress))
      if (progress < 1) frame.current = requestAnimationFrame(tick)
    }
    frame.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame.current)
  }, [value, duration]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!match) return value

  const decimals = (match[0].split('.')[1] || '').length
  const grouped = match[0].includes(',')
  const current = shown ?? 0
  const formatted = current.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
    useGrouping: grouped,
  })

  return (
    <>
      {value.slice(0, match.index)}
      {formatted}
      {value.slice(match.index + match[0].length)}
    </>
  )
}

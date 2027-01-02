import { useEffect, useRef } from 'react'
import './Toast.css'

const TONES = {
  info: { icon: 'i', label: 'Notice' },
  success: { icon: '✓', label: 'Success' },
  error: { icon: '!', label: 'Error' },
}

export default function Toast({
  message,
  tone = 'info',
  actionLabel,
  onAction,
  onClose,
  duration = 6000,
}) {
  const closeRef = useRef(onClose)

  useEffect(() => {
    closeRef.current = onClose
  }, [onClose])

  useEffect(() => {
    // A toast with an action stays until the person acts or dismisses it
    if (!message || actionLabel || !duration) return undefined
    const timer = setTimeout(() => closeRef.current?.(), duration)
    return () => clearTimeout(timer)
  }, [message, actionLabel, duration])

  const { icon, label } = TONES[tone] || TONES.info

  return (
    <div className="toast-region" role="status" aria-live="polite" aria-atomic="true">
      {message && (
        <div className={`toast toast--${tone}`}>
          <span className="toast__icon" aria-hidden="true">
            {icon}
          </span>
          <p className="toast__message">
            <span className="toast__sr">{label}: </span>
            {message}
          </p>
          {actionLabel && (
            <button type="button" className="toast__action" onClick={onAction}>
              {actionLabel}
            </button>
          )}
          <button
            type="button"
            className="toast__close"
            onClick={onClose}
            aria-label="Dismiss"
          >
            <span aria-hidden="true">×</span>
          </button>
        </div>
      )}
    </div>
  )
}
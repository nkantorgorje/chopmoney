import { useTheme } from '../hooks/useTheme'
import './ThemeToggle.css'

const OPTIONS = [
  { value: 'system', label: 'Follow this device' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
]

export default function ThemeToggle() {
  const { choice, setChoice } = useTheme()

  return (
    <fieldset className="theme-toggle">
      <legend className="theme-toggle__legend">Theme</legend>
      {OPTIONS.map((option) => {
        const selected = choice === option.value
        return (
          <label
            key={option.value}
            className={`theme-toggle__option${selected ? ' theme-toggle__option--on' : ''}`}
          >
            <input
              type="radio"
              name="theme"
              value={option.value}
              checked={selected}
              onChange={() => setChoice(option.value)}
            />
            {selected && <span aria-hidden="true">✓</span>}
            <span>{option.label}</span>
          </label>
        )
      })}
    </fieldset>
  )
}
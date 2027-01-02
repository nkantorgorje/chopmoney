import './CategoryChip.css'

export default function CategoryChip({ label, icon, selected = false, onClick }) {
  return (
    <button
      type="button"
      className={`chip${selected ? ' chip--on' : ''}`}
      aria-pressed={selected}
      onClick={onClick}
    >
      {selected && (
        <span className="chip__tick" aria-hidden="true">
          ✓
        </span>
      )}
      {icon && (
        <span className="chip__icon" aria-hidden="true">
          {icon}
        </span>
      )}
      <span>{label}</span>
    </button>
  )
}
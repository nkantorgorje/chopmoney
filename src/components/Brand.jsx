import './Brand.css'

export default function Brand({ size = 'md' }) {
  return (
    <span className={`brand${size === 'lg' ? ' brand--lg' : ''}`}>
      <span className="brand__mark" aria-hidden="true">
        ₵
      </span>
      <span className="brand__text">
        Chop<span className="brand__accent">Money</span>
      </span>
    </span>
  )
}

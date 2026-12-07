import './Brand.css'

export default function Brand() {
  return (
    <span className="brand">
      <span className="brand__mark" aria-hidden="true">
        ₵
      </span>
      <span className="brand__text">
        Chop<span className="brand__accent">Money</span>
      </span>
    </span>
  )
}

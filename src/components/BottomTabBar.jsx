import { NavLink } from 'react-router-dom'
import Icon from './Icon'

export default function BottomTabBar({ items }) {
  return (
    <nav className="tab-bar" aria-label="Primary">
      <ul className="tab-bar__list">
        {items.map((item) => (
          <li key={item.to}>
            <NavLink to={item.to} end={item.end} className="tab-bar__link">
              <span className="tab-bar__icon">
                <Icon name={item.icon} size={22} />
              </span>
              <span className="tab-bar__label">{item.label}</span>
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}

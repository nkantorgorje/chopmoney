import { NavLink } from 'react-router-dom'
import Icon from './Icon'
import { getInitials } from '../lib/format'

export default function SideNav({ items, user, onSignOut }) {
  return (
    <aside className="side-nav">
      <nav aria-label="Primary">
        <ul className="side-nav__list">
          {items.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `side-nav__link${isActive ? ' is-active' : ''}`
                }
              >
                <Icon name={item.icon} size={22} />
                <span>{item.label}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="side-nav__footer">
        <div className="side-nav__user">
          <span className="avatar" aria-hidden="true">
            {getInitials(user?.name)}
          </span>
          <span className="side-nav__user-text">
            <strong>{user?.name || 'ChopMoney user'}</strong>
            <small>{user?.email || ''}</small>
          </span>
        </div>
        <button type="button" className="side-nav__signout" onClick={onSignOut}>
          <Icon name="logout" size={20} />
          Sign out
        </button>
      </div>
    </aside>
  )
}

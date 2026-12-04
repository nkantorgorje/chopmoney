export const STUDENT_NAV = [
  { to: '/', label: 'Home', icon: 'home', end: true },
  { to: '/spend', label: 'Spend', icon: 'spend' },
  { to: '/save', label: 'Save', icon: 'save' },
  { to: '/groups', label: 'Groups', icon: 'groups' },
  { to: '/more', label: 'More', icon: 'more' },
]

export const ADMIN_NAV = [
  { to: '/admin', label: 'Dashboard', icon: 'chart', end: true },
  { to: '/more', label: 'More', icon: 'more' },
]

export function navItemsForRole(role) {
  return role === 'admin' ? ADMIN_NAV : STUDENT_NAV
}

export function activeNavItem(items, pathname) {
  const matches = items
    .filter((item) => (item.end ? pathname === item.to : pathname.startsWith(item.to)))
    .sort((a, b) => b.to.length - a.to.length)

  return matches[0] || null
}

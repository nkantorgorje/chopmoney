export const DEFAULT_CATEGORIES = [
  'Chop',
  'Data',
  'Trotro',
  'Toiletries',
  'Printing',
  'Church/Mosque',
  'Other',
]

// Icon name (see components/Icon.jsx) for each category, so lists show a picture and a word.
export const CATEGORY_ICONS = {
  Chop: 'chop',
  Data: 'data',
  Trotro: 'trotro',
  Toiletries: 'toiletries',
  Printing: 'printing',
  'Church/Mosque': 'worship',
  Other: 'tag',
}

export function categoryIconName(category) {
  return CATEGORY_ICONS[category] || 'tag'
}

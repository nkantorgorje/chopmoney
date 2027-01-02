import Icon from './Icon'
import { categoryIconName } from '../lib/categories'
import './CategoryIcon.css'

// A round icon tile for a spending category. Always used next to the category name.
export default function CategoryIcon({ category, size = 20 }) {
  return (
    <span className="cat-icon" aria-hidden="true">
      <Icon name={categoryIconName(category)} size={size} />
    </span>
  )
}

import { momoFee } from './src/lib/money.js'

const positive = (n) => Number.isSafeInteger(n) && n > 0
const nonnegative = (n) => Number.isSafeInteger(n) && n >= 0
const uniqueIds = (rows) => rows.every((row) => row && positive(row.id)) && new Set(rows.map((row) => row.id)).size === rows.length

export function validateCatalog(categories, rates) {
  if (!Array.isArray(categories) || !uniqueIds(categories) || categories.some((row) => typeof row.name !== 'string' || !row.name.trim()) ||
    new Set(categories.map((row) => row.name.trim().toLowerCase())).size !== categories.length) return 'Categories need unique IDs and names.'
  if (!Array.isArray(rates) || !uniqueIds(rates) || rates.some((row) =>
    typeof row.provider !== 'string' || !row.provider.trim() || typeof row.txType !== 'string' || !row.txType.trim() ||
    !positive(row.minAmount) || !positive(row.maxAmount) || row.maxAmount < row.minAmount ||
    !nonnegative(row.percentBp) || row.percentBp > 10000 || !nonnegative(row.flat) ||
    (row.cap != null && !nonnegative(row.cap)))) return 'Rate bands need valid amounts, percentages and fees.'
  for (let i = 0; i < rates.length; i += 1) {
    for (const other of rates.slice(i + 1)) {
      const rate = rates[i]
      if (rate.provider === other.provider && rate.txType === other.txType &&
        rate.minAmount <= other.maxAmount && other.minAmount <= rate.maxAmount) return 'Rate bands must not overlap.'
    }
  }
  return null
}

// Catalog data and quotes are read from the current database on every request.
export function catalogMiddleware(db) {
  return (req, res, next) => {
    if (req.path === '/catalog/quote' && req.method === 'GET') {
      const amount = Number(req.query.amount)
      if (!positive(amount)) return res.status(400).json({ error: 'Amount must be positive whole pesewas.' })
      const quote = momoFee(db.get('momoRates').value() || [], req.query.provider, req.query.txType, amount)
      return quote ? res.json(quote) : res.status(404).json({ error: 'No matching rate band.' })
    }
    if (req.path !== '/catalog') return next()
    const currentCategories = db.get('categories').value() || []
    const currentRates = db.get('momoRates').value() || []
    if (req.method === 'GET') return res.json({ categories: currentCategories, rates: currentRates })
    if (req.method !== 'PUT') return next()
    const categories = req.body?.categories ?? currentCategories
    const rates = req.body?.rates ?? currentRates
    const error = validateCatalog(categories, rates)
    if (error) return res.status(400).json({ error })
    const renames = new Map()
    for (const old of currentCategories) {
      const replacement = categories.find((row) => row.id === old.id)
      if (replacement && replacement.name !== old.name) renames.set(old.name, replacement.name)
      if (!replacement && ['budgets', 'transactions'].some((collection) =>
        (db.get(collection).value() || []).some((row) => row.category === old.name))) {
        return res.status(400).json({ error: 'A category used by existing records cannot be removed.' })
      }
    }
    for (const collection of ['budgets', 'transactions']) {
      for (const row of db.get(collection).value() || []) {
        if (renames.has(row.category)) row.category = renames.get(row.category)
      }
    }
    db.set('categories', categories).value()
    db.set('momoRates', rates).value()
    db.write()
    return res.json({ categories, rates })
  }
}

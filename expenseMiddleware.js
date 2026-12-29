import { expenseFields } from './src/lib/expense.js'

// Normalize new expenses before JSON Server stores them.
export function expenseMiddleware(db) {
  return (req, res, next) => {
    if (req.method !== 'POST' || req.path !== '/transactions') return next()
    if (req.body?.kind && req.body.kind !== 'expense') return next()
    try {
      const rates = db.get('momoRates').value() || []
      Object.assign(req.body, expenseFields(req.body, rates))
      return next()
    } catch (error) {
      return res.status(400).json({ error: error.message })
    }
  }
}

// Record a deposit and update the corresponding saved amount together.
export function savingsMiddleware(db) {
  return (req, res, next) => {
    if (req.method !== 'POST' || req.path !== '/savings/deposit') return next()
    const { kind, refId, amount, userId, date } = req.body || {}
    const collection = kind === 'jar' ? 'jars' : kind === 'fee' ? 'fees' : null
    if (!collection || !Number.isSafeInteger(amount) || amount <= 0 || !/^\d{4}-\d{2}-\d{2}$/.test(date || '')) {
      return res.status(400).json({ error: 'Choose a goal, a date and a positive deposit amount.' })
    }
    const goal = (db.get(collection).value() || []).find((row) => String(row.id) === String(refId) && String(row.userId) === String(userId))
    if (!goal) return res.status(404).json({ error: 'Goal not found.' })
    const target = kind === 'jar' ? goal.target : goal.amount
    if (amount > target - (goal.saved || 0)) return res.status(400).json({ error: 'Deposit exceeds the remaining goal.' })
    const nextId = Math.max(0, ...(db.get('transactions').value() || []).map((row) => Number(row.id) || 0)) + 1
    const transaction = { id: nextId, userId, kind, refId: goal.id, amount, date }
    const updated = { ...goal, saved: (goal.saved || 0) + amount }
    db.get(collection).find({ id: goal.id }).assign(updated).value()
    db.get('transactions').push(transaction).value()
    db.write()
    return res.status(201).json({ goal: updated, transaction })
  }
}

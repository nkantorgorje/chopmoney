export function campusReport(users, transactions) {
  const campuses = new Map()
  for (const user of users) {
    if (!user.campus) continue
    if (!campuses.has(user.campus)) campuses.set(user.campus, new Set())
    campuses.get(user.campus).add(String(user.id))
  }
  return [...campuses].filter(([, ids]) => ids.size >= 5).map(([campus, ids]) => {
    const totals = new Map()
    for (const tx of transactions) {
      if (!ids.has(String(tx.userId)) || (tx.kind && tx.kind !== 'expense')) continue
      const category = tx.category || 'Other'
      totals.set(category, (totals.get(category) || 0) + Number(tx.amount || 0) + Number(tx.momoFee || 0))
    }
    return { campus, students: ids.size, categories: [...totals].map(([category, amount]) => ({ category, amount })) }
  })
}

export function reportingMiddleware(db) {
  return (req, res, next) => {
    if (req.method !== 'GET' || req.path !== '/reports/campus') return next()
    return res.json(campusReport(db.get('users').value() || [], db.get('transactions').value() || []))
  }
}

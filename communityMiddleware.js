import { netBalances, settleUp, susuRound, susuUnpaid } from './src/lib/money.js'
import { ensureGroupCodes, generateGroupCode } from './groupCodes.js'

const validDate = (value) => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) &&
  !Number.isNaN(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value
const positive = (value) => Number.isSafeInteger(value) && value > 0
const same = (a, b) => String(a) === String(b)

export function communitySummary(group, contributions, bills, settlements, date) {
  const entries = contributions.filter((row) => same(row.groupId, group.id))
  const groupBills = bills.filter((row) => same(row.groupId, group.id))
  const payments = settlements.filter((row) => same(row.groupId, group.id))
  const balances = netBalances(group.payoutOrder, groupBills, payments)
  return {
    ...susuRound(group, date),
    unpaid: susuUnpaid(group, entries, date),
    balances,
    suggestedSettlements: settleUp(balances),
  }
}

// Business operations for manually recorded contributions, bills and settlements.
export function communityMiddleware(db) {
  const rows = (name) => db.get(name).value() || []
  const nextId = (name) => Math.max(0, ...rows(name).map((row) => Number(row.id) || 0)) + 1
  const groupById = (id) => rows('susuGroups').find((group) => same(group.id, id))
  const fail = (res, message) => res.status(400).json({ error: message })
  return (req, res, next) => {
    const memberLookup = req.path.match(/^\/susuMembers\/(\d+)$/)
    if (req.method === 'GET' && memberLookup) {
      const user = rows('users').find((row) => same(row.id, memberLookup[1]))
      if (!user) return res.status(404).json({ error: 'Student ID not found.' })
      return res.json({ id: user.id, name: user.name || `Member ${user.id}` })
    }
    const activity = req.path.match(/^\/susuGroups\/([^/]+)\/activity$/)
    if (req.method === 'GET' && activity) {
      const group = groupById(activity[1])
      if (!group) return res.status(404).json({ error: 'Group not found.' })
      const date = req.query.date
      if (!validDate(date)) return fail(res, 'Provide a valid date as YYYY-MM-DD.')
      const contributions = rows('susuContributions').filter((row) => same(row.groupId, group.id))
      return res.json({ ...communitySummary(group, contributions, rows('bills'), rows('settlements'), date),
        contributions: contributions.map(({ id, payerId, amount, date: paidDate, recordedAt, round }) =>
          ({ id, payerId, amount, date: paidDate, recordedAt, round })) })
    }
    if (req.path === '/susuGroups' && (req.method === 'GET' || req.method === 'POST')) {
      ensureGroupCodes(db)
    }
    const deletion = req.path.match(/^\/susuGroups\/([^/]+)$/)
    if (deletion && ['PUT', 'PATCH'].includes(req.method)) {
      const group = groupById(deletion[1])
      if (!group) return res.status(404).json({ error: 'Group not found.' })
      ensureGroupCodes(db)
      req.body = { ...req.body, code: group.code }
    }
    if (req.method === 'DELETE' && deletion) {
      const group = groupById(deletion[1])
      if (!group) return res.status(404).json({ error: 'Group not found.' })
      const hasActivity = ['susuContributions', 'bills', 'settlements'].some((collection) =>
        rows(collection).some((row) => same(row.groupId, group.id)))
      if (hasActivity) return res.status(409).json({ error: 'Groups with recorded activity cannot be deleted.' })
      db.get('susuGroups').remove((row) => same(row.id, group.id)).value()
      db.write()
      return res.json({ deleted: true })
    }
    const match = req.path.match(/^\/susuGroups\/([^/]+)\/summary$/)
    if (req.method === 'GET' && match) {
      const group = groupById(match[1])
      if (!group) return res.status(404).json({ error: 'Group not found.' })
      const date = req.query.date
      if (!validDate(date)) return fail(res, 'Provide a valid date as YYYY-MM-DD.')
      return res.json(communitySummary(group, rows('susuContributions'), rows('bills'), rows('settlements'), date))
    }
    if (req.method !== 'POST') return next()
    const body = req.body || {}
    if (req.path === '/susuGroups') {
      const order = body.payoutOrder
      if (!Array.isArray(order) || !order.length || !order.every(positive) || new Set(order).size !== order.length ||
        !positive(body.frequencyDays) || !positive(body.contributionAmount) || !validDate(body.startDate) ||
        typeof body.name !== 'string' || !body.name.trim()) {
        return fail(res, 'Provide a name, unique members, contribution amount, frequency and start date.')
      }
      body.code = generateGroupCode(rows('susuGroups').map((group) => group.code))
      return next()
    }
    if (!['/susuContributions', '/bills', '/settlements'].includes(req.path)) return next()
    const group = groupById(body.groupId)
    if (!group) return res.status(404).json({ error: 'Group not found.' })
    const member = (id) => group.payoutOrder.some((value) => same(value, id))
    if (!positive(body.amount) || !validDate(body.date)) return fail(res, 'Provide a positive amount and valid date.')
    if (req.path === '/susuContributions') {
      if (body.recordedAt != null && (typeof body.recordedAt !== 'string' || Number.isNaN(Date.parse(body.recordedAt)))) {
        return fail(res, 'Provide a valid contribution date and time.')
      }
      if (!member(body.payerId) || body.amount !== group.contributionAmount || body.date < group.startDate ||
        body.round !== susuRound(group, body.date).round) {
        return fail(res, 'Provide a member, round and the scheduled contribution amount.')
      }
      if (rows('susuContributions').some((row) => same(row.groupId, group.id) && same(row.payerId, body.payerId) && row.round === body.round)) {
        return fail(res, 'Contribution already recorded for this round.')
      }
      const contribution = { ...body, groupId: group.id, id: nextId('susuContributions') }
      const transaction = { id: nextId('transactions'), userId: body.payerId, kind: 'susu', refId: contribution.id, amount: body.amount, date: body.date }
      db.get('susuContributions').push(contribution).value()
      db.get('transactions').push(transaction).value()
      db.write()
      return res.status(201).json(contribution)
    }
    if (req.path === '/bills') {
      const split = body.splitBetween
      if (!member(body.payerId) || !Array.isArray(split) || !split.length || !split.every(member) || new Set(split.map(String)).size !== split.length) {
        return fail(res, 'Choose a payer and unique members for the split.')
      }
      return next()
    }
    if (!member(body.fromId) || !member(body.toId) || same(body.fromId, body.toId)) return fail(res, 'Choose two different members.')
    const summary = communitySummary(group, [], rows('bills'), rows('settlements'), body.date)
    if (body.amount > -(summary.balances[body.fromId] || 0) || body.amount > (summary.balances[body.toId] || 0)) {
      return fail(res, 'Settlement exceeds the outstanding balance.')
    }
    return next()
  }
}

import { randomInt } from 'node:crypto'

const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const validCode = /^CM[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{6}$/

// Public display identifiers, kept separate from the numeric database IDs.
export function generateGroupCode(existing, draw = () => alphabet[randomInt(alphabet.length)]) {
  const used = new Set(existing)
  for (let attempt = 0; attempt < 100; attempt += 1) {
    const code = `CM${Array.from({ length: 6 }, draw).join('')}`
    if (!used.has(code)) return code
  }
  throw new Error('Could not allocate a group code. Please try again.')
}

export function ensureGroupCodes(db) {
  const groups = db.get('susuGroups').value() || []
  const used = new Set()
  const pending = []
  for (const group of groups) {
    if (validCode.test(group.code || '') && !used.has(group.code)) used.add(group.code)
    else pending.push(group)
  }
  for (const group of pending) {
    const code = generateGroupCode(used)
    db.get('susuGroups').find({ id: group.id }).assign({ code }).value()
    used.add(code)
  }
  if (pending.length) db.write()
}

export function memberId(value) {
  const text = String(value).trim()
  if (!/^[1-9]\d*$/.test(text)) return null
  const id = Number(text)
  return Number.isSafeInteger(id) ? id : null
}

export function memberOrder(ownerId, additional = '') {
  const owner = memberId(ownerId)
  const entries = additional.trim() ? additional.split(',').map(memberId) : []
  const ids = [owner, ...entries]
  if (ids.some((id) => id === null) || new Set(ids).size !== ids.length) {
    throw new Error('Enter unique positive member IDs separated by commas.')
  }
  return ids
}

export function appendMember(order, value) {
  const id = memberId(value)
  if (!id || order.some((existing) => Number(existing) === id)) {
    throw new Error('Enter a valid member ID that is not already in the group.')
  }
  return [...order, id]
}

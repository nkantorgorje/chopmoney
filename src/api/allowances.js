import { request } from './http'

export function fetchLatestAllowance(userId) {
  return request(
    `/allowances?userId=${encodeURIComponent(userId)}&_sort=receivedOn&_order=desc&_limit=1`,
  ).then((rows) => (Array.isArray(rows) && rows.length ? rows[0] : null))
}

export function createAllowance(payload) {
  return request('/allowances', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function deleteAllowance(id) {
  return request(`/allowances/${id}`, { method: 'DELETE' })
}

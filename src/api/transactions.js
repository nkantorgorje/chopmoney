
import { request } from './http'

export function fetchTransactions(userId) {
  return request(
    `/transactions?userId=${encodeURIComponent(userId)}&_sort=date&_order=desc`,
  )
}

export function createTransaction(payload) {
  return request('/transactions', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

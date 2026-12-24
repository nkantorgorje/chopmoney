import { request } from './http'

export function fetchBudgets(userId) {
  return request(`/budgets?userId=${encodeURIComponent(userId)}`)
}

export function createBudget(payload) {
  return request('/budgets', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function updateBudget(id, payload) {
  return request(`/budgets/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  })
}

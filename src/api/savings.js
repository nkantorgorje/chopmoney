import { request } from './http'

export function fetchGoals(userId) {
  const query = `?userId=${encodeURIComponent(userId)}`
  return Promise.all([request(`/jars${query}`), request(`/fees${query}`)])
}

export function createGoal(kind, goal) {
  return request(kind === 'jar' ? '/jars' : '/fees', { method: 'POST', body: JSON.stringify(goal) })
}

export function depositToGoal(deposit) {
  return request('/savings/deposit', { method: 'POST', body: JSON.stringify(deposit) })
}

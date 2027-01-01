import { request } from './http'

export function fetchSusuGroups() {
  return request('/susuGroups')
}

export function createSusuGroup(group) {
  return request('/susuGroups', { method: 'POST', body: JSON.stringify(group) })
}

export function updateSusuMembers(id, payoutOrder) {
  return request(`/susuGroups/${encodeURIComponent(id)}`, {
    method: 'PATCH', body: JSON.stringify({ payoutOrder }),
  })
}

export function deleteSusuGroup(id) {
  return request(`/susuGroups/${encodeURIComponent(id)}`, { method: 'DELETE' })
}

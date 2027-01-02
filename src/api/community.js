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

export function fetchMember(id) {
  return request(`/susuMembers/${encodeURIComponent(id)}`)
}

export function fetchGroupActivity(id, date) {
  return request(`/susuGroups/${encodeURIComponent(id)}/activity?date=${encodeURIComponent(date)}`)
}

export function recordContribution(contribution) {
  return request('/susuContributions', { method: 'POST', body: JSON.stringify(contribution) })
}

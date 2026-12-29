import { request } from './http'

export function fetchFees(userId) {
  return request(`/fees?userId=${encodeURIComponent(userId)}`)
}

export function fetchJars(userId) {
  return request(`/jars?userId=${encodeURIComponent(userId)}`)
}

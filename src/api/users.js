import { request } from './http'

export function patchUser(id, patch) {
  return request(`/users/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(patch),
  })
}

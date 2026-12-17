import { apiRequest } from '../api/client.js'

export function login(email, password) {
  return apiRequest('/auth/login', {
    method: 'POST',
    auth: false,
    body: { email, password },
  })
}

export function register(email, password) {
  return apiRequest('/auth/register', {
    method: 'POST',
    auth: false,
    body: { email, password },
  })
}

export function getMe({ signal } = {}) {
  return apiRequest('/users/me', { signal })
}

export function updateMe({ email, password }, { signal } = {}) {
  const body = { email }
  if (password) body.password = password
  return apiRequest('/users/self', { method: 'PUT', body, signal })
}

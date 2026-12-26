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

export function googleLogin(idToken) {
  return apiRequest('/auth/google', {
    method: 'POST',
    auth: false,
    body: { idToken },
  })
}

export function linkGoogle(idToken) {
  return apiRequest('/auth/google/link', {
    method: 'POST',
    body: { idToken },
  })
}

export function refreshSession() {
  return apiRequest('/auth/refresh', {
    method: 'POST',
    auth: false,
  })
}

export function logout() {
  return apiRequest('/auth/logout', {
    method: 'POST',
    auth: false,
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

export function getUsers({ pageNumber = 1, pageSize = 10, signal } = {}) {
  return apiRequest(`/users${buildQuery({ pageNumber, pageSize })}`, { signal })
}

export function updateUserByAdmin(userId, { email, isVerified, password }, { signal } = {}) {
  const body = { email, isVerified }
  if (password) body.password = password
  return apiRequest(`/admin/users/${encodeURIComponent(userId)}`, {
    method: 'PUT',
    body,
    signal,
  })
}

export function changeUserRole(userId, roleId) {
  return apiRequest(`/admin/users/${encodeURIComponent(userId)}/role`, {
    method: 'PUT',
    body: { roleId },
  })
}

export function deleteUser(userId) {
  return apiRequest(`/users/${encodeURIComponent(userId)}`, {
    method: 'DELETE',
  })
}

function buildQuery(params) {
  const query = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === '') continue
    query.set(key, String(value))
  }
  const text = query.toString()
  return text ? `?${text}` : ''
}

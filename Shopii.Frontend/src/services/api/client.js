const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/+$/, '')

export const AUTH_EXPIRED_EVENT = 'shopii:auth-expired'

let authToken = null

export function setAuthToken(token) {
  authToken = token || null
}

export function getAuthToken() {
  return authToken
}

export class ApiError extends Error {
  constructor(message, { status = 0, body = null } = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.body = body
  }
}

export function isAbortError(error) {
  return error?.name === 'AbortError'
}

export function buildQuery(params) {
  const query = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === '') continue
    query.set(key, String(value))
  }
  const text = query.toString()
  return text ? `?${text}` : ''
}

async function readBody(response) {
  if (response.status === 204) return null
  const contentType = response.headers.get('content-type') || ''
  if (!contentType.includes('application/json')) {
    const text = await response.text()
    return text || null
  }
  return response.json().catch(() => null)
}

function messageFromBody(body, status) {
  if (body && typeof body === 'object') {
    if (typeof body.message === 'string' && body.message) return body.message
    if (typeof body.Message === 'string' && body.Message) return body.Message
    if (typeof body.title === 'string' && body.title) return body.title
  }
  if (status === 401) return 'Your session has expired. Please sign in again.'
  if (status === 403) return 'You do not have permission to do that.'
  if (status === 404) return 'We could not find that.'
  if (status === 429) return 'Too many requests. Please wait a moment and try again.'
  if (status >= 500) return 'The Shopii API ran into a problem. Please try again.'
  return 'Something went wrong. Please try again.'
}

/**
 * The single network entry point. Every service goes through this so auth,
 * error shapes, and expired-session handling stay consistent.
 */
export async function apiRequest(path, { method = 'GET', body, signal, auth = true } = {}) {
  const token = auth ? authToken : null
  const headers = { Accept: 'application/json' }

  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = `Bearer ${token}`

  let response
  try {
    response = await fetch(`${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal,
    })
  } catch (error) {
    if (isAbortError(error)) throw error
    throw new ApiError(
      'Cannot reach the Shopii API. Check that the backend is running on port 5287.',
      { status: 0 },
    )
  }

  const data = await readBody(response)

  if (!response.ok) {
    if (response.status === 401 && token) {
      window.dispatchEvent(new CustomEvent(AUTH_EXPIRED_EVENT))
    }
    throw new ApiError(messageFromBody(data, response.status), {
      status: response.status,
      body: data,
    })
  }

  return data
}

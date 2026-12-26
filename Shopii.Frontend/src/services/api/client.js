import { translate } from '../localization/translator.js'

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/+$/, '')

export const AUTH_EXPIRED_EVENT = 'shopii:auth-expired'

let accessToken = null
let refreshPromise = null

export function setAuthToken(token) {
  accessToken = token || null
}

export function getAuthToken() {
  return accessToken
}

export function clearAuthToken() {
  accessToken = null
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
  if (status === 401) return translate('api.error.sessionExpired')
  if (status === 403) return translate('api.error.forbidden')
  if (status === 404) return translate('api.error.notFound')
  if (status === 429) return translate('api.error.rateLimited')
  if (status >= 500) return translate('api.error.server')
  return translate('api.error.unexpected')
}

function normalizePath(path) {
  return path.startsWith('/') ? path : `/${path}`
}

async function rawRequest(path, { method = 'GET', body, signal, auth = true, headers: extraHeaders } = {}) {
  const token = auth ? accessToken : null
  const headers = { Accept: 'application/json', ...(extraHeaders || {}) }

  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = `Bearer ${token}`

  let response
  try {
    response = await fetch(`${API_BASE_URL}${normalizePath(path)}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal,
      credentials: 'same-origin',
    })
  } catch (error) {
    if (isAbortError(error)) throw error
    throw new ApiError(translate('api.error.unreachable'), { status: 0 })
  }

  const data = await readBody(response)
  return { response, data }
}

async function refreshAccessToken() {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      const { response, data } = await rawRequest('/auth/refresh', { method: 'POST', auth: false })
      if (!response.ok || !data?.accessToken) {
        throw new ApiError(messageFromBody(data, response.status), { status: response.status, body: data })
      }
      accessToken = data.accessToken
      return data
    })().finally(() => {
      refreshPromise = null
    })
  }

  return refreshPromise
}

export async function trySilentRefresh() {
  try {
    return await refreshAccessToken()
  } catch {
    accessToken = null
    return null
  }
}

/**
 * The single network entry point. Every service goes through this so auth,
 * error shapes, and expired-session handling stay consistent.
 */
export async function apiRequest(path, { method = 'GET', body, signal, auth = true, _retried = false } = {}) {
  const normalized = normalizePath(path)
  const { response, data } = await rawRequest(normalized, { method, body, signal, auth })

  if (!response.ok) {
    const isAuthEndpoint =
      normalized.startsWith('/auth/login') ||
      normalized.startsWith('/auth/register') ||
      normalized.startsWith('/auth/refresh') ||
      normalized === '/auth/google'
    if (response.status === 401 && auth && !_retried && !isAuthEndpoint) {
      try {
        await refreshAccessToken()
        return apiRequest(normalized, { method, body, signal, auth, _retried: true })
      } catch {
        accessToken = null
        window.dispatchEvent(new CustomEvent(AUTH_EXPIRED_EVENT))
        throw new ApiError(messageFromBody(data, 401), { status: 401, body: data })
      }
    }

    if (response.status === 401 && accessToken && auth) {
      window.dispatchEvent(new CustomEvent(AUTH_EXPIRED_EVENT))
    }
    throw new ApiError(messageFromBody(data, response.status), {
      status: response.status,
      body: data,
    })
  }

  return data
}

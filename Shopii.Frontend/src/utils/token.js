export function decodeJwt(token) {
  if (!token || typeof token !== 'string') return null
  const part = token.split('.')[1]
  if (!part) return null

  try {
    const base64 = part.replace(/-/g, '+').replace(/_/g, '/')
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, '=')
    const bytes = Uint8Array.from(atob(padded), (char) => char.charCodeAt(0))
    return JSON.parse(new TextDecoder().decode(bytes))
  } catch {
    return null
  }
}

export function getTokenExpiry(token) {
  const payload = decodeJwt(token)
  return payload?.exp ? new Date(payload.exp * 1000) : null
}

export function isTokenExpired(token, skewSeconds = 15) {
  const expiry = getTokenExpiry(token)
  if (!expiry) return true
  return expiry.getTime() <= Date.now() + skewSeconds * 1000
}

export function getTokenEmail(token) {
  return decodeJwt(token)?.email ?? null
}

export function getTokenRole(token) {
  const payload = decodeJwt(token)
  if (!payload) return null

  return (
    payload.role ||
    payload['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'] ||
    null
  )
}

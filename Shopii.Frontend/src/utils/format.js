const currency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
})

const shortDate = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
})

const longDate = new Intl.DateTimeFormat('en-US', {
  weekday: 'short',
  month: 'long',
  day: 'numeric',
  year: 'numeric',
})

const clock = new Intl.DateTimeFormat('en-US', {
  hour: 'numeric',
  minute: '2-digit',
})

export function formatCurrency(value) {
  const number = Number(value)
  return currency.format(Number.isFinite(number) ? number : 0)
}

export function formatDate(value) {
  if (!value) return '—'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '—' : shortDate.format(date)
}

export function formatLongDate(value) {
  if (!value) return '—'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '—' : longDate.format(date)
}

export function formatTime(value) {
  if (!value) return '—'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '—' : clock.format(date)
}

export function formatOrderNumber(value) {
  if (!value) return '—'
  const compact = String(value).replaceAll('-', '').toUpperCase()
  return `#${compact.slice(0, 8)}`
}

export function pluralize(count, singular, plural = `${singular}s`) {
  return `${count} ${count === 1 ? singular : plural}`
}

export function initialsFromEmail(email) {
  if (!email) return 'S'
  return email.trim().charAt(0).toUpperCase()
}

export function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max)
}

export function safeInternalPath(value, fallback = '/') {
  if (typeof value !== 'string') return fallback
  if (!value.startsWith('/') || value.startsWith('//')) return fallback
  return value
}

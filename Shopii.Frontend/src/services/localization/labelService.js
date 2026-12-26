import { apiRequest } from '../api/client.js'

const labelCache = new Map()
const inflight = new Map()
let languagesCache = null

/** Fetches the supported language metadata from GET /api/languages. */
export function loadLanguages() {
  if (languagesCache) return languagesCache

  languagesCache = apiRequest('/languages', { auth: false }).catch((error) => {
    languagesCache = null
    throw error
  })

  return languagesCache
}

/** Fetches and caches the label dictionary for one language (GET /api/labels). */
export function loadLabels(code) {
  if (labelCache.has(code)) return Promise.resolve(labelCache.get(code))
  if (inflight.has(code)) return inflight.get(code)

  const request = apiRequest(`/labels?lang=${encodeURIComponent(code)}`, {
    auth: false,
  })
    .then((response) => {
      const labels = response?.labels ?? {}
      labelCache.set(code, labels)
      return labels
    })
    .finally(() => {
      inflight.delete(code)
    })

  inflight.set(code, request)
  return request
}

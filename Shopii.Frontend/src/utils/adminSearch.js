export function normalizeText(value) {
  return String(value ?? '').trim().toLowerCase()
}

export function includesQuery(value, query) {
  const needle = normalizeText(query)
  if (!needle) return true
  return normalizeText(value).includes(needle)
}

export function paginateItems(items, page, pageSize) {
  const totalCount = items.length
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize))
  const safePage = Math.min(Math.max(1, page), totalPages)
  const start = (safePage - 1) * pageSize
  return {
    items: items.slice(start, start + pageSize),
    totalCount,
    totalPages,
    page: safePage,
  }
}

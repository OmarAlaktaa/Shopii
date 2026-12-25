import { CATEGORY_SEARCH_TERMS, SORT_OPTIONS } from './filterOptions.js'
import { translate } from '../../services/localization/translator.js'

export const PAGE_SIZE = 9

const VALID_SORTS = new Set(SORT_OPTIONS.map((option) => option.value))

function positiveNumber(value) {
  if (value === null || value === undefined || value === '') return null
  const number = Number(value)
  return Number.isFinite(number) && number >= 0 ? number : null
}

export function parseFilters(searchParams, categoryIds = []) {
  const rawPage = Number.parseInt(searchParams.get('page') ?? '1', 10)
  const category = Number.parseInt(searchParams.get('category') ?? '', 10)
  const sort = searchParams.get('sort') ?? 'featured'
  const validCategories = new Set(categoryIds.map((id) => Number(id)))

  return {
    q: (searchParams.get('q') ?? '').trim().slice(0, 80),
    category: validCategories.has(category) ? category : null,
    min: positiveNumber(searchParams.get('min')),
    max: positiveNumber(searchParams.get('max')),
    sort: VALID_SORTS.has(sort) ? sort : 'featured',
    page: Number.isFinite(rawPage) && rawPage > 0 ? rawPage : 1,
  }
}

export function filtersToSearchParams(filters) {
  const params = new URLSearchParams()
  if (filters.q) params.set('q', filters.q)
  if (filters.category) params.set('category', String(filters.category))
  if (filters.min !== null && filters.min !== undefined && filters.min !== '') {
    params.set('min', String(filters.min))
  }
  if (filters.max !== null && filters.max !== undefined && filters.max !== '') {
    params.set('max', String(filters.max))
  }
  if (filters.sort && filters.sort !== 'featured') params.set('sort', filters.sort)
  if (filters.page && filters.page > 1) params.set('page', String(filters.page))
  return params
}

export function countActiveFilters(filters) {
  let count = 0
  if (filters.q) count += 1
  if (filters.category) count += 1
  if (filters.min !== null || filters.max !== null) count += 1
  return count
}

export function priceLabel(filters) {
  if (filters.min !== null && filters.max !== null) {
    return translate('catalog.priceBetween', { min: filters.min, max: filters.max })
  }
  if (filters.min !== null) return translate('catalog.priceFrom', { min: filters.min })
  if (filters.max !== null) return translate('catalog.priceUnder', { max: filters.max })
  return null
}

function matchesQuery(product, query) {
  if (!query) return true
  // "Parfum" is the catalogue spelling, while shoppers commonly search for
  // "perfume" or "fragrance". Keep the two vocabularies connected.
  const categoryTerms = CATEGORY_SEARCH_TERMS[product.category?.slug] ?? ''
  const haystack = [
    product.name,
    product.description,
    product.meta.title,
    product.meta.brandName,
    product.category?.name,
    product.meta.sourceTitle,
    categoryTerms,
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase()
  return query
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((term) => haystack.includes(term))
}

function sortProducts(products, sort) {
  const list = [...products]

  switch (sort) {
    case 'newest':
      return list.sort((a, b) => {
        const left = new Date(b.createdAt ?? 0).getTime()
        const right = new Date(a.createdAt ?? 0).getTime()
        return left - right || a.meta.featured - b.meta.featured
      })
    case 'price-asc':
      return list.sort((a, b) => Number(a.soldPrice) - Number(b.soldPrice))
    case 'price-desc':
      return list.sort((a, b) => Number(b.soldPrice) - Number(a.soldPrice))
    case 'rating':
      return list.sort((a, b) => b.meta.rating - a.meta.rating || a.meta.featured - b.meta.featured)
    case 'name':
      return list.sort((a, b) => a.name.localeCompare(b.name, 'en', { sensitivity: 'base' }))
    default:
      return list.sort((a, b) => a.meta.featured - b.meta.featured)
  }
}

export function applyFilters(products, filters) {
  const filtered = products.filter((product) => {
    if (filters.category && product.meta.categoryId !== filters.category) return false

    const price = Number(product.soldPrice ?? product.meta.price)
    if (filters.min !== null && price < filters.min) return false
    if (filters.max !== null && price > filters.max) return false

    return matchesQuery(product, filters.q)
  })

  return sortProducts(filtered, filters.sort)
}

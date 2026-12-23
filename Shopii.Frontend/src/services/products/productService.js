import { apiRequest, buildQuery } from '../api/client.js'

export function getProducts({ pageNumber = 1, pageSize = 100, signal } = {}) {
  return apiRequest(`/products${buildQuery({ pageNumber, pageSize })}`, { signal })
}

export function getProduct(productId, { signal } = {}) {
  return apiRequest(`/products/${encodeURIComponent(productId)}`, { signal })
}

export function getCategories({ signal } = {}) {
  return apiRequest('/categories', { signal })
}

export function getBrands({ signal } = {}) {
  return apiRequest('/brands', { signal })
}

export function createProduct(payload) {
  return apiRequest('/products', {
    method: 'POST',
    body: payload,
  })
}

export function updateProduct(productId, payload) {
  return apiRequest(`/products/${encodeURIComponent(productId)}`, {
    method: 'PUT',
    body: payload,
  })
}

export function deleteProduct(productId) {
  return apiRequest(`/products/${encodeURIComponent(productId)}`, {
    method: 'DELETE',
  })
}

export function getPaymentMethods({ signal } = {}) {
  return apiRequest('/payment-methods', { signal })
}

export function getCountries({ signal } = {}) {
  return apiRequest('/countries', { signal })
}

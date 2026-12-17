import { apiRequest } from '../api/client.js'

export function getCart({ signal } = {}) {
  return apiRequest('/carts', { signal })
}

export function addCartItem(productId, quantity) {
  return apiRequest('/carts', {
    method: 'POST',
    body: { productId, quantity },
  })
}

export function updateCartItem(productId, quantity) {
  return apiRequest(`/carts/${encodeURIComponent(productId)}`, {
    method: 'PUT',
    body: { quantity },
  })
}

export function removeCartItem(productId) {
  return apiRequest(`/carts/${encodeURIComponent(productId)}`, {
    method: 'DELETE',
  })
}

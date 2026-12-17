import { apiRequest, buildQuery } from '../api/client.js'

export function getOrders({ pageNumber = 1, pageSize = 8, signal } = {}) {
  return apiRequest(`/orders${buildQuery({ pageNumber, pageSize })}`, { signal })
}

export function getOrder(orderId, { signal } = {}) {
  return apiRequest(`/orders/${encodeURIComponent(orderId)}`, { signal })
}

export function createOrder(paymentMethodId) {
  return apiRequest('/orders', {
    method: 'POST',
    body: { paymentMethodId },
  })
}

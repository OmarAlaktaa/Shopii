import { apiRequest, buildQuery } from '../api/client.js'

export function getOrders({ pageNumber = 1, pageSize = 8, signal } = {}) {
  return apiRequest(`/orders${buildQuery({ pageNumber, pageSize })}`, { signal })
}

export function getAllOrders({ pageNumber = 1, pageSize = 10, signal } = {}) {
  return apiRequest(`/admin/orders${buildQuery({ pageNumber, pageSize })}`, { signal })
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

export function updateOrderStatus(orderId, orderStatusId) {
  return apiRequest(`/admin/orders/${encodeURIComponent(orderId)}/status`, {
    method: 'PUT',
    body: { orderStatusId },
  })
}

import { translate } from '../services/localization/translator.js'

export const ROLES = {
  Customer: { id: 1, title: 'Customer', key: 'role.Customer' },
  Admin: { id: 2, title: 'Admin', key: 'role.Admin' },
  Manager: { id: 3, title: 'Manager', key: 'role.Manager' },
  Support: { id: 4, title: 'Support', key: 'role.Support' },
}

export const ROLE_OPTIONS = [
  ROLES.Customer,
  ROLES.Admin,
  ROLES.Manager,
  ROLES.Support,
]

export const PERMISSIONS = {
  ManageProducts: 'ManageProducts',
  ManageUsers: 'ManageUsers',
  AssignRoles: 'AssignRoles',
  ViewAllOrders: 'ViewAllOrders',
  ManageOrders: 'ManageOrders',
}

export function hasPermission(user, permission) {
  return Array.isArray(user?.permissions) && user.permissions.includes(permission)
}

export function canManageProducts(user) {
  return hasPermission(user, PERMISSIONS.ManageProducts)
}

export function canManageUsers(user) {
  return hasPermission(user, PERMISSIONS.ManageUsers)
}

export function canAssignRoles(user) {
  return hasPermission(user, PERMISSIONS.AssignRoles)
}

export function canViewAllOrders(user) {
  return hasPermission(user, PERMISSIONS.ViewAllOrders)
}

export function canManageOrders(user) {
  return hasPermission(user, PERMISSIONS.ManageOrders)
}

export function canAccessManagement(user) {
  return (
    canManageProducts(user) ||
    canManageUsers(user) ||
    canViewAllOrders(user) ||
    canManageOrders(user)
  )
}

export function getRoleLabel(user) {
  const title = user?.roleTitle || 'Customer'
  const key = `role.${title}`
  const translated = translate(key)
  return translated === key ? title : translated
}

export function formatPermissionLabel(permission) {
  const key = `permission.${permission}`
  return translate(key) === key ? permission : translate(key)
}

export const ROLES = {
  Customer: { id: 1, title: 'Customer' },
  Admin: { id: 2, title: 'Admin' },
  Manager: { id: 3, title: 'Manager' },
  Support: { id: 4, title: 'Support' },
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
  return user?.roleTitle || 'Customer'
}

export function formatPermissionLabel(permission) {
  const labels = {
    BrowseProducts: 'Browse products',
    ManageProducts: 'Manage products',
    ManageUsers: 'Manage users',
    AssignRoles: 'Assign roles',
    ViewAllOrders: 'View all orders',
    ManageOrders: 'Manage orders',
    ManageOwnProfile: 'Manage profile',
    ManageOwnCart: 'Manage cart',
    PlaceOrders: 'Place orders',
    ViewOwnOrders: 'View own orders',
  }

  return labels[permission] || permission
}

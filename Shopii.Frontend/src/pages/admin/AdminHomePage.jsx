import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'
import { PERMISSIONS, formatPermissionLabel } from '../../utils/authorization.js'
import { Notice } from '../../components/common/PageParts.jsx'
import { Icon } from '../../components/common/Icon.jsx'

const SECTIONS = [
  {
    permission: PERMISSIONS.ManageUsers,
    to: '/admin/users',
    title: 'Users',
    description: 'Review accounts, update details, and assign roles by user ID.',
  },
  {
    permission: PERMISSIONS.ManageProducts,
    to: '/admin/products',
    title: 'Products',
    description: 'Create, edit, and remove products from the catalogue.',
  },
  {
    permission: PERMISSIONS.ViewAllOrders,
    to: '/admin/orders',
    title: 'Orders',
    description: 'View every order and update order status when needed.',
  },
]

export function AdminHomePage() {
  const { can, roleTitle, permissions, roleMismatch } = useAuth()
  const sections = SECTIONS.filter((section) => can(section.permission))

  return (
    <div className="admin-home">
      {roleMismatch ? (
        <Notice tone="warning" title="Sign in again to refresh access">
          Your token role and your current account role do not match. Sign out and sign in again after a role change.
        </Notice>
      ) : null}

      <div className="admin-cards">
        {sections.map((section) => (
          <Link key={section.to} to={section.to} className="admin-card admin-card--link">
            <p className="eyebrow">Section</p>
            <h2>{section.title}</h2>
            <p>{section.description}</p>
            <span className="text-link">
              Open {section.title.toLowerCase()} <Icon name="arrow-right" size={15} />
            </span>
          </Link>
        ))}
      </div>

      <div className="admin-card">
        <p className="eyebrow">Current access</p>
        <h2>{roleTitle || 'Account'}</h2>
        <p className="admin-muted">
          {permissions.length > 0
            ? permissions.map(formatPermissionLabel).join(' · ')
            : 'No management permissions are assigned to this account.'}
        </p>
      </div>
    </div>
  )
}

import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'
import { PERMISSIONS } from '../../utils/authorization.js'
import { PageIntro } from '../../components/common/PageParts.jsx'

const NAV_ITEMS = [
  { to: '/admin', label: 'Overview', end: true, permission: null },
  { to: '/admin/users', label: 'Users', permission: PERMISSIONS.ManageUsers },
  { to: '/admin/products', label: 'Products', permission: PERMISSIONS.ManageProducts },
  { to: '/admin/orders', label: 'Orders', permission: PERMISSIONS.ViewAllOrders },
]

export function AdminLayout() {
  const { can, roleTitle } = useAuth()
  const items = NAV_ITEMS.filter((item) => !item.permission || can(item.permission))

  return (
    <div className="container admin-page">
      <PageIntro
        eyebrow="Management"
        title="The work behind the shop."
        lede="Manage the parts of Shopii your account has access to. Changes are saved through the API and follow your role permissions."
        aside={
          <div className="catalog-intro-aside">
            <span className="eyebrow">Role</span>
            <strong>{roleTitle || 'Account'}</strong>
            <span>signed in</span>
          </div>
        }
      />

      <nav className="admin-subnav" aria-label="Management sections">
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              `admin-subnav__link ${isActive ? 'is-active' : ''}`.trim()
            }
          >
            {item.label}
          </NavLink>
        ))}
      </nav>

      <Outlet />
    </div>
  )
}

import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'
import { useLanguage } from '../../context/LanguageContext.jsx'
import { PERMISSIONS } from '../../utils/authorization.js'
import { PageIntro } from '../../components/common/PageParts.jsx'

const NAV_ITEMS = [
  { to: '/admin', labelKey: 'admin.nav.overview', end: true, permission: null },
  { to: '/admin/users', labelKey: 'admin.nav.users', permission: PERMISSIONS.ManageUsers },
  { to: '/admin/products', labelKey: 'admin.nav.products', permission: PERMISSIONS.ManageProducts },
  { to: '/admin/orders', labelKey: 'admin.nav.orders', permission: PERMISSIONS.ViewAllOrders },
]

export function AdminLayout() {
  const { t } = useLanguage()
  const { can, roleTitle } = useAuth()
  const items = NAV_ITEMS.filter((item) => !item.permission || can(item.permission))

  return (
    <div className="container admin-page">
      <PageIntro
        eyebrow={t('admin.eyebrow')}
        title={t('admin.title')}
        lede={t('admin.lede')}
        aside={
          <div className="catalog-intro-aside">
            <span className="eyebrow">{t('admin.aside.role')}</span>
            <strong>{roleTitle || t('admin.aside.fallback')}</strong>
            <span>{t('admin.aside.signedIn')}</span>
          </div>
        }
      />

      <nav className="admin-subnav" aria-label={t('admin.nav.aria')}>
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              `admin-subnav__link ${isActive ? 'is-active' : ''}`.trim()
            }
          >
            {t(item.labelKey)}
          </NavLink>
        ))}
      </nav>

      <Outlet />
    </div>
  )
}

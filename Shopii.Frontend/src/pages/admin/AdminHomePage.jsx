import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'
import { useLanguage } from '../../context/LanguageContext.jsx'
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js'
import { PERMISSIONS, formatPermissionLabel } from '../../utils/authorization.js'
import { Notice } from '../../components/common/PageParts.jsx'
import { Icon } from '../../components/common/Icon.jsx'

const SECTIONS = [
  {
    permission: PERMISSIONS.ManageUsers,
    to: '/admin/users',
    titleKey: 'admin.home.users',
    descriptionKey: 'admin.home.usersBody',
  },
  {
    permission: PERMISSIONS.ManageProducts,
    to: '/admin/products',
    titleKey: 'admin.home.products',
    descriptionKey: 'admin.home.productsBody',
  },
  {
    permission: PERMISSIONS.ViewAllOrders,
    to: '/admin/orders',
    titleKey: 'admin.home.orders',
    descriptionKey: 'admin.home.ordersBody',
  },
]

export function AdminHomePage() {
  const { t } = useLanguage()
  useDocumentTitle(t('admin.nav.overview'))
  const { can, roleTitle, permissions, roleMismatch } = useAuth()
  const sections = SECTIONS.filter((section) => can(section.permission))

  return (
    <div className="admin-home">
      {roleMismatch ? (
        <Notice tone="warning" title={t('admin.home.roleNoticeTitle')}>
          {t('admin.home.roleNoticeBody')}
        </Notice>
      ) : null}

      <div className="admin-cards">
        {sections.map((section) => (
          <Link key={section.to} to={section.to} className="admin-card admin-card--link">
            <p className="eyebrow">{t('admin.home.section')}</p>
            <h2>{t(section.titleKey)}</h2>
            <p>{t(section.descriptionKey)}</p>
            <span className="text-link">
              {t('admin.home.open', { section: t(section.titleKey).toLowerCase() })} <Icon name="arrow-right" size={15} />
            </span>
          </Link>
        ))}
      </div>

      <div className="admin-card">
        <p className="eyebrow">{t('admin.home.access')}</p>
        <h2>{roleTitle || t('admin.aside.fallback')}</h2>
        <p className="admin-muted">
          {permissions.length > 0
            ? permissions.map(formatPermissionLabel).join(' · ')
            : t('admin.home.noPermissions')}
        </p>
      </div>
    </div>
  )
}

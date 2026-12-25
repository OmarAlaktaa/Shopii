import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'
import { Icon } from '../components/common/Icon.jsx'
import { useLanguage } from '../context/LanguageContext.jsx'

export function AccessDeniedPage() {
  const { t } = useLanguage()

  useDocumentTitle(t('accessDenied.doc.title'))
  const { roleTitle } = useAuth()

  return (
    <div className="container section">
      <div className="empty-state">
        <span className="empty-state__icon" aria-hidden="true">
          <Icon name="info" size={28} />
        </span>
        <p className="eyebrow">{t('accessDenied.eyebrow')}</p>
        <h1 className="empty-state__title">{t('accessDenied.title')}</h1>
        <p className="empty-state__message">
          {roleTitle
            ? t('accessDenied.withRole', { role: roleTitle })
            : t('accessDenied.noRole')}
        </p>
        <div className="empty-state__action admin-actions">
          <Link to="/profile" className="btn btn--dark">
            {t('accessDenied.account')}
          </Link>
          <Link to="/shop" className="btn btn--outline">
            {t('accessDenied.back')}
          </Link>
        </div>
      </div>
    </div>
  )
}

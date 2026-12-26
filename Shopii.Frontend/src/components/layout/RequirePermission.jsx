import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'
import { hasPermission } from '../../utils/authorization.js'
import { AccessDeniedPage } from '../../pages/AccessDeniedPage.jsx'
import { PageLoader } from '../common/Spinner.jsx'
import { useLanguage } from '../../context/LanguageContext.jsx'

export function RequirePermission({ permission, anyOf, children }) {
  const { t } = useLanguage()

  const { isAuthenticated, isInitializing, user } = useAuth()
  const location = useLocation()

  if (isInitializing) {
    return (
      <div className="container protected-loader">
        <PageLoader label={t('common.loading.session')} />
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  const allowed = Array.isArray(anyOf)
    ? anyOf.some((value) => hasPermission(user, value))
    : hasPermission(user, permission)

  if (!allowed) {
    return <AccessDeniedPage />
  }

  return children
}

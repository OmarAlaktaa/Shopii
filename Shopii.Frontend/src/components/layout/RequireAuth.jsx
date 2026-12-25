import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'
import { PageLoader } from '../common/Spinner.jsx'
import { useLanguage } from '../../context/LanguageContext.jsx'

export function RequireAuth({ children }) {
  const { t } = useLanguage()

  const { isAuthenticated, isInitializing } = useAuth()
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

  return children
}

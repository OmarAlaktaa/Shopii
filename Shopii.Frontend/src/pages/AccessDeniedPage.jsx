import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'
import { Icon } from '../components/common/Icon.jsx'

export function AccessDeniedPage() {
  useDocumentTitle('Access unavailable')
  const { roleTitle } = useAuth()

  return (
    <div className="container section">
      <div className="empty-state">
        <span className="empty-state__icon" aria-hidden="true">
          <Icon name="info" size={28} />
        </span>
        <p className="eyebrow">Access</p>
        <h1 className="empty-state__title">This page isn’t available for your account.</h1>
        <p className="empty-state__message">
          {roleTitle
            ? `Your current role (${roleTitle}) doesn’t have permission to view this page.`
            : 'Your account doesn’t have permission to view this page.'}
        </p>
        <div className="empty-state__action admin-actions">
          <Link to="/profile" className="btn btn--dark">
            Go to your account
          </Link>
          <Link to="/shop" className="btn btn--outline">
            Back to shop
          </Link>
        </div>
      </div>
    </div>
  )
}

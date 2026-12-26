import { Link, useRouteError } from 'react-router-dom'
import { Logo } from '../components/common/Logo.jsx'
import { Icon } from '../components/common/Icon.jsx'
import { useLanguage } from '../context/LanguageContext.jsx'

export function RouteErrorPage() {
  const { t } = useLanguage()

  const error = useRouteError()
  const status = error?.status

  return (
    <div className="route-error">
      <div className="container route-error__inner">
        <Logo />
        <div className="route-error__body">
          <p className="eyebrow">{t('routeError.eyebrow')}</p>
          <h1>{status === 404 ? t('routeError.notFoundTitle') : t('routeError.otherTitle')}</h1>
          <p>
            {status === 404
              ? t('routeError.notFoundBody')
              : t('routeError.otherBody')}
          </p>
          <div className="route-error__actions">
            <Link to="/" className="btn btn--dark">
              {t('routeError.back')}
            </Link>
            <Link to="/shop" className="text-link">
              {t('routeError.browse')} <Icon name="arrow-right" size={15} />
            </Link>
          </div>
        </div>
        <p className="route-error__footer">{t('common.brand')} · {new Date().getFullYear()}</p>
      </div>
    </div>
  )
}

import { Icon } from './Icon.jsx'
import { useLanguage } from '../../context/LanguageContext.jsx'
import { translate } from '../../services/localization/translator.js'

export function ErrorState({ title = translate('common.somethingWrong'), message, onRetry, retryLabel = translate('common.tryAgain') }) {
  return (
    <div className="state state--error" role="alert">
      <span className="state__mark" aria-hidden="true">
        <Icon name="alert" size={26} />
      </span>
      <h2 className="state__title">{title}</h2>
      {message ? <p className="state__copy">{message}</p> : null}
      {onRetry ? (
        <button type="button" className="btn btn--outline" onClick={onRetry}>
          {retryLabel}
        </button>
      ) : null}
    </div>
  )
}

export function EmptyState({ title, message, action, icon = 'spark' }) {
  return (
    <div className="state state--empty">
      <span className="state__mark" aria-hidden="true">
        <Icon name={icon} size={26} />
      </span>
      <h2 className="state__title">{title}</h2>
      {message ? <p className="state__copy">{message}</p> : null}
      {action ? <div className="state__action">{action}</div> : null}
    </div>
  )
}

export function SetupNotice({ compact = false }) {
  const { t } = useLanguage()

  return (
    <div className={`setup-notice ${compact ? 'setup-notice--compact' : ''}`.trim()}>
      <span className="setup-notice__mark" aria-hidden="true">
        <Icon name="info" size={20} />
      </span>
      <div>
        <h2 className="setup-notice__title">{t('common.error.catalogTitle')}</h2>
        <p>
          {t('common.error.catalogBody')}
        </p>
      </div>
    </div>
  )
}

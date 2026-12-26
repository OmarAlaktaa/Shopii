import { translate } from '../../services/localization/translator.js'
export function Spinner({ label = translate('common.loading'), size = 'md' }) {
  return (
    <span className={`spinner spinner--${size}`} role="status" aria-label={label}>
      <span className="visually-hidden">{label}</span>
    </span>
  )
}

export function PageLoader({ label = translate('common.loading') }) {
  return (
    <div className="page-loader" role="status" aria-live="polite">
      <Spinner label={label} size="lg" />
      <p>{label}</p>
    </div>
  )
}

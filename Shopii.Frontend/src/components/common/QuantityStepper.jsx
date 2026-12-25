import { Icon } from './Icon.jsx'
import { useLanguage } from '../../context/LanguageContext.jsx'
import { translate } from '../../services/localization/translator.js'

export function QuantityStepper({
  value,
  onChange,
  min = 1,
  max = 10,
  disabled = false,
  label = translate('common.quantity'),
  compact = false,
}) {
  const { t } = useLanguage()

  const decreaseDisabled = disabled || value <= min
  const increaseDisabled = disabled || value >= max

  return (
    <div className={`qty ${compact ? 'qty--compact' : ''}`.trim()} role="group" aria-label={label}>
      <button
        type="button"
        className="qty__button"
        onClick={() => onChange(value - 1)}
        disabled={decreaseDisabled}
        aria-label={t('common.quantity.decrease')}
      >
        <Icon name="minus" size={14} />
      </button>
      <output className="qty__value" aria-live="polite">
        {value}
      </output>
      <button
        type="button"
        className="qty__button"
        onClick={() => onChange(value + 1)}
        disabled={increaseDisabled}
        aria-label={t('common.quantity.increase')}
      >
        <Icon name="plus" size={14} />
      </button>
    </div>
  )
}

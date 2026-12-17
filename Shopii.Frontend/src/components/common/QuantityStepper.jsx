import { Icon } from './Icon.jsx'

export function QuantityStepper({
  value,
  onChange,
  min = 1,
  max = 10,
  disabled = false,
  label = 'Quantity',
  compact = false,
}) {
  const decreaseDisabled = disabled || value <= min
  const increaseDisabled = disabled || value >= max

  return (
    <div className={`qty ${compact ? 'qty--compact' : ''}`.trim()} role="group" aria-label={label}>
      <button
        type="button"
        className="qty__button"
        onClick={() => onChange(value - 1)}
        disabled={decreaseDisabled}
        aria-label="Decrease quantity"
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
        aria-label="Increase quantity"
      >
        <Icon name="plus" size={14} />
      </button>
    </div>
  )
}

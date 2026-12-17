import { formatCurrency } from '../../utils/format.js'

export function Price({ amount, compareAt, className = '', showDiscount = false }) {
  const value = Number(amount) || 0
  const was = Number(compareAt) || 0
  const hasCompare = was > value
  const discount = hasCompare ? Math.round(((was - value) / was) * 100) : 0

  return (
    <span className={`price ${className}`.trim()}>
      <span className="price__now">{formatCurrency(value)}</span>
      {hasCompare ? <s className="price__was">{formatCurrency(was)}</s> : null}
      {showDiscount && discount > 0 ? (
        <span className="price__discount">−{discount}%</span>
      ) : null}
    </span>
  )
}

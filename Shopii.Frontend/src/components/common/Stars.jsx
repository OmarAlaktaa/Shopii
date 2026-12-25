import { clamp } from '../../utils/format.js'
import { useLanguage } from '../../context/LanguageContext.jsx'

const STAR_COUNT = 5

export function Stars({ rating = 0, count, size = 11, showValue = false }) {
  const { t } = useLanguage()
  const percent = clamp((Number(rating) / 5) * 100, 0, 100)
  const label =
    typeof count === 'number'
      ? t('common.stars.withCount', { rating: Number(rating).toFixed(1), count })
      : t('common.stars.simple', { rating: Number(rating).toFixed(1) })

  return (
    <span className="stars" role="img" aria-label={label}>
      <span className="stars__stack" aria-hidden="true" style={{ '--star-size': `${size}px` }}>
        <span className="stars__row stars__row--empty">
          {Array.from({ length: STAR_COUNT }, (_, index) => (
            <Star key={index} />
          ))}
        </span>
        <span className="stars__fill" style={{ width: `${percent}%` }}>
          <span className="stars__row">
            {Array.from({ length: STAR_COUNT }, (_, index) => (
              <Star key={index} />
            ))}
          </span>
        </span>
      </span>
      {showValue ? <span className="stars__value">{Number(rating).toFixed(1)}</span> : null}
      {typeof count === 'number' ? <span className="stars__count">{count}</span> : null}
    </span>
  )
}

function Star() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="m12 2.6 2.9 5.9 6.5.9-4.7 4.6 1.1 6.4-5.8-3-5.8 3 1.1-6.4L2.6 9.4l6.5-.9L12 2.6Z" />
    </svg>
  )
}

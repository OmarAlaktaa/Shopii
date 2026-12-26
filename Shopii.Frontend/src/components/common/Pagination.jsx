import { Icon } from './Icon.jsx'
import { useLanguage } from '../../context/LanguageContext.jsx'
import { translate } from '../../services/localization/translator.js'

function buildPages(current, total) {
  if (total <= 7) return Array.from({ length: total }, (_, index) => index + 1)

  const pages = new Set([1, total, current - 1, current, current + 1])
  const sorted = [...pages].filter((page) => page >= 1 && page <= total).sort((a, b) => a - b)
  const output = []
  let previous = 0

  for (const page of sorted) {
    if (previous && page - previous > 1) output.push(`gap-${previous}`)
    output.push(page)
    previous = page
  }

  return output
}

export function Pagination({ page, totalPages, onPageChange, label = translate('common.pagination') }) {
  const { t } = useLanguage()

  if (!totalPages || totalPages <= 1) return null
  const pages = buildPages(page, totalPages)

  return (
    <nav className="pagination" aria-label={label}>
      <button
        type="button"
        className="pagination__arrow"
        onClick={() => onPageChange(page - 1)}
        disabled={page <= 1}
        aria-label={t('common.pagination.prevAria')}
      >
        <Icon name="chevron-left" size={16} />
        <span>{t('common.pagination.prev')}</span>
      </button>

      <ul className="pagination__pages">
        {pages.map((item) =>
          typeof item === 'number' ? (
            <li key={item}>
              <button
                type="button"
                className={`pagination__page ${item === page ? 'is-current' : ''}`.trim()}
                onClick={() => onPageChange(item)}
                aria-current={item === page ? 'page' : undefined}
                aria-label={t('common.pagination.page', { page: item })}
              >
                {item}
              </button>
            </li>
          ) : (
            <li key={item} className="pagination__gap" aria-hidden="true">
              …
            </li>
          ),
        )}
      </ul>

      <button
        type="button"
        className="pagination__arrow"
        onClick={() => onPageChange(page + 1)}
        disabled={page >= totalPages}
        aria-label={t('common.pagination.nextAria')}
      >
        <span>{t('common.pagination.next')}</span>
        <Icon name="chevron-right" size={16} />
      </button>
    </nav>
  )
}

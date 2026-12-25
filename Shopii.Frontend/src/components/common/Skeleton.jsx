import { useLanguage } from '../../context/LanguageContext.jsx'
export function Skeleton({ className = '', style }) {
  return <span className={`skeleton ${className}`.trim()} style={style} aria-hidden="true" />
}

export function ProductCardSkeleton() {
  return (
    <div className="product-card product-card--skeleton">
      <Skeleton className="skeleton--media" />
      <div className="skeleton-lines">
        <Skeleton className="skeleton--eyebrow" />
        <Skeleton className="skeleton--title" />
        <Skeleton className="skeleton--price" />
      </div>
    </div>
  )
}

export function ProductGridSkeleton({ count = 9 }) {
  const { t } = useLanguage()

  return (
    <div className="product-grid" aria-busy="true" aria-label={t('common.loading.products')}>
      {Array.from({ length: count }, (_, index) => (
        <ProductCardSkeleton key={index} />
      ))}
    </div>
  )
}

import { useMemo, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { useCart } from '../context/CartContext.jsx'
import { useCatalog } from '../features/products/useCatalog.js'
import { useProduct } from '../features/products/useProduct.js'
import { ProductGallery } from '../features/products/ProductGallery.jsx'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'
import { formatCurrency, formatDate } from '../utils/format.js'
import { Breadcrumbs } from '../components/common/PageParts.jsx'
import { Icon } from '../components/common/Icon.jsx'
import { Price } from '../components/common/Price.jsx'
import { ProductCard } from '../components/common/ProductCard.jsx'
import { QuantityStepper } from '../components/common/QuantityStepper.jsx'
import { SectionHead } from '../components/common/PageParts.jsx'
import { Skeleton } from '../components/common/Skeleton.jsx'
import { Stars } from '../components/common/Stars.jsx'
import { EmptyState, ErrorState } from '../components/common/States.jsx'
import { useLanguage } from '../context/LanguageContext.jsx'

export function ProductPage() {
  const { productId } = useParams()
  return <ProductView key={productId} productId={productId} />
}

function ProductView({ productId }) {
  const { t } = useLanguage()

  const { product, status, error, reload } = useProduct(productId)
  const { products } = useCatalog()
  const { isAuthenticated } = useAuth()
  const { addItem, pendingProductId } = useCart()
  const location = useLocation()
  const [quantity, setQuantity] = useState(1)

  useDocumentTitle(
    product ? product.name : status === 'error' ? t('product.doc.unavailable') : t('product.doc.default'),
  )

  const related = useMemo(() => {
    if (!product) return []
    const sameCategory = products.filter(
      (item) => item.productId !== product.productId && item.meta.categoryId === product.meta.categoryId,
    )
    const others = products.filter(
      (item) =>
        item.productId !== product.productId &&
        item.meta.categoryId !== product.meta.categoryId,
    )
    return [...sameCategory, ...others].slice(0, 4)
  }, [products, product])

  if (status === 'loading') {
    return (
      <div className="container product-page">
        <div className="product-detail product-detail--skeleton" aria-busy="true">
          <Skeleton className="skeleton--gallery" />
          <div className="skeleton-product-info">
            <Skeleton className="skeleton--eyebrow" />
            <Skeleton className="skeleton--heading" />
            <Skeleton className="skeleton--line" />
            <Skeleton className="skeleton--line skeleton--line-short" />
            <Skeleton className="skeleton--price" />
            <Skeleton className="skeleton--button" />
          </div>
        </div>
      </div>
    )
  }

  if (status === 'error' && error?.status !== 404) {
    return (
      <div className="container section">
        <ErrorState
          title={t('product.errorTitle')}
          message={error?.message}
          onRetry={reload}
        />
      </div>
    )
  }

  if (!product) {
    return (
      <div className="container section">
        <EmptyState
          icon="package"
          title={t('product.emptyTitle')}
          message={t('product.emptyBody')}
          action={
            <Link to="/shop" className="btn btn--dark">
              {t('product.browseEdit')}
            </Link>
          }
        />
      </div>
    )
  }

  const meta = product.meta
  const stock = meta.stock
  const canBuy = stock > 0
  const maxQuantity = Math.max(1, Math.min(10, stock || 1))
  const isPending = pendingProductId === product.productId
  const lowStock = stock > 0 && stock <= 5
  const returnTo = encodeURIComponent(`${location.pathname}${location.search}`)

  async function handleAdd() {
    if (!isAuthenticated || !canBuy || isPending) return
    await addItem(product.productId, quantity).catch(() => {})
  }

  return (
    <div className="container product-page">
      <Breadcrumbs
        items={[
          { label: t('product.breadcrumb.home'), to: '/' },
          { label: t('product.breadcrumb.shop'), to: '/shop' },
          { label: product.category.name, to: `/shop?category=${product.category.id}` },
          { label: product.name },
        ]}
      />

      <div className="product-detail">
        <ProductGallery key={product.productId} images={meta.images} name={product.name} />

        <div className="product-info">
          <p className="eyebrow">
            {meta.brandName} Â· {product.category.name}
          </p>
          <h1 className="product-info__title">{product.name}</h1>

          <div className="product-info__rating">
            <Stars rating={meta.rating} count={meta.reviewCount} showValue size={13} />
            <span className="product-info__rating-label">{t('product.reviews')}</span>
          </div>

          <div className="product-info__price">
            <Price amount={product.soldPrice ?? meta.price} compareAt={meta.compareAtPrice} showDiscount />
            <span className="product-info__currency">{t('common.usd')}</span>
          </div>

          <p className="product-info__description">{product.description}</p>

          <div className={`product-info__stock ${lowStock ? 'is-low' : ''} ${!canBuy ? 'is-out' : ''}`.trim()}>
            <span className="product-info__stock-dot" aria-hidden="true" />
            {canBuy
              ? lowStock
                ? t('product.lowStock', { count: stock })
                : t('product.inStock')
              : t('product.outOfStock')}
          </div>

          <div className="product-info__buy">
            <div className="product-info__qty">
              <span className="field__label">{t('common.quantity')}</span>
              <QuantityStepper
                value={quantity}
                onChange={setQuantity}
                min={1}
                max={maxQuantity}
                disabled={!canBuy || isPending}
              />
            </div>

            {isAuthenticated ? (
              <button
                type="button"
                className="btn btn--dark btn--wide product-info__add"
                onClick={handleAdd}
                disabled={!canBuy || isPending}
              >
                {isPending
                  ? t('product.adding')
                  : canBuy
                    ? t('product.addToBag', { price: formatCurrency(Number(product.soldPrice ?? meta.price) * quantity) })
                    : t('product.soldOut')}
              </button>
            ) : (
              <Link
                to={`/login?returnTo=${returnTo}`}
                className="btn btn--dark btn--wide product-info__add"
              >
                {t('product.signInToAdd')}
              </Link>
            )}
          </div>

          <p className="product-info__fine">
            <Icon name="info" size={14} /> {t('product.paymentNote')}
          </p>

          <div className="accordions">
            <details className="accordion">
              <summary>
                {t('product.materials.title')}
                <Icon name="chevron-down" size={16} className="accordion__icon" />
              </summary>
              <div className="accordion__body">
                <p>{meta.materials}</p>
                <p className="accordion__muted">
                  {t('product.materials.body')}
                </p>
              </div>
            </details>

            <details className="accordion">
              <summary>
                {t('product.delivery.title')}
                <Icon name="chevron-down" size={16} className="accordion__icon" />
              </summary>
              <div className="accordion__body">
                <p>
                  {t('product.delivery.body')}
                </p>
                <p className="accordion__muted">
                  {t('product.delivery.note')}
                </p>
              </div>
            </details>

            <details className="accordion">
              <summary>
                {t('product.about.title')}
                <Icon name="chevron-down" size={16} className="accordion__icon" />
              </summary>
              <div className="accordion__body">
                <p>
                  {t('product.about.body')}
                </p>
              </div>
            </details>
          </div>

          <dl className="product-meta">
            <div>
              <dt>{t('product.fact.brand')}</dt>
              <dd>{meta.brandName}</dd>
            </div>
            <div>
              <dt>{t('product.fact.department')}</dt>
              <dd>{product.category.name}</dd>
            </div>
            <div>
              <dt>{t('product.fact.reference')}</dt>
              <dd className="mono">{product.productId.slice(0, 8).toUpperCase()}</dd>
            </div>
            <div>
              <dt>{t('product.fact.added')}</dt>
              <dd>{formatDate(product.createdAt)}</dd>
            </div>
          </dl>
        </div>
      </div>

      {related.length > 0 ? (
        <section className="section related">
          <SectionHead
            eyebrow={t('product.related.title')}
            title={t('product.related.subtitle')}
            action={
              <Link to={`/shop?category=${product.category.id}`} className="text-link">
                {t('product.moreCategory', { category: product.category.name.toLowerCase() })} <Icon name="arrow-right" size={15} />
              </Link>
            }
          />
          <div className="product-grid product-grid--4">
            {related.map((item, index) => (
              <ProductCard key={item.productId} product={item} index={index} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  )
}

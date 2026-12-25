import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { useCart } from '../context/CartContext.jsx'
import { useCatalog } from '../features/products/useCatalog.js'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'
import { formatCurrency } from '../utils/format.js'
import { Icon } from '../components/common/Icon.jsx'
import { PageIntro } from '../components/common/PageParts.jsx'
import { ProductImage } from '../components/common/ProductImage.jsx'
import { QuantityStepper } from '../components/common/QuantityStepper.jsx'
import { Skeleton } from '../components/common/Skeleton.jsx'
import { Spinner } from '../components/common/Spinner.jsx'
import { EmptyState, ErrorState } from '../components/common/States.jsx'
import { useLanguage } from '../context/LanguageContext.jsx'

export function CartPage() {
  const { t } = useLanguage()

  useDocumentTitle(t('cart.doc.title'))
  const { isAuthenticated, isInitializing } = useAuth()
  const { productById } = useCatalog()
  const {
    cart,
    status,
    error,
    reload,
    updateQuantity,
    removeItem,
    pendingProductId,
    itemCount,
    subtotal,
  } = useCart()

  if (isInitializing) {
    return (
      <div className="container section">
        <Spinner label={t('cart.sessionLoading')} size="lg" />
      </div>
    )
  }

  if (!isAuthenticated) {
    return (
      <div className="container">
        <PageIntro
          eyebrow={t('cart.doc.title')}
          title={t('cart.signInTitle')}
          lede={t('cart.signInBody')}
        />
        <div className="signed-out-panel">
          <div className="signed-out-panel__mark" aria-hidden="true">
            <Icon name="bag" size={30} />
          </div>
          <div>
            <h2>{t('cart.signInPrompt')}</h2>
            <p>
              {t('cart.signInHint')}
            </p>
            <div className="signed-out-panel__actions">
              <Link to="/login?returnTo=%2Fcart" className="btn btn--dark">
                {t('cart.signInAction')}
              </Link>
              <Link to="/register" className="btn btn--outline">
                {t('cart.createAccount')}
              </Link>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (status === 'loading' && !cart) {
    return (
      <div className="container section">
        <Skeleton className="skeleton--heading" />
        <div className="cart-layout cart-layout--skeleton">
          <div className="skeleton-lines">
            <Skeleton className="skeleton--cart-line" />
            <Skeleton className="skeleton--cart-line" />
          </div>
          <Skeleton className="skeleton--summary" />
        </div>
      </div>
    )
  }

  if (status === 'error' && !cart) {
    return (
      <div className="container section">
        <ErrorState
          title={t('cart.errorTitle')}
          message={error?.message}
          onRetry={reload}
        />
      </div>
    )
  }

  const items = cart?.items ?? []

  if (items.length === 0) {
    return (
      <div className="container">
        <PageIntro eyebrow={t('cart.doc.title')} title={t('cart.emptyTitle')} />
        <EmptyState
          icon="bag"
          title={t('cart.emptyLede')}
          message={t('cart.emptyBody')}
          action={
            <Link to="/shop" className="btn btn--dark">
              {t('cart.shopEdit')}
            </Link>
          }
        />
      </div>
    )
  }

  return (
    <div className="container cart-page">
      <PageIntro
        eyebrow={t('cart.doc.title')}
        title={t('cart.heading')}
        lede={t('cart.body')}
        aside={
          <div className="catalog-intro-aside">
            <span className="eyebrow">{t('cart.inBag')}</span>
            <strong>{itemCount}</strong>
            <span>{itemCount === 1 ? 'object' : 'objects'}</span>
          </div>
        }
      />

      <div className="cart-layout">
        <ul className="cart-lines" aria-label={t('cart.itemsAria')}>
          {items.map((item) => {
            const product = productById.get(item.productId)
            const meta = product?.meta ?? null
            const category = product?.category ?? null
            return (
              <CartLine
                key={item.cartItem}
                item={item}
                meta={meta}
                category={category}
                pending={pendingProductId === item.productId}
                onQuantity={(next) => updateQuantity(item.productId, next).catch(() => {})}
                onRemove={() => removeItem(item.productId).catch(() => {})}
              />
            )
          })}
        </ul>

        <aside className="cart-summary" aria-label={t('cart.summaryAria')}>
          <div className="cart-summary__head">
            <h2>{t('cart.summary')}</h2>
            <span>{t('common.item', { count: itemCount })}</span>
          </div>

          <dl className="summary-lines">
            <div>
              <dt>{t('cart.subtotal')}</dt>
              <dd>{formatCurrency(subtotal)}</dd>
            </div>
            <div>
              <dt>{t('cart.shipping')}</dt>
              <dd className="summary-lines__muted">{t('common.notCalculated')}</dd>
            </div>
            <div>
              <dt>{t('cart.tax')}</dt>
              <dd className="summary-lines__muted">{t('common.notCalculated')}</dd>
            </div>
          </dl>

          <div className="summary-total">
            <span>{t('cart.total')}</span>
            <strong>{formatCurrency(subtotal)}</strong>
          </div>

          <Link to="/checkout" className="btn btn--dark btn--wide">
            {t('cart.checkout')}
          </Link>
          <Link to="/shop" className="link-button cart-summary__continue">
            {t('cart.continue')}
          </Link>

          <p className="cart-summary__note">
            <Icon name="info" size={14} /> {t('cart.apiNote')}
          </p>
        </aside>
      </div>
    </div>
  )
}

function CartLine({ item, meta, category, pending, onQuantity, onRemove }) {
  const { t } = useLanguage()

  const max = Math.max(
    1,
    Math.min(10, meta ? Math.max(meta.stock, item.quantity) : item.quantity),
  )
  const href = meta ? `/shop/${item.productId}` : null

  return (
    <li className={`cart-line ${pending ? 'is-pending' : ''}`.trim()} aria-busy={pending || undefined}>
      <div className="cart-line__media">
        {meta ? (
          href ? (
            <Link to={href} aria-label={`View ${item.productName}`}>
              <ProductImage src={meta.images[0]} alt={item.productName} className="cart-line__image" />
            </Link>
          ) : (
            <ProductImage src={meta.images[0]} alt={item.productName} className="cart-line__image" />
          )
        ) : (
          <span className="cart-line__placeholder" aria-hidden="true">
            <Icon name="package" size={24} />
          </span>
        )}
      </div>

      <div className="cart-line__main">
        <div className="cart-line__head">
          <div>
            <p className="eyebrow">
              {meta?.brandName ?? t('common.brand')} {category ? `· ${category.name}` : ''}
            </p>
            <h2 className="cart-line__title">
              {href ? <Link to={href}>{item.productName}</Link> : item.productName}
            </h2>
            {meta && meta.stock <= 5 ? (
              <p className="cart-line__stock">{t('cart.lowStock', { count: meta.stock })}</p>
            ) : null}
          </div>
          <div className="cart-line__unit">
            <span>{formatCurrency(item.unitPrice)}</span>
            <span>{t('common.each')}</span>
          </div>
        </div>

        <div className="cart-line__foot">
          <div className="cart-line__controls">
            <QuantityStepper
              value={item.quantity}
              onChange={onQuantity}
              min={1}
              max={max}
              disabled={pending}
              label={t('cart.quantityFor', { name: item.productName })}
            />
            <button
              type="button"
              className="cart-line__remove"
              onClick={onRemove}
              disabled={pending}
            >
              {pending ? <Spinner label={t('cart.updating')} size="sm" /> : <Icon name="trash" size={15} />}
              <span>{t('cart.remove')}</span>
            </button>
          </div>
          <span className="cart-line__total">{formatCurrency(item.lineTotal)}</span>
        </div>
      </div>
    </li>
  )
}

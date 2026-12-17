import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { useCart } from '../context/CartContext.jsx'
import { useCatalog } from '../features/products/useCatalog.js'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'
import { formatCurrency, pluralize } from '../utils/format.js'
import { Icon } from '../components/common/Icon.jsx'
import { PageIntro } from '../components/common/PageParts.jsx'
import { ProductImage } from '../components/common/ProductImage.jsx'
import { QuantityStepper } from '../components/common/QuantityStepper.jsx'
import { Skeleton } from '../components/common/Skeleton.jsx'
import { Spinner } from '../components/common/Spinner.jsx'
import { EmptyState, ErrorState } from '../components/common/States.jsx'

export function CartPage() {
  useDocumentTitle('Your bag')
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
        <Spinner label="Checking your session" size="lg" />
      </div>
    )
  }

  if (!isAuthenticated) {
    return (
      <div className="container">
        <PageIntro
          eyebrow="Your bag"
          title="A bag that belongs to you."
          lede="The Shopii bag is stored with your account by the API. Sign in to see what you have collected, change quantities, and check out."
        />
        <div className="signed-out-panel">
          <div className="signed-out-panel__mark" aria-hidden="true">
            <Icon name="bag" size={30} />
          </div>
          <div>
            <h2>Your bag lives with your account.</h2>
            <p>
              Sign in to view your bag, update quantities, and check out.
            </p>
            <div className="signed-out-panel__actions">
              <Link to="/login?returnTo=%2Fcart" className="btn btn--dark">
                Sign in
              </Link>
              <Link to="/register" className="btn btn--outline">
                Create an account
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
          title="Your bag could not be loaded"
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
        <PageIntro eyebrow="Your bag" title="Nothing in the bag. Yet." />
        <EmptyState
          icon="bag"
          title="A good edit starts somewhere."
          message="Browse the departments, add something you will actually use, and it will wait here for you."
          action={
            <Link to="/shop" className="btn btn--dark">
              Shop the edit
            </Link>
          }
        />
      </div>
    )
  }

  return (
    <div className="container cart-page">
      <PageIntro
        eyebrow="Your bag"
        title="A few good things."
        lede="Everything here is held against your account by the Shopii API. Quantities update immediately."
        aside={
          <div className="catalog-intro-aside">
            <span className="eyebrow">In the bag</span>
            <strong>{itemCount}</strong>
            <span>{itemCount === 1 ? 'object' : 'objects'}</span>
          </div>
        }
      />

      <div className="cart-layout">
        <ul className="cart-lines" aria-label="Bag items">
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

        <aside className="cart-summary" aria-label="Bag summary">
          <div className="cart-summary__head">
            <h2>Summary</h2>
            <span>{pluralize(itemCount, 'item')}</span>
          </div>

          <dl className="summary-lines">
            <div>
              <dt>Subtotal</dt>
              <dd>{formatCurrency(subtotal)}</dd>
            </div>
            <div>
              <dt>Shipping</dt>
              <dd className="summary-lines__muted">Not calculated</dd>
            </div>
            <div>
              <dt>Tax</dt>
              <dd className="summary-lines__muted">Not calculated</dd>
            </div>
          </dl>

          <div className="summary-total">
            <span>Total</span>
            <strong>{formatCurrency(subtotal)}</strong>
          </div>

          <Link to="/checkout" className="btn btn--dark btn--wide">
            Continue to checkout
          </Link>
          <Link to="/shop" className="link-button cart-summary__continue">
            Continue shopping
          </Link>

          <p className="cart-summary__note">
            <Icon name="info" size={14} /> The API totals the bag from current product prices.
            Shipping and tax are not part of its model, and no payment is taken.
          </p>
        </aside>
      </div>
    </div>
  )
}

function CartLine({ item, meta, category, pending, onQuantity, onRemove }) {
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
              {meta?.brandName ?? 'Shopii'} {category ? `· ${category.name}` : ''}
            </p>
            <h2 className="cart-line__title">
              {href ? <Link to={href}>{item.productName}</Link> : item.productName}
            </h2>
            {meta && meta.stock <= 5 ? (
              <p className="cart-line__stock">Only {meta.stock} left in stock</p>
            ) : null}
          </div>
          <div className="cart-line__unit">
            <span>{formatCurrency(item.unitPrice)}</span>
            <span>each</span>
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
              label={`Quantity for ${item.productName}`}
            />
            <button
              type="button"
              className="cart-line__remove"
              onClick={onRemove}
              disabled={pending}
            >
              {pending ? <Spinner label="Updating" size="sm" /> : <Icon name="trash" size={15} />}
              <span>Remove</span>
            </button>
          </div>
          <span className="cart-line__total">{formatCurrency(item.lineTotal)}</span>
        </div>
      </div>
    </li>
  )
}

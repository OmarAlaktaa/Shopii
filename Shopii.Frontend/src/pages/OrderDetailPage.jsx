import { useCallback } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { useCatalog } from '../features/products/useCatalog.js'
import { useApiResource } from '../hooks/useApiResource.js'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'
import { getOrder } from '../services/orders/orderService.js'
import { formatCurrency, formatLongDate, formatOrderNumber } from '../utils/format.js'
import { Icon } from '../components/common/Icon.jsx'
import { Breadcrumbs, PageIntro } from '../components/common/PageParts.jsx'
import { ProductImage } from '../components/common/ProductImage.jsx'
import { Skeleton } from '../components/common/Skeleton.jsx'
import { StatusPill } from '../components/common/StatusPill.jsx'
import { EmptyState, ErrorState } from '../components/common/States.jsx'

export function OrderDetailPage() {
  const { orderId } = useParams()
  const { productById } = useCatalog()
  const [searchParams] = useSearchParams()
  const placed = searchParams.get('placed') === '1'

  const load = useCallback(({ signal }) => getOrder(orderId, { signal }), [orderId])
  const { data: order, status, error, reload } = useApiResource(load)

  useDocumentTitle(order ? `Order ${formatOrderNumber(order.orderId)}` : 'Order')

  if (status === 'loading') {
    return (
      <div className="container order-detail">
        <Skeleton className="skeleton--heading" />
        <div className="order-detail__layout">
          <div className="skeleton-lines">
            <Skeleton className="skeleton--cart-line" />
            <Skeleton className="skeleton--cart-line" />
          </div>
          <Skeleton className="skeleton--summary" />
        </div>
      </div>
    )
  }

  if (status === 'error' && error?.status !== 404) {
    return (
      <div className="container section">
        <ErrorState title="This order could not be loaded" message={error?.message} onRetry={reload} />
      </div>
    )
  }

  if (!order) {
    return (
      <div className="container section">
        <EmptyState
          icon="package"
          title="We could not find that order."
          message="It may belong to another account, or the link may be out of date."
          action={
            <Link to="/orders" className="btn btn--dark">
              Back to your orders
            </Link>
          }
        />
      </div>
    )
  }

  const items = order.items ?? []
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0)

  return (
    <div className="container order-detail">
      <Breadcrumbs
        items={[
          { label: 'Home', to: '/' },
          { label: 'Orders', to: '/orders' },
          { label: formatOrderNumber(order.orderId) },
        ]}
      />

      {placed ? (
        <div className="order-confirmation" role="status">
          <span className="order-confirmation__mark" aria-hidden="true">
            <Icon name="check" size={22} />
          </span>
          <div>
            <p className="eyebrow">Order placed</p>
            <h2>Thank you for your order.</h2>
            <p>Your order has been placed and your bag has been cleared.</p>
          </div>
        </div>
      ) : null}

      <PageIntro
        eyebrow={`Order ${formatOrderNumber(order.orderId)}`}
        title={placed ? 'Thank you for your order.' : 'Order details'}
        lede={`Placed ${formatLongDate(order.createdAt)} · ${itemCount} ${
          itemCount === 1 ? 'object' : 'objects'
        }`}
        aside={<StatusPill statusId={order.orderStatusId} title={order.statusTitle} />}
      />

      <div className="order-detail__layout">
        <section className="order-detail__items" aria-label="Order items">
          <h2 className="order-detail__section-title">Items in this order</h2>
          <ul className="order-items">
            {items.map((item) => {
              const meta = productById.get(item.productId)?.meta
              const href = meta ? `/shop/${item.productId}` : null
              return (
                <li key={item.orderItemId} className="order-item">
                  <div className="order-item__media">
                    {meta ? (
                      <ProductImage
                        src={meta.images[0]}
                        alt={item.productName}
                        className="order-item__image"
                      />
                    ) : (
                      <span className="order-item__placeholder" aria-hidden="true">
                        <Icon name="package" size={20} />
                      </span>
                    )}
                  </div>
                  <div className="order-item__body">
                    <p className="eyebrow">
                      {meta?.brandName ?? 'Shopii'} {meta ? `· ${formatCurrency(item.unitPrice)} each` : ''}
                    </p>
                    <h3>
                      {href ? <Link to={href}>{item.productName}</Link> : item.productName}
                    </h3>
                    <p className="order-item__qty">Quantity {item.quantity}</p>
                  </div>
                  <span className="order-item__total">{formatCurrency(item.lineTotal)}</span>
                </li>
              )
            })}
          </ul>
        </section>

        <aside className="order-summary" aria-label="Order summary">
          <h2 className="order-detail__section-title">Summary</h2>
          <dl className="summary-lines">
            <div>
              <dt>Subtotal</dt>
              <dd>{formatCurrency(order.totalAmount)}</dd>
            </div>
          </dl>
          <div className="summary-total">
            <span>Total</span>
            <strong>{formatCurrency(order.totalAmount)}</strong>
          </div>
          <dl className="order-facts">
            <div>
              <dt>Payment method</dt>
              <dd>{order.payment?.paymentMethodTitle ?? '—'}</dd>
            </div>
            <div>
              <dt>Status</dt>
              <dd>{order.statusTitle}</dd>
            </div>
          </dl>
          <div className="order-summary__actions">
            <Link to="/orders" className="btn btn--outline">
              View all orders
            </Link>
            <Link to="/shop" className="btn btn--dark">
              Continue shopping
            </Link>
          </div>
        </aside>
      </div>
    </div>
  )
}

import { useCallback } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { useLanguage } from '../context/LanguageContext.jsx'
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
  const { t } = useLanguage()
  const { orderId } = useParams()
  const { productById } = useCatalog()
  const [searchParams] = useSearchParams()
  const placed = searchParams.get('placed') === '1'

  const load = useCallback(({ signal }) => getOrder(orderId, { signal }), [orderId])
  const { data: order, status, error, reload } = useApiResource(load)

  useDocumentTitle(order ? t('orderDetail.doc.order', { number: formatOrderNumber(order.orderId) }) : t('orderDetail.doc.default'))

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
        <ErrorState title={t('orderDetail.errorTitle')} message={error?.message} onRetry={reload} />
      </div>
    )
  }

  if (!order) {
    return (
      <div className="container section">
        <EmptyState
          icon="package"
          title={t('orderDetail.emptyTitle')}
          message={t('orderDetail.emptyBody')}
          action={
            <Link to="/orders" className="btn btn--dark">
              {t('orderDetail.back')}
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
          { label: t('orderDetail.breadcrumb.home'), to: '/' },
          { label: t('orderDetail.breadcrumb.orders'), to: '/orders' },
          { label: formatOrderNumber(order.orderId) },
        ]}
      />

      {placed ? (
        <div className="order-confirmation" role="status">
          <span className="order-confirmation__mark" aria-hidden="true">
            <Icon name="check" size={22} />
          </span>
          <div>
            <p className="eyebrow">{t('orderDetail.placedTitle')}</p>
            <h2>{t('orderDetail.placedLede')}</h2>
            <p>{t('orderDetail.placedBody')}</p>
          </div>
        </div>
      ) : null}

      <PageIntro
        eyebrow={t('orderDetail.eyebrow', { number: formatOrderNumber(order.orderId) })}
        title={placed ? t('orderDetail.title') : t('orderDetail.detailsTitle')}
        lede={t('orderDetail.placedOn', {
          date: formatLongDate(order.createdAt),
          count: t('common.object', { count: itemCount }),
        })}
        aside={<StatusPill statusId={order.orderStatusId} title={order.statusTitle} />}
      />

      <div className="order-detail__layout">
        <section className="order-detail__items" aria-label={t('orderDetail.itemsAria')}>
          <h2 className="order-detail__section-title">{t('orderDetail.itemsTitle')}</h2>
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
                      {meta?.brandName ?? t('common.brand')}{' '}
                      {meta ? `· ${formatCurrency(item.unitPrice)} ${t('common.each')}` : ''}
                    </p>
                    <h3>
                      {href ? <Link to={href}>{item.productName}</Link> : item.productName}
                    </h3>
                    <p className="order-item__qty">{t('orderDetail.quantity', { count: item.quantity })}</p>
                  </div>
                  <span className="order-item__total">{formatCurrency(item.lineTotal)}</span>
                </li>
              )
            })}
          </ul>
        </section>

        <aside className="order-summary" aria-label={t('orderDetail.summaryAria')}>
          <h2 className="order-detail__section-title">{t('orderDetail.summary')}</h2>
          <dl className="summary-lines">
            <div>
              <dt>{t('orderDetail.subtotal')}</dt>
              <dd>{formatCurrency(order.totalAmount)}</dd>
            </div>
          </dl>
          <div className="summary-total">
            <span>{t('orderDetail.total')}</span>
            <strong>{formatCurrency(order.totalAmount)}</strong>
          </div>
          <dl className="order-facts">
            <div>
              <dt>{t('orderDetail.paymentMethod')}</dt>
              <dd>{order.payment?.paymentMethodTitle ?? t('common.emDash')}</dd>
            </div>
            <div>
              <dt>{t('orderDetail.status')}</dt>
              <dd>{order.statusTitle}</dd>
            </div>
          </dl>
          <div className="order-summary__actions">
            <Link to="/orders" className="btn btn--outline">
              {t('orderDetail.viewAll')}
            </Link>
            <Link to="/shop" className="btn btn--dark">
              {t('orderDetail.continue')}
            </Link>
          </div>
        </aside>
      </div>
    </div>
  )
}

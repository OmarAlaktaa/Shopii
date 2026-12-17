import { useCallback } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useCatalog } from '../features/products/useCatalog.js'
import { useApiResource } from '../hooks/useApiResource.js'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'
import { getOrders } from '../services/orders/orderService.js'
import { formatCurrency, formatDate, formatOrderNumber } from '../utils/format.js'
import { Icon } from '../components/common/Icon.jsx'
import { PageIntro } from '../components/common/PageParts.jsx'
import { Pagination } from '../components/common/Pagination.jsx'
import { ProductImage } from '../components/common/ProductImage.jsx'
import { Skeleton } from '../components/common/Skeleton.jsx'
import { StatusPill } from '../components/common/StatusPill.jsx'
import { EmptyState, ErrorState } from '../components/common/States.jsx'

const PAGE_SIZE = 6

export function OrdersPage() {
  useDocumentTitle('Orders')
  const [searchParams, setSearchParams] = useSearchParams()
  const rawPage = Number.parseInt(searchParams.get('page') ?? '1', 10)
  const page = Number.isFinite(rawPage) && rawPage > 0 ? rawPage : 1

  const load = useCallback(
    ({ signal }) => getOrders({ pageNumber: page, pageSize: PAGE_SIZE, signal }),
    [page],
  )
  const { data, status, error, reload } = useApiResource(load)

  const orders = data?.items ?? []
  const totalPages = data?.totalPages ?? 0

  function goToPage(nextPage) {
    const params = new URLSearchParams()
    if (nextPage > 1) params.set('page', String(nextPage))
    setSearchParams(params)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="container orders-page">
      <PageIntro
        eyebrow="Your account"
        title="The order book."
        lede="All orders placed from your bag are listed here. Open one to see its items, payment method, and current status."
        aside={
          <div className="catalog-intro-aside">
            <span className="eyebrow">Orders</span>
            <strong>{status === 'success' ? data?.totalCount ?? 0 : '—'}</strong>
            <span>on record</span>
          </div>
        }
      />

      {status === 'loading' ? (
        <div className="orders-list" aria-busy="true">
          {Array.from({ length: 3 }, (_, index) => (
            <Skeleton key={index} className="skeleton--order-row" />
          ))}
        </div>
      ) : null}

      {status === 'error' ? (
        <ErrorState title="Your orders could not be loaded" message={error?.message} onRetry={reload} />
      ) : null}

      {status === 'success' && orders.length === 0 ? (
        <EmptyState
          icon="package"
          title="The order book is empty."
          message="Place an order from your bag and it will appear here with its current status."
          action={
            <Link to="/shop" className="btn btn--dark">
              Shop the edit
            </Link>
          }
        />
      ) : null}

      {orders.length > 0 ? (
        <>
          <div className="orders-list">
            {orders.map((order) => (
              <OrderRow key={order.orderId} order={order} />
            ))}
          </div>

          <Pagination
            page={page}
            totalPages={totalPages}
            onPageChange={goToPage}
            label="Order pages"
          />
        </>
      ) : null}
    </div>
  )
}

function OrderRow({ order }) {
  const { productById } = useCatalog()
  const items = order.items ?? []
  const preview = items.slice(0, 3)
  const names = items
    .slice(0, 2)
    .map((item) => item.productName)
    .join(', ')
  const extra = items.length > 2 ? ` + ${items.length - 2} more` : ''

  return (
    <article className="order-row">
      <div className="order-row__identity">
        <span className="eyebrow">Order</span>
        <h2>
          <Link to={`/orders/${order.orderId}`}>{formatOrderNumber(order.orderId)}</Link>
        </h2>
        <p>{formatDate(order.createdAt)}</p>
      </div>

      <div className="order-row__preview">
        <div className="order-row__thumbs" aria-hidden="true">
          {preview.map((item) => {
            const meta = productById.get(item.productId)?.meta
            return meta ? (
              <span key={item.orderItemId} className="order-row__thumb">
                <ProductImage src={meta.images[0]} alt="" className="order-row__thumb-image" />
              </span>
            ) : (
              <span key={item.orderItemId} className="order-row__thumb order-row__thumb--placeholder">
                <Icon name="package" size={15} />
              </span>
            )
          })}
        </div>
        <p className="order-row__summary">
          {names ? `${names}${extra}` : 'No line items recorded'}
          <span>
            {items.reduce((sum, item) => sum + item.quantity, 0)}{' '}
            {items.reduce((sum, item) => sum + item.quantity, 0) === 1 ? 'item' : 'items'}
          </span>
        </p>
      </div>

      <div className="order-row__status">
        <StatusPill statusId={order.orderStatusId} title={order.statusTitle} />
      </div>

      <div className="order-row__total">
        <span>Total</span>
        <strong>{formatCurrency(order.totalAmount)}</strong>
      </div>

      <Link to={`/orders/${order.orderId}`} className="order-row__view" aria-label={`View order ${formatOrderNumber(order.orderId)}`}>
        View <Icon name="arrow-right" size={15} />
      </Link>
    </article>
  )
}

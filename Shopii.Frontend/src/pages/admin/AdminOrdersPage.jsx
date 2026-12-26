import { useCallback, useEffect, useMemo, useState } from 'react'
import { useToast } from '../../context/ToastContext.jsx'
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js'
import { getAllOrders, updateOrderStatus } from '../../services/orders/orderService.js'
import { formatCurrency, formatDate, formatOrderNumber } from '../../utils/format.js'
import { includesQuery, normalizeText, paginateItems } from '../../utils/adminSearch.js'
import { Notice } from '../../components/common/PageParts.jsx'
import { Pagination } from '../../components/common/Pagination.jsx'
import { EmptyState, ErrorState } from '../../components/common/States.jsx'
import { Skeleton } from '../../components/common/Skeleton.jsx'
import { Spinner } from '../../components/common/Spinner.jsx'
import { StatusPill } from '../../components/common/StatusPill.jsx'
import { useLanguage } from '../../context/LanguageContext.jsx'
import { translate } from '../../services/localization/translator.js'

const FETCH_PAGE_SIZE = 100
const PAGE_SIZE = 10

const ORDER_STATUS_OPTIONS = [
  { id: 1, title: 'Pending', key: 'admin.orders.status.Pending' },
  { id: 2, title: 'Confirmed', key: 'admin.orders.status.Confirmed' },
  { id: 3, title: 'Processing', key: 'admin.orders.status.Processing' },
  { id: 4, title: 'Packed', key: 'admin.orders.status.Packed' },
  { id: 5, title: 'Shipped', key: 'admin.orders.status.Shipped' },
  { id: 6, title: 'Out for Delivery', key: 'admin.orders.status.OutOfDelivery' },
  { id: 7, title: 'Delivered', key: 'admin.orders.status.Delivered' },
  { id: 8, title: 'Cancelled', key: 'admin.orders.status.Cancelled' },
  { id: 9, title: 'Returned', key: 'admin.orders.status.Returned' },
  { id: 10, title: 'Refunded', key: 'admin.orders.status.Refunded' },
  { id: 11, title: 'Failed', key: 'admin.orders.status.Failed' },
]

const SEARCH_FIELDS = [
  { value: 'orderId', key: 'admin.orders.searchField.id' },
  { value: 'userId', key: 'admin.orders.searchField.userId' },
  { value: 'status', key: 'admin.orders.searchField.status' },
  { value: 'date', key: 'admin.orders.searchField.date' },
]

function normalizePaged(data) {
  return Array.isArray(data) ? data : data?.items ?? []
}

function matchesOrder(order, field, query) {
  if (!normalizeText(query)) return true
  if (field === 'userId') return includesQuery(order.userId, query)
  if (field === 'status') return includesQuery(order.statusTitle, query)
  if (field === 'date') return includesQuery(formatDate(order.createdAt), query)
  const q = normalizeText(query)
  return (
    normalizeText(order.orderId).includes(q) ||
    normalizeText(formatOrderNumber(order.orderId)).includes(q)
  )
}

export function AdminOrdersPage() {
  const { t } = useLanguage()

  useDocumentTitle(t('admin.orders.doc.title'))
  const { pushToast } = useToast()
  const [page, setPage] = useState(1)
  const [data, setData] = useState(null)
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState(null)
  const [reloadKey, setReloadKey] = useState(0)
  const [busyId, setBusyId] = useState('')
  const [drafts, setDrafts] = useState({})
  const [search, setSearch] = useState('')
  const [searchField, setSearchField] = useState('orderId')

  const load = useCallback(
    ({ signal }) => getAllOrders({ pageNumber: 1, pageSize: FETCH_PAGE_SIZE, signal }),
    [],
  )

  useEffect(() => {
    const controller = new AbortController()
    let active = true

    load({ signal: controller.signal })
      .then((result) => {
        if (!active) return
        setData(result)
        setStatus('success')
      })
      .catch((caught) => {
        if (!active || caught?.name === 'AbortError') return
        setError(caught)
        setStatus('error')
      })

    return () => {
      active = false
      controller.abort()
    }
  }, [load, reloadKey])

  function reload() {
    setStatus('loading')
    setError(null)
    setReloadKey((key) => key + 1)
  }

  function goToPage(nextPage) {
    setPage(nextPage)
  }

  const orders = useMemo(() => normalizePaged(data), [data])
  const filtered = useMemo(
    () => orders.filter((order) => matchesOrder(order, searchField, search)),
    [orders, searchField, search],
  )
  const paged = useMemo(() => paginateItems(filtered, page, PAGE_SIZE), [filtered, page])
  const visibleOrders = paged.items

  function draftStatus(order) {
    return drafts[order.orderId] ?? order.orderStatusId
  }

  function hasStatusChanged(order) {
    return Number(draftStatus(order)) !== Number(order.orderStatusId)
  }

  async function handleSave(order) {

    const orderStatusId = Number(draftStatus(order))
    if (!orderStatusId || !hasStatusChanged(order)) return

    setBusyId(order.orderId)
    try {
      await updateOrderStatus(order.orderId, orderStatusId)
      pushToast(translate('admin.orders.toast.updated'), 'success')
      setDrafts((current) => {
        const next = { ...current }
        delete next[order.orderId]
        return next
      })
      setReloadKey((key) => key + 1)
    } catch (caught) {
      pushToast(caught.message || translate('admin.orders.toast.error'), 'error')
    } finally {
      setBusyId('')
    }
  }

  return (
    <section className="admin-section">
      <div className="admin-section__head">
        <div>
          <p className="eyebrow">{t('admin.orders.title')}</p>
          <h2>{t('admin.orders.eyebrow')}</h2>
          <p className="admin-muted">{t('admin.orders.lede')}</p>
        </div>
        <p className="admin-muted">{status === 'success' ? t('admin.orders.count', { shown: filtered.length, total: orders.length }) : ' '}</p>
      </div>

      <Notice tone="info" title={t('admin.orders.noticeTitle')}>
        {t('admin.orders.noticeBody')}
      </Notice>

      <div className="admin-toolbar">
        <label className="field admin-toolbar__search">
          <span className="field__label">{t('admin.orders.searchAria')}</span>
          <input
            className="input"
            type="search"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value)
              setPage(1)
            }}
            placeholder={t('admin.orders.searchPlaceholder')}
          />
        </label>
        <label className="field admin-toolbar__field">
          <span className="field__label">{t('admin.orders.searchBy')}</span>
          <div className="select-wrap">
            <select
              className="input select"
              value={searchField}
              onChange={(event) => {
                setSearchField(event.target.value)
                setPage(1)
              }}
            >
              {SEARCH_FIELDS.map((field) => (
                <option key={field.value} value={field.value}>{t(field.key)}</option>
              ))}
            </select>
          </div>
        </label>
        {search ? (
          <button type="button" className="btn btn--outline btn--small admin-toolbar__clear" onClick={() => { setSearch(''); setPage(1) }}>
            {t('common.clear')}
          </button>
        ) : null}
      </div>

      {status === 'loading' ? (
        <div className="admin-list" aria-busy="true">
          {Array.from({ length: 4 }, (_, index) => <Skeleton key={index} className="skeleton--order-row" />)}
        </div>
      ) : null}

      {status === 'error' ? (
        <ErrorState title={t('admin.orders.errorTitle')} message={error?.message} onRetry={reload} />
      ) : null}

      {status === 'success' && orders.length === 0 ? (
        <EmptyState icon="package" title={t('admin.orders.emptyTitle')} message={t('admin.orders.emptyBody')} />
      ) : null}

      {status === 'success' && orders.length > 0 && filtered.length === 0 ? (
        <EmptyState icon="search" title={t('admin.orders.noMatchTitle')} message={t('admin.orders.noMatchBody')} />
      ) : null}

      {status === 'success' && visibleOrders.length > 0 ? (
        <div className="admin-list">
          {visibleOrders.map((order) => {
            const busy = busyId === order.orderId
            const changed = hasStatusChanged(order)
            return (
              <article key={order.orderId} className="admin-record">
                <div className="admin-record__main">
                  <div>
                    <p className="eyebrow">{t('admin.orders.order', { number: formatOrderNumber(order.orderId) })}</p>
                    <h3 className="admin-record__title">{formatCurrency(order.totalAmount ?? 0)}</h3>
                    <p className="admin-muted">
                      {t('admin.orders.meta', { date: formatDate(order.createdAt), userId: order.userId })}
                    </p>
                  </div>
                  <div className="admin-record__status">
                    <StatusPill statusId={order.orderStatusId} title={order.statusTitle} />
                  </div>
                </div>

                <div className="admin-record__grid">
                  <label className="field">
                    <span className="field__label">{t('admin.orders.searchField.status')}</span>
                    <div className="select-wrap">
                      <select
                        className="input select"
                        value={draftStatus(order)}
                        onChange={(event) =>
                          setDrafts((current) => ({ ...current, [order.orderId]: Number(event.target.value) }))
                        }
                      >
                        {ORDER_STATUS_OPTIONS.map((option) => (
                          <option key={option.id} value={option.id}>
                            {t(option.key)}
                          </option>
                        ))}
                      </select>
                    </div>
                  </label>

                  <div className="admin-record__actions">
                    <button type="button" className="btn btn--dark btn--small" disabled={busy || !changed} onClick={() => handleSave(order)}>
                      {busy ? <><Spinner size="sm" /> {t('admin.orders.saving')}</> : t('admin.orders.updateStatus')}
                    </button>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      ) : null}

      {status === 'success' && paged.totalPages > 1 ? (
        <Pagination page={paged.page} totalPages={paged.totalPages} onPageChange={goToPage} label={t('admin.orders.pagination')} />
      ) : null}
    </section>
  )
}

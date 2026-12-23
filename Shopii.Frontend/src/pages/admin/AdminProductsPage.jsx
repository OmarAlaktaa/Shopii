import { useCallback, useEffect, useMemo, useState } from 'react'
import { useToast } from '../../context/ToastContext.jsx'
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js'
import {
  createProduct,
  deleteProduct,
  getBrands,
  getCategories,
  getProducts,
  updateProduct,
} from '../../services/products/productService.js'
import { formatCurrency } from '../../utils/format.js'
import { includesQuery, normalizeText, paginateItems } from '../../utils/adminSearch.js'
import { Notice } from '../../components/common/PageParts.jsx'
import { Pagination } from '../../components/common/Pagination.jsx'
import { EmptyState, ErrorState } from '../../components/common/States.jsx'
import { Skeleton } from '../../components/common/Skeleton.jsx'
import { Spinner } from '../../components/common/Spinner.jsx'

const FETCH_PAGE_SIZE = 100
const PAGE_SIZE = 10

const EMPTY_FORM = {
  name: '',
  brandId: '',
  categoryId: '',
  costPrice: '',
  soldPrice: '',
  description: '',
}

const SEARCH_FIELDS = [
  { value: 'name', label: 'Name' },
  { value: 'productId', label: 'Product ID' },
  { value: 'brand', label: 'Brand' },
  { value: 'category', label: 'Category' },
]

function normalizePaged(data) {
  return Array.isArray(data) ? data : data?.items ?? []
}

function normalizeBrand(brand) {
  return {
    brandId: Number(brand?.brandId ?? brand?.id ?? 0),
    name: brand?.name ?? brand?.brandName ?? 'Unnamed brand',
  }
}

function normalizeCategory(category) {
  return {
    categoryId: Number(category?.categoryId ?? category?.id ?? 0),
    name: category?.name ?? category?.title ?? 'Unnamed category',
  }
}

function formFromProduct(product) {
  return {
    name: product?.name ?? '',
    brandId: String(product?.brandId ?? ''),
    categoryId: String(product?.categoryId ?? ''),
    costPrice: String(product?.costPrice ?? ''),
    soldPrice: String(product?.soldPrice ?? ''),
    description: product?.description ?? '',
  }
}

function sameForm(a, b) {
  return JSON.stringify(a) === JSON.stringify(b)
}

function validateForm(form) {
  if (!form.name.trim()) return 'Product name is required.'
  if (!form.brandId) return 'Brand is required.'
  if (!form.categoryId) return 'Category is required.'
  if (form.costPrice === '' || Number(form.costPrice) < 0) return 'Cost price must be zero or more.'
  if (form.soldPrice === '' || Number(form.soldPrice) < 0) return 'Sold price must be zero or more.'
  if (!form.description.trim()) return 'Description is required.'
  return ''
}

function matchesProduct(product, field, query) {
  if (!normalizeText(query)) return true
  if (field === 'productId') return includesQuery(product.productId, query)
  if (field === 'brand') return includesQuery(product.brandName, query)
  if (field === 'category') return includesQuery(product.categoryName, query)
  return includesQuery(product.name, query)
}

export function AdminProductsPage() {
  useDocumentTitle('Manage products')
  const { pushToast } = useToast()
  const [page, setPage] = useState(1)
  const [data, setData] = useState(null)
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState(null)
  const [reloadKey, setReloadKey] = useState(0)
  const [brands, setBrands] = useState([])
  const [categories, setCategories] = useState([])
  const [lookupError, setLookupError] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [creating, setCreating] = useState(false)
  const [form, setForm] = useState(EMPTY_FORM)
  const [initialForm, setInitialForm] = useState(EMPTY_FORM)
  const [formError, setFormError] = useState('')
  const [busyKey, setBusyKey] = useState('')
  const [search, setSearch] = useState('')
  const [searchField, setSearchField] = useState('name')

  const load = useCallback(
    ({ signal }) => getProducts({ pageNumber: 1, pageSize: FETCH_PAGE_SIZE, signal }),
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

  useEffect(() => {
    const controller = new AbortController()

    Promise.all([
      getBrands({ signal: controller.signal }),
      getCategories({ signal: controller.signal }),
    ])
      .then(([brandData, categoryData]) => {
        const nextBrands = (Array.isArray(brandData) ? brandData : brandData?.items ?? [])
          .map(normalizeBrand)
          .filter((brand) => brand.brandId > 0)
          .sort((a, b) => a.name.localeCompare(b.name))
        const nextCategories = (Array.isArray(categoryData) ? categoryData : categoryData?.items ?? [])
          .map(normalizeCategory)
          .filter((category) => category.categoryId > 0)
          .sort((a, b) => a.name.localeCompare(b.name))

        setBrands(nextBrands)
        setCategories(nextCategories)
        setLookupError('')
      })
      .catch((caught) => {
        if (caught?.name === 'AbortError') return
        setLookupError(caught.message || 'Brands or categories could not be loaded.')
      })

    return () => controller.abort()
  }, [])

  const products = useMemo(() => normalizePaged(data), [data])
  const filtered = useMemo(
    () => products.filter((product) => matchesProduct(product, searchField, search)),
    [products, searchField, search],
  )
  const paged = useMemo(() => paginateItems(filtered, page, PAGE_SIZE), [filtered, page])
  const visibleProducts = paged.items

  const brandOptions = useMemo(() => {
    if (brands.length > 0) return brands
    const map = new Map()
    for (const product of products) {
      if (product?.brandId) {
        map.set(Number(product.brandId), {
          brandId: Number(product.brandId),
          name: product.brandName || `Brand ${product.brandId}`,
        })
      }
    }
    return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name))
  }, [brands, products])

  function openCreate() {
    setCreating(true)
    setEditingId(null)
    setForm(EMPTY_FORM)
    setInitialForm(EMPTY_FORM)
    setFormError('')
  }

  function openEdit(product) {
    const next = formFromProduct(product)
    setEditingId(product.productId)
    setCreating(false)
    setForm(next)
    setInitialForm(next)
    setFormError('')
  }

  function closeForm() {
    setCreating(false)
    setEditingId(null)
    setForm(EMPTY_FORM)
    setInitialForm(EMPTY_FORM)
    setFormError('')
  }

  function updateForm(patch) {
    setForm((current) => ({ ...current, ...patch }))
  }

  const isDirty = !sameForm(form, initialForm)
  const isSaving = busyKey === 'create' || busyKey.startsWith('update:')

  async function handleSubmit(event) {
    event.preventDefault()
    if (!isDirty || isSaving) return
    const message = validateForm(form)
    if (message) {
      setFormError(message)
      return
    }

    const payload = {
      name: form.name.trim(),
      brandId: Number(form.brandId),
      categoryId: Number(form.categoryId),
      costPrice: Number(form.costPrice),
      soldPrice: Number(form.soldPrice),
      description: form.description.trim(),
    }

    setBusyKey(creating ? 'create' : `update:${editingId}`)
    setFormError('')
    try {
      if (creating) {
        await createProduct(payload)
        pushToast('Product created.', 'success')
      } else {
        await updateProduct(editingId, payload)
        pushToast('Product updated.', 'success')
      }
      closeForm()
      setReloadKey((key) => key + 1)
    } catch (caught) {
      setFormError(caught.message || 'The product could not be saved.')
    } finally {
      setBusyKey('')
    }
  }

  async function handleDelete(product) {
    const confirmed = window.confirm(`Delete ${product.name}? This cannot be undone.`)
    if (!confirmed) return

    setBusyKey(`delete:${product.productId}`)
    try {
      await deleteProduct(product.productId)
      pushToast('Product deleted.', 'success')
      if (editingId === product.productId) closeForm()
      setReloadKey((key) => key + 1)
    } catch (caught) {
      pushToast(caught.message || 'The product could not be deleted.', 'error')
    } finally {
      setBusyKey('')
    }
  }

  const showForm = creating || Boolean(editingId)

  return (
    <section className="admin-section">
      <div className="admin-section__head">
        <div>
          <p className="eyebrow">Products</p>
          <h2>Catalogue records</h2>
          <p className="admin-muted">Create and update the product fields supported by the API.</p>
        </div>
        <div className="admin-section__actions">
          <p className="admin-muted">{status === 'success' ? `${filtered.length} of ${products.length}` : ' '}</p>
          <button type="button" className="btn btn--dark btn--small" onClick={openCreate}>
            New product
          </button>
        </div>
      </div>

      {lookupError ? <Notice tone="warning" title="Some options could not be loaded">{lookupError}</Notice> : null}
      <Notice tone="info" title="Supported fields">
        This form edits name, brand, category, prices, and description. Images, stock, materials, and ratings are not editable by the current product API.
      </Notice>

      {showForm ? (
        <form className="admin-card admin-form" onSubmit={handleSubmit}>
          <div className="admin-section__head">
            <div>
              <p className="eyebrow">{creating ? 'Create' : 'Edit'}</p>
              <h3>{creating ? 'New product' : 'Edit product'}</h3>
            </div>
            <button type="button" className="link-button" onClick={closeForm}>Cancel</button>
          </div>

          {formError ? <Notice tone="error" title="Could not save product">{formError}</Notice> : null}

          <div className="admin-form-grid">
            <label className="field">
              <span className="field__label">Name</span>
              <input className="input" value={form.name} onChange={(event) => updateForm({ name: event.target.value })} />
            </label>

            <label className="field">
              <span className="field__label">Category</span>
              <div className="select-wrap">
                <select className="input select" value={form.categoryId} onChange={(event) => updateForm({ categoryId: event.target.value })}>
                  <option value="">Select a category</option>
                  {categories.map((category) => (
                    <option key={category.categoryId} value={category.categoryId}>{category.name}</option>
                  ))}
                </select>
              </div>
            </label>

            <label className="field">
              <span className="field__label">Brand</span>
              <div className="select-wrap">
                <select className="input select" value={form.brandId} onChange={(event) => updateForm({ brandId: event.target.value })}>
                  <option value="">Select a brand</option>
                  {brandOptions.map((brand) => (
                    <option key={brand.brandId} value={brand.brandId}>{brand.name}</option>
                  ))}
                </select>
              </div>
            </label>

            <label className="field">
              <span className="field__label">Cost price</span>
              <input className="input" type="number" min="0" step="0.01" value={form.costPrice} onChange={(event) => updateForm({ costPrice: event.target.value })} />
            </label>

            <label className="field">
              <span className="field__label">Sold price</span>
              <input className="input" type="number" min="0" step="0.01" value={form.soldPrice} onChange={(event) => updateForm({ soldPrice: event.target.value })} />
            </label>
          </div>

          <label className="field">
            <span className="field__label">Description</span>
            <textarea className="input admin-textarea" rows="4" value={form.description} onChange={(event) => updateForm({ description: event.target.value })} />
          </label>

          <div className="admin-record__actions">
            <button type="submit" className="btn btn--dark btn--small" disabled={isSaving || !isDirty}>
              {isSaving ? <><Spinner size="sm" /> Saving…</> : creating ? 'Create product' : 'Save changes'}
            </button>
          </div>
        </form>
      ) : null}

      <div className="admin-toolbar">
        <label className="field admin-toolbar__search">
          <span className="field__label">Search products</span>
          <input
            className="input"
            type="search"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value)
              setPage(1)
            }}
            placeholder="Type to filter..."
          />
        </label>
        <label className="field admin-toolbar__field">
          <span className="field__label">Search by</span>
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
                <option key={field.value} value={field.value}>{field.label}</option>
              ))}
            </select>
          </div>
        </label>
        {search ? (
          <button type="button" className="btn btn--outline btn--small admin-toolbar__clear" onClick={() => { setSearch(''); setPage(1) }}>
            Clear
          </button>
        ) : null}
      </div>

      {status === 'loading' ? (
        <div className="admin-list" aria-busy="true">
          {Array.from({ length: 4 }, (_, index) => <Skeleton key={index} className="skeleton--order-row" />)}
        </div>
      ) : null}

      {status === 'error' ? (
        <ErrorState title="Products could not be loaded" message={error?.message} onRetry={reload} />
      ) : null}

      {status === 'success' && products.length === 0 ? (
        <EmptyState icon="package" title="No products found." message="Create a product to add it to the catalogue." />
      ) : null}

      {status === 'success' && products.length > 0 && filtered.length === 0 ? (
        <EmptyState icon="search" title="No matching products." message="Try a different search term or search field." />
      ) : null}

      {status === 'success' && visibleProducts.length > 0 ? (
        <div className="admin-list">
          {visibleProducts.map((product) => {
            const deleting = busyKey === `delete:${product.productId}`
            return (
              <article key={product.productId} className="admin-record">
                <div className="admin-record__main">
                  <div>
                    <p className="eyebrow">{product.brandName || 'Brand'} · {product.categoryName || 'Category'}</p>
                    <h3 className="admin-record__title">{product.name}</h3>
                    <p className="admin-muted">
                      {formatCurrency(product.soldPrice ?? 0)} · Cost {formatCurrency(product.costPrice ?? 0)}
                    </p>
                    <p className="admin-record__id mono">{product.productId}</p>
                  </div>
                  <div className="admin-record__actions">
                    <button type="button" className="btn btn--outline btn--small" onClick={() => openEdit(product)}>Edit</button>
                    <button type="button" className="btn btn--outline btn--small" disabled={deleting} onClick={() => handleDelete(product)}>
                      {deleting ? <><Spinner size="sm" /> Deleting…</> : 'Delete'}
                    </button>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      ) : null}

      {status === 'success' && paged.totalPages > 1 ? (
        <Pagination page={paged.page} totalPages={paged.totalPages} onPageChange={goToPage} label="Product pages" />
      ) : null}
    </section>
  )
}

import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  PRICE_BANDS,
  SORT_OPTIONS,
} from "../features/products/filterOptions.js";
import {
  applyFilters,
  countActiveFilters,
  filtersToSearchParams,
  PAGE_SIZE,
  parseFilters,
  priceLabel,
} from "../features/products/filters.js";
import { useCatalog } from "../features/products/useCatalog.js";
import { useDocumentTitle } from "../hooks/useDocumentTitle.js";
import { Icon } from "../components/common/Icon.jsx";
import { Pagination } from "../components/common/Pagination.jsx";
import { PageIntro } from "../components/common/PageParts.jsx";
import { ProductCard } from "../components/common/ProductCard.jsx";
import { ProductGridSkeleton } from "../components/common/Skeleton.jsx";
import {
  EmptyState,
  ErrorState,
  SetupNotice,
} from "../components/common/States.jsx";
import { useLanguage } from '../context/LanguageContext.jsx'
import { translate } from '../services/localization/translator.js'

export function ProductsPage() {
  const { t } = useLanguage()

  const [searchParams, setSearchParams] = useSearchParams();
  const { products, navCategories, status, error, reload } = useCatalog();
  const categoryIds = useMemo(
    () => navCategories.map((category) => category.id),
    [navCategories],
  );
  const filters = useMemo(
    () => parseFilters(searchParams, categoryIds),
    [searchParams, categoryIds],
  );
  const categoryCounts = useMemo(
    () =>
      new Map(
        navCategories.map((category) => [
          category.id,
          products.filter((product) => product.categoryId === category.id)
            .length,
        ]),
      ),
    [navCategories, products],
  );

  const [priceError, setPriceError] = useState("");
  const [filterOpen, setFilterOpen] = useState(false);
  const filterDialogRef = useRef(null);

  const filtered = useMemo(
    () => applyFilters(products, filters),
    [products, filters],
  );
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const page = Math.min(filters.page, totalPages);
  const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  // Keep a hand-edited ?page= address honest when filtering shrinks the result
  // set. Wait for the catalogue before clamping: while it is loading there are
  // no filtered products, and an early clamp would reset every deep link to
  // page 1.
  useEffect(() => {
    if (status !== "success" || filters.page <= totalPages) return;
    setSearchParams(filtersToSearchParams({ ...filters, page: totalPages }), {
      replace: true,
    });
  }, [filters, status, totalPages, setSearchParams]);
  const activeCount = countActiveFilters(filters);
  const category =
    navCategories.find((item) => item.id === filters.category) ?? null;
  const price = priceLabel(filters);

  const title = filters.q
    ? t('catalog.title.search', { query: filters.q })
    : category
      ? category.name
      : t('catalog.title.all');
  useDocumentTitle(
    filters.q
      ? t('catalog.doc.search', { query: filters.q })
      : category
        ? category.name
        : t('catalog.doc.all'),
  );

  function setFilters(patch, { resetPage = true, replace = true } = {}) {
    setPriceError("");
    const next = { ...filters, ...patch };
    if (resetPage) next.page = 1;
    setSearchParams(filtersToSearchParams(next), { replace });
  }

  function handleSearch(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setFilters({ q: String(data.get("q") ?? "").trim() });
  }

  function handleClearSearch() {
    setFilters({ q: "" });
  }

  function handleCategory(categoryId) {
    setFilters({ category: categoryId });
  }

  function handlePreset(band) {
    setFilters({
      min: band.min === "" ? null : Number(band.min),
      max: band.max === "" ? null : Number(band.max),
    });
  }

  function handlePriceApply(event) {

    event?.preventDefault();
    const data = event ? new FormData(event.currentTarget) : null;
    const minText = String(data?.get("min") ?? "").trim();
    const maxText = String(data?.get("max") ?? "").trim();
    const min = minText === "" ? null : Number(minText);
    const max = maxText === "" ? null : Number(maxText);

    if (
      (min !== null && (!Number.isFinite(min) || min < 0)) ||
      (max !== null && (!Number.isFinite(max) || max < 0))
    ) {
      setPriceError(translate('catalog.validation.zero'));
      return false;
    }

    if (min !== null && max !== null && min > max) {
      setPriceError(translate('catalog.validation.range'));
      return false;
    }

    setPriceError("");
    setFilters({ min, max });
    return true;
  }

  function handleMobilePriceApply(event) {
    const valid = handlePriceApply(event);
    if (valid) closeFilters();
    return valid;
  }

  function clearFilters() {
    setPriceError("");
    setFilters({ q: "", category: null, min: null, max: null });
  }

  function openFilters() {
    setFilterOpen(true);
    filterDialogRef.current?.showModal();
  }

  function closeFilters() {
    filterDialogRef.current?.close();
  }

  function handleFilterDialogClick(event) {
    if (event.target === filterDialogRef.current) closeFilters();
  }

  function goToPage(nextPage) {
    setFilters({ page: nextPage }, { resetPage: false, replace: false });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const introCount = status === "success" ? filtered.length : products.length;

  return (
    <div className="catalog-page">
      <div className="container">
        <PageIntro
          eyebrow={t('catalog.eyebrow', { count: products.length })}
          title={title}
          lede={
            category?.blurb ??
            t('catalog.lede')
          }
          aside={
            <div className="catalog-intro-aside">
              <span className="eyebrow">{t('catalog.inView')}</span>
              <strong aria-live="polite">
                {status === "loading" ? "—" : introCount}
              </strong>
              <span>{introCount === 1 ? "object" : "objects"}</span>
            </div>
          }
        />

        <div className="catalog-bar">
          <form
            key={`catalog-search-${filters.q}`}
            className="catalog-search"
            onSubmit={handleSearch}
            role="search"
          >
            <Icon name="search" size={18} className="catalog-search__icon" />
            <label className="visually-hidden" htmlFor="catalog-q">
              {t('catalog.searchAria')}
            </label>
            <input
              id="catalog-q"
              name="q"
              type="search"
              defaultValue={filters.q}
              placeholder={t('catalog.searchPlaceholder')}
              autoComplete="off"
            />
            {filters.q ? (
              <button
                type="button"
                className="catalog-search__clear"
                onClick={handleClearSearch}
                aria-label={t('catalog.clearSearch')}
              >
                <Icon name="close" size={14} />
              </button>
            ) : null}
            <button
              type="submit"
              className="btn btn--outline btn--small catalog-search__submit"
            >
              {t('common.search')}
            </button>
          </form>

          <div className="catalog-tools">
            <button
              type="button"
              className="filters-toggle"
              onClick={openFilters}
              aria-haspopup="dialog"
              aria-expanded={filterOpen}
            >
              <Icon name="grid" size={15} />
              {t('catalog.filter')}
              {activeCount > 0 ? (
                <span className="filters-toggle__count">{activeCount}</span>
              ) : null}
            </button>

            <div className="sort-control">
              <label htmlFor="catalog-sort">{t('catalog.sort')}</label>
              <div className="select-wrap select-wrap--compact">
                <select
                  id="catalog-sort"
                  className="input select"
                  value={filters.sort}
                  onChange={(event) => setFilters({ sort: event.target.value })}
                >
                  {SORT_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <Icon
                  name="chevron-down"
                  size={14}
                  className="select-wrap__icon"
                />
              </div>
            </div>
          </div>
        </div>

        {activeCount > 0 ? (
          <div className="active-filters">
            <span className="eyebrow">{t('catalog.filteredBy')}</span>
            {filters.q ? (
              <button
                type="button"
                className="chip chip--active"
                onClick={() => setFilters({ q: "" })}
              >
                “{filters.q}” <Icon name="close" size={12} />
              </button>
            ) : null}
            {category ? (
              <button
                type="button"
                className="chip chip--active"
                onClick={() => setFilters({ category: null })}
              >
                {category.name} <Icon name="close" size={12} />
              </button>
            ) : null}
            {price ? (
              <button
                type="button"
                className="chip chip--active"
                onClick={() => setFilters({ min: null, max: null })}
              >
                {price} <Icon name="close" size={12} />
              </button>
            ) : null}
            <button
              type="button"
              className="link-button"
              onClick={clearFilters}
            >
              {t('catalog.clearAll')}
            </button>
          </div>
        ) : null}

        <div className="catalog-layout">
          <aside className="filters-desktop" aria-label={t('catalog.filtersAria')}>
            <FilterPanel
              idPrefix="desktop"
              filters={filters}
              categories={navCategories}
              categoryCounts={categoryCounts}
              productCount={products.length}
              priceError={priceError}
              onCategory={handleCategory}
              onPreset={handlePreset}
              onPriceApply={handlePriceApply}
              onClear={clearFilters}
            />
          </aside>

          <section className="catalog-results" aria-label={t('catalog.productsAria')}>
            {status === "loading" ? (
              <ProductGridSkeleton count={PAGE_SIZE} />
            ) : null}

            {status === "error" ? (
              <ErrorState
                title={t('catalog.errorTitle')}
                message={error?.message}
                onRetry={reload}
              />
            ) : null}

            {status === "success" && products.length === 0 ? (
              <SetupNotice />
            ) : null}

            {status === "success" &&
            products.length > 0 &&
            filtered.length === 0 ? (
              <EmptyState
                icon="search"
                title={t('catalog.emptyTitle')}
                message={t('catalog.emptyBody')}
                action={
                  <button
                    type="button"
                    className="btn btn--dark"
                    onClick={clearFilters}
                  >
                    {t('catalog.clearFilters')}
                  </button>
                }
              />
            ) : null}

            {filtered.length > 0 ? (
              <>
                <div className="catalog-meta">
                  <p aria-live="polite">
                    {t('catalog.showing', { shown: pageItems.length, total: filtered.length })}{" "}
                    {t('common.object', { count: filtered.length })}
                  </p>
                  <span>{t('catalog.priceNote')}</span>
                </div>

                <div className="product-grid product-grid--3">
                  {pageItems.map((product, index) => (
                    <ProductCard
                      key={product.productId}
                      product={product}
                      index={(page - 1) * PAGE_SIZE + index}
                      priority={index < 3}
                    />
                  ))}
                </div>

                <Pagination
                  page={page}
                  totalPages={totalPages}
                  onPageChange={goToPage}
                />
              </>
            ) : null}
          </section>
        </div>
      </div>

      <dialog
        ref={filterDialogRef}
        className="filter-dialog"
        aria-label={t('catalog.filterDialogAria')}
        onClose={() => setFilterOpen(false)}
        onClick={handleFilterDialogClick}
      >
        <div className="filter-dialog__panel">
          <div className="filter-dialog__head">
            <div>
              <p className="eyebrow">{t('catalog.refine')}</p>
              <h2>{t('catalog.filterEdit')}</h2>
            </div>
            <button
              type="button"
              className="icon-button"
              onClick={closeFilters}
              aria-label={t('catalog.closeFilters')}
            >
              <Icon name="close" size={18} />
            </button>
          </div>

          <div className="filter-dialog__body">
            <FilterPanel
              idPrefix="mobile"
              filters={filters}
              categories={navCategories}
              categoryCounts={categoryCounts}
              productCount={products.length}
              priceError={priceError}
              onCategory={handleCategory}
              onPreset={handlePreset}
              onPriceApply={handleMobilePriceApply}
              onClear={clearFilters}
            />
          </div>

          <div className="filter-dialog__foot">
            <button
              type="button"
              className="link-button"
              onClick={clearFilters}
            >
              {t('catalog.clearAll')}
            </button>
            <button
              type="submit"
              form="mobile-price-form"
              className="btn btn--dark"
            >
              {t('catalog.showResults')} {t('common.result', { count: filtered.length })}
            </button>
          </div>
        </div>
      </dialog>
    </div>
  );
}

function FilterPanel({
  idPrefix,
  filters,
  categories,
  categoryCounts,
  productCount,
  priceError,
  onCategory,
  onPreset,
  onPriceApply,
  onClear,
}) {
  const { t } = useLanguage()

  const formId = `${idPrefix}-price-form`;

  return (
    <div className="filters">
      <div className="filters__head">
        <h2>{t('catalog.refine')}</h2>
        <button type="button" className="link-button" onClick={onClear}>
          {t('catalog.clear')}
        </button>
      </div>

      <div className="filters__group">
        <h3 className="filters__title">{t('catalog.department')}</h3>
        <ul className="filters__departments">
          <li>
            <button
              type="button"
              className={`filters__department ${!filters.category ? "is-active" : ""}`.trim()}
              onClick={() => onCategory(null)}
              aria-pressed={!filters.category}
            >
              <span>{t('catalog.title.all')}</span>
              <span>{productCount}</span>
            </button>
          </li>
          {categories.map((category) => (
            <li key={category.id}>
              <button
                type="button"
                className={`filters__department ${
                  filters.category === category.id ? "is-active" : ""
                }`.trim()}
                onClick={() => onCategory(category.id)}
                aria-pressed={filters.category === category.id}
              >
                <span>{category.name}</span>
                <span>{categoryCounts.get(category.id)}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className="filters__group">
        <h3 className="filters__title">{t('catalog.price')}</h3>
        <div className="filters__bands">
          {PRICE_BANDS.map((band) => {
            const min = band.min === "" ? null : Number(band.min);
            const max = band.max === "" ? null : Number(band.max);
            const active = filters.min === min && filters.max === max;
            return (
              <button
                key={band.id}
                type="button"
                className={`chip ${active ? "chip--active" : ""}`.trim()}
                onClick={() => onPreset(band)}
                aria-pressed={active}
              >
                {band.label}
              </button>
            );
          })}
        </div>

        <form
          key={`${filters.min ?? ""}-${filters.max ?? ""}`}
          id={formId}
          className="price-form"
          onSubmit={onPriceApply}
          noValidate
        >
          <div className="price-form__row">
            <div className="field field--bare">
              <label className="field__label" htmlFor={`${idPrefix}-min-price`}>
                {t('catalog.min')}
              </label>
              <input
                id={`${idPrefix}-min-price`}
                name="min"
                className="input"
                type="number"
                min="0"
                step="1"
                inputMode="decimal"
                placeholder={t('catalog.minPlaceholder')}
                defaultValue={filters.min ?? ""}
              />
            </div>
            <span className="price-form__dash" aria-hidden="true">
              {t('common.emDash')}
            </span>
            <div className="field field--bare">
              <label className="field__label" htmlFor={`${idPrefix}-max-price`}>
                {t('catalog.max')}
              </label>
              <input
                id={`${idPrefix}-max-price`}
                name="max"
                className="input"
                type="number"
                min="0"
                step="1"
                inputMode="decimal"
                placeholder={t('catalog.maxPlaceholder')}
                defaultValue={filters.max ?? ""}
              />
            </div>
          </div>

          {priceError ? (
            <p className="field__error" role="alert">
              {priceError}
            </p>
          ) : null}

          <button
            type="submit"
            className="btn btn--outline btn--small price-form__submit"
          >
            {t('catalog.applyPrice')}
          </button>
        </form>
      </div>

      <p className="filters__note">
        {t('catalog.apiNote')}
      </p>
    </div>
  );
}

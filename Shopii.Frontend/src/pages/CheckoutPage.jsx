import { useCallback, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useCart } from "../context/CartContext.jsx";
import { useCatalog } from "../features/products/useCatalog.js";
import { useApiResource } from "../hooks/useApiResource.js";
import { useDocumentTitle } from "../hooks/useDocumentTitle.js";
import {
  getCountries,
  getPaymentMethods,
} from "../services/products/productService.js";
import { createOrder } from "../services/orders/orderService.js";
import { formatCurrency } from "../utils/format.js";
import { Icon } from "../components/common/Icon.jsx";
import { SelectField, TextField } from "../components/common/Field.jsx";
import { Notice, PageIntro } from "../components/common/PageParts.jsx";
import { ProductImage } from "../components/common/ProductImage.jsx";
import { Skeleton } from "../components/common/Skeleton.jsx";
import { Spinner } from "../components/common/Spinner.jsx";
import { EmptyState, ErrorState } from "../components/common/States.jsx";
import { useLanguage } from '../context/LanguageContext.jsx'
import { translate } from '../services/localization/translator.js'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const POSTAL_PATTERN = /^[A-Za-z0-9][A-Za-z0-9 -]{1,11}$/;

export function CheckoutPage() {
  const { t } = useLanguage()

  useDocumentTitle(t('checkout.doc.title'));
  const { user } = useAuth();
  const { cart, status, error, reload, clearLocal, itemCount, subtotal } =
    useCart();
  const { productById } = useCatalog();
  const navigate = useNavigate();

  const loadPaymentMethods = useCallback(
    ({ signal }) => getPaymentMethods({ signal }),
    [],
  );
  const paymentResource = useApiResource(loadPaymentMethods);
  const paymentMethods = paymentResource.data ?? [];

  const loadCountries = useCallback(
    ({ signal }) => getCountries({ signal }),
    [],
  );
  const countriesResource = useApiResource(loadCountries);
  const countries = countriesResource.data ?? [];

  const [form, setForm] = useState({
    email: user?.email ?? "",
    firstName: "",
    lastName: "",
    address: "",
    city: "",
    postalCode: "",
    country: t('checkout.defaultCountry'),
  });
  const [paymentMethodId, setPaymentMethodId] = useState(null);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const firstPaymentMethodId =
    paymentMethods.length > 0
      ? Number(paymentMethods[0].paymentMethodId)
      : null;
  const activePaymentMethodId = paymentMethods.some(
    (method) => Number(method.paymentMethodId) === paymentMethodId,
  )
    ? paymentMethodId
    : firstPaymentMethodId;

  function handleField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => {
      if (!current[name]) return current;
      const next = { ...current };
      delete next[name];
      return next;
    });
  }

  function validate() {

    const next = {};
    if (!form.email.trim()) next.email = translate('checkout.validation.emailRequired');
    else if (!EMAIL_PATTERN.test(form.email.trim()))
      next.email = translate('checkout.validation.emailInvalid');

    if (!form.firstName.trim()) next.firstName = translate('checkout.validation.firstName');
    if (!form.lastName.trim()) next.lastName = translate('checkout.validation.lastName');
    if (!form.address.trim()) next.address = translate('checkout.validation.street');
    if (!form.city.trim()) next.city = translate('checkout.validation.city');
    if (!form.postalCode.trim()) next.postalCode = translate('checkout.validation.postalRequired');
    else if (!POSTAL_PATTERN.test(form.postalCode.trim())) {
      next.postalCode = translate('checkout.validation.postalInvalid');
    }
    if (!form.country.trim()) next.country = translate('checkout.validation.country');

    return next;
  }

  async function handleSubmit(event) {

    event.preventDefault();
    setSubmitError("");

    const nextErrors = validate();
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      const first = Object.keys(nextErrors)[0];
      document.getElementById(`checkout-${first}`)?.focus();
      return;
    }

    if (activePaymentMethodId === null) {
      setSubmitError(translate('checkout.chooseMethod'));
      return;
    }

    setSubmitting(true);
    try {
      const order = await createOrder(activePaymentMethodId);
      clearLocal();
      navigate(`/orders/${order.orderId}?placed=1`, { replace: true });
    } catch (caught) {
      setSubmitError(caught.message || t('checkout.errorNotice'));
    } finally {
      setSubmitting(false);
    }
  }

  if (status === "loading" && !cart) {
    return (
      <div className="container section">
        <Skeleton className="skeleton--heading" />
        <div className="checkout-layout">
          <div className="skeleton-lines">
            <Skeleton className="skeleton--field" />
            <Skeleton className="skeleton--field" />
            <Skeleton className="skeleton--field" />
          </div>
          <Skeleton className="skeleton--summary" />
        </div>
      </div>
    );
  }

  if (status === "error" && !cart) {
    return (
      <div className="container section">
        <ErrorState
          title={t('checkout.errorTitle')}
          message={error?.message}
          onRetry={reload}
        />
      </div>
    );
  }

  const items = cart?.items ?? [];

  if (items.length === 0) {
    return (
      <div className="container">
        <PageIntro eyebrow={t('checkout.doc.title')} title={t('checkout.emptyTitle')} />
        <EmptyState
          icon="bag"
          title={t('checkout.emptyBody')}
          message={t('checkout.emptyHint')}
          action={
            <Link to="/shop" className="btn btn--dark">
              {t('checkout.shopEdit')}
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="container checkout-page">
      <PageIntro
        eyebrow={t('checkout.doc.title')}
        title={t('checkout.heading')}
        lede={t('checkout.lede')}
        aside={
          <div className="catalog-intro-aside">
            <span className="eyebrow">{t('checkout.orderEyebrow')}</span>
            <strong>{itemCount}</strong>
            <span>{itemCount === 1 ? "object" : "objects"}</span>
          </div>
        }
      />

      <div className="checkout-layout">
        <form className="checkout-form" onSubmit={handleSubmit} noValidate>
          {submitError ? (
            <Notice tone="error" title={t('checkout.errorNotice')}>
              {submitError}
            </Notice>
          ) : null}

          <fieldset className="checkout-fieldset" disabled={submitting}>
            <section className="checkout-section">
              <div className="checkout-section__head">
                <span className="checkout-section__number">{t('checkout.step01')}</span>
                <h2>{t('checkout.contact')}</h2>
              </div>
              <TextField
                id="checkout-email"
                name="email"
                label={t('checkout.email')}
                type="email"
                autoComplete="email"
                value={form.email}
                onChange={handleField}
                error={errors.email}
                hint={t('checkout.emailHint')}
              />
            </section>

            <section className="checkout-section">
              <div className="checkout-section__head">
                <span className="checkout-section__number">{t('checkout.step02')}</span>
                <h2>{t('checkout.delivery')}</h2>
              </div>
              <p className="checkout-section__lede">
                {t('checkout.deliveryHint')}
              </p>

              <div className="field-grid field-grid--2">
                <TextField
                  id="checkout-firstName"
                  name="firstName"
                  label={t('checkout.firstName')}
                  autoComplete="given-name"
                  value={form.firstName}
                  onChange={handleField}
                  error={errors.firstName}
                />
                <TextField
                  id="checkout-lastName"
                  name="lastName"
                  label={t('checkout.lastName')}
                  autoComplete="family-name"
                  value={form.lastName}
                  onChange={handleField}
                  error={errors.lastName}
                />
              </div>

              <TextField
                id="checkout-address"
                name="address"
                label={t('checkout.street')}
                autoComplete="street-address"
                value={form.address}
                onChange={handleField}
                error={errors.address}
              />

              <div className="field-grid field-grid--2">
                <TextField
                  id="checkout-city"
                  name="city"
                  label={t('checkout.city')}
                  autoComplete="address-level2"
                  value={form.city}
                  onChange={handleField}
                  error={errors.city}
                />
                <TextField
                  id="checkout-postalCode"
                  name="postalCode"
                  label={t('checkout.postalCode')}
                  autoComplete="postal-code"
                  value={form.postalCode}
                  onChange={handleField}
                  error={errors.postalCode}
                />
              </div>

              {countriesResource.status === "error" ? (
                <div>
                  <TextField
                    id="checkout-country"
                    name="country"
                    label={t('checkout.country')}
                    autoComplete="country-name"
                    value={form.country}
                    onChange={handleField}
                    error={errors.country}
                    hint={t('checkout.countriesError')}
                  />
                  <button
                    type="button"
                    className="link-button"
                    onClick={countriesResource.reload}
                  >
                    {t('checkout.retryCountries')}
                  </button>
                </div>
              ) : (
                <SelectField
                  id="checkout-country"
                  name="country"
                  label={t('checkout.country')}
                  autoComplete="country-name"
                  value={form.country}
                  onChange={handleField}
                  error={errors.country}
                  hint={
                    countriesResource.status === "loading"
                      ? t('checkout.loadingCountries')
                      : undefined
                  }
                >
                  <option value="">
                    {countriesResource.status === "loading"
                      ? t('checkout.loadingCountries')
                      : t('checkout.selectCountry')}
                  </option>
                  {form.country &&
                  !countries.some(
                    (country) => country.name === form.country,
                  ) ? (
                    <option value={form.country}>{form.country}</option>
                  ) : null}
                  {countries.map((country) => (
                    <option key={country.countryId} value={country.name}>
                      {country.name}
                    </option>
                  ))}
                </SelectField>
              )}
            </section>

            <section className="checkout-section">
              <div className="checkout-section__head">
                <span className="checkout-section__number">{t('checkout.step03')}</span>
                <h2>{t('checkout.payment')}</h2>
              </div>

              {paymentResource.status === "loading" ? (
                <p className="field__hint">{t('checkout.loadingMethods')}</p>
              ) : null}

              {paymentResource.status === "error" ? (
                <Notice
                  tone="error"
                  title={t('checkout.methodsError')}
                >
                  <button
                    type="button"
                    className="link-button"
                    onClick={paymentResource.reload}
                  >
                    {t('common.tryAgain')}
                  </button>
                </Notice>
              ) : null}

              {paymentResource.status === "success" &&
              paymentMethods.length === 0 ? (
                <Notice tone="warning" title={t('checkout.noMethods')}>
                  {t('checkout.noMethodsBody')}
                </Notice>
              ) : null}

              {paymentMethods.length > 0 ? (
                <fieldset className="payment-choices">
                  <legend className="visually-hidden">{t('checkout.methodLegend')}</legend>
                  {paymentMethods.map((method) => {
                    const methodId = Number(method.paymentMethodId);
                    const selected = activePaymentMethodId === methodId;
                    return (
                      <label
                        key={methodId}
                        className={`choice ${selected ? "is-selected" : ""}`.trim()}
                      >
                        <input
                          type="radio"
                          name="paymentMethod"
                          value={methodId}
                          checked={selected}
                          onChange={() => setPaymentMethodId(methodId)}
                        />
                        <span className="choice__control" aria-hidden="true">
                          <span />
                        </span>
                        <span className="choice__body">
                          <span className="choice__name">{method.name}</span>
                          {method.note ? (
                            <span className="choice__note">{method.note}</span>
                          ) : null}
                        </span>
                      </label>
                    );
                  })}
                </fieldset>
              ) : null}

              <Notice tone="info" title={t('checkout.howTitle')}>
                {t('checkout.howBody')}
              </Notice>
            </section>
          </fieldset>

          <div className="checkout-actions">
            <Link to="/cart" className="text-link">
              <Icon name="chevron-left" size={14} /> {t('checkout.backToBag')}
            </Link>
            <button
              type="submit"
              className="btn btn--dark checkout-actions__submit"
              disabled={
                submitting ||
                paymentResource.status !== "success" ||
                paymentMethods.length === 0
              }
            >
              {submitting ? (
                <>
                  <Spinner label={t('checkout.placingLabel')} size="sm" /> {t('checkout.placing')}
                </>
              ) : (
                t('checkout.placeOrder', { price: formatCurrency(subtotal) })
              )}
            </button>
          </div>
        </form>

        <aside className="checkout-summary" aria-label={t('checkout.summaryAria')}>
          <div className="cart-summary__head">
            <h2>{t('checkout.yourOrder')}</h2>
            <span>{t('common.item', { count: itemCount })}</span>
          </div>

          <ul className="checkout-items">
            {items.map((item) => {
              const meta = productById.get(item.productId)?.meta ?? null;
              return (
                <li key={item.cartItem}>
                  <span className="checkout-item__media">
                    {meta ? (
                      <ProductImage
                        src={meta.images[0]}
                        alt={item.productName}
                        className="checkout-item__image"
                      />
                    ) : (
                      <span
                        className="checkout-item__placeholder"
                        aria-hidden="true"
                      >
                        <Icon name="package" size={16} />
                      </span>
                    )}
                    <span className="checkout-item__qty" aria-hidden="true">
                      {item.quantity}
                    </span>
                  </span>
                  <span className="checkout-item__body">
                    <span className="checkout-item__name">
                      {item.productName}
                    </span>
                    <span className="checkout-item__meta">
                      {formatCurrency(item.unitPrice)} {t('common.each')}
                    </span>
                  </span>
                  <span className="checkout-item__total">
                    {formatCurrency(item.lineTotal)}
                  </span>
                </li>
              );
            })}
          </ul>

          <dl className="summary-lines">
            <div>
              <dt>{t('checkout.subtotal')}</dt>
              <dd>{formatCurrency(subtotal)}</dd>
            </div>
            <div>
              <dt>{t('checkout.shipping')}</dt>
              <dd className="summary-lines__muted">{t('common.notCalculated')}</dd>
            </div>
            <div>
              <dt>{t('checkout.tax')}</dt>
              <dd className="summary-lines__muted">{t('common.notCalculated')}</dd>
            </div>
          </dl>

          <div className="summary-total">
            <span>{t('checkout.total')}</span>
            <strong>{formatCurrency(subtotal)}</strong>
          </div>

          <p className="checkout-summary__note">
            <Icon name="lock" size={14} /> {t('checkout.apiNote')}
          </p>
        </aside>
      </div>
    </div>
  );
}

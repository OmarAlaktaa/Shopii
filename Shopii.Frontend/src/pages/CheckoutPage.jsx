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
import { formatCurrency, pluralize } from "../utils/format.js";
import { Icon } from "../components/common/Icon.jsx";
import { SelectField, TextField } from "../components/common/Field.jsx";
import { Notice, PageIntro } from "../components/common/PageParts.jsx";
import { ProductImage } from "../components/common/ProductImage.jsx";
import { Skeleton } from "../components/common/Skeleton.jsx";
import { Spinner } from "../components/common/Spinner.jsx";
import { EmptyState, ErrorState } from "../components/common/States.jsx";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const POSTAL_PATTERN = /^[A-Za-z0-9][A-Za-z0-9 -]{1,11}$/;

export function CheckoutPage() {
  useDocumentTitle("Checkout");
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
    country: "Syria",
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
    if (!form.email.trim()) next.email = "Enter an email address.";
    else if (!EMAIL_PATTERN.test(form.email.trim()))
      next.email = "Enter a valid email address.";

    if (!form.firstName.trim()) next.firstName = "Enter a first name.";
    if (!form.lastName.trim()) next.lastName = "Enter a last name.";
    if (!form.address.trim()) next.address = "Enter a street address.";
    if (!form.city.trim()) next.city = "Enter a city.";
    if (!form.postalCode.trim()) next.postalCode = "Enter a postal code.";
    else if (!POSTAL_PATTERN.test(form.postalCode.trim())) {
      next.postalCode = "Enter a valid postal code.";
    }
    if (!form.country.trim()) next.country = "Enter a country.";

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
      setSubmitError("Choose a payment method before placing the order.");
      return;
    }

    setSubmitting(true);
    try {
      const order = await createOrder(activePaymentMethodId);
      clearLocal();
      navigate(`/orders/${order.orderId}?placed=1`, { replace: true });
    } catch (caught) {
      setSubmitError(caught.message || "The order could not be placed.");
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
          title="Checkout could not be loaded"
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
        <PageIntro eyebrow="Checkout" title="Nothing to check out. Yet." />
        <EmptyState
          icon="bag"
          title="Your bag is empty."
          message="Add something to the bag first, then the checkout will be ready for you."
          action={
            <Link to="/shop" className="btn btn--dark">
              Shop the edit
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="container checkout-page">
      <PageIntro
        eyebrow="Checkout"
        title="The last few details."
        lede="Review your details and place your order. Your delivery information is used for this order only on this page."
        aside={
          <div className="catalog-intro-aside">
            <span className="eyebrow">Order</span>
            <strong>{itemCount}</strong>
            <span>{itemCount === 1 ? "object" : "objects"}</span>
          </div>
        }
      />

      <div className="checkout-layout">
        <form className="checkout-form" onSubmit={handleSubmit} noValidate>
          {submitError ? (
            <Notice tone="error" title="The order could not be placed">
              {submitError}
            </Notice>
          ) : null}

          <fieldset className="checkout-fieldset" disabled={submitting}>
            <section className="checkout-section">
              <div className="checkout-section__head">
                <span className="checkout-section__number">01</span>
                <h2>Contact</h2>
              </div>
              <TextField
                id="checkout-email"
                name="email"
                label="Email address"
                type="email"
                autoComplete="email"
                value={form.email}
                onChange={handleField}
                error={errors.email}
                hint="The email attached to your account. The API does not store a delivery email."
              />
            </section>

            <section className="checkout-section">
              <div className="checkout-section__head">
                <span className="checkout-section__number">02</span>
                <h2>Delivery</h2>
              </div>
              <p className="checkout-section__lede">
                Delivery details are used for this order only and are not stored with your account.
              </p>

              <div className="field-grid field-grid--2">
                <TextField
                  id="checkout-firstName"
                  name="firstName"
                  label="First name"
                  autoComplete="given-name"
                  value={form.firstName}
                  onChange={handleField}
                  error={errors.firstName}
                />
                <TextField
                  id="checkout-lastName"
                  name="lastName"
                  label="Last name"
                  autoComplete="family-name"
                  value={form.lastName}
                  onChange={handleField}
                  error={errors.lastName}
                />
              </div>

              <TextField
                id="checkout-address"
                name="address"
                label="Street address"
                autoComplete="street-address"
                value={form.address}
                onChange={handleField}
                error={errors.address}
              />

              <div className="field-grid field-grid--2">
                <TextField
                  id="checkout-city"
                  name="city"
                  label="City"
                  autoComplete="address-level2"
                  value={form.city}
                  onChange={handleField}
                  error={errors.city}
                />
                <TextField
                  id="checkout-postalCode"
                  name="postalCode"
                  label="Postal code"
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
                    label="Country"
                    autoComplete="country-name"
                    value={form.country}
                    onChange={handleField}
                    error={errors.country}
                    hint="Could not load the country list. You can type a country name or try again."
                  />
                  <button
                    type="button"
                    className="link-button"
                    onClick={countriesResource.reload}
                  >
                    Retry loading countries
                  </button>
                </div>
              ) : (
                <SelectField
                  id="checkout-country"
                  name="country"
                  label="Country"
                  autoComplete="country-name"
                  value={form.country}
                  onChange={handleField}
                  error={errors.country}
                  hint={
                    countriesResource.status === "loading"
                      ? "Loading countries…"
                      : undefined
                  }
                >
                  <option value="">
                    {countriesResource.status === "loading"
                      ? "Loading countries…"
                      : "Select a country"}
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
                <span className="checkout-section__number">03</span>
                <h2>Payment</h2>
              </div>

              {paymentResource.status === "loading" ? (
                <p className="field__hint">Loading payment methods…</p>
              ) : null}

              {paymentResource.status === "error" ? (
                <Notice
                  tone="error"
                  title="Payment methods could not be loaded"
                >
                  <button
                    type="button"
                    className="link-button"
                    onClick={paymentResource.reload}
                  >
                    Try again
                  </button>
                </Notice>
              ) : null}

              {paymentResource.status === "success" &&
              paymentMethods.length === 0 ? (
                <Notice tone="warning" title="No payment methods are active">
                  The API did not return an active payment method, so the order
                  cannot be placed right now.
                </Notice>
              ) : null}

              {paymentMethods.length > 0 ? (
                <fieldset className="payment-choices">
                  <legend className="visually-hidden">Payment method</legend>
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

              <Notice tone="info" title="How your order is placed">
                Your order is created from the items in your bag using your selected payment method. No card details are collected here.
              </Notice>
            </section>
          </fieldset>

          <div className="checkout-actions">
            <Link to="/cart" className="text-link">
              <Icon name="chevron-left" size={14} /> Back to bag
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
                  <Spinner label="Placing order" size="sm" /> Placing order…
                </>
              ) : (
                `Place order — ${formatCurrency(subtotal)}`
              )}
            </button>
          </div>
        </form>

        <aside className="checkout-summary" aria-label="Order summary">
          <div className="cart-summary__head">
            <h2>Your order</h2>
            <span>{pluralize(itemCount, "item")}</span>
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
                      {formatCurrency(item.unitPrice)} each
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

          <p className="checkout-summary__note">
            <Icon name="lock" size={14} /> Payment is not processed. Delivery details entered here are not stored with your order.
          </p>
        </aside>
      </div>
    </div>
  );
}

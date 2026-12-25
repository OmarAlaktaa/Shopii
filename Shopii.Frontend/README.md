# Shopii Frontend

The customer storefront for the Shopii ASP.NET Core API. It is a React 19 + Vite
application written in JavaScript with plain CSS and no component library,
Tailwind, Bootstrap, or Redux.

The design direction is **The Considered Edit**: warm paper, ink, vermilion,
pine, editorial type, hairline rules, and asymmetric composition. IBM Plex
Serif is used for both display and interface text.

The completed section 13 report is in [`FINAL-REPORT.md`](./FINAL-REPORT.md).
A printable session handoff PDF is available at
[`../Shopii-Session-Report.pdf`](../Shopii-Session-Report.pdf).

## Requirements

- Node.js 20.19 or newer (verified with Node 24)
- npm 10 or newer
- .NET SDK 8 or newer for the API project (`net8.0`)

Verified locally with Node `24.15.0`, npm `11.12.1`, and .NET SDK `10.0.402`.

## Run locally

Start the API with the **HTTP** launch profile. The API calls
`UseHttpsRedirection`, and the Vite proxy targets the HTTP endpoint:

```powershell
# from the repository root
dotnet run --project Shopii.API --launch-profile http
```

The API listens on `http://localhost:5287` and uses the SQLite database at the
repository root, `ShopiiDb.db`. If `Jwt:Key` is not configured yet, set it with
User Secrets as described in the root `README.md`.

In a second terminal, install and run the frontend:

```powershell
cd Shopii.Frontend
npm install
npm run dev
```

Open `http://127.0.0.1:5173`.

The API applies the SQLite schema migrations on startup, including the
storefront metadata columns. The configured `ShopiiDb.db` in this workspace
already contains the 22 seeded products, their images, categories, brands,
reviews, and active payment methods. There is no separate frontend fixture or
seed step.

### Demo account

```text
Email:    demo@shopii.local
Password: ShopiiDemo!24
```

The account is verified and uses the `Customer` role. Its existing order history
comes from the SQLite database, so the order book may already contain sample
orders on first sign-in.

### Environment configuration

Copy `.env.example` to `.env` only when the defaults do not fit:

```text
VITE_API_BASE_URL=/api
VITE_DEV_API_TARGET=http://localhost:5287
```

- `VITE_API_BASE_URL` is the base path for every API request. The default `/api`
  works with the Vite dev and preview proxies.
- `VITE_DEV_API_TARGET` is the backend origin used by the Vite proxy. It is not
  embedded in the browser bundle.
- For a separately hosted API, set `VITE_API_BASE_URL` to the absolute API URL
  and enable CORS on that API for the frontend origin. The current API project
  has no CORS configuration, so the same-origin proxy is the supported local
  setup.

### Theming (developer-only)

The storefront starts in the mode selected in code. The header theme button can
switch between light and dark for the current session; the choice is not stored
in localStorage, so a reload returns to the configured default.

- `src/theme/config.js` selects the default `mode` (`light` or `dark`).
- `src/context/ThemeContext.jsx` holds the current mode and applies changes.
- `src/styles/palette.css` is the dedicated colour configuration. It contains
  two brand colours (`--primary` and `--secondary`) plus a small neutral scale
  and light/dark values. Change colours there, then reload.
- `src/theme/applyTheme.js` writes the selected mode to `<html>` and updates the
  browser `theme-color`.

`VITE_THEME_MODE` can override the default for a local preview; it is documented
in `.env.example`.

### Language & RTL (`en` / `ar`)

The header has an `En` / `Ar` shortcut button beside the theme button. Clicking
it opens a small menu with English and العربية options; choosing one switches the
language immediately. The selection is session-only — no `localStorage` — so a
reload returns to English, matching the theme behaviour.

- `src/context/LanguageContext.jsx` owns the active language, fetches the
  dictionaries via `src/services/localization/labelService.js`
  (`GET /api/languages`, `GET /api/labels?lang=...`), provides `t(key, params)`
  with `{placeholder}` interpolation and `Intl.PluralRules`, and falls back to
  English for missing keys.
- `src/services/localization/translator.js` is the non-React bridge used by the
  API client, formatters, and role/permission labels.
- `src/theme/applyLanguage.js` writes `lang` and `dir` to `<html>` (`dir="rtl"`
  for Arabic) and updates the meta description; `src/styles/tokens.css` switches
  to IBM Plex Sans Arabic in RTL, `src/styles/rtl.css` mirrors directional icons
  and transforms, and CSS layout properties use logical equivalents throughout.
- `src/utils/format.js` formats dates and numbers with `ar-u-nu-latn` in Arabic
  so digits stay Latin (`123`).

All frontend-owned UI labels are translated. Content stored in SQLite (product,
category, and brand names, descriptions, payment notes) and server-side
validation/exception messages stay in English.

Production build:

```powershell
npm run build
npm run preview
```

The build output is `dist/`. A static host needs SPA history fallback so that
routes such as `/shop/:productId` and `/orders/:orderId` resolve to
`index.html`.

## Routes

| Route              | Purpose                                                        | Access         |
| ------------------ | -------------------------------------------------------------- | -------------- |
| `/`                | Editorial home page                                            | Public         |
| `/shop`            | Catalogue with search, department, price, sort, and pagination | Public         |
| `/shop/:productId` | Product detail and gallery                                     | Public to view |
| `/login`           | Sign in                                                        | Public         |
| `/register`        | Create an account                                              | Public         |
| `/cart`            | Server-side bag                                                | Protected      |
| `/checkout`        | Demo checkout and order creation                               | Protected      |
| `/orders`          | Order history                                                  | Protected      |
| `/orders/:orderId` | Recorded order detail                                          | Protected      |
| `/profile`         | Account details and session                                    | Protected      |
| `/admin`           | Management overview                                            | Admin/Manager  |
| `/admin/users`     | User list, account edits, and role assignment                  | Admin          |
| `/admin/products`  | Product create/edit/delete                                     | Admin/Manager  |
| `/admin/orders`    | All orders and status updates                                  | Admin/Manager  |
| `/credits`         | Photography, font, and licence credits                         | Public         |
| any unknown path   | Designed 404                                                   | Public         |

Protected routes share a layout route that redirects anonymous visitors to
sign-in and returns them to the page they requested after login.

Management routes are permission-gated in the UI (role/permissions come from `GET /api/users/me`).
After an admin changes a user's role, that user must sign in again to refresh JWT role claims.

## Code map

```text
src/
  app/            router, app shell, route error page
  components/     shared UI and layout
  content/        static site copy, demo notes, and order-status tones
  context/        auth, cart, catalogue, language, toast, and provider wiring
  features/       catalogue filters, API-to-view models, and product gallery
  hooks/          API resource, document title, and other hooks
  pages/          route-level screens
  services/       centralized API client, feature services, and label loading
  styles/         palette, tokens, reset/base, layout, components, pages, RTL
  theme/          theme and language config and document bootstrap
  utils/          formatting and JWT helpers
public/
  images/         local product and editorial photography
```

All HTTP calls go through `src/services/api/client.js`. It owns the base URL,
JSON parsing, bearer token injection, API errors, abort handling, and the
expired-session event. Feature services never hardcode a host or invent an
endpoint.

The auth context restores a stored token lazily, validates it with
`GET /api/users/me`, and clears expired or rejected sessions. The cart context
keys each server response by user id and reload key so a bag from a previous
account cannot flash on screen after a user change.

## API assumptions

- The product catalogue is `GET /api/products?pageNumber=1&pageSize=100`. Every
  active product returned by the API is rendered; the SQLite seed contains 22.
- Product names, descriptions, brands, category, images, stock, ratings, selling
  prices, and compare-at prices all come from the API.
- `GET /api/categories` supplies the department names, slugs, blurbs, preview
  images, and navigation ordering. The frontend only shows rows where
  `showInNav` is true.
  <<<<<<< HEAD
- # `GET /api/brands` supplies brand ids/names for the management product form (assumed contract: `[{ brandId, name }]`).
- `GET /api/payment-methods` supplies the active checkout methods and their
  notes. The UI currently seeds two methods, Cash on delivery and Bank transfer.
- Login returns a camel-cased `token` field after JSON serialization.
- The current user is `GET /api/users/me`; the profile update is
  `PUT /api/users/self`.
- The bag is server-side under `/api/carts`.
- Checkout posts a selected payment method id to `POST /api/orders`.
- The API has no shipping, tax, address, or live inventory model.

## API data versus static presentation

**Stored and returned by the API:**

- The account, bag, orders, and payment selections
- Product names, descriptions, brands, categories, images, stock, ratings,
  prices, compare-at prices, materials, and new/featured flags
- Departments, their descriptions, preview images, and navigation order
- Active checkout payment methods
- Order payment method, totals, line items, timestamps, and status
- Profile email and password updates

**Static storefront configuration:**

- Editorial copy, volume/season labels, demo notes, and order-status tones in
  `src/content/site.js`
- Price bands and sort choices in `src/features/products/filterOptions.js`
- Checkout address fields, which are validated in the browser but not sent
- The local photography under `public/images` referenced by API image paths

## Honest limitations

- Product image paths are stored in SQLite and served from
  `public/images`. The photography comes from DummyJSON's public demo feed and
  Unsplash; it is not photography of the seeded product records.
- Products with a single source image still get a three-view gallery. The extra
  views are intentional crops (detail and close), not additional photos.
- Checkout address fields are validated in the browser and then discarded. The
  API has no address or shipping model, and no shipping or tax is calculated.
- Checkout creates a real API order and payment record, but it collects no card
  details and takes no money. The payment status remains pending.
- Public registration creates an unverified user. The API has no verification
  endpoint, so a newly registered account cannot sign in. Use the seeded demo
  account for the full flow.
- There is no password reset or email-verification flow.
- Access tokens last 15 minutes. There is no refresh-token flow; an expired
  token is removed and the visitor must sign in again.
- Auth endpoints are rate limited by the API to 5 requests per minute per IP.
  Rapid repeated sign-in attempts can return HTTP 429.
- The API's development authentication bypass exists in the backend, but this
  frontend always uses the JWT flow exposed by the auth endpoints.
- The API logs a non-blocking Seq connection warning when Seq is not running on
  `localhost:5341`.
- Product stock and rating values are seeded demo records, not live inventory or
  an external review feed.

## Verification performed

The following were run against the live API and Vite dev server:

- `npm run lint` — passed with no errors.
- `npm run build` — passed; 95 modules transformed.
- `dotnet build Shopii.API/Shopii.API.csproj` — passed with no warnings or
  errors.
- Headless Edge checks rendered the home, catalogue, category filter, product
  detail, cart, checkout, orders, order detail, and login pages with API-backed
  content.
- API smoke checks covered demo login, categories, products, payment methods,
  adding to the cart, creating an order, listing orders, and reading order
  detail. The temporary test order and cart items were removed afterwards.

The smoke checks asserted the rendered DOM, not pixel-level design. Screenshots
were not visually inspected.

## Credits

Product photography is from DummyJSON's public demo feed; editorial interiors
are used under the Unsplash License; IBM Plex Serif is used under the SIL Open
Font License. The credits page at `/credits` and
`public/images/products/CREDITS.md` list the sources.

Shopii is a learning project. Product names and trademarks belong to their
respective owners.

# AGENTS.md — Marketly E-Commerce

Guidance for AI agents working in this repository. Read this before making changes.

## Project Overview

Marketly is a full-stack e-commerce platform with two independent packages:

| Directory | Stack | Purpose |
|---|---|---|
| `backend/` | FastAPI, SQLModel, PostgreSQL (asyncpg), Alembic | REST API, auth, business logic |
| `frontend/` | Next.js 16 (App Router), React 19, TypeScript, Tailwind v4, Redux Toolkit + RTK Query | Storefront UI |

There is no root `package.json`, no monorepo tooling, and no shared workspace. Each side is installed, run, and built independently. There are currently **no automated tests** in either package.

**No Testing Policy.** This project intentionally has no automated tests. Do not write, add, or introduce test files, test frameworks, test runners, or test-related tooling — no Jest, Vitest, React Testing Library, Playwright, Pytest, or equivalent, and no `test`/`e2e` scripts in `package.json`. Verify work by running the app manually and checking the result, as described in "Before You Finish". If a task seems to call for new test infrastructure, do not add it; mention the gap in your summary instead and let the user decide.

## Repository Layout

```
AGENTS.md                    # this file (untracked at time of writing)
backend/
  app/
    main.py                  # FastAPI app, CORS, /media static mount
    config.py                # pydantic-settings (db_settings, security_settings) — reads ./.env
    utils.py                 # bcrypt hashing, JWT encode/decode, refresh tokens, upload + slug helpers
    api/
      routes.py              # master_router (prefix /api), mounts all domain routers
      dependencies.py        # get_current_user, require_admin
      routers/               # user, product, cart, shipping, order, payment
      schemas/               # Pydantic request/response models per domain
    services/                # business logic; one class per domain + module-level singleton
    database/
      models.py              # SQLModel tables and relationships
      session.py             # async engine, AsyncSessionLocal, SessionDep
  alembic/                   # migrations; env.py imports every model
  media/images/              # uploaded product images (served at /media; some files are git-tracked)
  requirements.txt
  .env                       # local secrets — never commit or read values into responses

frontend/
  src/
    app/                     # App Router pages
      layout.tsx, page.tsx
      (auth)/login/page.tsx, (auth)/register/page.tsx
      account/               # layout, overview, orders, addresses, profile, security
      cart/page.tsx
      shop/page.tsx
      products/[slug]/page.tsx
    components/
      ui/                    # shadcn/ui primitives ("base-nova" style) — treat as vendor code
      account/               # account shell, overview, orders, order sheet, addresses,
                             # profile, security, shared dashboard UI
      cart/                  # cart-view (full /cart page: line items, steppers, summary)
      layout/                # header, nav-bar, mobile-nav, search-bar, user-dropdown,
                             # cart-sheet (mini-cart), theme-toggle, footer,
                             # footer-categories, newsletter-form
      home/                  # hero-carousel, deals-section
      product/               # products, product-tabs, product-card, product-details,
                             # related-products, load-more-products, skeletons, no-products
      shop/                  # shop-products, shop-sidebar, categories-sidebar, price-range-filter
      auth/                  # login-form, register-form
    context/
      auth-context.tsx       # session state (user, login, logout, fetchUser)
      cart-context.tsx       # cart state + optimistic mutations; only loads when signed in
      theme-context.tsx      # light/dark/system theme, persisted to localStorage
    redux/
      store.ts, provider.tsx, hooks.ts
      api/baseQuery.ts       # fetchBaseQuery + 401 -> /refresh -> retry (currently unused)
      features/productFilterSlice.ts
      services/productApi.ts, categoryApi.ts
    lib/
      axios.ts               # auth axios instance, withCredentials, 401 refresh interceptor
      account-api.ts, cart-api.ts   # session-bearing endpoint wrappers (axios)
      api-error.ts           # getApiErrorMessage() for axios/fetch errors
      format.ts              # formatCurrency, formatDateTime, initials, ...
      utils.ts               # cn() = twMerge(clsx(...))
      types/                 # product.ts, category.ts, cart.ts, account.ts, admin.ts, nav-links.ts

There are no test directories, test files, or test scripts anywhere in this tree — this is intentional. Do not create them.


## Environment Variables

Backend (`backend/.env`, read by `app/config.py`): `DATABASE_USER`, `DATABASE_PASSWORD`, `DATABASE_HOST`, `DATABASE_PORT`, `DATABASE_NAME`, `JWT_SECRET`, `JWT_ALGORITHM`, `JWT_ACCESS_TOKEN_TIME_MIN`, `JWT_REFRESH_TOKEN_TIME_DAY`, `EMAIL_VERIFICATION_TOKEN_TIME_HOUR`, `EMAIL_PASSWORD_RESET_TOKEN_HOUR`.

Frontend (`frontend/.env`): `NEXT_PUBLIC_API_BASE_URL` (currently `http://localhost:8000`). Axios falls back to `http://localhost:8000`; the RTK Query slices do **not** have a fallback and read the env var directly.

## Backend Conventions

**Layering is strict.** `router` → `schema` → `service` → `model`. Routers own HTTP concerns (status codes, `response_model`, dependency injection). Services own business rules and are the only place that queries the database for domain logic. Do not put query logic in routers.

**Services are classes with a module-level singleton instance.** Match this exactly:

```python
class ProductService:
    async def get_all_products(self, session: AsyncSession, ...):
        ...

product_service = ProductService()
```

Routers call `product_service.method(...)`, never `ProductService()`. Existing singletons: `user_service`, `product_service`, `cart_service`, `shipping_service`, `order_service`, `payment_service`.

**Database access.** Always use the injected `SessionDep`, never create a session manually. Use `sqlmodel.select()` for queries. Use `selectinload` for relationship loading — the codebase relies on it to avoid lazy-load errors on async sessions.

```python
statement = (
    select(Order)
    .where(Order.user_id == user_id)
    .options(selectinload(Order.orderitems))
)
result = await session.execute(statement)
```

**Models.** UUID primary keys with `default_factory=uuid.uuid4`; timestamps via `get_now()` (UTC). Tables: `users`, `refresh_tokens`, `products`, `categories`, `product_category` (link), `cart_items`, `shipping_address`, `shipping_status`, `orders`, `order_items`, `payments`. Enums: `OrderStatus`, `PaymentStatus`, `PaymentGateway`, `ShippingStatusEnum`. Money columns are `float` (`Product.price`, `CartItem.price`, `Order.total_price`), except `Payment.amount`, which is an `int`.

**Auth.** `get_current_user` reads the `access_token` HTTP-only cookie, decodes the JWT (`sub` = user UUID), and loads the user. Protected routes use `Annotated[User, Depends(get_current_user)]`; admin-only routes use `Annotated[User, Depends(require_admin)]` (requires `is_admin`). Never accept a user id from the request body for ownership checks — always scope queries by `user.id` from the dependency.

**Auth tokens.** Access token in an HTTP-only cookie (1 day), refresh token in an HTTP-only cookie (7 days) backed by a `refresh_tokens` table row with a `revoked` flag. Rotation happens in `POST /api/account/refresh`; `POST /api/account/logout` revokes the stored refresh token and clears both cookies.

**Schema conventions.** Pydantic models inherit `Base` → `Create`/`Update` → `Out`. `*Out` schemas set `model_config = {"from_attributes": True}`. Paginated product responses use `PaginatedProductOut` (`total`, `page`, `limit`, `items`). Password change/reset schemas enforce min length + mixed case + at least one digit.

**Money and stock.** Use `Decimal` for arithmetic in `order_service.checkout`, then cast to `float` when persisting to `total_price`. Cart prices are snapshotted when added and compared against the current product price at checkout — a mismatch raises `400 Price mismatch`. Stock is decremented in the same transaction. Cart rows are locked with `.with_for_update()`.

**File uploads.** Product create/update are `multipart/form-data`, not JSON: `Form(...)` fields plus `image_url: UploadFile | None`. `save_upload_file` writes to `media/<sub_dir>/` and returns the filesystem path (e.g. `media\images\<uuid>.webp`), served at `/media/...`. The raw stored value is not a usable URL — see Known Gaps.

**Config.** All secrets and DB credentials come from `backend/.env` via `app/config.py`. Never hardcode values or read the `.env` contents into code, logs, or responses.

## Frontend Conventions

**Path alias.** `@/` maps to `frontend/src/`.

**Server vs client components.** Components using hooks, Redux, or browser APIs need `"use client"` at the top of the file. `context/auth-context.tsx`, `context/theme-context.tsx`, `redux/provider.tsx`, and all interactive components follow this. Server components that need data (`components/product/products.tsx`, `shop/shop-sidebar.tsx`, `layout/footer-categories.tsx`) create a per-request store via `makeStore()` and dispatch RTK Query endpoints directly.

**Provider tree.** `app/layout.tsx` nests `ThemeProvider` → `StoreProvider` → `AuthProvider` → `CartProvider` around `Header`, `<main>`, and `Footer`. New global providers belong in this tree.

**Two distinct data-fetching paths — pick deliberately.**

1. **RTK Query** (`redux/services/*Api.ts`) for product/category reads. Endpoints are defined in the API slice, hooks are exported from the bottom of the file, and components call `useGetProductsQuery(...)`. Do not call `authApi` for these. Both slices currently use a plain `fetchBaseQuery`, even though `redux/api/baseQuery.ts` exports `baseQueryWithReauth` — wire that in if an endpoint needs session handling.
2. **Axios** (`lib/axios.ts`) for auth and anything session-bearing. It sets `withCredentials: true`, sends form-urlencoded by default, and installs a response interceptor that, on a `401`, posts to `/api/account/refresh` and replays the original request once (`_retry` flag). Reuse this instance rather than creating new axios clients.

**Auth context.** `useAuth()` exposes `{ user, setUser, isLoading, login, logout, fetchUser }`; `/api/account/me` is fetched on mount. The login form posts directly through `authApi` (form-urlencoded) and then calls `fetchUser()`; the context's `login()` helper is currently unused and posts JSON, so do not reuse it against the form endpoint.

**Cart context.** `useCart()` exposes `{ cart, itemCount, isLoading, error, addItem, increaseItem, decreaseItem, removeItem, clearCart, refreshCart, clearError }`. It lives in `context/cart-context.tsx`, only fetches while a user is signed in, clears on logout, and wraps the axios wrappers in `lib/cart-api.ts`. Quantity/remove/clear mutations update optimistically and roll back on failure, then re-fetch from `GET /api/carts/`. `POST /api/carts/add` sends JSON, so it passes an explicit `Content-Type: application/json` (the shared axios instance defaults to form-urlencoded). The header `CartSheet` mini-cart, `ProductCard`, `ProductDetails`, and the `/cart` page all read from this one provider — keep them in sync through it rather than fetching the cart separately.

**Theme context.** `useTheme()` exposes `{ theme, resolvedTheme, setTheme, toggleTheme }` with `light | dark | system`, persisted under the `marketly-theme` localStorage key; it toggles the `dark` class on `<html>`. The `ThemeToggle` component lives in `components/layout/theme-toggle.tsx`.

**Base URL.** `process.env.NEXT_PUBLIC_API_BASE_URL` from `frontend/.env`.

**Component structure.** Feature components live in `src/components/<feature>/`. Shared UI primitives live in `src/components/ui/` — these are shadcn/ui files (base-nova style, mixing `@base-ui/react` and `@radix-ui/react-*`), treat them as vendor code and prefer composing them over modifying them.

**Styling.** Tailwind CSS v4 utilities only; no CSS modules, no inline style objects for layout. Theme tokens are CSS variables defined in `app/globals.css` under `:root` / `.dark` and mapped through `@theme inline` (`bg-primary`, `text-secondary`, `border-border`, `text-muted-foreground`, …). Merge conditional classes with `cn()` from `lib/utils.ts` in app code (some UI primitives import `cn` from the `cn` npm package). Buttons and other primitives take `variant` and `size` props defined via `cva` — use the existing variants rather than adding ad-hoc class strings.

**Icons.** `lucide-react` is the main icon set. `react-icons` is also installed and used in the footer for social icons.

**Forms.** `react-hook-form` + `@hookform/resolvers/zod`. Existing forms are in `components/auth/login-form.tsx` and `register-form.tsx` — match their structure (schema at top, inline field errors, server error banner, loading state).

**Toasts.** `react-toastify` is installed and used in `register-form.tsx`, but no `<ToastContainer />` is mounted yet. Add one in `app/layout.tsx` before relying on toasts.

**Filters and pagination.** Product filters live in the Redux `productFilterSlice` (categories, title, description, minPrice, maxPrice, limit, page). `setFilters` resets `page` to 1 unless the payload is page-only. Mutating filters must go through `setFilters`; do not keep parallel local filter state. `GET /api/products/search` is the endpoint behind the shop page.

**Images.** Product images are stored in `Product.image_url` and served from the backend `/media` mount. `next.config.ts` whitelists `localhost:8000`, `127.0.0.1:8000`, and several placeholder hosts for `next/image`. The API base URL must be reachable at build/render time for server components.

## API Surface

All routes are mounted under `/api` in `backend/app/api/routes.py`.

| Prefix | Endpoint | Notes |
|---|---|---|
| `/api/account` | `POST /register` | JSON `{ email, name, password }` → `UserOut` |
| | `POST /login` | **form-urlencoded** `username` + `password` (OAuth2PasswordRequestForm); sets both cookies |
| | `GET /me` | current user |
| | `POST /refresh` | rotates access + refresh cookie from the refresh cookie |
| | `POST /logout` | revokes refresh token, clears cookies (requires auth) |
| | `POST /send-verification-email`, `GET /verify-email?token=` | prints link only, no mail provider |
| | `POST /change-password` | `{ old_password, new_password }` |
| | `POST /send-password-reset-email`, `POST /verify-password-reset-token` | prints link / consumes `{ token, new_password }` |
| | `GET /admin` | requires `require_admin` |
| `/api/products` | `POST /category`, `GET /category`, `DELETE /category/{id}` | create/delete are admin-only |
| | `POST /` | admin, multipart with optional `image_url` file |
| | `GET /` | paginated; `categories` (repeatable), `limit` default 5 max 100, `page` default 1 |
| | `GET /search` | `categories`, `title`, `description`, `min_price`, `max_price`, `limit`, `page` |
| | `GET /{slug}` | single product |
| | `PATCH /{id}`, `DELETE /{id}` | admin, multipart / 204 |
| `/api/carts` | `GET /` | `CartSummary { items, total_quantity, total_price }` |
| | `POST /add` | `{ product_id, quantity }`; snapshots product price |
| | `PATCH /increase/{product_id}`, `PATCH /decrease/{product_id}` | delta ±1; deletes at zero |
| | `DELETE /delete/{item_id}` | 204 |
| `/api/shippings` | `POST/GET /addresses`, `GET/PATCH/DELETE /addresses/{id}` | addresses are user-scoped |
| | `GET /status/{order_id}` | user-scoped |
| | `PATCH /status/{order_id}` | admin; `{ status }` |
| `/api/orders` | `POST /checkout` | `{ amount: int, shipping_address_id, gateway: "mock" \| "razorpay", simulate_success? }` |
| | `GET /`, `GET /{id}`, `PATCH /cancel/{id}` | cancel only while shipping status is `pending` |
| `/api/payments` | `GET /`, `GET /{order_id}` | user-scoped |

Product listing is paginated (`limit` default 5, max 100; `page` default 1). Filtering by category, title, description, and min/max price goes through `GET /api/products/search`.

## Running Locally

**Backend** (from `backend/`, venv lives at `backend/venv`):

```bash
source venv/Scripts/activate    # Windows: venv\Scripts\activate
pip install -r requirements.txt
alembic upgrade head
uvicorn app.main.main:app --reload
```

The API is served at `http://localhost:8000`; interactive docs at `/docs`. Run from `backend/` — both `./.env` loading and the `media/` static mount are relative to the working directory.

**Frontend** (from `frontend/`):

```bash
npm install
npm run dev
```

Served at `http://localhost:3000`. `npm run lint` runs ESLint; `npm run build` runs the production build.

**Database.** PostgreSQL is required and must be running before the backend boots. Connection details live in `backend/.env`. Schema changes go through Alembic — always generate a migration rather than relying on `SQLModel.metadata.create_all`. `alembic/env.py` imports every model explicitly, so new models must be added to that import list.

```bash
alembic revision --autogenerate -m "description"
alembic upgrade head
```

## Git Conventions

Commit messages are short, lowercase, imperative, and describe the change — e.g. `added products and product-details ui design and functionalities`. Follow the existing style. Use snake_case for Python, camelCase for TypeScript.

## Known Gaps and Gotchas

These are current behaviors to account for; fix them deliberately rather than assuming the happy path works.

- **Checkout is disabled in the cart UI.** The `/cart` page and header mini-cart are fully wired to `/api/carts/*` (list, add, increase/decrease, remove, clear), but "Proceed to checkout" is intentionally disabled because checkout/payment is not usable yet: `services/order.py` breaks on multi-item carts, `OrderItem.order_id` is `unique=True`, and `PaymentCreate.amount` is an `int` while cart totals are floats. Wiring checkout requires fixing those first.
- **Cart delete is not user-scoped.** `DELETE /api/carts/delete/{item_id}` deletes by id alone — an IDOR to fix when touching cart code. The UI only sends ids from the current user's fetched cart, which limits the blast radius but does not fix the endpoint.
- **Product images.** `save_upload_file` returns a filesystem path (`media\images\...`), but the frontend renders `Product.image_url` directly in `next/image`. A usable value needs the API origin + `/media/` prefix. Also `create_product` calls `save_upload_file` even when no file is supplied, which raises.
- **Product PATCH schema.** `ProductUpdate.categories_ids` is typed `list[int]` although category ids are UUIDs, and the router accepts the image as `Form` instead of `File`; updating categories currently 422s.
- **Razorpay is unimplemented.** The `razorpay` branch of `payment_service.create_payment` is `pass`, leaving status/PG ids unbound.
- **Address cardinality.** `User.shipping_address` is a scalar relationship, but the API allows multiple addresses.
- **Cookies are `secure=True`** on login/refresh while local development is plain HTTP; browsers may drop them outside localhost.
- **Missing frontend routes.** Nav/footer link to `/about-us`, `/contact-us`, `/faq`, `/terms`, `/privacy`, `/returns`, `/forgot-password` — none are implemented. (`/cart` now exists.)
- **Undeclared dependencies.** `zod` and `@radix-ui/react-slot` are imported but absent from `package.json` (currently resolved transitively). Declare them explicitly when touching auth/buttons.
- **Font tokens.** `app/globals.css` maps `--font-sans` to itself and `--font-heading` is never defined; `layout.tsx` gives both Lato and Quicksand the same `--font-sans` variable.
- **Placeholder UI.** `DealsSection` renders an empty product array, the newsletter form only prevents submit, and the desktop "Browse All Categories" dropdown is commented out.
- **Email features only print links** (`user_service.email_verification_send`, `password_reset_email_send`).
- **No tests or CI.** This is deliberate — see the "No Testing Policy" above. Do not add test files or test tooling. Verify changes by running both servers manually.

## Before You Finish

- Run `npm run lint` in `frontend/` and fix issues in files you touched.
- Run `alembic upgrade head` if you changed any model in `backend/app/database/models.py`, and include the generated migration.
- Never commit `.env` files or anything under `backend/venv/`; avoid adding new files under `backend/media/` (existing images are tracked, but uploads belong in storage).
- Confirm CORS still permits the frontend origin if you change `backend/app/main.py`.
- When adding a backend endpoint, keep the `router → schema → service → model` split and scope queries by the authenticated `user.id`.
- When adding a frontend data hook, use the matching API slice (RTK Query for catalog reads, Axios for session-bearing calls) and keep filters in `productFilterSlice`.
- Do not add or run automated tests. Verify by running the app manually (`npm run dev` + `uvicorn`) and checking the changed flow in the browser.

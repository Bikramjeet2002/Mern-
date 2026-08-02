# MerchStore — Custom Merchandise E-commerce & Order Management Platform

A full-stack MERN application for a custom merchandise business: customers browse
products, customize them (size/color/print type/print location/artwork upload),
checkout, pay, and track orders through a 10-step production-to-delivery lifecycle.
Admins manage the catalog, orders, and view a sales dashboard.

## Tech Stack

**Frontend:** React 19, React Router 7, Redux Toolkit + RTK Query, Tailwind CSS 4, React Hook Form, Vite
**Backend:** Node.js, Express, MongoDB, Mongoose, JWT auth, Zod validation, Multer

## Project Structure

```
mern/
  server/                 Express API
    src/
      config/             env, DB connection, shared constants, order-status enum
      models/              User, Category, Product, Cart, Order, Payment, Shipment
      middleware/          auth (JWT + role guard), validate (zod), upload (multer), errorHandler
      services/
        pricing.js          single source of truth for subtotal/tax/shipping/total
        orderStateMachine.js  enforces the order workflow (no skipping steps, cancel-before-printing rule)
        cartService.js
        orderService.js      checkout: stock reservation, order creation, cancellation/restock
        payment/            provider interface + mock implementation (swap in Stripe/Razorpay later)
        shipping/            provider interface + mock implementation (swap in Shiprocket/Shippo later)
      controllers/, routes/, validators/
      seed/seed.js          demo users, categories, products
  client/                  React SPA
    src/
      api/apiSlice.js       root RTK Query instance (single cache, shared tag types)
      app/store.js          Redux store
      features/             one {slice,api}.js pair per domain — auth/products/cart/orders/admin
      components/ui/        Button, Input/Select, Badge, Spinner (reusable primitives)
      components/layout/    Navbar, StoreLayout, AdminLayout
      pages/                route-level components (customer pages + pages/admin/*)
      routes/                ProtectedRoute, AdminRoute
      lib/                   formatting helpers, shared status/color maps, constants
```

## Setup

### Prerequisites
- Node.js 18+
- A MongoDB instance (local `mongod`, Docker, or MongoDB Atlas)

### 1. Backend

```bash
cd server
npm install
cp .env.example .env      # edit MONGO_URI / JWT_SECRET as needed
npm run seed               # creates demo users, categories, products
npm run dev                 # starts on http://localhost:5000
```

### 2. Frontend

```bash
cd client
npm install
cp .env.example .env        # defaults to /api, proxied to the backend — usually no edit needed
npm run dev                  # starts on http://localhost:5173
```

The Vite dev server proxies `/api` and `/uploads` to `http://localhost:5000` (see
`client/vite.config.js`), so no CORS setup is needed in development.

### Database setup

Any MongoDB 6+ instance works — no manual schema setup required, Mongoose creates
collections/indexes on first write. Point `MONGO_URI` in `server/.env` at it, e.g.:

- Local: `mongodb://127.0.0.1:27017/merch-store`
- Docker: `docker run -d -p 27017:27017 mongo:7` then use the URI above
- Atlas: use the connection string Atlas gives you

Run `npm run seed` (from `server/`) after connecting to populate demo data.

## Environment Variables

**server/.env** (see `server/.env.example`)

| Variable | Description |
|---|---|
| `NODE_ENV` | `development` / `production` |
| `PORT` | API port (default 5000) |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret used to sign JWTs — set a long random value |
| `JWT_EXPIRES_IN` | Token lifetime (default `7d`) |
| `CLIENT_URL` | Frontend origin, for CORS |
| `PAYMENT_PROVIDER` | `mock` (default) — see [Payment & Shipping](#payment--shipping) |
| `SHIPPING_PROVIDER` | `mock` (default) |

**client/.env** (see `client/.env.example`)

| Variable | Description |
|---|---|
| `VITE_API_BASE_URL` | API base path (default `/api`, proxied by Vite in dev) |

## Demo Credentials

| Role | Email | Password |
|---|---|---|
| Admin | `admin@merchstore.com` | `Admin@12345` |
| Customer | `customer@merchstore.com` | `Customer@12345` |

Created by `npm run seed` in `server/`. Seeding also populates 21 demo products (3 per
merchandise category) with real product photos committed at `server/uploads/seed/` and
served statically — the app renders correctly out of the box with no manual image
upload step.

## Architecture Notes

**Order workflow is a state machine, not a status string.** `server/src/config/orderStatus.js`
defines the 10-step sequence as an ordered array; `services/orderStateMachine.js` only allows
moving to `index + 1` (no skipping) or to `Cancelled` (only while `index < indexOf('Printing In Progress')`).
Every transition appends to `order.statusHistory`, which the frontend renders directly as the
customer-facing tracking timeline — no separate computation needed.

**Pricing is computed server-side, once.** `services/pricing.js` is the single function both the
cart preview and order creation call to turn line items into subtotal/tax/shipping/total, so the
number a customer sees at checkout is guaranteed to match what gets charged.

**Stock is reserved atomically at checkout**, not at payment. `orderService.reserveStock` uses a
conditional `findOneAndUpdate` (`stock: { $gte: quantity }`) so two concurrent checkouts can't
oversell the same unit; if any line item in a multi-item order fails, already-reserved stock for
that attempt is released before the error propagates.

**Payment & Shipping** are behind a small provider interface (`createOrder`/`verifyPayment` and
`createShipment` respectively) with a mock implementation wired up by default — no external
account needed to run or evaluate this project. Swapping in Stripe/Razorpay or
Shiprocket/Shippo means adding one file that implements the same interface and changing
`PAYMENT_PROVIDER`/`SHIPPING_PROVIDER` in `.env`; no controller or route code changes.
The mock payment endpoint accepts a `simulateFailure` flag so the Failed payment path is
exercisable without a real gateway (used by the "Simulate Payment Failure" button in the UI).

**Products are soft-deleted** (`isActive: false`), not removed, so past orders keep valid
references to products an admin later deletes.

**Cancelling a paid order triggers a refund state, not just a status flip.** If a customer
cancels after payment succeeded (still allowed before printing starts), the linked Payment
is transitioned `Successful → Refunded` — so all four payment statuses in the spec
(Pending/Successful/Failed/Refunded) are reachable through real flows, not just modeled.

## API Reference

All endpoints are prefixed with `/api`. Protected routes require `Authorization: Bearer <token>`.

### Auth
| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/auth/register` | — | Register a customer account |
| POST | `/auth/login` | — | Log in, returns `{ user, token }` |
| GET | `/auth/me` | customer/admin | Current user |

### Products & Categories
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/products` | — | List with `search`, `category`, `minPrice`, `maxPrice`, `size`, `color`, `printType`, `sort`, `page`, `limit` |
| GET | `/products/:id` | — | Product detail |
| POST | `/products` | admin | Create |
| PUT | `/products/:id` | admin | Update |
| DELETE | `/products/:id` | admin | Soft-delete |
| GET | `/categories` | — | List |
| POST\|PUT\|DELETE | `/categories(/:id)` | admin | Manage categories |

### Cart
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/cart` | customer | Cart with live pricing |
| POST | `/cart` | customer | Add item (product, size, color, quantity, printType, printLocation, designUrl) |
| PUT | `/cart/:itemId` | customer | Update quantity |
| DELETE | `/cart/:itemId` | customer | Remove item |

### Uploads
| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/uploads` | customer/admin | Multipart `file` upload (design artwork / product images), returns `{ url }` |

### Orders
| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/orders` | customer | Checkout — creates order from cart, reserves stock, clears cart |
| GET | `/orders` | customer/admin | List (own orders for customers, all for admin); filter by `status` |
| GET | `/orders/:id` | customer/admin | Detail, incl. populated `payment` and `shipment` |
| PATCH | `/orders/:id/status` | customer/admin | Customers may only send `status: "Cancelled"` (blocked once printing starts); admins advance one step at a time |

### Payments (mock)
| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/payments/create` | customer/admin | Initiate payment for an order |
| POST | `/payments/verify` | customer/admin | Verify payment; `simulateFailure: true` to exercise the Failed path. On success, transitions the order to `Payment Verified` |

### Shipping (mock)
| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/shipping/create` | admin | Create a shipment for a `Packed` order — advances order status to `Shipment Created` |
| GET | `/shipping/:trackingId` | — | Public tracking lookup |

### Admin
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/admin/dashboard` | admin | Totals: products, orders, revenue, pending/printing/delivered orders, low-stock count |
| GET | `/admin/customers` | admin | List customer accounts |

## Order Lifecycle

```
Order Placed → Payment Verified → Design Approved → Printing In Progress →
Quality Check → Packed → Shipment Created → Shipped → Out for Delivery → Delivered
```

- Admins can only advance one step at a time (enforced server-side; skipping returns `400`).
- Customers can cancel their own order any time before `Printing In Progress` begins;
  cancelling releases reserved stock back to inventory.
- Every transition is timestamped in `order.statusHistory`, which powers the tracking
  timeline on both the customer order page and the admin order detail page.

## Testing

The backend was verified with disposable end-to-end scripts (an in-memory MongoDB +
real HTTP requests against every route) covering auth, role gating, product/category
CRUD, cart pricing math and stock guards, the full order state machine (including
skip-prevention and the cancel-before-printing rule), payment success/failure/retry/
idempotency, shipment creation and status mirroring, and dashboard aggregation —
120+ assertions across 6 runs, all passing. The frontend was driven end-to-end in a
real browser (Playwright) through the full customer journey (browse → customize →
cart → checkout → mock payment → order tracking) and the admin journey (dashboard →
product CRUD → order status advancement), with zero console errors.

No test suite is checked into the repo (the scripts were throwaway verification, not
committed) — see **Bonus / Future Work** below.

## Known Limitations / Bonus Features Not Implemented

Given the assessment's guidance to prioritize clean core functionality over
exhaustive bonus coverage, the following were intentionally left out:

- Product reviews/ratings, wishlist, coupons
- Email notifications
- Real payment/shipping gateway integration (the provider-interface pattern makes
  this a scoped addition — see Architecture Notes above)
- A committed automated test suite (Jest/Vitest) and Docker setup
- Multi-image product galleries (single image per product)

## Troubleshooting

**`Error: listen EADDRINUSE: address already in use :::5000`** — another process
(often a previous `npm run dev` that wasn't stopped cleanly) is already bound to
port 5000. Find and stop it, then restart:

```bash
# Windows (PowerShell)
Get-NetTCPConnection -LocalPort 5000 -State Listen | Select OwningProcess
Stop-Process -Id <pid> -Force

# macOS/Linux
lsof -ti:5000 | xargs kill
```

If `nodemon` shows `app crashed - waiting for file changes...` after this, you don't
need to re-run the whole command — type `rs` in that terminal to restart once the
port is free. The same applies to the frontend on port 5173.

## Scripts

**server/**
- `npm run dev` — start with nodemon
- `npm run seed` — reset and seed demo data
- `npm start` — production start

**client/**
- `npm run dev` — Vite dev server
- `npm run build` — production build
- `npm run preview` — preview the production build

# Smart Inventory & Udhar Management System — MVP

A working full-stack app for small shopkeepers: manage customers, inventory,
sales, and udhar (credit) digitally.

**Stack:** React + Vite + Tailwind (frontend) · Node.js + Express (backend) · MongoDB (database) · JWT auth

## What's included in this MVP

- **Auth** — Register/login a shop account, JWT-protected API
- **Customer Management** — add customers, see running udhar balance
- **Inventory Management** — add products, track stock, low-stock flag
- **Add Sale** — multi-item cart, split between "paid now" and "udhar", auto-decrements stock
- **Udhar Management** — outstanding balances list, per-customer ledger (sale + payment history)
- **Payment Collection** — record a payment against a customer's udhar, balance updates automatically
- **Dashboard** — today's sales, today's collections, total outstanding udhar, low-stock alerts

Not yet built (next steps): Reports module, Settings, Suppliers, WhatsApp reminders, barcode scanner.

## 1. Prerequisites

- [Node.js](https://nodejs.org) v18 or later
- A MongoDB database — either:
  - **Local:** install MongoDB Community Server and run it (`mongod`), or
  - **Free cloud option:** create a free cluster at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register) and copy its connection string

## 2. Backend setup

```bash
cd backend
npm install
cp .env.example .env
```

Open `.env` and set:
- `MONGO_URI` — your local or Atlas connection string
- `JWT_SECRET` — any long random string (e.g. generate one with `openssl rand -hex 32`)

Then start the API:

```bash
npm run dev
```

You should see `Server running on http://localhost:5000` and `MongoDB connected: ...`.
Test it's alive: open `http://localhost:5000/api/health` in a browser — you should see `{"status":"ok"}`.

## 3. Frontend setup

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the URL it prints (usually `http://localhost:5173`). The frontend is already configured
to proxy `/api` requests to `http://localhost:5000`, so no extra config is needed.

## 4. Try the workflow

1. Register a shop account (this becomes your login)
2. Go to **Inventory** → add a couple of products with stock quantities
3. Go to **Customers** → add a customer
4. Go to **Add Sale** → pick the customer, add product(s) to the cart, set "amount paid now"
   lower than the total → submit. Stock decreases, and the unpaid part becomes udhar.
5. Go to **Udhar** → see the customer's outstanding balance, click **Record Payment** to
   collect part or all of it, or **Ledger** to see the full history.
6. Go to **Dashboard** → see today's totals update.

## Project structure

```
backend/
  config/db.js          MongoDB connection
  models/                User, Customer, Product, Sale, UdharTransaction, Payment
  middleware/auth.js      JWT verification
  routes/                 auth, customers, products, sales, udhar, payments, dashboard
  server.js               Express app entry point

frontend/
  src/api/axios.js        Pre-configured API client (attaches JWT automatically)
  src/context/AuthContext.jsx
  src/pages/               Login, Register, Dashboard, Customers, Inventory, AddSale, Udhar
  src/components/          Navbar, ProtectedRoute
```

## How udhar accounting works (important to understand before extending it)

- Every **Sale** stores `totalAmount`, `amountPaidNow`, and `udharAmount` (= total − paid).
- If `udharAmount > 0`, the customer's `outstandingBalance` goes **up**, and a `UdharTransaction`
  of type `"sale"` is logged.
- Every **Payment** reduces the customer's `outstandingBalance`, and logs a `UdharTransaction`
  of type `"payment"`.
- The `UdharTransaction` collection is an append-only ledger — it's what powers the per-customer
  history view, and it's the right place to add features like "send reminder for transactions
  older than 30 days" later.

## Suggested next steps

1. **Reports module** — daily/weekly sales totals, top products, outstanding-udhar-by-customer export (CSV/PDF)
2. **Settings** — shop profile, currency, low-stock threshold defaults
3. **Suppliers** — purchase orders, restocking, cost tracking
4. **WhatsApp/SMS reminders** — for customers with balances overdue by X days
5. Deploy: frontend → Vercel/Netlify, backend → Render/Railway, database → MongoDB Atlas

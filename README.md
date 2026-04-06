# Medical Store Management System (MERN)

Web application for pharmacy operations: inventory, suppliers, customers, sales with invoicing, purchases, stock updates, reports, and admin settings.

## Stack

- **MongoDB** + **Mongoose**
- **Express** (REST API, JWT auth)
- **React** (Vite) + React Router

## Prerequisites

- Node.js 18+
- MongoDB running locally or a connection string (MongoDB Atlas)

## Setup

1. **Backend**

   ```bash
   cd server
   cp .env.example .env
   # Edit .env: MONGODB_URI, JWT_SECRET
   npm install
   npm run seed
   npm run dev
   ```

   API: `http://localhost:5000`

2. **Frontend**

   ```bash
   cd client
   npm install
   npm run dev
   ```

   App: `http://localhost:5173` (proxies `/api` to the backend in development)

## Default users (after seed)

| Username | Password  | Role  |
|----------|-----------|-------|
| admin    | admin123  | admin |
| staff    | staff123  | staff |

## Production

- Build the client: `cd client && npm run build`
- Serve `client/dist` with a static host or configure Express to serve it
- Set `VITE_API_URL` when building the client if the API is on another origin (e.g. `https://api.example.com/api`)

## Backup

Use MongoDB tools (`mongodump` / Atlas backups) on a schedule; this app does not automate backups.

## API overview

- `POST /api/auth/login` — JWT token
- `CRUD /api/medicines`, `/suppliers`, `/customers`
- `GET /api/suppliers/:id/transactions` — purchase history
- `GET /api/customers/:id/history` — sales history
- `POST /api/sales` — bill + stock decrement (transactional)
- `POST /api/purchases` — stock increment (transactional)
- `GET /api/reports/dashboard|sales/daily|sales/monthly|stock|expiry`
- `GET|PATCH /api/settings` — tax %, low-stock default, expiry window (PATCH admin only)
- `CRUD /api/users` — admin only

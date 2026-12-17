# AgriTech — Empowering Farmers Through Digital Technology

A full-stack **MERN** (MongoDB, Express.js, React.js, Node.js) agricultural marketplace, land-leasing exchange, and administration platform built with **JWT**, **bcryptjs**, **Tailwind CSS**, **Vite**, and **Three.js**.

## Project Structure

- `database/` — Standalone MongoDB & Mongoose schemas (`models/`), connection manager (`config/db.js`), and expanded seed data (`seed/seedData.js`).
- `backend/` — Express.js REST API, JWT + bcryptjs auth, MongoDB Aggregation Framework analytics, and integration tests.
- `frontend/` — React 19 + Vite + Tailwind CSS v4 + Three.js interactive UI with role-based workspaces.

## Quick Start

### 1. Backend (`http://localhost:5000`)
```bash
cd backend
npm install
npm run dev
```
> By default (`USE_MEMORY_DB=auto`), if local MongoDB is not running on `127.0.0.1:27017`, the server automatically starts an in-memory MongoDB instance and seeds demo data.

Run backend integration tests:
```bash
cd backend
npm test
```

### 2. Frontend (`http://localhost:5173`)
```bash
cd frontend
npm install
npm run dev
```

## Demo Accounts (Password: `password123`)

| Role | Email | Capabilities |
| :--- | :--- | :--- |
| **Farmer** | `farmer@agritech.in` | List produce, daily/weekly deals, surplus lots, manage incoming orders, request land leases |
| **Customer** | `customer@agritech.in` | Browse marketplace, place orders, track order status, submit complaints |
| **Retail Shop** | `shop@agritech.in` | Bulk produce purchasing & order tracking |
| **Juice Business** | `juice@agritech.in` | Orchard fruit bulk procurement |
| **Goshala** | `goshala@agritech.in` | Fodder & dairy procurement |
| **Landowner** | `landowner@agritech.in` | List farmland parcels, approve/reject farmer lease requests |
| **Administrator** | `admin@agritech.in` | Platform KPIs (MongoDB Aggregation), user governance, complaint resolution |

## Production Deployment (Single-Service Node / Docker)

In production (`NODE_ENV=production`), the Express server serves both `/api/*` and the compiled React bundle from `frontend/dist`, enforces `JWT_SECRET` and `MONGODB_URI`, disables automatic demo seeding (`SEED_ON_EMPTY=false`), and hides the demo quick-login panel.

### Option A: Render (`render.yaml`)
1. Push this repository to GitHub (`origin/main`).
2. In Render, choose **New + -> Blueprint** and select this repository (`render.yaml` is auto-detected).
3. Provide your MongoDB Atlas connection string for `MONGODB_URI` (and optionally `CLIENT_URL` set to your `https://<service>.onrender.com` URL).

### Option B: Railway / Docker (`Dockerfile` & `railway.toml`)
1. Connect this repository in Railway (uses `Dockerfile` + `railway.toml`) or build locally with `docker build -t agritech .`.
2. Set environment variables:
   - `NODE_ENV=production`
   - `MONGODB_URI=<your MongoDB Atlas URI>`
   - `JWT_SECRET=<strong random secret>`
   - `USE_MEMORY_DB=false`
   - `SEED_ON_EMPTY=false` (set to `true` only if you want initial sample catalog data seeded on an empty database)
   - `CLIENT_URL=https://<your-domain>`
3. Health check endpoint: `GET /api/health`.

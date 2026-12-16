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

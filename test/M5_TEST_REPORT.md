# Module M5: Testing, Validation & Bug Fixing — Test Report

**Project**: AgriTech — Empowering Farmers Through Digital Technology  
**Test Runner**: `node --test` (Executed from `d:\Project1\test` via `npm test`)  
**Summary**: **17 / 17 Tests Passed** across **4 Suites** (`0` Failed, `0` Skipped)

---

## 5.1 Authentication & Role-Based Access Testing (`m5_1_auth_rbac.test.js`)

| ID | Test Case | Expected Result | Observed Result | Status |
| :--- | :--- | :--- | :--- | :--- |
| **M5.1-01** | Register new `juice_business` user | `201 Created` with JWT & user role | `201` returned with valid JWT | **PASS** |
| **M5.1-02** | Reject duplicate email registration | `409 Conflict` | `409` returned | **PASS** |
| **M5.1-03** | Reject invalid password on login | `401 Unauthorized` | `401` returned | **PASS** |
| **M5.1-04** | Block unauthenticated `/api/auth/me` | `401 Unauthorized` | `401` returned | **PASS** |
| **M5.1-05** | Customer blocked from creating products & reading admin stats | `403 Forbidden` on both | `403` returned on both | **PASS** |
| **M5.1-06** | Farmer blocked from creating land listings | `403 Forbidden` | `403` returned | **PASS** |

---

## 5.2 Marketplace & Order Functionality Testing (`m5_2_marketplace_orders.test.js`)

| ID | Test Case | Expected Result | Observed Result | Status |
| :--- | :--- | :--- | :--- | :--- |
| **M5.2-01** | List seeded products (`>= 10` per category) & filter by `dealType=daily` and `surplus=true` | `>= 60` products (`>= 10` in each of the 6 categories) | `60` products (`10` per category); all filters matched | **PASS** |
| **M5.2-02** | Farmer publishes product with 25% weekly deal | `201 Created`, `effectivePrice` = `60` (from `80`) | `201` returned, `effectivePrice: 60` | **PASS** |
| **M5.2-03** | Reject order exceeding available stock | `400 Bad Request` | `400` returned | **PASS** |
| **M5.2-04** | Place order, compute discounted total, decrement stock | `201 Created`, total `600`, stock `50 -> 40` | `201`, total `600`, stock `40` | **PASS** |
| **M5.2-05** | Farmer updates order status; buyer cancels pending order & restores stock | Status updated to `confirmed`; cancel restores stock to `40` | Confirmed & stock restored to `40` | **PASS** |

---

## 5.3 Land Leasing & Complaint Integration Testing (`m5_3_leasing_complaints.test.js`)

| ID | Test Case | Expected Result | Observed Result | Status |
| :--- | :--- | :--- | :--- | :--- |
| **M5.3-01** | Filter land parcels (`>= 10` seeded) by `soilType=Alluvial` | `>= 10` total parcels; filtered match `Alluvial` | `10` parcels; all matched `Alluvial` | **PASS** |
| **M5.3-02** | Landowner lists parcel, farmer requests lease, landowner approves | Lease status `approved`, land status becomes `leased` | Approved & land marked `leased` | **PASS** |
| **M5.3-03** | Submit complaint, admin resolves it, verify MongoDB aggregation KPIs | Complaint `resolved`; `totalLandParcels >= 11`, `totalOrders >= 10`, `totalUsers >= 10` | Resolved; all KPIs (`11+` lands, `10+` orders, `11+` users) verified | **PASS** |

---

## 5.4 Bug Fixing & Responsive UI Validation (`m5_4_ui_validation.test.js`)

| ID | Test Case | Expected Result | Observed Result | Status |
| :--- | :--- | :--- | :--- | :--- |
| **M5.4-01** | Verify Vite production build artifact | `frontend/dist/index.html` exists with `AgriTech` | Verified present | **PASS** |
| **M5.4-02** | Verify responsive Tailwind grid & accessible mobile nav | `lg:hidden`, `aria-label="Main navigation"`, `sm:grid-cols-2 lg:grid-cols-4` | Verified in `Navbar.jsx` & `MarketplacePage.jsx` | **PASS** |
| **M5.4-03** | Verify Three.js `TerrainCanvas` reduced-motion & cleanup | `prefers-reduced-motion` and `renderer.dispose()` present | Verified in `TerrainCanvas.jsx` | **PASS** |

---

## Live Localhost Verification
- **Frontend**: `http://localhost:5173/` (Vite dev server)
- **Backend API**: `http://localhost:5000/api/health` (`status: "ok"`)
- **How to Re-run**:
  ```bash
  cd d:\Project1\test
  npm test
  ```

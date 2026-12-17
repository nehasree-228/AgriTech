import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import app from '../src/app.js';
import { connectDB, disconnectDB } from '../../database/config/db.js';
import { seedIfEmpty } from '../../database/seed/seedData.js';

process.env.USE_MEMORY_DB = 'true';

let server;
let baseUrl;
let farmerToken;
let customerToken;
let landownerToken;
let adminToken;
let createdProductId;
let createdLandId;

async function req(path, { method = 'GET', token, body } = {}) {
  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  const data = await res.json();
  return { status: res.status, data };
}

before(async () => {
  await connectDB();
  await seedIfEmpty();
  server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, resolve));
  const { port } = server.address();
  baseUrl = `http://127.0.0.1:${port}/api`;
});

after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  await disconnectDB();
});

describe('AgriTech MERN API', () => {
  it('returns health check', async () => {
    const { status, data } = await req('/health');
    assert.equal(status, 200);
    assert.equal(data.status, 'ok');
  });

  it('authenticates seeded farmer, customer, landowner, and admin', async () => {
    const f = await req('/auth/login', {
      method: 'POST',
      body: { email: 'farmer@agritech.in', password: 'password123' },
    });
    assert.equal(f.status, 200);
    farmerToken = f.data.token;

    const c = await req('/auth/login', {
      method: 'POST',
      body: { email: 'customer@agritech.in', password: 'password123' },
    });
    assert.equal(c.status, 200);
    customerToken = c.data.token;

    const l = await req('/auth/login', {
      method: 'POST',
      body: { email: 'landowner@agritech.in', password: 'password123' },
    });
    assert.equal(l.status, 200);
    landownerToken = l.data.token;

    const a = await req('/auth/login', {
      method: 'POST',
      body: { email: 'admin@agritech.in', password: 'password123' },
    });
    assert.equal(a.status, 200);
    adminToken = a.data.token;
  });

  it('enforces role-based access when customer tries to create a product', async () => {
    const res = await req('/products', {
      method: 'POST',
      token: customerToken,
      body: { name: 'Test', category: 'Fresh Vegetables', price: 20, quantity: 10 },
    });
    assert.equal(res.status, 403);
  });

  it('allows farmer to create product with deal and customer to order it', async () => {
    const created = await req('/products', {
      method: 'POST',
      token: farmerToken,
      body: {
        name: 'Organic Alphonso Mangoes',
        category: 'Orchard Fruits',
        price: 500,
        unit: 'dozen',
        quantity: 20,
        deal: { isActive: true, type: 'daily', discountPercent: 20 },
      },
    });
    assert.equal(created.status, 201);
    assert.equal(created.data.product.effectivePrice, 400);
    createdProductId = created.data.product._id;

    const orderRes = await req('/orders', {
      method: 'POST',
      token: customerToken,
      body: {
        items: [{ productId: createdProductId, quantity: 3 }],
        deliveryAddress: '12 MG Road, Pune',
      },
    });
    assert.equal(orderRes.status, 201);
    assert.equal(orderRes.data.order.totalAmount, 1200);

    const checkProduct = await req(`/products/${createdProductId}`);
    assert.equal(checkProduct.data.product.quantity, 17);
  });

  it('allows landowner to list land and farmer to submit & landowner to approve lease request', async () => {
    const landRes = await req('/lands', {
      method: 'POST',
      token: landownerToken,
      body: {
        title: 'Narmada Valley 5 Acres',
        location: 'Hoshangabad, MP',
        soilType: 'Alluvial',
        waterAvailability: 'Canal Irrigation',
        acreage: 5,
        rentalPrice: 15000,
        rentalPeriod: 'monthly',
      },
    });
    assert.equal(landRes.status, 201);
    createdLandId = landRes.data.land._id;

    const leaseRes = await req(`/lands/${createdLandId}/lease-requests`, {
      method: 'POST',
      token: farmerToken,
      body: { durationMonths: 12, proposedCrop: 'Soybean & Wheat', offeredPrice: 15000 },
    });
    assert.equal(leaseRes.status, 201);

    const approveRes = await req(`/lands/lease-requests/${leaseRes.data.leaseRequest._id}`, {
      method: 'PATCH',
      token: landownerToken,
      body: { status: 'approved', landownerNote: 'Welcome aboard' },
    });
    assert.equal(approveRes.status, 200);
    assert.equal(approveRes.data.leaseRequest.status, 'approved');
  });

  it('returns MongoDB aggregation stats to admin', async () => {
    const statsRes = await req('/admin/stats', { token: adminToken });
    assert.equal(statsRes.status, 200);
    assert.ok(statsRes.data.kpis.totalUsers >= 8);
    assert.ok(statsRes.data.kpis.totalOrders >= 4);
    assert.ok(Array.isArray(statsRes.data.usersByRole));
  });

  it('safely handles regex search metacharacters and invalid ObjectIds', async () => {
    const regexSearch = await req('/products?search=' + encodeURIComponent('[organic('));
    assert.equal(regexSearch.status, 200);
    assert.ok(Array.isArray(regexSearch.data.products));

    const landRegex = await req('/lands?search=' + encodeURIComponent('river)('));
    assert.equal(landRegex.status, 200);
    assert.ok(Array.isArray(landRegex.data.lands));

    const invalidId = await req('/products/not-a-valid-objectid');
    assert.equal(invalidId.status, 400);
  });

  it('prevents partial stock deduction when a multi-item order fails validation', async () => {
    const beforeProd = await req(`/products/${createdProductId}`);
    const qtyBefore = beforeProd.data.product.quantity;

    const failedOrder = await req('/orders', {
      method: 'POST',
      token: customerToken,
      body: {
        items: [
          { productId: createdProductId, quantity: 2 },
          { productId: createdProductId, quantity: qtyBefore },
        ],
        deliveryAddress: '12 MG Road, Pune',
      },
    });
    assert.equal(failedOrder.status, 400);

    const afterProd = await req(`/products/${createdProductId}`);
    assert.equal(afterProd.data.product.quantity, qtyBefore);
  });

  it('rejects status updates on cancelled orders', async () => {
    const orderRes = await req('/orders', {
      method: 'POST',
      token: customerToken,
      body: {
        items: [{ productId: createdProductId, quantity: 1 }],
        deliveryAddress: '12 MG Road, Pune',
      },
    });
    assert.equal(orderRes.status, 201);
    const orderId = orderRes.data.order._id;

    const cancelRes = await req(`/orders/${orderId}/status`, {
      method: 'PATCH',
      token: customerToken,
      body: { status: 'cancelled' },
    });
    assert.equal(cancelRes.status, 200);

    const reconfirmRes = await req(`/orders/${orderId}/status`, {
      method: 'PATCH',
      token: farmerToken,
      body: { status: 'confirmed' },
    });
    assert.equal(reconfirmRes.status, 400);
  });
});

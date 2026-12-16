import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createTestServer } from './testHarness.js';

let ctx;

before(async () => {
  ctx = await createTestServer();
});

after(async () => {
  await ctx.close();
});

describe('M5.1 Authentication & Role-Based Access Testing', () => {
  it('registers a new Juice Business user and returns JWT + profile', async () => {
    const res = await ctx.api('/auth/register', {
      method: 'POST',
      body: {
        name: 'FreshSqueeze Co',
        email: 'freshsqueeze@agritech.in',
        password: 'password123',
        role: 'juice_business',
        businessName: 'FreshSqueeze Cold Press',
        location: 'Mumbai, Maharashtra',
      },
    });
    assert.equal(res.status, 201);
    assert.ok(res.data.token);
    assert.equal(res.data.user.role, 'juice_business');
  });

  it('rejects duplicate email registration with 409 Conflict', async () => {
    const res = await ctx.api('/auth/register', {
      method: 'POST',
      body: {
        name: 'Duplicate User',
        email: 'farmer@agritech.in',
        password: 'password123',
        role: 'farmer',
      },
    });
    assert.equal(res.status, 409);
  });

  it('rejects invalid password on login with 401 Unauthorized', async () => {
    const res = await ctx.api('/auth/login', {
      method: 'POST',
      body: { email: 'farmer@agritech.in', password: 'wrongpassword' },
    });
    assert.equal(res.status, 401);
  });

  it('blocks unauthenticated access to /auth/me with 401', async () => {
    const res = await ctx.api('/auth/me');
    assert.equal(res.status, 401);
  });

  it('enforces RBAC: customer cannot create products (403) or access admin stats (403)', async () => {
    const customerToken = await ctx.loginAs('customer@agritech.in');
    const prodRes = await ctx.api('/products', {
      method: 'POST',
      token: customerToken,
      body: { name: 'Blocked', category: 'Fresh Vegetables', price: 10, quantity: 5 },
    });
    assert.equal(prodRes.status, 403);

    const adminRes = await ctx.api('/admin/stats', { token: customerToken });
    assert.equal(adminRes.status, 403);
  });

  it('enforces RBAC: farmer cannot create land listings (403)', async () => {
    const farmerToken = await ctx.loginAs('farmer@agritech.in');
    const landRes = await ctx.api('/lands', {
      method: 'POST',
      token: farmerToken,
      body: {
        title: 'Unauthorized Land',
        location: 'Pune',
        soilType: 'Loamy',
        waterAvailability: 'Borewell',
        acreage: 4,
        rentalPrice: 10000,
      },
    });
    assert.equal(landRes.status, 403);
  });
});

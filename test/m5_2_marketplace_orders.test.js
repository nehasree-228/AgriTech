import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createTestServer } from './testHarness.js';

let ctx;
let farmerToken;
let shopToken;
let productId;
let orderId;

before(async () => {
  ctx = await createTestServer();
  farmerToken = await ctx.loginAs('farmer@agritech.in');
  shopToken = await ctx.loginAs('shop@agritech.in');
});

after(async () => {
  await ctx.close();
});

describe('M5.2 Marketplace & Order Functionality Testing', () => {
  it('lists seeded marketplace products (>= 10 per category) and supports filters', async () => {
    const all = await ctx.api('/products');
    assert.equal(all.status, 200);
    assert.ok(all.data.products.length >= 60);

    const categories = [
      'Grains & Cereals',
      'Fresh Vegetables',
      'Orchard Fruits',
      'Dairy & Goshala',
      'Pulses & Spices',
      'Organic Inputs',
    ];
    for (const cat of categories) {
      const catRes = await ctx.api(`/products?category=${encodeURIComponent(cat)}`);
      assert.equal(catRes.status, 200);
      assert.ok(catRes.data.products.length >= 10, `${cat} should have at least 10 items`);
    }

    const daily = await ctx.api('/products?dealType=daily');
    assert.equal(daily.status, 200);
    assert.ok(daily.data.products.every((p) => p.deal?.isActive && p.deal?.type === 'daily'));

    const surplus = await ctx.api('/products?surplus=true');
    assert.equal(surplus.status, 200);
    assert.ok(surplus.data.products.every((p) => p.isSurplus === true));
  });

  it('allows farmer to publish a product with a 25% weekly deal', async () => {
    const res = await ctx.api('/products', {
      method: 'POST',
      token: farmerToken,
      body: {
        name: 'Organic Cavendish Bananas',
        category: 'Orchard Fruits',
        price: 80,
        unit: 'dozen',
        quantity: 50,
        isSurplus: true,
        deal: { isActive: true, type: 'weekly', discountPercent: 25 },
      },
    });
    assert.equal(res.status, 201);
    assert.equal(res.data.product.effectivePrice, 60);
    productId = res.data.product._id;
  });

  it('rejects order exceeding available stock with 400', async () => {
    const res = await ctx.api('/orders', {
      method: 'POST',
      token: shopToken,
      body: {
        items: [{ productId, quantity: 999 }],
        deliveryAddress: 'MG Road, Bengaluru',
      },
    });
    assert.equal(res.status, 400);
  });

  it('places order, calculates discounted total, and decrements product stock', async () => {
    const res = await ctx.api('/orders', {
      method: 'POST',
      token: shopToken,
      body: {
        items: [{ productId, quantity: 10 }],
        deliveryAddress: '100ft Road, Indiranagar, Bengaluru',
      },
    });
    assert.equal(res.status, 201);
    assert.equal(res.data.order.totalAmount, 600);
    orderId = res.data.order._id;

    const prod = await ctx.api(`/products/${productId}`);
    assert.equal(prod.data.product.quantity, 40);
  });

  it('allows farmer to progress order status and buyer to cancel pending order restoring stock', async () => {
    const confirmRes = await ctx.api(`/orders/${orderId}/status`, {
      method: 'PATCH',
      token: farmerToken,
      body: { status: 'confirmed' },
    });
    assert.equal(confirmRes.status, 200);
    assert.equal(confirmRes.data.order.status, 'confirmed');

    // Create a second pending order and cancel it as buyer to verify stock restoration
    const pendingOrder = await ctx.api('/orders', {
      method: 'POST',
      token: shopToken,
      body: { items: [{ productId, quantity: 5 }], deliveryAddress: 'Bengaluru' },
    });
    assert.equal(pendingOrder.status, 201);

    const cancelRes = await ctx.api(`/orders/${pendingOrder.data.order._id}/status`, {
      method: 'PATCH',
      token: shopToken,
      body: { status: 'cancelled' },
    });
    assert.equal(cancelRes.status, 200);

    const prodAfterCancel = await ctx.api(`/products/${productId}`);
    assert.equal(prodAfterCancel.data.product.quantity, 40);
  });
});

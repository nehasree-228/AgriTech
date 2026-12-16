import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createTestServer } from './testHarness.js';

let ctx;
let farmerToken;
let landownerToken;
let adminToken;
let landId;
let leaseRequestId;
let complaintId;

before(async () => {
  ctx = await createTestServer();
  farmerToken = await ctx.loginAs('farmer@agritech.in');
  landownerToken = await ctx.loginAs('landowner@agritech.in');
  adminToken = await ctx.loginAs('admin@agritech.in');
});

after(async () => {
  await ctx.close();
});

describe('M5.3 Land Leasing & Complaint Integration Testing', () => {
  it('filters land parcels (>= 10 seeded) by soilType and waterAvailability', async () => {
    const all = await ctx.api('/lands');
    assert.equal(all.status, 200);
    assert.ok(all.data.lands.length >= 10);

    const alluvial = await ctx.api('/lands?soilType=Alluvial');
    assert.equal(alluvial.status, 200);
    assert.ok(alluvial.data.lands.every((l) => l.soilType === 'Alluvial'));
  });

  it('allows landowner to list land, farmer to request lease, and landowner to approve', async () => {
    const landRes = await ctx.api('/lands', {
      method: 'POST',
      token: landownerToken,
      body: {
        title: 'Krishna Basin 6-Acre Test Parcel',
        location: 'Vijayawada, Andhra Pradesh',
        soilType: 'Loamy',
        waterAvailability: 'Drip System',
        acreage: 6,
        rentalPrice: 22000,
        rentalPeriod: 'monthly',
      },
    });
    assert.equal(landRes.status, 201);
    landId = landRes.data.land._id;

    const reqRes = await ctx.api(`/lands/${landId}/lease-requests`, {
      method: 'POST',
      token: farmerToken,
      body: { durationMonths: 18, proposedCrop: 'Papaya & Turmeric', offeredPrice: 22000 },
    });
    assert.equal(reqRes.status, 201);
    leaseRequestId = reqRes.data.leaseRequest._id;

    const approveRes = await ctx.api(`/lands/lease-requests/${leaseRequestId}`, {
      method: 'PATCH',
      token: landownerToken,
      body: { status: 'approved', landownerNote: 'Approved for 18 months' },
    });
    assert.equal(approveRes.status, 200);
    assert.equal(approveRes.data.leaseRequest.status, 'approved');

    const updatedLands = await ctx.api('/lands?status=leased');
    assert.ok(updatedLands.data.lands.some((l) => l._id === landId));
  });

  it('allows user to submit complaint and admin to resolve it & view aggregation stats', async () => {
    const compRes = await ctx.api('/complaints', {
      method: 'POST',
      token: farmerToken,
      body: {
        category: 'land_lease',
        subject: 'Water meter calibration check',
        priority: 'medium',
        description: 'Requesting verification of drip line pressure gauge.',
      },
    });
    assert.equal(compRes.status, 201);
    complaintId = compRes.data.complaint._id;

    const resolveRes = await ctx.api(`/complaints/${complaintId}`, {
      method: 'PATCH',
      token: adminToken,
      body: { status: 'resolved', adminResponse: 'Technician dispatched and calibrated.' },
    });
    assert.equal(resolveRes.status, 200);
    assert.equal(resolveRes.data.complaint.status, 'resolved');

    const statsRes = await ctx.api('/admin/stats', { token: adminToken });
    assert.equal(statsRes.status, 200);
    assert.ok(statsRes.data.kpis.totalLandParcels >= 11);
    assert.ok(statsRes.data.kpis.totalOrders >= 10);
    assert.ok(statsRes.data.kpis.totalUsers >= 10);
    assert.ok(Array.isArray(statsRes.data.productsByCategory));
  });
});

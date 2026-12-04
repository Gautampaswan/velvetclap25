const { test, expect } = require('../../fixtures/base.fixture');
const { loadTestData } = require('../../utils/dataLoader');
const env = require('../../config/environment.config');

const data = loadTestData('smoke.json');

test.describe('Catalog API @smoke', () => {
  test('GET /api/bootstrap includes products', async ({ api }) => {
    const res = await api.bootstrap();
    expect(res.ok()).toBeTruthy();
    const body = await res.json();
    expect(Array.isArray(body.products)).toBe(true);
    expect(body.products.length).toBeGreaterThan(0);
  });

  test('GET /api/products with search', async ({ api }) => {
    const res = await api.products({ q: data.searchTerm });
    expect(res.ok()).toBeTruthy();
    const body = await res.json();
    expect(Array.isArray(body.products)).toBe(true);
  });

  test('POST /api/delivery/check for local pincode', async ({ api }) => {
    const res = await api.deliveryCheck(data.pincodeValid);
    expect(res.ok()).toBeTruthy();
    const body = await res.json();
    expect(body.valid).toBe(true);
    expect(body.tier).toBeTruthy();
  });

  test('POST /api/coupons/validate VC25', async ({ api }) => {
    const res = await api.couponValidate(data.couponCode, data.couponMinSubtotal);
    expect(res.ok()).toBeTruthy();
    const body = await res.json();
    expect(body.valid).toBe(true);
  });
});

test.describe('Admin API @regression', () => {
  test('admin orders requires auth', async ({ api }) => {
    const res = await api.adminOrders('invalid-token');
    expect(res.status()).toBe(401);
  });

  test('admin orders with password when ADMIN_PASSWORD set', async ({ api }) => {
    test.skip(!env.adminPassword, 'Set ADMIN_PASSWORD in .env to run');
    const res = await api.adminOrders(env.adminPassword);
    expect(res.ok()).toBeTruthy();
    const body = await res.json();
    expect(body).toHaveProperty('orders');
  });
});
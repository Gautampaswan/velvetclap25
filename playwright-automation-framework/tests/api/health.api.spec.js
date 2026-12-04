const { test, expect } = require('../../fixtures/base.fixture');

test.describe('Health API @smoke', () => {
  test('GET /api/health returns ok', async ({ api }) => {
    const res = await api.health();
    expect(res.ok()).toBeTruthy();
    const body = await res.json();
    expect(body.ok).toBe(true);
    expect(body.service).toBe('velvetclap25');
    expect(body).toHaveProperty('payments');
    expect(body).toHaveProperty('email');
  });
});
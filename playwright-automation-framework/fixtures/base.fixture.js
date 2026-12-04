const { test: base, expect } = require('@playwright/test');
const { HomePage } = require('../pages/HomePage');
const { CartDrawer } = require('../components/CartDrawer');
const { VelvetclapAPI } = require('../api/VelvetclapAPI');

const test = base.extend({
  homePage: async ({ page }, use) => {
    await use(new HomePage(page));
  },
  cartDrawer: async ({ page }, use) => {
    await use(new CartDrawer(page));
  },
  api: async ({ request }, use) => {
    await use(new VelvetclapAPI(request));
  },
});

module.exports = { test, expect };
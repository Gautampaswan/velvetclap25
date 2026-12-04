const { test, expect } = require('../../fixtures/base.fixture');
const { loadTestData } = require('../../utils/dataLoader');

const data = loadTestData('smoke.json');

test.describe('Storefront smoke @smoke', () => {
  test('homepage loads catalog and header', async ({ homePage }) => {
    await homePage.openStorefront();
    await expect(homePage.brandHome).toBeVisible();
    await expect(homePage.catalog).toBeVisible();
    const count = await homePage.productCardCount();
    expect(count).toBeGreaterThan(0);
  });

  test('open bag drawer', async ({ homePage, cartDrawer }) => {
    await homePage.openStorefront();
    await homePage.openBag.click();
    await cartDrawer.expectVisible();
  });

  test('pincode checker accepts Dehradun 248001', async ({ homePage }) => {
    await homePage.openStorefront();
    await homePage.checkDehradunPincode();
    await expect(homePage.pincodeResult).not.toHaveText('');
  });

  test('footer support call link uses tel', async ({ homePage }) => {
    await homePage.openStorefront();
    await homePage.footerSupportCall.scrollIntoViewIfNeeded();
    await expect(homePage.footerSupportCall).toHaveAttribute('href', /tel:\+91/);
  });

  test('search returns products or empty state', async ({ homePage }) => {
    await homePage.openStorefront();
    await homePage.searchCatalog(data.searchTerm);
    await expect(async () => {
      const cards = await homePage.productCardCount();
      const empty = await homePage.page.locator('#no-products').isVisible();
      expect(cards > 0 || empty).toBeTruthy();
    }).toPass({ timeout: 20_000 });
  });
});
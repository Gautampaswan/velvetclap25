class CartDrawer {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.page = page;
    this.overlay = page.locator('#cart-drawer-overlay');
    this.drawer = page.locator('#cart-drawer');
  }

  async expectVisible() {
    await this.drawer.waitFor({ state: 'visible' });
  }

  async isOpen() {
    return this.drawer.isVisible();
  }
}

module.exports = { CartDrawer };
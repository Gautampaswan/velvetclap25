class BasePage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.page = page;
  }

  async goto(path = '/') {
    await this.page.goto(path, { waitUntil: 'domcontentloaded' });
  }

  async waitForBootstrap() {
    await this.page.waitForResponse(
      (res) => res.url().includes('/api/bootstrap') && res.status() === 200,
      { timeout: 30_000 }
    ).catch(() => null);
    await this.page.locator('#product-grid').waitFor({ state: 'visible', timeout: 30_000 });
  }
}

module.exports = { BasePage };
const { BasePage } = require('./BasePage');

class HomePage extends BasePage {
  constructor(page) {
    super(page);
    this.brandHome = page.locator('#brand-home');
    this.catalog = page.locator('#vault-catalog');
    this.productGrid = page.locator('#product-grid');
    this.openBag = page.getByRole('button', { name: 'Open bag' });
    this.searchDesktop = page.locator('#search-input');
    this.pincodeInput = page.locator('#pincode-input');
    this.checkPincode = page.locator('#btn-check-pincode');
    this.pincodeResult = page.locator('#pincode-result');
    this.footerSupportCall = page.locator('#footer-support-call');
    this.helpDeskFab = page.getByRole('button', { name: 'Help desk' });
  }

  async openStorefront() {
    await this.goto('/');
    await this.waitForBootstrap();
  }

  /** @returns {Promise<number>} */
  async productCardCount() {
    return this.productGrid.locator('.product-card').count();
  }

  async searchCatalog(term) {
    const responseWait = this.page
      .waitForResponse((res) => res.url().includes('/api/products') && res.status() === 200)
      .catch(() => null);
    const mobile = this.page.locator('#search-input-mobile');
    if (await mobile.isVisible()) {
      await mobile.fill(term);
      await this.page.locator('#btn-search-submit-mobile').click();
    } else {
      await this.searchDesktop.fill(term);
      await this.page.locator('#btn-search-submit').click();
    }
    await responseWait;
    await this.productGrid.waitFor({ state: 'visible' });
  }

  async checkDehradunPincode() {
    await this.pincodeInput.scrollIntoViewIfNeeded();
    await this.pincodeInput.fill('248001');
    await this.checkPincode.click();
    await this.pincodeResult.waitFor({ state: 'visible' });
  }
}

module.exports = { HomePage };
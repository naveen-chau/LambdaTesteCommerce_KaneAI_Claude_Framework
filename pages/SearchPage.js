const { expect } = require('@playwright/test');

class SearchPage {
  /**
 * @param {import('@playwright/test').Page} page
 */
  constructor(page) {
    this.page = page;
    this.results = page.locator('.product-grid .product-layout, .product-thumb');
    this.noResults = page.getByText(/There is no product that matches the search criteria/i);
    this.sort = page.getByLabel('Sort By:');
  }

  product(name) {
    return this.page.getByRole('heading', { name, exact: true }).first();
  }

  productCards() {
    return this.page.locator('.product-layout, .product-thumb').filter({ has: this.page.locator('.caption') });
  }

  async sortBy(label) {
    await this.sort.selectOption({ label });
  }
}

module.exports = { SearchPage };

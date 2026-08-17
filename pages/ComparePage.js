class ComparePage {
  /**
 * @param {import('@playwright/test').Page} page
 */
  constructor(page) {
    this.page = page;
    this.table = page.locator('#content table');
  }

  async open() {
    await this.page.goto('/index.php?route=product/compare');
  }

  async containsProduct(name) {
    return this.table.getByText(name, { exact: true }).count();
  }
}

module.exports = { ComparePage };

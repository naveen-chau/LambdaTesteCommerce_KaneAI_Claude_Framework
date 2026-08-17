class WishlistPage {
  /**
 * @param {import('@playwright/test').Page} page
 */
  constructor(page) {
    this.page = page;
    this.rows = page.locator('#content table tbody tr');
  }

  async open() {
    await this.page.goto('/index.php?route=account/wishlist');
  }

  async removeFirst() {
    await this.rows.first().getByRole('link', { name: /Remove/i }).click();
  }

  async rowCount() {
    return this.rows.count();
  }

  containsProduct(name) {
    return this.rows.getByText(name, { exact: true });
  }
}

module.exports = { WishlistPage };

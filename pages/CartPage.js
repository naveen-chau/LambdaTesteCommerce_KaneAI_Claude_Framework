const { expect } = require('@playwright/test');

class CartPage {
  /**
 * @param {import('@playwright/test').Page} page
 */
  constructor(page) {
    this.page = page;
    this.cartRows = page.locator('#content form table tbody tr');
    this.checkoutButton = page.getByRole('link', { name: /Checkout/i }).last();
    this.emptyMessage = page.getByText(/Your shopping cart is empty/i);
    this.couponInput = page.locator('input[name="coupon"]').first();
    this.couponButton = page.getByRole('button', { name: /Apply Coupon/i });
    this.alert = page.locator('.alert, [role="alert"]').first();
  }

  async open() {
    await this.page.goto('/index.php?route=checkout/cart');
  }

  async rowCount() {
    return this.cartRows.count();
  }

  rowAt(index) {
    return this.cartRows.nth(index);
  }

  async updateFirstQuantity(value) {
    const input = this.cartRows.first().locator('input[name^="quantity"]');
    await input.fill(String(value));
    await this.cartRows.first().locator("button[data-original-title='Update']").waitFor();
    await this.page.locator("button[data-original-title='Update']").click();
    
  }

  quantityInputAt(index) {
    return this.cartRows.nth(index).locator('input[name^="quantity"]');
  }

  async removeFirstItem() {
    await this.cartRows.first().locator("button[data-original-title='Remove']").click();
  }

  async removeItemAt(index) {
    await this.cartRows.nth(index).getByRole('button', { name: /Remove/i }).click();
  }

  async applyCoupon(code) {
    await this.couponInput.fill(code);
    await this.couponButton.click();
  }

  async goToCheckout() {
    await this.checkoutButton.scrollIntoViewIfNeeded();
    await this.checkoutButton.click();
  }
}

module.exports = { CartPage };

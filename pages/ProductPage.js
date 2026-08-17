const { expect } = require('@playwright/test');

class ProductPage {
  /**
 * @param {import('@playwright/test').Page} page
 */
  constructor(page) {
    this.page = page;
    this.productTitle = page.locator('#content h1').first();
    this.quantity = page.locator('input[name="quantity"]').first();
    this.addToCartButton = page.locator('(//button[@title="Add to Cart"])[2]').first();
    this.addToWishlistButton = page.locator('[data-toggle="tooltip"][title*="Wish List"], button[title*="Wish List"]').first();
    this.addToCompareButton = page.locator('[data-toggle="tooltip"][title*="Compare"], button[title*="Compare"]').first();
    this.price = page.locator('#content .price-new, #content .price').first();
    this.successAlert = page.locator('.alert-success, [role="alert"]').first();
    this.viewCartLink = page.getByRole('link', { name: /View Cart/i }).first();
    this.productCompareLink = page.getByRole('link', { name: /Product Compare/i }).first();
  }

  async openBySearchResult(name) {
    await this.page.getByRole('heading', { name, exact: true }).first().click();
  }

  async setQuantity(value) {
    await this.quantity.fill(String(value));
  }

  async addToCart() {
    await this.addToCartButton.click();
  }

  async addToWishlist() {
    await this.addToWishlistButton.click();
  }

  async addToCompare() {
    await this.addToCompareButton.click();
  }

  // Navigates from the "Success: You have added ... to your shopping cart!"
  // banner into the cart page. Centralized here so every spec that adds a
  // product and then needs the cart shares one implementation instead of
  // each spec reaching for page.getByRole('link', { name: /View Cart/i }) itself.
  async goToCart() {
    await this.viewCartLink.click();
  }

  // Same idea for the "Product Compare" link shown after addToCompare().
  async goToCompare() {
    await this.productCompareLink.click();
  }

  async selectOptionByLabel(label, value) {
    const select = this.page.locator('select').filter({ hasText: label }).first();
    await select.selectOption({ label: value });
  }
}

module.exports = { ProductPage };

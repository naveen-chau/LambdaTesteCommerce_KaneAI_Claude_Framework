const { expect } = require('@playwright/test');

class HomePage {
  /**
 * @param {import('@playwright/test').Page} page
 */
  constructor(page) {
    this.page = page;
    this.searchInput = page.getByRole('textbox', { name: /Search For Products/i });
    this.searchButton = page.getByRole('button', { name: /^Search$/i });
    this.shopByCategory = page.getByRole('button', { name: /Shop by Category/i });
    this.myAccount = page.getByRole('button', { name: /My account/i }).first();
    this.topCollection = page.getByText('Top Collection', { exact: true });

    // Carousel/banner elements. Pulled in here (rather than left as raw
    // page.locator() calls inside banner.spec.js) so every homepage element
    // is owned by one Page Object, consistent with the rest of the framework.
    this.activeSlide = page.locator('.carousel-item.active').first();
    this.carousel = page.locator('.carousel').first();
    this.nextControl = page.locator('.carousel-control-next, [data-slide="next"]').first();
    this.previousControl = page.locator('.carousel-control-prev, [data-slide="prev"]').first();
    this.carouselDots = page.locator('[data-target*="carousel"] [data-slide-to], .carousel-indicators li');
    this.activeSlideLink = page.locator('.carousel-item.active a').first();
  }

  async open() {
    await this.page.goto('/');
  }

  async searchProduct(productName) {
    await this.searchInput.fill(productName);
    await this.searchButton.click();
  }

  async openAccountMenu() {
    await this.myAccount.hover();
  }

  async openCategory(category) {
    await this.shopByCategory.click();
    await this.page.getByRole('link', { name: category, exact: true }).click();
  }

  async scrollToTopCollection() {
    await this.topCollection.scrollIntoViewIfNeeded();
  }

  collectionTab(name) {
    
    return this.page.getByRole('link', { name: name, exact: true }).last();
  }

  async selectCollectionTab(name) {
    await this.collectionTab(name).click();
  }

  async activeSlideClass() {
    return this.activeSlide.getAttribute('class');
  }

  async clickNextSlide() {
    if (await this.nextControl.count()) await this.nextControl.click();
  }

  async clickPreviousSlide() {
    if (await this.previousControl.count()) await this.previousControl.click();
  }

  async clickDot(index) {
    if ((await this.carouselDots.count()) > index) await this.carouselDots.nth(index).click();
  }

  async hoverCarousel() {
    if (await this.carousel.count()) await this.carousel.hover();
  }
}

module.exports = { HomePage };

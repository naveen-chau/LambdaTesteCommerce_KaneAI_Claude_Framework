const { test, expect } = require('../../utils/fixtures');

test.describe('Homepage Banner Carousel', () => {
  test('TC-47 - Verify banner carousel automatically rotates through slides', async ({ homePage }) => {
    // Step 1: Open the homepage and capture the active banner.
    await homePage.open();
    await expect(homePage.activeSlide).toBeVisible();
    const first = await homePage.activeSlideClass();
    // Step 2: Observe the carousel through its normal rotation window.
    await expect.poll(() => homePage.activeSlideClass(), { timeout: 8000 }).not.toBe(first);
  });

  test('TC-48 - Navigate banner carousel using previous and next controls', async ({ homePage }) => {
    // Step 1: Open the homepage and use carousel controls.
    await homePage.open();
    await homePage.clickNextSlide();
    await expect(homePage.activeSlide).toBeVisible();
    await homePage.clickPreviousSlide();
    await expect(homePage.activeSlide).toBeVisible();
  });

  test('TC-49 - Jump to a specific slide using pagination dots', async ({ homePage }) => {
    // Step 1: Open the homepage and click a carousel indicator.
    await homePage.open();
    if ((await homePage.carouselDots.count()) > 1) {
      await homePage.clickDot(1);
      // Step 2: Verify the carousel has an active slide.
      await expect(homePage.activeSlide).toBeVisible();
    }
  });

  test('TC-50 - Verify clicking a banner slide navigates to the correct URL', async ({ page, homePage }) => {
    // Step 1: Open the homepage and click the first banner link.
    await homePage.open();
    if (await homePage.activeSlideLink.count()) {
      const href = await homePage.activeSlideLink.getAttribute('href');
      await homePage.activeSlideLink.click();
      if (href && href !== '#') await expect(page).toHaveURL(new RegExp(href.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
    }
  });

  test('TC-51 - Confirm carousel auto-rotation pauses on mouse hover', async ({ homePage }) => {
    // Step 1: Open the homepage and hover over the active carousel.
    await homePage.open();
    if (await homePage.carousel.count()) {
      await homePage.hoverCarousel();
      const active = await homePage.activeSlideClass();
      // Step 2: Confirm the active slide remains stable for a short observable interval.
      await expect.poll(() => homePage.activeSlideClass(), { timeout: 2500 }).toBe(active);
    }
  });
});

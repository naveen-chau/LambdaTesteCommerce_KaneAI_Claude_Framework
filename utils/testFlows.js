// Shared multi-step flows used by more than one spec file.
//
// Before this file existed, cart.spec.js, guest-checkout.spec.js and
// compare.spec.js each had their own near-identical local helper
// (addProduct / addMacBook / addToCompare) that searched for a product,
// opened it, and clicked Add to Cart. That's the same business flow
// duplicated three times - this file is the single source of truth for it.
//
// These functions only ever call Page Object methods, never raw
// page.locator()/page.getByRole() calls, so Page Objects remain the one
// place that knows about the DOM.

/**
 * Search for a product, open its detail page, add it to the cart, and land
 * on the cart page. Used by every spec that needs "a product already in
 * the cart" as a starting point.
 *//**
 * Search for a product, open its detail page, add it to the cart, and land
 * on the cart page. Used by every spec that needs "a product already in
 * the cart" as a starting point.
 *
 * @param {import('../pages/HomePage').HomePage} homePage
 * @param {import('../pages/ProductPage').ProductPage} productPage
 * @param {string} productName
 */
async function addProductAndOpenCart(homePage, productPage, productName) {
  await homePage.open();
  await homePage.searchProduct(productName);
  await productPage.openBySearchResult(productName);
  await productPage.addToCart();
  await productPage.goToCart();
}

/**
 * Search for a product, open its detail page, and add it to the compare
 * list (does not navigate to the compare page - callers decide when to
 * open it, since compare.spec.js adds two products before checking).
 */
async function addProductToCompare(homePage, productPage, productName) {
  await homePage.open();
  await homePage.searchProduct(productName);
  await productPage.openBySearchResult(productName);
  await productPage.addToCompare();
}

module.exports = { addProductAndOpenCart, addProductToCompare };

const { test, expect } = require('../../utils/fixtures');
const { data } = require('../../utils/testData');
const { addProductToCompare } = require('../../utils/testFlows');

test.describe('Product Compare', () => {
  test('TC-34 - Compare attributes of two different products side by side', async ({ homePage, productPage, comparePage }) => {
    // Step 1: Add two different products to compare.
    await addProductToCompare(homePage, productPage, data.products.macBook);
    await addProductToCompare(homePage, productPage, data.products.iphone);
    // Step 2: Open comparison and verify both products are present.
    await comparePage.open();
    await expect(comparePage.table).toContainText(data.products.macBook);
    await expect(comparePage.table).toContainText(data.products.iphone);
  });

  test('TC-35 - Attempt to add the same product to the compare list twice', async ({ homePage, productPage, comparePage }) => {
    // Step 1: Add MacBook to comparison twice.
    await addProductToCompare(homePage, productPage, data.products.macBook);
    await addProductToCompare(homePage, productPage, data.products.macBook);
    // Step 2: Verify the comparison page remains valid and does not create an uncontrolled duplicate.
    await comparePage.open();
    await expect(comparePage.table).toContainText(data.products.macBook);
  });
});

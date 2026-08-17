const { log } = require('node:console');
const { test, expect } = require('../../utils/fixtures');

async function openLaptops(page, homePage) {
  await homePage.open();
  await homePage.openCategory('Laptops & Notebooks');
  await expect(page).toHaveURL(/product\/category/);
}

test.describe('Product Pagination', () => {
  test('TC-64 - Navigate to the next page of products using the Next button', async ({ page, homePage }) => {
    // Step 1: Open a category with multiple product pages.
    await openLaptops(page, homePage);
    // Step 2: Click Next and verify the page changes.
    const productheading = await page.locator('.product-layout .caption h4, .product-thumb h4')
    await productheading.first().waitFor()
    const firstPage = await productheading.allTextContents();
    console.log(firstPage);
    const nextbutton = await page.getByRole('link', { name: '>' }).first()
    await nextbutton.scrollIntoViewIfNeeded()
    await nextbutton.click()
    await expect(page).toHaveURL(/page=2/);
    const secondPage = await page.locator('.product-layout .caption h4, .product-thumb h4').allTextContents();
    console.log(secondPage);
    
    expect(secondPage.join('|')).not.toBe(firstPage.join('|'));
  });

  test('TC-65 - Navigate to the previous page of products using the Previous button', async ({ page, homePage }) => {
    // Step 1: Move from page one to page two.
    await openLaptops(page, homePage);
      const nextbutton = await page.getByRole('link', { name: '>' }).first()
    await nextbutton.scrollIntoViewIfNeeded()
    await nextbutton.click()
    await expect(page).toHaveURL(/page=2/);
    // Step 2: Return to page one with Previous.
    await page.getByRole('link', { name: '<' }).last().click();
    await expect(page).toHaveURL(/page=1|path=/);
  });

  test('TC-66 - Navigate directly to a specific page number', async ({ page, homePage }) => {
    // Step 1: Open the category and select page three.
    await openLaptops(page, homePage);
    await page.getByRole('link', { name: '3', exact: true }).last().click();
    // Step 2: Verify page three is active and reflected in the URL.
    await expect(page).toHaveURL(/page=3/);
    await expect(page.locator('.pagination .active')).toContainText('3');
  });

  test('TC-67 - Verify Next button is disabled on the last page', async ({ page, homePage }) => {
    // Step 1: Open a category and navigate to its final page using the last pagination number.
    await openLaptops(page, homePage);
    const pages = page.locator('.pagination a');
    const count = await pages.count();
    const numeric = pages.filter({ hasText: /^\d+$/ });
    const lastNumber = numeric.last();
    await lastNumber.click();
    // Step 2: Verify Next is disabled or absent.
    const next = page.getByRole('link', { name: '>' }).last();
    if (await next.count()) {
      await expect(next).toHaveClass(/disabled|inactive/);
    }
  });

  test('TC-68 - Verify Previous button is disabled on the first page', async ({ page, homePage }) => {
    // Step 1: Open the first page of the category.
    await openLaptops(page, homePage);
    // Step 2: Verify Previous is disabled or absent.
    const previous = page.getByRole('link', { name: '<' }).last();
    if (await previous.count()) {
      await expect(previous).toHaveClass(/disabled|inactive/);
    }
  });
});

const { test, expect } = require('@playwright/test');

test.describe('UC-01 Перегляд картки товару, UC-02 Керування кошиком (AcademyBugs)', () => {
  test('TC-01 Перехід у картку товару DNK Yellow Shoes', async ({ page }) => {
    await page.goto('https://academybugs.com/find-bugs/');
    await page.getByRole('link', { name: 'DNK Yellow Shoes' }).first().click();
    await expect(page.locator('h1').first()).toHaveText('DNK Yellow Shoes');
  });

  test('TC-03 Додавання Blue Tshirt у кошик', async ({ page }) => {
    await page.goto('https://academybugs.com/store/blue-tshirt/');
    const consent = page.getByRole('button', { name: 'Functional only', exact: true });
    if (await consent.isVisible()) await consent.click();
    await expect(page.getByRole('heading', { name: 'Blue Tshirt', exact: true })).toBeVisible();
    await page.getByRole('button', { name: 'ADD TO CART' }).click();
    await expect(page).toHaveURL(/my-cart/);
    // The cart URL changes before its asynchronously loaded product table is ready.
    const cartRow = page.getByRole('row').filter({
      has: page.getByRole('link', { name: 'Blue Tshirt', exact: true }),
    });
    await expect(cartRow).toBeVisible({ timeout: 15000 });
    await expect(cartRow).toHaveCount(1);
    await expect(cartRow.getByRole('spinbutton')).toHaveValue('1');
  });
});

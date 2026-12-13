const { test, expect } = require('@playwright/test');

test.describe('UC-01 Перегляд картки товару, UC-02 Керування кошиком (AcademyBugs)', () => {
  test('TC-01 Перехід у картку товару DNK Yellow Shoes', async ({ page }) => {
    await page.goto('https://academybugs.com/find-bugs/');
    await page.getByRole('link', { name: 'DNK Yellow Shoes' }).first().click();
    await expect(page.locator('h1').first()).toHaveText('DNK Yellow Shoes');
  });

  test('TC-03 Додавання Blue Tshirt у кошик', async ({ page }) => {
    await page.goto('https://academybugs.com/store/blue-tshirt/');
    await page.getByRole('button', { name: 'ADD TO CART' }).click();
    await expect(page).toHaveURL(/my-cart/);
    await expect(page.getByRole('link', { name: 'Blue Tshirt' }).first()).toBeVisible();
  });
});

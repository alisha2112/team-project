const { test, expect } = require('@playwright/test');

test.describe('UC-03 Перегляд каталогу, UC-04 Пошук товарів (AcademyBugs)', () => {
  test('TC-05 Сортування всіх товарів за назвою від A до Z', async ({ page }) => {
    await page.goto('https://academybugs.com/find-bugs/');
    const titles = page.locator('h3.ec_product_title_type1 a');
    await expect(titles).toHaveCount(18);
    const initial = await titles.allTextContents();
    const sorted = [...initial].sort((a, b) => a.localeCompare(b, 'en'));
    expect(initial).not.toEqual(sorted);

    const sorting = page.locator('#sortfield');
    await sorting.selectOption({ label: 'Title A-Z' });
    await expect(titles).toHaveText(sorted);
    await expect(sorting.locator('option:checked')).toHaveText('Title A-Z');
  });

  test('TC-07 Пошук Flamingo через Product Search', async ({ page }) => {
    await page.goto('https://academybugs.com/store/blue-tshirt/');
    await page.locator('input[name="ec_search"]').fill('Flamingo');
    await page.getByRole('button', { name: 'Search', exact: true }).click();
    await expect(page).toHaveURL('https://academybugs.com/store/?ec_search=Flamingo');
    const result = page.locator('h3.ec_product_title_type1 a');
    await expect(result).toHaveText(['Flamingo Tshirt']);
    await expect(result).toBeVisible();
    const price = page.locator('#ec_store_product_list .ec_price_type1');
    await expect(price).toBeVisible();
    await expect(price).toHaveText('$15.14');
  });
});

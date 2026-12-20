const { test, expect } = require('@playwright/test');

// Учасник 4: розділ /store Swagger Petstore.
// baseURL із кінцевим «/», а шляхи без початкового «/»: інакше URL-резолвінг відкидає «/v2»
// і запит іде на https://petstore.swagger.io/store/... (404).
test.use({ baseURL: 'https://petstore.swagger.io/v2/' });

test.describe('Store API: замовлення та інвентар (Swagger Petstore)', () => {
  test('TC-S01 Життєвий цикл замовлення: POST → GET → DELETE → GET 404', async ({ request }) => {
    // Унікальний id, щоб не зачепити чужі замовлення на спільному сервері.
    const order = {
      id: Date.now() * 1000 + Math.floor(Math.random() * 1000),
      petId: 12345,
      quantity: 2,
      shipDate: '2026-12-16T10:00:00.000Z',
      status: 'placed',
      complete: true,
    };
    const { shipDate, ...expectedFields } = order; // сервер повертає дату у форматі +00:00 замість Z

    await test.step('POST /store/order створює замовлення', async () => {
      const response = await request.post('store/order', { data: order });
      expect(response.status()).toBe(200);
      expect(await response.json()).toMatchObject(expectedFields);
    });

    await test.step('GET /store/order/{id} повертає те саме замовлення', async () => {
      const response = await request.get(`store/order/${order.id}`);
      expect(response.status()).toBe(200);
      expect(await response.json()).toMatchObject(expectedFields);
    });

    await test.step('DELETE /store/order/{id} видаляє замовлення', async () => {
      const response = await request.delete(`store/order/${order.id}`);
      expect(response.status()).toBe(200);
      expect(await response.json()).toMatchObject({ code: 200, message: String(order.id) });
    });

    await test.step('GET після видалення повертає 404 «Order not found»', async () => {
      const response = await request.get(`store/order/${order.id}`);
      expect(response.status()).toBe(404);
      expect(await response.json()).toMatchObject({ message: 'Order not found' });
    });
  });

  test('TC-S02 Залишки інвентарю: GET /store/inventory', async ({ request }) => {
    const response = await request.get('store/inventory');
    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('application/json');

    // Відповідь: мапа «статус → кількість». Склад статусів на спільному сервері змінюється,
    // тому перевіряємо структуру: об'єкт не порожній, кожне значення – ціле число ≥ 0.
    const inventory = await response.json();
    expect(typeof inventory).toBe('object');
    expect(Array.isArray(inventory)).toBe(false);
    const counts = Object.values(inventory);
    expect(counts.length).toBeGreaterThan(0);
    for (const count of counts) {
      expect(Number.isInteger(count)).toBe(true);
      expect(count).toBeGreaterThanOrEqual(0);
    }
  });
});

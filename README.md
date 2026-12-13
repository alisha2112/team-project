# team-project

Командний проєкт з ЯПЗТ: конвеєр забезпечення якості від ручної перевірки до CI/CD.

- UI: вебмагазин [AcademyBugs](https://academybugs.com/find-bugs/)
- API: [Swagger Petstore](https://petstore.swagger.io/), розділи `/pet` і `/store`
- Навантаження: Artillery, `load-test.yml`
- CI/CD: GitHub Actions, `.github/workflows/playwright.yml`

## Структура

```
.github/workflows/playwright.yml   запуск усіх тестів на push і pull request у main
playwright.config.js               лише chromium, baseURL для API – https://petstore.swagger.io/v2
tests/ui_cart.spec.js              Учасник 1: картка товару і кошик
tests/ui_catalog.spec.js           Учасник 2: каталог, фільтри, сортування
tests/api_pet.spec.js              Учасник 3: CRUD /pet, findByStatus
tests/api_store.spec.js            Учасник 4: /store/order, /store/inventory
load-test.yml                      Учасник 4: Warm-up 5 RPS і Stress 50 RPS
```

## Як запустити

```bash
npm ci
npx playwright install chromium
npx playwright test          # усі тести
npx playwright show-report   # HTML-звіт
```

## Правила роботи

1. Перед роботою: `git pull origin main`.
2. Своя гілка: `git checkout -b feat/<ім'я>-<задача>`, наприклад `feat/maksym-ui-cart`.
3. Пуш гілки і Pull Request у `main`. Злиття лише після схвалення колеги і зеленого прогону GitHub Actions.
4. У UI-тестах завжди повна адреса: `await page.goto('https://academybugs.com/find-bugs/')`, бо `baseURL` вказує на Petstore.
5. Тести на провалені тест-кейси не пишемо або позначаємо `test.fixme`, щоб не блокувати CI.
6. Важкі JSON-звіти Artillery в репозиторій не додаємо, лише `load-test.yml`.

## Рев'ю

Учасник 1 → Учасник 4, Учасник 2 → Учасник 3, Учасник 3 → Учасник 2, Учасник 4 → Учасник 1.

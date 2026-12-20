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
docs/load-results/                 Учасник 4: JSON-результати прогонів Artillery
docs/dashboard/                    Учасник 4: фінальний QA-дашборд
```

## Як запустити

```bash
npm ci
npx playwright install chromium
npx playwright test          # усі тести
npx playwright show-report   # HTML-звіт
```

Навантажувальні прогони (Artillery, 1 запит `GET /store/inventory` на віртуального користувача):

```bash
npm run load:warmup   # Warm-up: 5 RPS × 10 с = 50 запитів
npm run load:stress   # Stress: 50 RPS × 20 с = 1000 запитів
```

Останній результат лягає в `load-reports/` (тека в `.gitignore`), збережені прогони – у `docs/load-results/`. Блок `Checks:` наприкінці прогону перевіряє SLA: p95 ≤ 500 мс і помилок < 1 %. Artillery запускається через `npx artillery@2.0.34`, а не з `devDependencies`: з ним `node_modules` росте з 19 до 524 МБ, і CI ставив би його на кожен прогін, хоча навантаження в CI не запускаємо.

QA-дашборд: відкрити `docs/dashboard/index.html` у браузері (інтернет не потрібен).

API-тести задають `baseURL` із кінцевим `/` через `test.use` і пишуть шляхи без початкового `/`. З `https://petstore.swagger.io/v2` із конфігу запит `/pet/1` іде на `https://petstore.swagger.io/pet/1`, без `/v2`, і отримує 404.

## Правила роботи

1. Перед роботою: `git pull origin main`.
2. Своя гілка: `git checkout -b feat/<ім'я>-<задача>`, наприклад `feat/maksym-ui-cart`.
3. Пуш гілки і Pull Request у `main`. Гілка зливається в `main` через Pull Request, щойно прогін GitHub Actions зелений.
4. У UI-тестах завжди повна адреса: `await page.goto('https://academybugs.com/find-bugs/')`, бо `baseURL` вказує на Petstore.
5. Тести на провалені тест-кейси не пишемо або позначаємо `test.fixme`, щоб не блокувати CI.
6. Важкі JSON-звіти Artillery в репозиторій не додаємо, лише `load-test.yml`.

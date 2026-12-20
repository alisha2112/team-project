# Учасник 3 — Backend API QA Engineer

Ручні перевірки: 14.12.2026. Фінальне виправлення і повторний прогін: 19.12.2026. Автор: ____________________.

## Результати

Ручні перевірки виконано через Swagger UI Petstore v2. Власний ID: `20261214045257`. POST 200 → GET 200 → PUT 200 → GET 200 зі зміненими name/status → DELETE 200 → GET 404. Картки P3-M01–M04 та скриншоти наведено у Word-звіті.

Чотири негативні експерименти:

| ID | Перевірка | Фактичний результат |
|---|---|---|
| P3-N01 | Нечисловий petId=test | Swagger блокує запит; прямий HTTP-контроль повернув 404 з NumberFormatException замість описаного 400. |
| P3-N02 | POST без required name | POST 200; GET 200 підтвердив збереження без name. Дефект P3-BR-01. |
| P3-N03 | photoUrls=["@@@!!!"] | POST 200. Схема дозволяє рядок без format: uri; порушення контракту не доведено. |
| P3-N04 | status=invalid_status | POST 200, недопустиме enum збережено; порушення контракту. |

Усі створені власні записи після дослідів очищено. Протокол: `evidence/cleanup-results.json`.

## Автоматизація

`tests/api_pet.spec.js` містить рівно два тести: повний CRUD та findByStatus для власного pending-об’єкта. Негативний GET 404 перевіряє відсутній ID після очищення. Некоректний status у findByStatus не має очікування 404.

Фінальний локальний прогін: **2 Passed, 0 Failed, 0 Skipped**, 5.3 с; один worker, chromium, Playwright 1.66.0. Джерело: `evidence/playwright-results.json`, фактичний HTML: `playwright-report/index.html`.

Окремий експеримент KEEP_PET=1 тимчасово пропустив DELETE. Створений автотестом ID `1797238694035788` прочитано через Swagger: GET 200, ті самі name/photoUrls/status. Доказ: `evidence/sync-swagger.png`. Потім DELETE 200 → GET 404; нормальний режим повторно перевірено обома тестами.

Трасування: API-UC01 → P3-M01–M04 → P3-API-01; негативна гілка → P3-N02 → P3-BR-01. API-UC02 → P3-API-02. API-цілі не підміняють UI Use Cases інших учасників.

## Інтеграція та залежності

Початковою базою внеску був main `101fed23dc646681f8a67dae66d19e1cb77ceaeb` репозиторію https://github.com/alisha2112/team-project. Локальна гілка внеску: `feat/participant3-api-pet`. Гілку опубліковано, створено [PR №5](https://github.com/alisha2112/team-project/pull/5). [GitHub Actions](https://github.com/alisha2112/team-project/actions/runs/50476902769) для коду c4d35196400e завершився успішно. 20.12.2026 схвалення alisha2112 отримано для 9f33fdb; PR №5 злито в main, merge-коміт 2bd0a4d.

Рев’ю учасника 2 завершено 20.12.2026 для актуального коміту `a5057b488be0170c5171bc6ac6ea3df2e8ccbcf5`: два UI-тести пройшли за 12.5 с, попередню рекомендацію враховано. [Офіційне APPROVED від mdcher](https://github.com/alisha2112/team-project/pull/4#pullrequestreview-6429340420) опубліковано. PR №4 злито власницею репозиторію. Історію перевірок наведено в [документі рев’ю](review-participant-2.md).

У main присутній package-lock.json для Playwright 1.66.0; workflow використовує npm ci. Раніше записане зауваження про відсутність lock-файла було помилковим і виправлено під час підготовки PR. Локальний Passed не підміняє GitHub Actions.


Після рев’ю власного коду DELETE/GET 404 стали обов’язковими кроками сценаріїв, а перший GET перевіряє всі очікувані поля. Дві ін’єкції помилкових відповідей на локальному імітаторі тепер коректно провалюють тест; це очікуваний контроль, окремий від 2 Passed на реальному Petstore. Доказ: `evidence/review-regression-results.json`.


Файли для перегляду в GitHub: [Word-звіт](participant-3/report.docx), [докази](participant-3/evidence/), [HTML локального прогону](participant-3/playwright-report/index.html). Ці посилання відносні до каталогу docs спільного репозиторію.


Додаткове рев’ю: cleanupNeeded встановлюється до POST, тому після 500 або розриву з’єднання виконується перевірене резервне очищення. Чотири контрольні режими імітатора для обох тестів підтвердили: власні записи очищено, відсутні та сторонні не видаляються. Доказ: `participant-3/evidence/failure-cleanup-regression.json` у GitHub.


Підтверджений стан main перед додатковим PR від 20.12.2026: PR №5 — Merged; PR №4 офіційно схвалено від mdcher для a5057b4. CI PR №5 — 4 Passed. CI main після злиття ([run 50606142647](https://github.com/alisha2112/team-project/actions/runs/50606142647)) — 5 Passed, 1 Failed (TC-03 tests/ui_cart.spec.js); обидва API-тести пройшли. Фінальний Word-звіт містить фактичні скриншоти схвалень, злиття та обох CI.


## Додатковий PR за фінальним рев’ю

Оновлено Word-звіт і фактичні докази схвалень, злиття PR №5 та історичного невдалого CI main. У TC-03 додано звичайний вибір Functional only, очікування завантаження рядка кошика до 15 с та перевірку єдиного Blue Tshirt з кількістю 1. HTTP-відповіді сайта та cookies захисту не підміняються; невдале завантаження кошика надалі спричиняє Fail. Поточний CI цього додаткового PR перевіряється окремо від історичного run 50606142647.


Поточне виправлення опубліковано в [PR №6](https://github.com/alisha2112/team-project/pull/6). [CI виправленого коду d3b335ff81e0](https://github.com/alisha2112/team-project/actions/runs/50608272027) — **6 Passed за 11.4 с**. API-код не змінено; PR №6 очікує рев’ю та злиття, тому історичний результат main 2bd0a4d збережено окремо.

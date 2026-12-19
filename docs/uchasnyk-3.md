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

Перевірено main `101fed23dc646681f8a67dae66d19e1cb77ceaeb` репозиторію https://github.com/alisha2112/team-project. Локальна гілка внеску: `feat/participant3-api-pet`. Гілку опубліковано, створено [PR №5](https://github.com/alisha2112/team-project/pull/5). [GitHub Actions](https://github.com/alisha2112/team-project/actions/runs/50476902769) для коду c4d35196400e завершився успішно. Схвалення колегою та merge не виконувалися.

Рев’ю учасника 2 виконано 19.12.2026: коміт 42d447573042ed55190c2c90119ce9cfce217fe4, два оригінальні UI-тести пройшли (13.4 с), блокувальних зауважень немає. Неблокувальна рекомендація і межі перевірки — у `docs/review-participant-2.md`. GitHub Approve не надсилався.

У main присутній package-lock.json для Playwright 1.66.0; workflow використовує npm ci. Раніше записане зауваження про відсутність lock-файла було помилковим і виправлено під час підготовки PR. Локальний Passed не підміняє GitHub Actions.


Після рев’ю власного коду DELETE/GET 404 стали обов’язковими кроками сценаріїв, а перший GET перевіряє всі очікувані поля. Дві ін’єкції помилкових відповідей на локальному імітаторі тепер коректно провалюють тест; це очікуваний контроль, окремий від 2 Passed на реальному Petstore. Доказ: `evidence/review-regression-results.json`.


Файли для перегляду в GitHub: [Word-звіт](participant-3/report.docx), [докази](participant-3/evidence/), [HTML локального прогону](participant-3/playwright-report/index.html). Ці посилання відносні до каталогу docs спільного репозиторію.


Додаткове рев’ю: cleanupNeeded встановлюється до POST, тому після 500 або розриву з’єднання виконується перевірене резервне очищення. Чотири контрольні режими імітатора для обох тестів підтвердили: власні записи очищено, відсутні та сторонні не видаляються. Доказ: `participant-3/evidence/failure-cleanup-regression.json` у GitHub.

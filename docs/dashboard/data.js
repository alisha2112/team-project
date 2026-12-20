// Дані дашборда. Графіки в index.html будуються лише з цього файлу.
// Після злиття всіх гілок оновити блок ci: номер, посилання й кількості з фінального прогону main.
window.DASHBOARD = {
  // Віджет 1. Джерело: журнал прогону GitHub Actions.
  ci: {
    run: '50608784688',
    url: 'https://github.com/alisha2112/team-project/actions/runs/50608784688',
    label: 'PR #6, гілка fix/participant3-final-review, 20.12.2026',
    ui: { passed: 4, failed: 0, skipped: 0 }, // TC-01, TC-03, TC-05, TC-07
    api: { passed: 2, failed: 0, skipped: 0 }, // P3-API-01, P3-API-02
    note: 'Тестів /store (TC-S01, TC-S02) тут ще немає: їхню гілку не злито. Локально 20.12.2026 пройшли всі 8 тестів.',
  },

  // Віджет 2. Джерело: docs/uchasnyk-1.md, uchasnyk-2.md, uchasnyk-4.md, звіт Учасника 3.
  bugs: [
    { id: 'BR-01', module: 'ui', severity: 'Minor', title: 'Посилання виробника веде на 404' },
    { id: 'BR-02', module: 'ui', severity: 'Major', title: 'Кошик скидає кількість 3 до 2' },
    { id: 'BR-03', module: 'ui', severity: 'Major', title: 'View 10 блокує каталог' },
    { id: 'BR-04', module: 'ui', severity: 'Major', title: 'Фільтр за ціною не показує товар' },
    { id: 'P3-BR-01', module: 'api', severity: 'Major', title: 'POST /pet приймає об’єкт без name' },
    { id: 'PB-01', module: 'api', severity: 'Major', title: 'Плаваючі таймаути на 50 RPS' },
  ],

  // Віджет 3. Джерело: docs/load-results/2026-12-20-warmup-1.json і 2026-12-20-stress-1.json.
  sla: { p95: 500, errorRate: 1 },
  latency: {
    warmup: { min: 123, median: 202.4, mean: 184.6, p95: 202.4, max: 218 },
    stress: { min: 123, median: 147, mean: 160.2, p95: 206.5, max: 304 },
  },

  // Віджет 4. Усі шість Stress-прогонів: 50 RPS × 20 с = 1000 запитів кожен.
  stressRuns: [
    { when: '16.12, 10:28', ok: 988, timeouts: 12 },
    { when: '16.12, 10:30', ok: 990, timeouts: 10 },
    { when: '16.12, 10:32', ok: 988, timeouts: 12 },
    { when: '20.12, 12:44', ok: 1000, timeouts: 0, main: true },
    { when: '20.12, 12:46', ok: 1000, timeouts: 0 },
    { when: '20.12, 12:47', ok: 1000, timeouts: 0 },
  ],
  stressSeconds: 20,
};

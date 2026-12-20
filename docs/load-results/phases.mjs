// Діагностика до PB-01: на якій фазі зависають запити.
// Те саме навантаження, що Stress (50 нових з'єднань/с × 20 с), але з часом DNS, TCP, TLS і відповіді.
// Запуск: node docs/load-results/phases.mjs phases.json
import https from 'node:https';
import fs from 'node:fs';

const URL = 'https://petstore.swagger.io/v2/store/inventory';
const RATE = 50;
const SECONDS = 20;

function probe() {
  return new Promise((resolve) => {
    const start = performance.now();
    const ms = () => Math.round(performance.now() - start);
    const row = {};
    const agent = new https.Agent(); // окремий агент = нове з'єднання, як у віртуального користувача Artillery
    const finish = () => { agent.destroy(); resolve(row); };

    const req = https.get(URL, { agent }, (res) => {
      row.response = ms();
      row.code = res.statusCode;
      res.resume().on('end', finish);
    });
    req.on('socket', (socket) => {
      socket.setTimeout(10_000);
      socket.on('lookup', () => { row.dns = ms(); });
      socket.on('connect', () => { row.tcp = ms(); });
      socket.on('secureConnect', () => { row.tls = ms(); });
      socket.on('timeout', () => req.destroy(new Error('SOCKET_TIMEOUT')));
    });
    req.on('error', (error) => { row.error = error.message; row.failedAt = ms(); finish(); });
  });
}

const pending = [];
const timer = setInterval(async () => {
  pending.push(probe());
  if (pending.length < RATE * SECONDS) return;
  clearInterval(timer);
  const rows = await Promise.all(pending);
  const failed = rows.filter((row) => row.error);
  const stage = (row) => (!row.dns ? 'DNS' : !row.tcp ? 'TCP' : !row.tls ? 'TLS' : 'відповідь');
  const result = { date: new Date().toISOString(), requests: rows.length, failed: failed.length,
    failures: failed.map((row) => ({ stuckAt: stage(row), ...row })) };
  fs.writeFileSync(process.argv[2], JSON.stringify(result, null, 2) + '\n');
  console.log(JSON.stringify(result, null, 2));
}, 1000 / RATE);

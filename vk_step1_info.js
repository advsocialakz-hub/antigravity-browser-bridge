const http = require('http');
const TAB_ID = 1244355200;

function exec(action, params = {}) {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify({ action, params });
    const req = http.request('http://127.0.0.1:9333/exec', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(data) },
    }, res => {
      let b = ''; res.on('data', c => b += c);
      res.on('end', () => resolve(JSON.parse(b)));
    });
    req.on('error', reject);
    req.write(data); req.end();
  });
}
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function clearAndType(selector, text) {
  await exec('click', { tabId: TAB_ID, target: selector });
  await sleep(200);
  await exec('eval', {
    tabId: TAB_ID,
    code: `(() => { const el = document.querySelector(${JSON.stringify(selector)}); if (el) { el.focus(); el.select && el.select(); } })()`,
  });
  await sleep(150);
  await exec('key', { tabId: TAB_ID, key: 'Backspace' });
  await sleep(150);
  await exec('type', { tabId: TAB_ID, target: selector, text, clear: false });
  await sleep(250);
}

async function main() {
  await exec('focus', { tabId: TAB_ID });
  await sleep(300);

  await clearAndType('[data-ag-id="ag-76"]', 'Нитка | Ателье | Пошив и вышивка | Матвеев Курган');

  const desc = [
    'Ателье «Нитка», Матвеев Курган. Шьём от выкройки до готового изделия: одежда на заказ, спецодежда и форма, ремонт и подгонка. Вышиваем на ЧПУ Velles: шевроны, логотипы, позывные — от 1 штуки до тиража. 4 профессиональные машины.',
    '',
    '📍 ул. Южная, 30Б, 2 этаж (бывшие «Шторы»)',
    '🕐 Ежедневно с 8:00 до 16:00',
    '📞 +7 (900) 133-52-22',
    '💬 Пришлите фото или эскиз в сообщения — посчитаем стоимость.'
  ].join('\n');

  await clearAndType('[data-ag-id="ag-77"]', desc);

  await exec('click', { tabId: TAB_ID, target: '[data-ag-id="ag-82"]' });
  await sleep(1500);
  console.log('Saved main info!');
}
main().catch(console.error);

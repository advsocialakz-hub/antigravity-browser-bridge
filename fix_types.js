const http = require('http');
const TAB_ID = 1244355518;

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

async function main() {
  await exec('focus', { tabId: TAB_ID });
  await sleep(300);
  await exec('click', { tabId: TAB_ID, target: '[data-item-id="2092024246"]' });
  await sleep(400);

  // Find Вариант 5 and delete its row by clicking the 5th Удалить вариант or clicking input + Backspace x10
  const domRes = await exec('dom', { tabId: TAB_ID });
  const v5 = (domRes.data?.elements || []).find(e => e.value === 'Вариант 5');
  if (v5) {
    // Delete button is on the same Y row!
    const delBtn = (domRes.data?.elements || []).find(
      e => e.ariaLabel === 'Удалить вариант' && Math.abs(e.rect.y - v5.rect.y) < 25
    );
    if (delBtn) {
      await exec('click', { tabId: TAB_ID, target: delBtn.agId });
      await sleep(400);
    }
  }

  await exec('type', {
    tabId: TAB_ID,
    target: '[data-item-id="2092024246"] input[aria-label="Добавить вариант"]',
    text: 'Шевроны и нашивки (ЧПУ Velles)',
    clear: false,
  });
  await sleep(300);
  await exec('key', { tabId: TAB_ID, key: 'Tab' });
  await sleep(2500); // wait for Google Forms save

  await exec('click', { tabId: TAB_ID, target: '[aria-label="Опубликовать"]' });
  await sleep(1000);
  const domPub = await exec('dom', { tabId: TAB_ID, filter: 'Опубликовать' });
  const modalBtn = (domPub.data?.elements || []).find(e => e.text === 'Опубликовать' && e.rect.y > 250);
  if (modalBtn) {
    await exec('click', { tabId: TAB_ID, target: modalBtn.agId });
    await sleep(2000);
    console.log('Published!');
  }
}
main().catch(console.error);

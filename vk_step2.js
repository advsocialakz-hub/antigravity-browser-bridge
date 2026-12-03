const http = require('http');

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
  // 1. Fix name in 1244355200
  await exec('focus', { tabId: 1244355200 });
  await sleep(300);
  await exec('eval', {
    tabId: 1244355200,
    code: `(() => { const el = document.querySelector('#group_edit_name, input[name="title"], [data-ag-id="ag-76"]'); if (el) { el.focus(); el.select(); } })()`,
  });
  await sleep(150);
  await exec('key', { tabId: 1244355200, key: 'Backspace' });
  await sleep(150);
  await exec('type', { tabId: 1244355200, target: '[data-ag-id="ag-76"]', text: 'Нитка | Ателье, пошив, вышивка | М.Курган', clear: false });
  await sleep(300);
  await exec('click', { tabId: 1244355200, target: '[data-ag-id="ag-82"]' });
  await sleep(1200);

  // 2. Open "Меню" section in 1244355200
  const domRes = await exec('dom', { tabId: 1244355200, filter: 'Меню' });
  const menuLink = (domRes.data?.elements || []).find(e => e.text === 'Меню' && e.tag === 'a');
  if (menuLink) {
    await exec('click', { tabId: 1244355200, target: menuLink.agId });
    await sleep(2000);
  }

  // 3. Navigate 1244355201 to https://vk.ru/nitkaofficial
  await exec('navigate', { tabId: 1244355201, url: 'https://vk.ru/nitkaofficial' });
  await sleep(2000);
  console.log('Step 2 ready!');
}
main().catch(console.error);

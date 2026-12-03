const http = require('http');
const TAB_ID = 1244355941;
const ASSETS = 'C:\\Users\\workflow\\.gemini\\antigravity\\scratch\\antigravity-browser-bridge\\artr_assets';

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

  // 1. Upload PC cover into first image input
  await exec('eval', {
    tabId: TAB_ID,
    code: `(() => {
      const f = [...document.querySelectorAll('input[type="file"]')][0];
      if (f) f.setAttribute('data-ag-covpc', '1');
    })()`,
  });
  const r1 = await exec('upload', {
    tabId: TAB_ID,
    selector: '[data-ag-covpc="1"]',
    filePath: `${ASSETS}\\cover_pc.png`,
  });
  console.log('PC cover upload:', r1.ok);
  await sleep(2500);

  // Confirm crop modal if appears ("Сохранить и продолжить" or "Сохранить" inside modal)
  const cropBtn = await exec('eval', {
    tabId: TAB_ID,
    code: `(() => {
      const b = [...document.querySelectorAll('button')].find(x => x.getBoundingClientRect().height > 20 && /Сохранить и продолжить|Установить|Применить/i.test(x.innerText.trim()));
      if (b) { b.click(); return b.innerText.trim(); }
      return null;
    })()`,
  });
  console.log('PC crop confirm:', cropBtn.data);
  await sleep(2000);

  // 2. Upload Mobile cover into second file input (accept image/*,video/*)
  await exec('eval', {
    tabId: TAB_ID,
    code: `(() => {
      const f = [...document.querySelectorAll('input[type="file"]')].find(i => (i.accept||'').includes('video')) || [...document.querySelectorAll('input[type="file"]')][1];
      if (f) f.setAttribute('data-ag-covmob', '1');
    })()`,
  });
  const r2 = await exec('upload', {
    tabId: TAB_ID,
    selector: '[data-ag-covmob="1"]',
    filePath: `${ASSETS}\\cover_mobile.png`,
  });
  console.log('Mobile cover upload:', r2.ok);
  await sleep(2500);

  const mobConfirm = await exec('eval', {
    tabId: TAB_ID,
    code: `(() => {
      const b = [...document.querySelectorAll('button')].find(x => x.getBoundingClientRect().height > 20 && /Сохранить и продолжить|Установить|Сохранить изменения/i.test(x.innerText.trim()));
      if (b) { b.click(); return b.innerText.trim(); }
      return null;
    })()`,
  });
  console.log('Mobile confirm:', mobConfirm.data);
  await sleep(1800);

  // Check /settings/menu state next
  await exec('navigate', { tabId: TAB_ID, url: 'https://vk.ru/artrhub/settings/menu' });
  await sleep(2200);
  const menuInfo = await exec('eval', {
    tabId: TAB_ID,
    code: `document.body.innerText.slice(250, 1200)`,
  });
  console.log('Menu page:\n', menuInfo.data);
}

main().catch(console.error);

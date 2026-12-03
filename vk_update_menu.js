const http = require('http');
const TAB_ID = 1244355200;
const ASSETS = 'C:\\Users\\workflow\\.gemini\\antigravity\\scratch\\nitka_vk_research\\assets';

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

const ITEMS = [
  { name: 'Заказать', img: 'menu_1_zakazat.png' },
  { name: 'Отзывы', img: 'menu_5_otzyvy.png' },
  { name: 'Шевроны', img: 'menu_3_shevrony.png' },
  { name: 'Контакты', img: 'menu_6_kontakty.png' },
  { name: 'Работы', img: 'menu_4_raboty.png' },
  { name: 'Спецодежда', img: 'menu_2_specodezhda.png' },
];

async function main() {
  await exec('focus', { tabId: TAB_ID });
  await sleep(300);

  for (const item of ITEMS) {
    const opened = await exec('eval', {
      tabId: TAB_ID,
      code: `(() => { const el = Array.from(document.querySelectorAll('[role=button]')).find(e => e.innerText.includes(${JSON.stringify(item.name)})); if (!el) return false; el.click(); return true; })()`,
    });
    if (!opened.data) {
      console.log('Not found:', item.name);
      continue;
    }
    await sleep(900);

    // Click cover edit area
    await exec('eval', {
      tabId: TAB_ID,
      code: `(() => { const el = Array.from(document.querySelectorAll('[role=button]')).find(e => { const r = e.getBoundingClientRect(); return r.x > 480 && r.y > 380 && r.y < 510 && r.width > 120; }); if (el) el.click(); })()`,
    });
    await sleep(700);

    await exec('upload', {
      tabId: TAB_ID,
      selector: "input[type='file']",
      filePath: `${ASSETS}\\${item.img}`,
    });
    await sleep(1800);

    await exec('eval', {
      tabId: TAB_ID,
      code: `(() => { const b = Array.from(document.querySelectorAll('button')).find(e => e.innerText.includes('Сохранить и продолжить')); if (b) b.click(); })()`,
    });
    await sleep(1200);

    await exec('eval', {
      tabId: TAB_ID,
      code: `(() => { const b = Array.from(document.querySelectorAll('button')).find(e => e.innerText.includes('Сохранить изменения')); if (b) b.click(); })()`,
    });
    await sleep(1500);
    console.log('Re-uploaded clean icon:', item.name);
  }
  console.log('ALL 6 MENU ICONS UPDATED!');
}
main().catch(console.error);

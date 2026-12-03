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

const MENU_ITEMS = [
  { title: 'Услуги', url: 'https://vk.ru/services-210651170', img: 'menu_1_services.png' },
  { title: 'Примеры работ', url: 'https://vk.ru/artrhub', img: 'menu_2_portfolio.png' },
  { title: 'Разбор 0 ₽', url: 'https://vk.ru/im?sel=-210651170', img: 'menu_3_audit.png' },
  { title: 'Написать', url: 'https://vk.ru/im?sel=-210651170', img: 'menu_4_chat.png' },
];

async function addMenuItem(item) {
  await exec('eval', {
    tabId: TAB_ID,
    code: `(() => {
      document.querySelectorAll('[data-ag-m]').forEach(e => e.removeAttribute('data-ag-m'));
      const b = [...document.querySelectorAll('button, a, [role=button]')].find(e => e.innerText?.trim() === 'Добавить пункт меню' && e.getBoundingClientRect().width > 80 && e.getBoundingClientRect().width < 260);
      if (b) { b.setAttribute('data-ag-m', 'add'); return true; }
      return false;
    })()`,
  });
  await exec('click', { tabId: TAB_ID, target: '[data-ag-m="add"]' });
  await sleep(1100);

  const hasOther = await exec('eval', {
    tabId: TAB_ID,
    code: `(() => {
      const t = [...document.querySelectorAll('[role=button]')].find(e => (e.innerText||'').includes('Другая ссылка') && e.getBoundingClientRect().height > 20 && e.getBoundingClientRect().height < 100);
      if (t) { t.setAttribute('data-ag-m', 'other'); return true; }
      return false;
    })()`,
  });
  if (hasOther.data) {
    await exec('click', { tabId: TAB_ID, target: '[data-ag-m="other"]' });
    await sleep(1200);
  }

  const form = await exec('eval', {
    tabId: TAB_ID,
    code: `(() => {
      const inputs = [...document.querySelectorAll('input[type=text]')].filter(i => i.getBoundingClientRect().y > 400);
      const titleInp = inputs[0];
      const linkInp = inputs[1] || document.querySelector('input[placeholder="Добавьте ссылку"]');
      if (titleInp) titleInp.setAttribute('data-ag-m', 'title');
      if (linkInp) linkInp.setAttribute('data-ag-m', 'link');
      const cov = [...document.querySelectorAll('[role=button], button')].find(e => {
        const r = e.getBoundingClientRect();
        return (e.innerText?.includes('Редактировать обложку')) || (r.width > 120 && r.height > 80 && r.y > 380 && r.y < 580);
      });
      if (cov) cov.setAttribute('data-ag-m', 'cov');
      return { hasTitle: !!titleInp, hasLink: !!linkInp, hasCov: !!cov };
    })()`,
  });
  console.log(`Form ${item.title}:`, form.data);

  if (form.data?.hasTitle) {
    await exec('type', { tabId: TAB_ID, target: '[data-ag-m="title"]', text: item.title, clear: true });
    await sleep(200);
  }
  if (form.data?.hasLink) {
    await exec('type', { tabId: TAB_ID, target: '[data-ag-m="link"]', text: item.url, clear: true });
    await sleep(200);
  }

  if (form.data?.hasCov) {
    await exec('click', { tabId: TAB_ID, target: '[data-ag-m="cov"]' });
    await sleep(900);
    const hasFile = await exec('eval', {
      tabId: TAB_ID,
      code: `(() => {
        const f = [...document.querySelectorAll('input[type=file]')].pop();
        if (f) { f.setAttribute('data-ag-m', 'file'); return true; }
        return false;
      })()`,
    });
    if (hasFile.data) {
      await exec('upload', { tabId: TAB_ID, selector: '[data-ag-m="file"]', filePath: `${ASSETS}\\${item.img}` });
      await sleep(2000);
      const hasCrop = await exec('eval', {
        tabId: TAB_ID,
        code: `(() => {
          const b = [...document.querySelectorAll('button')].find(e => e.getBoundingClientRect().height > 20 && /Сохранить и продолжить|Сохранить изменения/i.test(e.innerText?.trim()));
          if (b) { b.setAttribute('data-ag-m', 'crop'); return b.innerText.trim(); }
          return null;
        })()`,
      });
      if (hasCrop.data) {
        await exec('click', { tabId: TAB_ID, target: '[data-ag-m="crop"]' });
        await sleep(1400);
      }
    }
  }

  const hasSave = await exec('eval', {
    tabId: TAB_ID,
    code: `(() => {
      const b = [...document.querySelectorAll('button')].filter(e => e.getBoundingClientRect().height > 25 && /^(Сохранить|Добавить|Сохранить изменения)$/i.test(e.innerText?.trim())).pop();
      if (b && !b.disabled) { b.setAttribute('data-ag-m', 'save'); return b.innerText.trim(); }
      return null;
    })()`,
  });
  console.log('Save btn:', hasSave.data);
  if (hasSave.data) {
    await exec('click', { tabId: TAB_ID, target: '[data-ag-m="save"]' });
    await sleep(1800);
  }
}

async function main() {
  await exec('focus', { tabId: TAB_ID });
  await exec('navigate', { tabId: TAB_ID, url: 'https://vk.ru/artrhub/settings/menu' });
  await sleep(2200);

  for (const item of MENU_ITEMS) {
    await addMenuItem(item);
  }

  await exec('navigate', { tabId: TAB_ID, url: 'https://vk.ru/artrhub/settings/menu' });
  await sleep(2200);
  const res = await exec('eval', { tabId: TAB_ID, code: `document.body.innerText.slice(250, 900)` });
  console.log('Final menu:\n', res.data);
}

main().catch(console.error);

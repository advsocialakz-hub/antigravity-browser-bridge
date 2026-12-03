const http = require('http');
const TAB_ID = 1244355941;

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
  await exec('navigate', { tabId: TAB_ID, url: 'https://vk.ru/artrhub?act=sections' });
  await sleep(2200);

  // Stamp Стена dropdown (Закрытая) and Услуги dropdown (last Отключены) and Сохранить
  const stamped = await exec('eval', {
    tabId: TAB_ID,
    code: `(() => {
      const btns = [...document.querySelectorAll('div[role="button"]')].filter(e => e.getBoundingClientRect().x > 400);
      const wall = btns.find(e => e.innerText.trim() === 'Закрытая');
      if (wall) wall.setAttribute('data-ag-wallbtn', '1');
      const dis = btns.filter(e => e.innerText.trim() === 'Отключены');
      const usl = dis[dis.length - 1];
      if (usl) usl.setAttribute('data-ag-uslbtn', '1');
      const save = [...document.querySelectorAll('button')].find(b => b.innerText.trim() === 'Сохранить');
      if (save) save.setAttribute('data-ag-secsave', '1');
      return { hasWall: !!wall, hasUsl: !!usl, uslY: usl ? Math.round(usl.getBoundingClientRect().y) : null };
    })()`,
  });
  console.log('Stamped sections:', stamped.data);

  if (stamped.data?.hasWall) {
    await exec('click', { tabId: TAB_ID, target: '[data-ag-wallbtn="1"]' });
    await sleep(500);
    const opt = await exec('eval', {
      tabId: TAB_ID,
      code: `(() => {
        const el = [...document.querySelectorAll('[role="option"], [role="menuitem"], div, li')].find(e => e.getBoundingClientRect().height > 0 && e.getBoundingClientRect().height < 60 && e.getBoundingClientRect().x > 350 && e.innerText.trim() === 'Ограниченная');
        if (el) { el.setAttribute('data-ag-wopt', '1'); return true; }
        return false;
      })()`,
    });
    if (opt.data) { await exec('click', { tabId: TAB_ID, target: '[data-ag-wopt="1"]' }); await sleep(400); }
  }

  if (stamped.data?.hasUsl) {
    await exec('eval', { tabId: TAB_ID, code: `document.querySelector('[data-ag-uslbtn="1"]')?.scrollIntoView({ block: 'center' })` });
    await sleep(300);
    await exec('click', { tabId: TAB_ID, target: '[data-ag-uslbtn="1"]' });
    await sleep(600);
    const uopts = await exec('eval', {
      tabId: TAB_ID,
      code: `(() => {
        const els = [...document.querySelectorAll('[role="option"], [role="menuitem"], li, div')]
          .filter(e => e.getBoundingClientRect().height > 14 && e.getBoundingClientRect().height < 60 && e.getBoundingClientRect().x > 380 && /Базовые|Расширенные|Включены/i.test(e.innerText.trim()));
        const pick = els.find(e => e.innerText.trim() === 'Базовые') || els.find(e => e.innerText.trim() === 'Включены') || els[0];
        if (pick) pick.setAttribute('data-ag-uopt', '1');
        return { found: els.map(e => e.innerText.trim()), picked: pick?.innerText?.trim() };
      })()`,
    });
    console.log('Услуги options:', uopts.data);
    if (uopts.data?.picked) {
      await exec('click', { tabId: TAB_ID, target: '[data-ag-uopt="1"]' });
      await sleep(500);
    }
  }

  await exec('eval', { tabId: TAB_ID, code: `document.querySelector('[data-ag-secsave="1"]')?.scrollIntoView({ block: 'center' })` });
  await sleep(300);
  await exec('click', { tabId: TAB_ID, target: '[data-ag-secsave="1"]' });
  await sleep(1800);

  await exec('navigate', { tabId: TAB_ID, url: 'https://vk.ru/artrhub?act=sections' });
  await sleep(2000);
  const check = await exec('eval', {
    tabId: TAB_ID,
    code: `(() => {
      const idx = document.body.innerText.indexOf('Разделы\nСтена');
      return document.body.innerText.slice(idx > -1 ? idx : 400, (idx > -1 ? idx : 400) + 600);
    })()`,
  });
  console.log('Verified Sections:\n', check.data);
}

main().catch(console.error);

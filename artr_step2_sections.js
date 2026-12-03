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

  // 1. Fix Тематика on ?act=edit (find exact Design/IT/Marketing/Computer Services)
  await exec('navigate', { tabId: TAB_ID, url: 'https://vk.ru/artrhub?act=edit' });
  await sleep(2000);
  await exec('eval', {
    tabId: TAB_ID,
    code: `(() => {
      const boxes = [...document.querySelectorAll('input[role="combobox"]')];
      const themeInp = boxes.find(i => !i.value.includes('Страница компании') && i.getBoundingClientRect().y > 900);
      if (themeInp) {
        themeInp.setAttribute('data-ag-theme', '1');
        themeInp.scrollIntoView({ block: 'center' });
      }
      const saves = [...document.querySelectorAll('button')].filter(b => b.innerText.trim() === 'Сохранить');
      if (saves[1]) saves[1].setAttribute('data-ag-save2', '1');
    })()`,
  });
  await sleep(300);
  await exec('click', { tabId: TAB_ID, target: '[data-ag-theme="1"]' });
  await sleep(500);
  const pickedTheme = await exec('eval', {
    tabId: TAB_ID,
    code: `(() => {
      const list = [...document.querySelectorAll('ul[role="listbox"] li, [role="option"], .selector_dropdown li')]
        .filter(e => e.getBoundingClientRect().height > 0 && e.getBoundingClientRect().x > 300);
      const priority = ['Реклама, маркетинг', 'Маркетинг', 'Дизайн', 'Веб-разработка', 'Разработка', 'Программирование', 'Интернет-маркетинг', 'Компьютерные услуги', 'Деловые услуги'];
      let chosen = null;
      for (const p of priority) {
        chosen = list.find(e => e.innerText.toLowerCase().includes(p.toLowerCase()));
        if (chosen) break;
      }
      if (chosen) { chosen.scrollIntoView({ block: 'nearest' }); chosen.setAttribute('data-ag-topt', '1'); }
      return { chosen: chosen?.innerText?.trim(), matches: list.filter(e => /дизайн|маркет|реклам|веб|ит|интернет|компьют|делов/i.test(e.innerText)).map(e => e.innerText.trim()).slice(0, 15) };
    })()`,
  });
  console.log('Theme matches:', pickedTheme.data);
  if (pickedTheme.data?.chosen) {
    await exec('click', { tabId: TAB_ID, target: '[data-ag-topt="1"]' });
    await sleep(400);
    await exec('click', { tabId: TAB_ID, target: '[data-ag-save2="1"]' });
    await sleep(1200);
  }

  // 2. Enable Wall (Ограниченная) + Services (Базовые/Включены) on ?act=sections
  await exec('navigate', { tabId: TAB_ID, url: 'https://vk.ru/artrhub?act=sections' });
  await sleep(2200);

  const secInspect = await exec('eval', {
    tabId: TAB_ID,
    code: `(() => {
      const selects = [...document.querySelectorAll('input[role="combobox"], select, button, div[role="button"]')]
        .filter(e => e.getBoundingClientRect().x > 300 && e.getBoundingClientRect().height > 15);
      // Dump rows around Стена and Услуги
      return {
        text: document.body.innerText.slice(0, 3000),
        combos: [...document.querySelectorAll('input[role="combobox"]')].map((c, idx) => ({
          idx, val: c.value, y: Math.round(c.getBoundingClientRect().y)
        }))
      };
    })()`,
  });
  console.log('Sections state:', JSON.stringify(secInspect.data?.combos));

  // Turn on Услуги & set Стена = Ограниченная
  const wallAndServices = await exec('eval', {
    tabId: TAB_ID,
    code: `(() => {
      const combos = [...document.querySelectorAll('input[role="combobox"]')];
      // First combobox on sections is usually Стена (Закрытая -> Ограниченная)
      if (combos[0]) combos[0].setAttribute('data-ag-wall', '1');
      // Last or near Услуги combobox (Отключены)
      const usl = combos.filter(c => c.value.includes('Отключ'));
      const lastUsl = usl[usl.length - 1];
      if (lastUsl) lastUsl.setAttribute('data-ag-usl', '1');
      const save = [...document.querySelectorAll('button')].find(b => b.innerText.trim() === 'Сохранить');
      if (save) save.setAttribute('data-ag-secsave', '1');
      return { wallVal: combos[0]?.value, uslCount: usl.length, lastUslY: lastUsl ? Math.round(lastUsl.getBoundingClientRect().y) : null };
    })()`,
  });
  console.log('Target combos:', wallAndServices.data);

  if (wallAndServices.data?.wallVal === 'Закрытая') {
    await exec('click', { tabId: TAB_ID, target: '[data-ag-wall="1"]' });
    await sleep(400);
    await exec('eval', {
      tabId: TAB_ID,
      code: `[...document.querySelectorAll('[role="option"], li')].find(e => e.getBoundingClientRect().height > 0 && e.innerText.trim() === 'Ограниченная')?.click()`,
    });
    await sleep(400);
  }

  // Click Услуги dropdown specifically by finding the "Услуги:" label
  const uslClick = await exec('eval', {
    tabId: TAB_ID,
    code: `(() => {
      const labels = [...document.querySelectorAll('div, td, label, span')].filter(e => e.innerText?.trim() === 'Услуги:');
      const lbl = labels[0];
      if (!lbl) return { ok: false, reason: 'no label' };
      lbl.scrollIntoView({ block: 'center' });
      const row = lbl.closest('div[class*="row"], tr, .settings_line') || lbl.parentElement?.parentElement;
      const inp = row ? row.querySelector('input, [role="button"], select') : null;
      if (inp) { inp.setAttribute('data-ag-services-sel', '1'); return { ok: true, tag: inp.tagName, val: inp.value }; }
      return { ok: false, rowText: row?.innerText?.slice(0, 120) };
    })()`,
  });
  console.log('Services label match:', uslClick.data);

  if (uslClick.data?.ok) {
    await exec('click', { tabId: TAB_ID, target: '[data-ag-services-sel="1"]' });
    await sleep(600);
    const sOpts = await exec('eval', {
      tabId: TAB_ID,
      code: `(() => {
        const list = [...document.querySelectorAll('[role="option"], li, div[id*="option"]')]
          .filter(e => e.getBoundingClientRect().height > 0 && e.getBoundingClientRect().x > 300);
        const basic = list.find(e => /Базовые|Включены/i.test(e.innerText));
        if (basic) basic.setAttribute('data-ag-sopt', '1');
        return { opts: list.map(e => e.innerText.trim()), picked: basic?.innerText?.trim() };
      })()`,
    });
    console.log('Services dropdown opts:', sOpts.data);
    if (sOpts.data?.picked) {
      await exec('click', { tabId: TAB_ID, target: '[data-ag-sopt="1"]' });
      await sleep(500);
    }
  }

  // Save sections
  await exec('eval', { tabId: TAB_ID, code: `document.querySelector('[data-ag-secsave="1"]')?.scrollIntoView({ block: 'center' })` });
  await sleep(300);
  await exec('click', { tabId: TAB_ID, target: '[data-ag-secsave="1"]' });
  await sleep(1800);

  await exec('navigate', { tabId: TAB_ID, url: 'https://vk.ru/artrhub?act=sections' });
  await sleep(2000);
  const secVerify = await exec('eval', {
    tabId: TAB_ID,
    code: `document.body.innerText.slice(document.body.innerText.indexOf('Разделы'), document.body.innerText.indexOf('Разделы') + 900)`,
  });
  console.log('Verified sections:\n', secVerify.data);
}

main().catch(console.error);

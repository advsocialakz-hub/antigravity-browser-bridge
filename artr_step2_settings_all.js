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

  // 1. /settings/sections -> Enable Услуги
  await exec('navigate', { tabId: TAB_ID, url: 'https://vk.ru/artrhub/settings/sections' });
  await sleep(2500);
  const wraps = await exec('eval', {
    tabId: TAB_ID,
    code: `[...document.querySelectorAll('.idd_wrap')].map(w => ({ id: w.id, text: w.querySelector('.idd_selected_value')?.innerText?.trim() }))`,
  });
  console.log('Sections wraps:', wraps.data);

  const uslWrap = (wraps.data || []).find(w => /service|uslug/i.test(w.id)) || (wraps.data || []).filter(w => w.text === 'Отключены').pop();
  if (uslWrap && uslWrap.text === 'Отключены') {
    await exec('eval', { tabId: TAB_ID, code: `document.getElementById(${JSON.stringify(uslWrap.id)}).scrollIntoView({ block: 'center' })` });
    await sleep(300);
    await exec('click', { tabId: TAB_ID, target: `#${uslWrap.id} .idd_selected_value` });
    await sleep(600);
    const items = await exec('eval', {
      tabId: TAB_ID,
      code: `(() => {
        const list = [...document.querySelectorAll('.idd_item')].filter(e => e.getBoundingClientRect().height > 0);
        const pick = list.find(e => /Базов|Включ/i.test(e.innerText.trim()));
        if (pick) pick.setAttribute('data-ag-uon', '1');
        return { items: list.map(e => e.innerText.trim()), picked: pick?.innerText?.trim() };
      })()`,
    });
    console.log('Услуги options:', items.data);
    if (items.data?.picked) {
      await exec('click', { tabId: TAB_ID, target: '[data-ag-uon="1"]' });
      await sleep(700);
      await exec('eval', { tabId: TAB_ID, code: `document.querySelector('button[type="submit"], button.FlatButton--primary, .group_save_btn')?.scrollIntoView({block:'center'})` });
      await sleep(200);
      await exec('click', { tabId: TAB_ID, target: 'button.FlatButton--primary' });
      await sleep(2200);
    }
  }

  await exec('navigate', { tabId: TAB_ID, url: 'https://vk.ru/artrhub/settings/sections' });
  await sleep(2000);
  const verifyWraps = await exec('eval', {
    tabId: TAB_ID,
    code: `[...document.querySelectorAll('.idd_wrap')].slice(-3).map(w => ({ id: w.id, text: w.querySelector('.idd_selected_value')?.innerText?.trim() }))`,
  });
  console.log('Verified last 3 wraps:', verifyWraps.data);

  // 2. /settings/primary_block -> Услуги
  await exec('navigate', { tabId: TAB_ID, url: 'https://vk.ru/artrhub/settings/primary_block' });
  await sleep(2500);
  const prioHtml = await exec('eval', {
    tabId: TAB_ID,
    code: `(() => {
      const labels = [...document.querySelectorAll('label, span, div')].filter(e => e.children.length <= 2 && /Услуги|Товары|Не показывать/i.test(e.innerText?.trim()));
      const usl = labels.find(e => e.innerText.trim() === 'Услуги' && e.getBoundingClientRect().x < 750);
      if (usl) usl.setAttribute('data-ag-pusl', '1');
      return { text: document.body.innerText.slice(document.body.innerText.indexOf('Приоритетный блок'), document.body.innerText.indexOf('Приоритетный блок') + 260), foundUsl: !!usl };
    })()`,
  });
  console.log('Primary block:', prioHtml.data);
  if (prioHtml.data?.foundUsl) {
    await exec('click', { tabId: TAB_ID, target: '[data-ag-pusl="1"]' });
    await sleep(600);
    await exec('eval', { tabId: TAB_ID, code: `[...document.querySelectorAll('button')].find(b => b.innerText.trim() === 'Сохранить' && b.getBoundingClientRect().height > 0)?.click()` });
    await sleep(1600);
  }

  // 3. /settings/cta -> Enable Кнопка действия
  await exec('navigate', { tabId: TAB_ID, url: 'https://vk.ru/artrhub/settings/cta' });
  await sleep(2500);
  const ctaState = await exec('eval', {
    tabId: TAB_ID,
    code: `(() => ({
      text: document.body.innerText.slice(document.body.innerText.indexOf('Кнопка действия'), document.body.innerText.indexOf('Кнопка действия') + 400),
      checkboxes: [...document.querySelectorAll('input[type="checkbox"]')].map(c => ({ id: c.id, checked: c.checked })),
      combos: [...document.querySelectorAll('input[role="combobox"], select')].map(c => ({ tag: c.tagName, val: c.value })),
      inputs: [...document.querySelectorAll('input[type="text"]')].filter(i => i.getBoundingClientRect().y > 80).map(i => ({ val: i.value, ph: i.placeholder }))
    }))()`,
  });
  console.log('CTA state:', JSON.stringify(ctaState.data, null, 2));

  // 4. /settings/messages -> Check messages & greeting
  await exec('navigate', { tabId: TAB_ID, url: 'https://vk.ru/artrhub/settings/messages' });
  await sleep(2500);
  const msgState = await exec('eval', {
    tabId: TAB_ID,
    code: `(() => ({
      text: document.body.innerText.slice(document.body.innerText.indexOf('Сообщения'), document.body.innerText.indexOf('Сообщения') + 500),
      combos: [...document.querySelectorAll('.idd_wrap, select, input[role="combobox"]')].map(e => e.innerText?.trim() || e.value),
      tas: [...document.querySelectorAll('textarea')].filter(t => t.getBoundingClientRect().y > 80).map(t => t.value)
    }))()`,
  });
  console.log('Messages state:', JSON.stringify(msgState.data, null, 2));
}

main().catch(console.error);

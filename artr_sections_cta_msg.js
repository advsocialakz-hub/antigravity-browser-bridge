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

  // 1. Check /settings/sections new VKUI controls
  await exec('navigate', { tabId: TAB_ID, url: 'https://vk.ru/artrhub/settings/sections' });
  await sleep(3000);
  const secInfo = await exec('eval', {
    tabId: TAB_ID,
    code: `(() => ({
      url: location.href,
      text: document.body.innerText.slice(250, 1600),
      controls: [...document.querySelectorAll('input, select, button, [role="switch"], [role="checkbox"], [role="combobox"], [role="button"]')].filter(e => e.getBoundingClientRect().x > 250 && e.getBoundingClientRect().x < 800 && e.getBoundingClientRect().height > 10).map(e => ({
        tag: e.tagName, role: e.getAttribute('role'), type: e.type, text: (e.innerText||e.value||'').replace(/\\s+/g,' ').trim().slice(0,60), checked: e.checked, y: Math.round(e.getBoundingClientRect().y)
      })).slice(0, 40)
    }))()`,
  });
  console.log('NEW SECTIONS PAGE:', JSON.stringify(secInfo.data, null, 2));

  // 2. Save Приветствие on /settings/messages
  await exec('navigate', { tabId: TAB_ID, url: 'https://vk.ru/artrhub/settings/messages' });
  await sleep(2500);
  const greeting = 'Здравствуйте! Это цифровая мастерская ARTR. Напишите, что нужно упаковать или настроить (Авито, группа ВК, карточки или автоответчик) — сделаем бесплатный 15-минутный разбор и покажем примеры.';
  await exec('eval', {
    tabId: TAB_ID,
    code: `(() => {
      const tas = [...document.querySelectorAll('textarea')].filter(t => t.getBoundingClientRect().y > 80);
      if (tas[0]) tas[0].setAttribute('data-ag-greet', '1');
      const save = [...document.querySelectorAll('button')].find(b => b.innerText.trim() === 'Сохранить' && b.getBoundingClientRect().height > 0);
      if (save) save.setAttribute('data-ag-msave', '1');
    })()`,
  });
  await exec('type', { tabId: TAB_ID, target: '[data-ag-greet="1"]', text: greeting, clear: true });
  await sleep(400);
  await exec('click', { tabId: TAB_ID, target: '[data-ag-msave="1"]' });
  await sleep(1600);
  console.log('Greeting saved!');

  // 3. Check CTA <select> options on /settings/cta
  await exec('navigate', { tabId: TAB_ID, url: 'https://vk.ru/artrhub/settings/cta' });
  await sleep(2500);
  const ctaOpts = await exec('eval', {
    tabId: TAB_ID,
    code: `(() => {
      const sels = [...document.querySelectorAll('select')];
      return sels.map(s => ({ id: s.id, name: s.name, val: s.value, opts: [...s.options].map(o => ({ v: o.value, t: o.text })) }));
    })()`,
  });
  console.log('CTA select options:', JSON.stringify(ctaOpts.data, null, 2));
}

main().catch(console.error);

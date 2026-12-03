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

async function clearAndType(selector, text) {
  await exec('eval', {
    tabId: TAB_ID,
    code: `(() => {
      const el = document.querySelector(${JSON.stringify(selector)});
      if (el) {
        el.scrollIntoView({ block: 'center' });
        el.focus();
        if (el.select) el.select();
      }
    })()`,
  });
  await sleep(200);
  await exec('click', { tabId: TAB_ID, target: selector });
  await sleep(150);
  await exec('eval', {
    tabId: TAB_ID,
    code: `(() => { const el = document.querySelector(${JSON.stringify(selector)}); if (el && el.select) el.select(); })()`,
  });
  await sleep(100);
  await exec('key', { tabId: TAB_ID, key: 'Backspace' });
  await sleep(150);
  await exec('type', { tabId: TAB_ID, target: selector, text, clear: false });
  await sleep(250);
}

async function main() {
  await exec('focus', { tabId: TAB_ID });
  await exec('navigate', { tabId: TAB_ID, url: 'https://vk.ru/artrhub?act=edit' });
  await sleep(2200);

  await exec('eval', {
    tabId: TAB_ID,
    code: `(() => {
      // Visible textarea (y > 100)
      const ta = [...document.querySelectorAll('textarea')].find(t => {
        const r = t.getBoundingClientRect();
        return r.width > 200 && r.height > 30 && r.y > 100;
      });
      if (ta) ta.setAttribute('data-ag-desc', '1');
      const saves = [...document.querySelectorAll('button')].filter(b => b.innerText.trim() === 'Сохранить');
      if (saves[0]) saves[0].setAttribute('data-ag-save1', '1');
      if (saves[1]) saves[1].setAttribute('data-ag-save2', '1');
      const themeInp = [...document.querySelectorAll('input[role="combobox"]')].find(i => i.value === 'Поиск работы' || i.value.includes('Дизайн') || i.value.includes('Интернет') || i.value.includes('Услуги'));
      if (themeInp) themeInp.setAttribute('data-ag-theme', '1');
    })()`,
  });

  const desc = [
    'Цифровая мастерская ARTR — делаем витрины, объявления и автоматизацию, которые приводят заявки:',
    '',
    '• Оформление и упаковка сообществ ВКонтакте под ключ (HD-обложки, меню, услуги, закреп)',
    '• Запуск и оформление объявлений на Авито (графика 4:3 без мыла, мобильный кроп 1:1, SEO-тексты)',
    '• Автоответчики и ИИ-помощники для чатов и ЛС под вашу нишу',
    '• Бесплатный 15-минутный разбор вашего объявления или группы перед заказом',
    '',
    '💬 Напишите в сообщения сообщества задачу или пришлите ссылку — оценим и покажем примеры.'
  ].join('\n');

  await clearAndType('[data-ag-desc="1"]', desc);
  await exec('click', { tabId: TAB_ID, target: '[data-ag-save1="1"]' });
  await sleep(1600);

  // Set Тематика -> type "Дизайн" or inspect theme dropdown list
  await exec('eval', {
    tabId: TAB_ID,
    code: `document.querySelector('[data-ag-theme="1"]')?.scrollIntoView({ block: 'center' })`,
  });
  await sleep(300);
  await exec('click', { tabId: TAB_ID, target: '[data-ag-theme="1"]' });
  await sleep(500);

  const opts = await exec('eval', {
    tabId: TAB_ID,
    code: `(() => {
      const list = [...document.querySelectorAll('ul[role="listbox"] li, [role="option"], .selector_dropdown li')]
        .filter(e => e.getBoundingClientRect().height > 0 && e.getBoundingClientRect().x > 300);
      const picked = list.find(e => /Бизнес|Дизайн|Интернет|Услуги|Компьютер|Программ/i.test(e.innerText));
      if (picked) { picked.setAttribute('data-ag-theme-opt', '1'); }
      return { total: list.length, sample: list.slice(0, 20).map(e => e.innerText.trim()), picked: picked?.innerText?.trim() };
    })()`,
  });
  console.log('Theme dropdown:', opts.data);
  if (opts.data?.picked) {
    await exec('click', { tabId: TAB_ID, target: '[data-ag-theme-opt="1"]' });
    await sleep(400);
    await exec('click', { tabId: TAB_ID, target: '[data-ag-save2="1"]' });
    await sleep(1400);
  }

  // Verify saved
  await exec('navigate', { tabId: TAB_ID, url: 'https://vk.ru/artrhub?act=edit' });
  await sleep(2000);
  const verify = await exec('eval', {
    tabId: TAB_ID,
    code: `(() => ({
      name: [...document.querySelectorAll('input[type="text"]')].find(i => i.getBoundingClientRect().y > 100 && i.getBoundingClientRect().y < 300)?.value,
      desc: [...document.querySelectorAll('textarea')].find(t => t.getBoundingClientRect().y > 100 && t.getBoundingClientRect().height > 30)?.value,
      theme: [...document.querySelectorAll('input[role="combobox"]')][1]?.value
    }))()`,
  });
  console.log('Verified ARTR edit:', verify.data);
}

main().catch(console.error);

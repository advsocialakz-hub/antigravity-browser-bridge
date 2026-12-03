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

const CARDS = [
  {
    url: 'https://vk.ru/market/product/avito-pod-klyuch-hd-oblozhki-43-i-seo-text-210651170-13221965',
    name: 'Авито под ключ',
    price: '500',
    cat: 'Деловые услуги › Маркетинг, реклама, PR',
  },
  {
    url: 'https://vk.ru/market/product/upakovka-soobschestva-vkontakte-pod-klyuch-210651170-13221967',
    name: 'Упаковка сообщества',
    price: '2500',
    cat: 'Деловые услуги › Маркетинг, реклама, PR',
  },
  {
    url: 'https://vk.ru/market/product/kartochki-tovarov-infografika-i-bannery-2x-hd-210651170-13221971',
    name: 'Карточки товаров',
    price: '350',
    cat: 'Комп. услуги › Веб-Дизайн, бренд, арт',
  },
  {
    url: 'https://vk.ru/market/product/nastroyka-avtootvetchika-i-ii-pomoschnika-dlya-chatov-210651170-13221973',
    name: 'Настройка автоответчика',
    price: '1500',
    cat: 'Комп. услуги › Программисты',
  },
];

async function main() {
  await exec('focus', { tabId: TAB_ID });

  for (const c of CARDS) {
    await exec('navigate', { tabId: TAB_ID, url: c.url });
    await sleep(2200);

    // Step 1: Click "Управление услугой"
    await exec('eval', {
      tabId: TAB_ID,
      code: `(() => {
        const b = [...document.querySelectorAll('button')].find(e => e.innerText?.trim() === 'Управление услугой' && e.getBoundingClientRect().height > 15);
        if (b) b.setAttribute('data-ag-u', 'menu');
      })()`,
    });
    await exec('click', { tabId: TAB_ID, target: '[data-ag-u="menu"]' });
    await sleep(900);

    // Step 2: Click "Редактировать"
    const hasEdit = await exec('eval', {
      tabId: TAB_ID,
      code: `(() => {
        const ed = [...document.querySelectorAll('[role=button], button, a, div')].find(e => e.innerText?.trim() === 'Редактировать' && e.getBoundingClientRect().height > 15 && e.getBoundingClientRect().height < 60);
        if (ed) { ed.setAttribute('data-ag-u', 'edit'); return true; }
        return false;
      })()`,
    });
    if (!hasEdit.data) {
      console.log('No Редактировать for', c.name);
      continue;
    }
    await exec('click', { tabId: TAB_ID, target: '[data-ag-u="edit"]' });
    await sleep(2200);

    // Step 3: Switch "Бесплатно" -> "Фиксированная цена" and fill price
    const pType = await exec('eval', {
      tabId: TAB_ID,
      code: `(() => {
        const inputs = [...document.querySelectorAll('input[type=text], input[type=number]')].filter(i => i.getBoundingClientRect().height > 15 && i.getBoundingClientRect().x > 250 && i.getBoundingClientRect().x < 850);
        const typeInp = inputs.find(i => /Бесплатно|Фиксированная|договор|Диапазон/i.test(i.value || ''));
        if (typeInp) { typeInp.scrollIntoView({ block: 'center' }); typeInp.setAttribute('data-ag-u', 'ptype'); return typeInp.value; }
        return null;
      })()`,
    });
    console.log(`Price type for ${c.name}:`, pType.data);
    if (pType.data && pType.data !== 'Фиксированная цена') {
      await exec('click', { tabId: TAB_ID, target: '[data-ag-u="ptype"]' });
      await sleep(600);
      const pickedType = await exec('eval', {
        tabId: TAB_ID,
        code: `(() => {
          const opts = [...document.querySelectorAll('[role=option], li')].filter(e => e.getBoundingClientRect().height > 0 && e.getBoundingClientRect().x > 250);
          const pick = opts.find(e => e.innerText.trim() === 'Фиксированная цена') || opts.find(e => e.innerText.includes('Фиксированная'));
          if (pick) { pick.setAttribute('data-ag-u', 'ptypeopt'); return pick.innerText.trim(); }
          return null;
        })()`,
      });
      if (pickedType.data) {
        await exec('click', { tabId: TAB_ID, target: '[data-ag-u="ptypeopt"]' });
        await sleep(600);
      }
    }

    const priceRes = await exec('eval', {
      tabId: TAB_ID,
      code: `(() => {
        const inputs = [...document.querySelectorAll('input[type=text], input[type=number]')].filter(i => i.getBoundingClientRect().height > 15 && i.getBoundingClientRect().x > 250 && i.getBoundingClientRect().x < 850);
        const priceInp = inputs.find(i => {
          const r = i.getBoundingClientRect();
          return r.width > 120 && r.width < 270 && r.y > 500 && r.x < 520;
        });
        if (priceInp) { priceInp.scrollIntoView({ block: 'center' }); priceInp.setAttribute('data-ag-u', 'price'); return { ok: true, y: Math.round(priceInp.getBoundingClientRect().y) }; }
        return { ok: false, vals: inputs.map(i => i.value) };
      })()`,
    });
    console.log(`Price field for ${c.name}:`, priceRes.data);
    if (priceRes.data?.ok) {
      await exec('type', { tabId: TAB_ID, target: '[data-ag-u="price"]', text: c.price, clear: true });
      await sleep(300);
    }

    // Step 4: Save
    const saveTxt = await exec('eval', {
      tabId: TAB_ID,
      code: `(() => {
        const b = [...document.querySelectorAll('button')].filter(e => e.getBoundingClientRect().height > 25 && /Сохранить/i.test(e.innerText?.trim())).pop();
        if (b) { b.scrollIntoView({ block: 'center' }); b.setAttribute('data-ag-u', 'save'); return b.innerText.trim(); }
        return null;
      })()`,
    });
    console.log('Save button:', saveTxt.data);
    if (saveTxt.data) {
      await sleep(200);
      await exec('click', { tabId: TAB_ID, target: '[data-ag-u="save"]' });
      await sleep(2600);
    }
  }

  await exec('navigate', { tabId: TAB_ID, url: 'https://vk.ru/uslugi-210651170' });
  await sleep(2400);
  const check = await exec('eval', { tabId: TAB_ID, code: `document.body.innerText.slice(250, 1400)` });
  console.log('FINAL SERVICES LIST:\n', check.data);
}

main().catch(console.error);

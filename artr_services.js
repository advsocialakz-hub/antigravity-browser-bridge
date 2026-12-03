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

const SERVICES = [
  {
    img: 'service_1_avito.png',
    title: 'Авито под ключ: HD-обложки 4:3 и SEO-текст',
    price: '500',
    desc: 'Сделаем продающую карточку для Авито без мутных картинок и обрезанных краёв: HD-обложка 3600×2700 (4:3 + безопасный квадрат 1:1 для мобильной ленты), SEO-заголовок и структурированный текст с триггерами под вашу нишу. Пришлите ссылку или задачу в сообщения — покажем примеры.',
  },
  {
    img: 'service_2_vk.png',
    title: 'Упаковка сообщества ВКонтакте под ключ',
    price: '2500',
    desc: 'Полное оформление и запуск группы ВКонтакте: HD-шапка для ПК и мобильной версии, понятное меню с иконками, карточки услуг, приветствие в сообщениях, обсуждения (отзывы/FAQ) и закреплённый пост. Готовая витрина, на которую можно сразу вести трафик.',
  },
  {
    img: 'service_3_cards.png',
    title: 'Карточки товаров, инфографика и баннеры (2x HD)',
    price: '350',
    desc: 'Чёткие карточки для Авито, Wildberries, Ozon и постов ВКонтакте: ровная типографика без артефактов, акценты на выгодах, единый фирменный стиль. От 1 карточки до серии обложек.',
  },
  {
    img: 'service_4_bot.png',
    title: 'Настройка автоответчика и ИИ-помощника для чатов',
    price: '1500',
    desc: 'Автоответчик под вашу нишу по принципу «1 аккаунт = 1 тема»: собирает первичные вопросы клиента, подсказывает по прайсу и срокам, не путает услуги и передаёт сложные диалоги оператору. Пишите в сообщения сообщества — подберём сценарий.',
  },
];

async function addService(s) {
  await exec('eval', {
    tabId: TAB_ID,
    code: `(() => {
      document.querySelectorAll('[data-ag-s]').forEach(e => e.removeAttribute('data-ag-s'));
      const b = [...document.querySelectorAll('button, a, [role=button]')].find(e => e.innerText?.trim() === 'Добавить услугу' && e.getBoundingClientRect().height > 20);
      if (b) { b.setAttribute('data-ag-s', 'open'); return true; }
      return false;
    })()`,
  });
  await exec('click', { tabId: TAB_ID, target: '[data-ag-s="open"]' });
  await sleep(1800);

  // Upload photo
  const hasFile = await exec('eval', {
    tabId: TAB_ID,
    code: `(() => {
      const f = [...document.querySelectorAll('input[type=file]')].find(e => (e.accept||'').includes('image')) || [...document.querySelectorAll('input[type=file]')].pop();
      if (f) { f.setAttribute('data-ag-s', 'file'); return true; }
      return false;
    })()`,
  });
  if (hasFile.data) {
    await exec('upload', { tabId: TAB_ID, selector: '[data-ag-s="file"]', filePath: `${ASSETS}\\${s.img}` });
    await sleep(2200);
    const cropBtn = await exec('eval', {
      tabId: TAB_ID,
      code: `(() => {
        const b = [...document.querySelectorAll('button')].find(e => e.getBoundingClientRect().height > 20 && /Сохранить изменения|Сохранить и продолжить/i.test(e.innerText?.trim()));
        if (b) { b.setAttribute('data-ag-s', 'crop'); return true; }
        return false;
      })()`,
    });
    if (cropBtn.data) {
      await exec('click', { tabId: TAB_ID, target: '[data-ag-s="crop"]' });
      await sleep(1400);
    }
  }

  // Stamp title, price, category, desc
  const fields = await exec('eval', {
    tabId: TAB_ID,
    code: `(() => {
      const inputs = [...document.querySelectorAll('input[type=text], input[type=number], input:not([type])')].filter(i => i.getBoundingClientRect().x > 250 && i.getBoundingClientRect().height > 20);
      const titleInp = inputs.find(i => (i.placeholder||'').toLowerCase().includes('назван')) || inputs.find(i => i.getBoundingClientRect().width > 250 && i.getBoundingClientRect().y > 220 && i.getBoundingClientRect().y < 540);
      if (titleInp) titleInp.setAttribute('data-ag-s', 'title');
      const priceInp = inputs.find(i => /цен|стоим|руб|0/i.test(i.placeholder||'') || i.type === 'number' || (i.getBoundingClientRect().width < 220 && i.getBoundingClientRect().y > 400));
      if (priceInp) priceInp.setAttribute('data-ag-s', 'price');
      const catInp = document.querySelector("input[placeholder='Выберите категорию']") || inputs.find(i => (i.placeholder||'').includes('категор'));
      if (catInp) catInp.setAttribute('data-ag-s', 'cat');
      const ta = document.querySelector("textarea[placeholder*='Расскажите']") || [...document.querySelectorAll('textarea')].find(t => t.getBoundingClientRect().y > 200);
      if (ta) ta.setAttribute('data-ag-s', 'desc');
      return { hasTitle: !!titleInp, hasPrice: !!priceInp, hasCat: !!catInp, hasDesc: !!ta, placeholders: inputs.map(i => i.placeholder) };
    })()`,
  });
  console.log(`Fields for ${s.title}:`, fields.data);

  if (fields.data?.hasTitle) {
    await exec('type', { tabId: TAB_ID, target: '[data-ag-s="title"]', text: s.title, clear: true });
    await sleep(250);
  }
  if (fields.data?.hasPrice) {
    await exec('type', { tabId: TAB_ID, target: '[data-ag-s="price"]', text: s.price, clear: true });
    await sleep(250);
  }
  if (fields.data?.hasCat) {
    await exec('click', { tabId: TAB_ID, target: '[data-ag-s="cat"]' });
    await sleep(600);
    const catOpt = await exec('eval', {
      tabId: TAB_ID,
      code: `(() => {
        const opts = [...document.querySelectorAll('[role=option], li')].filter(e => e.getBoundingClientRect().height > 0 && e.getBoundingClientRect().x > 250);
        const pick = opts.find(e => /IT|Дизайн|Маркетинг|Реклам|Компьютер|Программ|Оформлен|Бизнес|Услуги/i.test(e.innerText)) || opts[0];
        if (pick) pick.setAttribute('data-ag-s', 'catopt');
        return { count: opts.length, picked: pick?.innerText?.trim(), sample: opts.slice(0, 8).map(o => o.innerText.trim()) };
      })()`,
    });
    console.log('Category choice:', catOpt.data);
    if (catOpt.data?.picked) {
      await exec('click', { tabId: TAB_ID, target: '[data-ag-s="catopt"]' });
      await sleep(500);
    }
  }
  if (fields.data?.hasDesc) {
    await exec('type', { tabId: TAB_ID, target: '[data-ag-s="desc"]', text: s.desc, clear: true });
    await sleep(300);
  }

  // Click submit "Добавить услугу" (last button)
  await exec('eval', {
    tabId: TAB_ID,
    code: `(() => {
      const btns = [...document.querySelectorAll('button')].filter(e => e.innerText?.trim() === 'Добавить услугу' && e.getBoundingClientRect().height > 20);
      const b = btns[btns.length - 1];
      if (b) { b.scrollIntoView({ block: 'center' }); b.setAttribute('data-ag-s', 'sub'); }
    })()`,
  });
  await sleep(250);
  await exec('click', { tabId: TAB_ID, target: '[data-ag-s="sub"]' });
  await sleep(2600);
  console.log('Submitted service:', s.title);
}

async function main() {
  await exec('focus', { tabId: TAB_ID });
  await exec('navigate', { tabId: TAB_ID, url: 'https://vk.ru/uslugi-210651170' });
  await sleep(2500);

  for (const s of SERVICES) {
    await addService(s);
    await exec('navigate', { tabId: TAB_ID, url: 'https://vk.ru/uslugi-210651170' });
    await sleep(2200);
  }

  const check = await exec('eval', {
    tabId: TAB_ID,
    code: `document.body.innerText.slice(250, 1400)`,
  });
  console.log('Services catalog check:\n', check.data);
}

main().catch(console.error);

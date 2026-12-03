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

const TOPICS = [
  {
    title: 'Отзывы и результаты работ ARTR',
    body: 'Здесь собираем реальные отзывы и результаты после оформления групп ВКонтакте, карточек на Авито и настройки автоответчиков.\n\nЕсли уже работали с нами — будем рады паре слов о том, что изменилось по заявкам и внешнему виду!',
  },
  {
    title: 'Частые вопросы: цены, сроки и бесплатный разбор',
    body: 'Коротко о главном:\n1. С чего начать? Пришлите ссылку на ваше объявление Авито или группу ВК в сообщения сообщества: https://vk.ru/im?sel=-210651170 — за 15 минут сделаем бесплатный мини-разбор, что тормозит отклики.\n2. Сроки: обложка/карточка 4:3 (HD 3600×2700) — в день обращения; упаковка группы ВК под ключ — 1–2 дня.\n3. Графика без мыла и кривого текста: собираем в 2x HD с учётом мобильного кропа 1:1.',
  },
];

async function createTopic(t) {
  await exec('navigate', { tabId: TAB_ID, url: 'https://vk.ru/board210651170' });
  await sleep(2200);

  const hasBtn = await exec('eval', {
    tabId: TAB_ID,
    code: `(() => {
      const b = [...document.querySelectorAll('a, button')].find(e => e.innerText?.trim() === 'Создать тему' && e.getBoundingClientRect().height > 15);
      if (b) { b.setAttribute('data-ag-top', 'open'); return true; }
      return false;
    })()`,
  });
  if (!hasBtn.data) {
    console.log('No Создать тему button on board210651170');
    return;
  }
  await exec('click', { tabId: TAB_ID, target: '[data-ag-top="open"]' });
  await sleep(1800);

  await exec('eval', {
    tabId: TAB_ID,
    code: `(() => {
      const inp = [...document.querySelectorAll('input')].find(e => e.type === 'text' && e.getBoundingClientRect().x > 250 && e.getBoundingClientRect().width > 200);
      if (inp) inp.setAttribute('data-ag-top', 'title');
      const ta = [...document.querySelectorAll('textarea')].find(e => e.getBoundingClientRect().x > 250 && e.getBoundingClientRect().width > 200);
      if (ta) ta.setAttribute('data-ag-top', 'body');
      const btn = [...document.querySelectorAll('button')].find(e => e.innerText?.trim() === 'Создать тему' && e.getBoundingClientRect().height > 20);
      if (btn) btn.setAttribute('data-ag-top', 'sub');
    })()`,
  });
  await sleep(200);
  await exec('type', { tabId: TAB_ID, target: '[data-ag-top="title"]', text: t.title, clear: true });
  await sleep(250);
  await exec('type', { tabId: TAB_ID, target: '[data-ag-top="body"]', text: t.body, clear: true });
  await sleep(300);
  await exec('click', { tabId: TAB_ID, target: '[data-ag-top="sub"]' });
  await sleep(2200);
  console.log('Created topic:', t.title);
}

async function createAndPinPost() {
  await exec('navigate', { tabId: TAB_ID, url: 'https://vk.ru/artrhub' });
  await sleep(2500);

  // Open "+ Создать" -> "Пост" or "Запись"
  await exec('eval', {
    tabId: TAB_ID,
    code: `(() => {
      const b = [...document.querySelectorAll('button, [role=button], div')].find(e => e.innerText?.replace(/\\s+/g,' ').trim().includes('Создать') && e.getBoundingClientRect().y > 300 && e.getBoundingClientRect().y < 650 && e.getBoundingClientRect().width > 120);
      if (b) b.setAttribute('data-ag-p', 'create');
    })()`,
  });
  await exec('click', { tabId: TAB_ID, target: '[data-ag-p="create"]' });
  await sleep(900);

  const menuHit = await exec('eval', {
    tabId: TAB_ID,
    code: `(() => {
      const el = [...document.querySelectorAll('[role=menuitem], a, button, div')].find(e => ['Пост', 'Запись'].includes(e.innerText?.trim()) && e.getBoundingClientRect().height > 15 && e.getBoundingClientRect().height < 60);
      if (el) { el.setAttribute('data-ag-p', 'item'); return el.innerText.trim(); }
      return null;
    })()`,
  });
  console.log('Post menu item:', menuHit.data);
  if (menuHit.data) {
    await exec('click', { tabId: TAB_ID, target: '[data-ag-p="item"]' });
    await sleep(1800);
  }

  const postText = [
    'ARTR — упаковка ВКонтакте, объявления на Авито и боты под ключ ⚡',
    '',
    'Помогаем проектам и мастерам выглядеть дорого и получать больше заявок без слива бюджета:',
    '• Авито под ключ: HD-обложки 4:3 с безопасным квадратом 1:1 для мобильной ленты, чистые шрифты, SEO-текст и разбор конкурентов — от 500 ₽',
    '• Упаковка группы ВК: шапка для ПК и телефона, меню с иконками, каталог услуг, закреп и приветствие — от 2 500 ₽',
    '• Карточки и инфографика без мыльного текста и AI-артефактов — от 350 ₽',
    '• Автоответчики и ИИ-помощники по схеме «1 аккаунт = 1 тема» для ваших чатов — от 1 500 ₽',
    '',
    '🎁 Старт без риска: напишите в сообщения сообщества ссылку на ваше объявление или группу ВК — за 15 минут сделаем бесплатный разбор и покажем точки роста.',
    '',
    '👉 Написать: https://vk.ru/im?sel=-210651170',
    '👉 Каталог услуг: https://vk.ru/uslugi-210651170',
  ].join('\n');

  await exec('eval', {
    tabId: TAB_ID,
    code: `(() => {
      const ce = [...document.querySelectorAll('[contenteditable=true], textarea')].find(e => e.getBoundingClientRect().width > 200 && e.getBoundingClientRect().y > 80);
      if (ce) ce.setAttribute('data-ag-p', 'editor');
    })()`,
  });
  await exec('type', { tabId: TAB_ID, target: '[data-ag-p="editor"]', text: postText, clear: false });
  await sleep(800);

  // Attach cover_pc.png & service_1_avito.png & service_2_vk.png if file input exists in post composer
  for (const img of ['cover_pc.png', 'service_1_avito.png', 'service_2_vk.png']) {
    const hasF = await exec('eval', {
      tabId: TAB_ID,
      code: `(() => {
        const f = [...document.querySelectorAll('input[type=file]')].find(i => (i.accept||'').includes('image') || !i.accept);
        if (f) { f.setAttribute('data-ag-pf', '1'); return true; }
        return false;
      })()`,
    });
    if (hasF.data) {
      await exec('upload', { tabId: TAB_ID, selector: '[data-ag-pf="1"]', filePath: `${ASSETS}\\${img}` });
      await sleep(2000);
    }
  }

  // Click Далее / Опубликовать
  const nextTxt = await exec('eval', {
    tabId: TAB_ID,
    code: `(() => {
      const b = [...document.querySelectorAll('button')].find(e => ['Далее', 'Опубликовать'].includes(e.innerText?.trim()) && e.getBoundingClientRect().width > 50);
      if (b) { b.setAttribute('data-ag-p', 'next'); return b.innerText.trim(); }
      return null;
    })()`,
  });
  console.log('Post step 1 button:', nextTxt.data);
  if (nextTxt.data) {
    await exec('click', { tabId: TAB_ID, target: '[data-ag-p="next"]' });
    await sleep(1600);
    if (nextTxt.data === 'Далее') {
      await exec('eval', {
        tabId: TAB_ID,
        code: `(() => {
          const b = [...document.querySelectorAll('button')].find(e => e.innerText?.trim() === 'Опубликовать' && e.getBoundingClientRect().width > 50);
          if (b) b.setAttribute('data-ag-p', 'pub');
        })()`,
      });
      await exec('click', { tabId: TAB_ID, target: '[data-ag-p="pub"]' });
      await sleep(2600);
    }
  }

  // Reload and pin post
  await exec('navigate', { tabId: TAB_ID, url: 'https://vk.ru/artrhub' });
  await sleep(2500);
  const moreRes = await exec('eval', {
    tabId: TAB_ID,
    code: `(() => {
      const m = [...document.querySelectorAll('button, [role=button]')].find(e => {
        const r = e.getBoundingClientRect();
        return r.x > 550 && r.x < 750 && r.y > 400 && ((e.getAttribute('aria-label')||'').includes('Действ') || e.innerText?.trim() === 'Действия');
      });
      if (m) { m.scrollIntoView({ block: 'center' }); m.setAttribute('data-ag-p', 'more'); return true; }
      return false;
    })()`,
  });
  if (moreRes.data) {
    await sleep(200);
    await exec('click', { tabId: TAB_ID, target: '[data-ag-p="more"]' });
    await sleep(700);
    const hasPin = await exec('eval', {
      tabId: TAB_ID,
      code: `(() => {
        const p = [...document.querySelectorAll('[role=menuitem], a, button, div')].find(e => e.innerText?.trim() === 'Закрепить' && e.getBoundingClientRect().height > 15);
        if (p) { p.setAttribute('data-ag-p', 'pin'); return true; }
        return false;
      })()`,
    });
    if (hasPin.data) {
      await exec('click', { tabId: TAB_ID, target: '[data-ag-p="pin"]' });
      await sleep(1600);
      console.log('Pinned post!');
    }
  }
}

async function main() {
  await exec('focus', { tabId: TAB_ID });
  for (const t of TOPICS) {
    await createTopic(t);
  }
  await createAndPinPost();
  console.log('TOPICS AND PINNED POST DONE!');
}

main().catch(console.error);

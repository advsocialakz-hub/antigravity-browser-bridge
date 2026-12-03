const http = require('http');
const TAB_ID = 1244355200;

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
    title: 'Отзывы клиентов ателье «Нитка»',
    body: 'Будем благодарны за ваш отзыв! Расскажите, что заказывали (вышивку на Velles, шеврон, спецодежду, пошив или ремонт) — ваше мнение помогает другим клиентам и делает наш сервис лучше.',
  },
  {
    title: 'Вопросы и ответы (цены, сроки, заказы)',
    body: 'Здесь можно задать любой вопрос по пошиву, спецодежде, вышивке, тканям и срокам. Чтобы узнать точную стоимость — пришлите фото или эскиз в сообщения сообщества: https://vk.ru/im?sel=-239858474',
  },
  {
    title: 'Как правильно снять мерки',
    body: 'Короткая памятка для индивидуального пошива и спецодежды:\n1. Снимайте мерки в тонкой одежде, стойте ровно.\n2. Обхват груди — горизонтально по самым выступающим точкам.\n3. Обхват талии — по самому узкому месту.\n4. Обхват бёдер — по самым широким точкам.\n5. Если сомневаетесь — приходите к нам (ул. Южная, 30Б, 2 этаж, 8:00–16:00), снимем мерки бесплатно!',
  },
];

async function createTopic(t, isFirstOpen) {
  if (!isFirstOpen) {
    await exec('navigate', { tabId: TAB_ID, url: 'https://vk.ru/board239858474' });
    await sleep(2000);
    await exec('eval', {
      tabId: TAB_ID,
      code: `Array.from(document.querySelectorAll('a, button')).find(e => e.innerText?.trim() === 'Создать тему')?.click()`,
    });
    await sleep(1800);
  }

  // Stamp title input and textarea
  await exec('eval', {
    tabId: TAB_ID,
    code: `(() => {
      const inp = Array.from(document.querySelectorAll('input')).find(e => e.type === 'text' && e.getBoundingClientRect().x > 250 && e.getBoundingClientRect().width > 200);
      if (inp) inp.setAttribute('data-ag-tt', '1');
      const ta = Array.from(document.querySelectorAll('textarea')).find(e => e.getBoundingClientRect().x > 250 && e.getBoundingClientRect().width > 200);
      if (ta) ta.setAttribute('data-ag-tb', '1');
      const btn = Array.from(document.querySelectorAll('button')).find(e => e.innerText?.trim() === 'Создать тему');
      if (btn) btn.setAttribute('data-ag-tsub', '1');
    })()`,
  });
  await sleep(200);

  await exec('type', { tabId: TAB_ID, target: '[data-ag-tt="1"]', text: t.title, clear: false });
  await sleep(250);
  await exec('type', { tabId: TAB_ID, target: '[data-ag-tb="1"]', text: t.body, clear: false });
  await sleep(300);
  await exec('click', { tabId: TAB_ID, target: '[data-ag-tsub="1"]' });
  await sleep(2000);
  console.log('Created topic:', t.title);
}

async function main() {
  for (let i = 0; i < TOPICS.length; i++) {
    await createTopic(TOPICS[i], i === 0);
  }
  await exec('navigate', { tabId: TAB_ID, url: 'https://vk.ru/services-239858474' });
  await sleep(2000);
  console.log('ALL 3 TOPICS CREATED & OPENED SERVICES!');
}
main().catch(console.error);

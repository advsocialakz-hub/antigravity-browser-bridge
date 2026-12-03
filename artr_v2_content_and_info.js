const http = require('http');
const TAB_ID = 1244355941;
const ASSETS = 'C:\\Users\\workflow\\.gemini\\antigravity\\scratch\\antigravity-browser-bridge\\artr_assets_v2';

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
    code: `(() => { const el = document.querySelector(${JSON.stringify(selector)}); if (el) { el.scrollIntoView({block:'center'}); el.focus(); el.select && el.select(); } })()`,
  });
  await sleep(150);
  await exec('click', { tabId: TAB_ID, target: selector });
  await sleep(100);
  await exec('eval', { tabId: TAB_ID, code: `document.querySelector(${JSON.stringify(selector)})?.select?.()` });
  await sleep(100);
  await exec('key', { tabId: TAB_ID, key: 'Backspace' });
  await sleep(150);
  await exec('type', { tabId: TAB_ID, target: selector, text, clear: false });
  await sleep(250);
}

async function publishPost(text, images = [], shouldPin = false) {
  await exec('navigate', { tabId: TAB_ID, url: 'https://vk.ru/artrhub' });
  await sleep(2500);

  await exec('eval', {
    tabId: TAB_ID,
    code: `[...document.querySelectorAll('button')].find(e => e.innerText?.trim() === 'Создать' && e.getBoundingClientRect().height > 20)?.setAttribute('data-ag-p', 'create')`,
  });
  await exec('click', { tabId: TAB_ID, target: '[data-ag-p="create"]' });
  await sleep(900);

  await exec('eval', {
    tabId: TAB_ID,
    code: `[...document.querySelectorAll('[role=button]')].find(e => e.innerText?.trim() === 'Пост' && e.getBoundingClientRect().height > 20 && e.getBoundingClientRect().height < 50)?.setAttribute('data-ag-p', 'post')`,
  });
  await exec('click', { tabId: TAB_ID, target: '[data-ag-p="post"]' });
  await sleep(2000);

  await exec('eval', {
    tabId: TAB_ID,
    code: `[...document.querySelectorAll('[contenteditable=true], textarea')].find(e => e.getBoundingClientRect().width > 200 && e.getBoundingClientRect().y > 80)?.setAttribute('data-ag-p', 'editor')`,
  });
  await exec('type', { tabId: TAB_ID, target: '[data-ag-p="editor"]', text, clear: false });
  await sleep(700);

  for (const img of images) {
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
      await sleep(2200);
    }
  }

  const nextTxt = await exec('eval', {
    tabId: TAB_ID,
    code: `(() => {
      const b = [...document.querySelectorAll('button')].find(e => ['Далее', 'Опубликовать'].includes(e.innerText?.trim()) && e.getBoundingClientRect().width > 50);
      if (b) { b.setAttribute('data-ag-p', 'next'); return b.innerText.trim(); }
      return null;
    })()`,
  });
  if (nextTxt.data) {
    await exec('click', { tabId: TAB_ID, target: '[data-ag-p="next"]' });
    await sleep(1600);
    if (nextTxt.data === 'Далее') {
      await exec('eval', {
        tabId: TAB_ID,
        code: `[...document.querySelectorAll('button')].find(e => e.innerText?.trim() === 'Опубликовать' && e.getBoundingClientRect().width > 50)?.setAttribute('data-ag-p', 'pub')`,
      });
      await exec('click', { tabId: TAB_ID, target: '[data-ag-p="pub"]' });
      await sleep(2600);
    }
  }

  if (shouldPin) {
    await exec('navigate', { tabId: TAB_ID, url: 'https://vk.ru/artrhub' });
    await sleep(2500);
    // Find first post without pin OR latest unpinned post more button
    await exec('eval', {
      tabId: TAB_ID,
      code: `(() => {
        const btns = [...document.querySelectorAll('button, [role=button]')].filter(e => {
          const r = e.getBoundingClientRect();
          return r.x > 550 && r.x < 780 && r.y > 400 && ((e.getAttribute('aria-label')||'').includes('Действ') || (e.getAttribute('aria-label')||'').includes('Меню'));
        });
        // Pick first unpinned or top post
        const target = btns[0];
        if (target) { target.scrollIntoView({block:'center'}); target.setAttribute('data-ag-p', 'more'); }
      })()`,
    });
    await sleep(250);
    await exec('click', { tabId: TAB_ID, target: '[data-ag-p="more"]' });
    await sleep(700);
    const hasPin = await exec('eval', {
      tabId: TAB_ID,
      code: `(() => {
        const p = [...document.querySelectorAll('[role=menuitem], a, button, div')].find(e => e.innerText?.trim() === 'Закрепить' && e.getBoundingClientRect().height > 15 && e.getBoundingClientRect().height < 60);
        if (p) { p.setAttribute('data-ag-p', 'pin'); return true; }
        return false;
      })()`,
    });
    if (hasPin.data) {
      await exec('click', { tabId: TAB_ID, target: '[data-ag-p="pin"]' });
      await sleep(1600);
    }
  }
  console.log('Published post (pin=' + shouldPin + ')');
}

async function main() {
  await exec('focus', { tabId: TAB_ID });

  // 1. Update group title & description on ?act=edit
  await exec('navigate', { tabId: TAB_ID, url: 'https://vk.ru/artrhub?act=edit' });
  await sleep(2200);
  await exec('eval', {
    tabId: TAB_ID,
    code: `(() => {
      const n = [...document.querySelectorAll('input[type=text]')].find(i => i.getBoundingClientRect().y > 100 && i.getBoundingClientRect().y < 300);
      if (n) n.setAttribute('data-ag-v2', 'name');
      const d = [...document.querySelectorAll('textarea')].find(t => t.getBoundingClientRect().y > 100 && t.getBoundingClientRect().height > 30);
      if (d) d.setAttribute('data-ag-v2', 'desc');
      const s = [...document.querySelectorAll('button')].find(b => b.innerText?.trim() === 'Сохранить');
      if (s) s.setAttribute('data-ag-v2', 'save');
    })()`,
  });

  await clearAndType('[data-ag-v2="name"]', 'ARTR | Мемы, ИИ и упаковка каналов');

  const desc = [
    'ARTR — живой канал о диджитале, нейросетях и упаковке бизнеса без духоты ⚡',
    '',
    'Что тут выходит:',
    '• Мемы и жиза про клиентов, фриланс и нейросети',
    '• Свежие новости технологий, статьи и короткие разборы',
    '• Полезные фишки, как делать так, чтобы канал/объявление реально приводили заявки',
    '',
    'Что делаем на заказ под ключ:',
    '— Упаковка и дизайн каналов: ВКонтакте, Telegram, MAX, Дзен и любые площадки',
    '— Авито: HD-обложки, карточки, тексты',
    '— ИИ-боты и автоответчики в чаты',
    '',
    '💬 Нужен бесплатный 15-минутный разбор вашего канала или объявления — пишите в сообщения сообщества.'
  ].join('\n');

  await clearAndType('[data-ag-v2="desc"]', desc);
  await exec('click', { tabId: TAB_ID, target: '[data-ag-v2="save"]' });
  await sleep(1600);
  console.log('Updated v2 name and description!');

  // 2. Delete old pinned post if needed -> actually let's just publish 2 fresh entertaining/useful posts + 1 updated pinned welcome post!
  await publishPost([
    'Когда клиент просит «ну вы просто фотку вставьте и пару слов напишите» 😅',
    '',
    'Разница между карточкой «сфоткал на коленке в 360p» и нормальной упаковкой — в том, закроет ли человек страницу через 2 секунды или напишет в личку.',
    '',
    'Причём это одинаково работает везде: в Telegram-канале, группе ВК, в MAX или на Авито.',
    'Листай карточки в блоке «Услуги» или пиши в ЛС — разберём твой канал или объявление бесплатно за 15 минут ⚡'
  ].join('\n'), ['post_meme_ai.png'], false);

  await publishPost([
    'Почему 8 из 10 каналов в Telegram, MAX и ВК сливают заявки на первом экране 📌',
    '',
    'Короткая шпаргалка перед запуском рекламы или рассылки:',
    '1. На шапке мелкий шрифт: на ПК всё вроде ок, а с телефона читается только половина — люди просто не понимают, чем вы занимаетесь.',
    '2. Нет понятного первого шага: зашёл человек в канал, а куда нажать, сколько стоит и кому писать — непонятно.',
    '3. Карточки обрезаны краями: квадратные баннеры в вертикальной сетке режутся по бокам.',
    '',
    'Сохраняйте пост, чтобы не повторять эти ошибки — или залетайте в сообщения сообщества, соберём всё под ключ для ВК, Telegram, MAX и Авито.'
  ].join('\n'), [], false);

  await publishPost([
    'ARTR — добро пожаловать! Мемы, новости ИИ и упаковка каналов под ключ 🚀',
    '',
    'Здесь публикуем годный контент про технологии, жизу из диджитала и показываем, как превратить любой канал или объявление в аккуратную машину заявок.',
    '',
    'Чем помогаем на заказ:',
    '• Упаковка каналов и групп под ключ: ВКонтакте, Telegram, MAX и любые площадки',
    '• Авито: HD-обложки без мыла + продающий текст',
    '• Инфографика, баннеры и посты',
    '• ИИ-автоответчики для ваших чатов',
    '',
    '🎁 Для подписчиков — бесплатный 15-минутный разбор вашего канала или карточки. Напишите нам в сообщения сообщества!'
  ].join('\n'), ['cover_pc_v2.png', 'service_v2_2_channels.png'], true);

  console.log('ALL V2 INFO & CONTENT PUBLISHED!');
}

main().catch(console.error);

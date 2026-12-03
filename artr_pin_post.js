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

async function main() {
  await exec('focus', { tabId: TAB_ID });

  // Click Пост (either already open ag-117 or reopen + Создать)
  const hasPostBtn = await exec('eval', {
    tabId: TAB_ID,
    code: `(() => {
      const el = [...document.querySelectorAll('[role=button]')].find(e => e.innerText?.trim() === 'Пост' && e.getBoundingClientRect().height > 20 && e.getBoundingClientRect().height < 50);
      if (el) { el.setAttribute('data-ag-p', 'post'); return true; }
      return false;
    })()`,
  });
  if (!hasPostBtn.data) {
    await exec('eval', {
      tabId: TAB_ID,
      code: `(() => {
        const b = [...document.querySelectorAll('button')].find(e => e.innerText?.trim() === 'Создать');
        if (b) b.setAttribute('data-ag-p', 'create');
      })()`,
    });
    await exec('click', { tabId: TAB_ID, target: '[data-ag-p="create"]' });
    await sleep(900);
    await exec('eval', {
      tabId: TAB_ID,
      code: `(() => {
        const el = [...document.querySelectorAll('[role=button]')].find(e => e.innerText?.trim() === 'Пост' && e.getBoundingClientRect().height > 20 && e.getBoundingClientRect().height < 50);
        if (el) el.setAttribute('data-ag-p', 'post');
      })()`,
    });
  }
  await exec('click', { tabId: TAB_ID, target: '[data-ag-p="post"]' });
  await sleep(2000);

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

  const ed = await exec('eval', {
    tabId: TAB_ID,
    code: `(() => {
      const ce = [...document.querySelectorAll('[contenteditable=true], textarea')].find(e => e.getBoundingClientRect().width > 200 && e.getBoundingClientRect().y > 80);
      if (ce) { ce.setAttribute('data-ag-p', 'editor'); return true; }
      return false;
    })()`,
  });
  console.log('Editor found:', ed.data);
  if (ed.data) {
    await exec('type', { tabId: TAB_ID, target: '[data-ag-p="editor"]', text: postText, clear: false });
    await sleep(700);
  }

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
      await sleep(2200);
      console.log('Attached:', img);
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
  console.log('Publish step 1:', nextTxt.data);
  if (nextTxt.data) {
    await exec('click', { tabId: TAB_ID, target: '[data-ag-p="next"]' });
    await sleep(1600);
    if (nextTxt.data === 'Далее') {
      const hasPub = await exec('eval', {
        tabId: TAB_ID,
        code: `(() => {
          const b = [...document.querySelectorAll('button')].find(e => e.innerText?.trim() === 'Опубликовать' && e.getBoundingClientRect().width > 50);
          if (b) { b.setAttribute('data-ag-p', 'pub'); return true; }
          return false;
        })()`,
      });
      if (hasPub.data) {
        await exec('click', { tabId: TAB_ID, target: '[data-ag-p="pub"]' });
        await sleep(2800);
      }
    }
  }

  // Reload and pin
  await exec('navigate', { tabId: TAB_ID, url: 'https://vk.ru/artrhub' });
  await sleep(2800);
  const moreOk = await exec('eval', {
    tabId: TAB_ID,
    code: `(() => {
      const m = [...document.querySelectorAll('button, [role=button]')].find(e => {
        const r = e.getBoundingClientRect();
        return r.x > 550 && r.x < 780 && r.y > 400 && ((e.getAttribute('aria-label')||'').includes('Действ') || (e.getAttribute('aria-label')||'').includes('Меню') || e.innerText?.trim() === 'Действия');
      });
      if (m) { m.scrollIntoView({ block: 'center' }); m.setAttribute('data-ag-p', 'more'); return m.getAttribute('aria-label') || 'ok'; }
      return null;
    })()`,
  });
  console.log('Post more menu:', moreOk.data);
  if (moreOk.data) {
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
    console.log('Pin option:', hasPin.data);
    if (hasPin.data) {
      await exec('click', { tabId: TAB_ID, target: '[data-ag-p="pin"]' });
      await sleep(1600);
    }
  }
}

main().catch(console.error);

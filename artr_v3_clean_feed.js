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

async function actOnWallPost(wallPath, optionRegex) {
  await exec('navigate', { tabId: TAB_ID, url: `https://vk.ru${wallPath}` });
  await sleep(2200);
  const btn = await exec('eval', {
    tabId: TAB_ID,
    code: `(() => {
      const b = [...document.querySelectorAll('button')].find(x => x.innerText?.trim() === 'Действия' && x.getBoundingClientRect().height > 15);
      if (b) { b.setAttribute('data-ag-wa', 'btn'); return true; }
      return false;
    })()`,
  });
  if (!btn.data) { console.log('No Действия on', wallPath); return false; }
  await exec('click', { tabId: TAB_ID, target: '[data-ag-wa="btn"]' });
  await sleep(800);
  const opt = await exec('eval', {
    tabId: TAB_ID,
    code: `(() => {
      const el = [...document.querySelectorAll('[role=menuitem], [role=button], div, a, button')].find(e => e.getBoundingClientRect().height > 15 && e.getBoundingClientRect().height < 60 && new RegExp(${JSON.stringify(optionRegex)}, 'i').test(e.innerText?.trim() || ''));
      if (el) { el.setAttribute('data-ag-wa', 'opt'); return el.innerText.trim(); }
      return null;
    })()`,
  });
  console.log(wallPath, '->', opt.data);
  if (!opt.data) return false;
  await exec('click', { tabId: TAB_ID, target: '[data-ag-wa="opt"]' });
  await sleep(1200);
  if (/Удалить/i.test(opt.data)) {
    await exec('eval', {
      tabId: TAB_ID,
      code: `[...document.querySelectorAll('button')].filter(b => /^Удалить/i.test(b.innerText?.trim()) && b.getBoundingClientRect().height > 20).pop()?.click()`,
    });
    await sleep(1600);
  }
  return true;
}

async function publishLightPost(text, imgFile = null, pinAfter = false) {
  await exec('navigate', { tabId: TAB_ID, url: 'https://vk.ru/artrhub' });
  await sleep(2600);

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

  if (imgFile) {
    const hasF = await exec('eval', {
      tabId: TAB_ID,
      code: `(() => {
        const f = [...document.querySelectorAll('input[type=file]')].find(i => (i.accept||'').includes('image') || !i.accept);
        if (f) { f.setAttribute('data-ag-pf', '1'); return true; }
        return false;
      })()`,
    });
    if (hasF.data) {
      await exec('upload', { tabId: TAB_ID, selector: '[data-ag-pf="1"]', filePath: `${ASSETS}\\${imgFile}` });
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
      await sleep(2800);
    }
  }

  if (pinAfter) {
    await exec('navigate', { tabId: TAB_ID, url: 'https://vk.ru/artrhub' });
    await sleep(2600);
    // Get newest post URL
    const newest = await exec('eval', {
      tabId: TAB_ID,
      code: `document.querySelector('a[href*="wall-210651170_"]')?.getAttribute('href')?.split('?')[0]`,
    });
    if (newest.data) {
      await actOnWallPost(newest.data, '^Закрепить$');
    }
  }
}

async function main() {
  await exec('focus', { tabId: TAB_ID });

  // 1. Collect all existing posts on wall and unpin/delete them cleanly
  await exec('navigate', { tabId: TAB_ID, url: 'https://vk.ru/artrhub' });
  await sleep(2600);
  const existing = await exec('eval', {
    tabId: TAB_ID,
    code: `[...document.querySelectorAll('a[href*="wall-210651170_"]')].map(a => a.getAttribute('href').split('?')[0]).filter((v, i, a) => a.indexOf(v) === i)`,
  });
  console.log('Existing wall posts to clean:', existing.data);

  for (const w of (existing.data || [])) {
    if (w.endsWith('_6')) {
      // Unpin avatar update post first, then delete it from wall (safe: avatar stays, wall stays clean)
      await actOnWallPost(w, '^Открепить$');
    }
    await actOnWallPost(w, '^Удалить');
  }

  // 2. Publish 3 light, punchy, clean posts (no wall of text, no duplicates!)
  await publishLightPost(
    'Фишка дня: 80% людей открывают каналы в Telegram, MAX и ВК со смартфона 📱\n\nЕсли шапка перегружена текстом, а карточки режутся по краям — человек закроет канал через 2 секунды. Всегда проверяйте мобильный экран перед запуском трафика.',
    null,
    false
  );

  await publishLightPost(
    'Когда заказчик говорит: «Ну вы просто фотку с телефона вставьте и пару слов напишите» 😅',
    'post_meme_ai.png',
    false
  );

  await publishLightPost(
    'ARTR — мемы про диджитал, новости ИИ и упаковка каналов под ключ ⚡\n\nОформляем проекты и настраиваем автоответчики для ВК, Telegram, MAX и Авито. Напишите нам в сообщения — бесплатно разберём ваш канал или карточку за 15 минут.',
    'cover_pc_v2.png',
    true
  );

  console.log('CLEAN V3 FEED DONE!');
}

main().catch(console.error);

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
  await exec('navigate', { tabId: TAB_ID, url: 'https://vk.ru/artrhub' });
  await sleep(2500);

  // 1. Delete the auto "обновило фотографию на странице" post
  const hasPhotoPost = await exec('eval', {
    tabId: TAB_ID,
    code: `(() => {
      const text = document.body.innerText;
      const hasUpd = text.includes('обновило фотографию на странице');
      if (!hasUpd) return false;
      // Top-most three-dots / Действия icon in the first post card
      const m = [...document.querySelectorAll('button, [role=button]')].find(e => {
        const r = e.getBoundingClientRect();
        return r.x > 650 && r.x < 790 && r.y > 700 && ((e.getAttribute('aria-label')||'').includes('Меню') || (e.getAttribute('aria-label')||'').includes('Действ') || e.innerText?.trim() === '');
      });
      if (m) { m.scrollIntoView({block:'center'}); m.setAttribute('data-ag-ph', '1'); return true; }
      return false;
    })()`,
  });
  console.log('Has auto avatar post:', hasPhotoPost.data);
  if (hasPhotoPost.data) {
    await sleep(250);
    await exec('click', { tabId: TAB_ID, target: '[data-ag-ph="1"]' });
    await sleep(800);
    const delBtn = await exec('eval', {
      tabId: TAB_ID,
      code: `(() => {
        const d = [...document.querySelectorAll('[role=menuitem], [role=button], div, a, button')].find(e => e.getBoundingClientRect().height > 15 && e.getBoundingClientRect().height < 60 && /^Удалить/i.test(e.innerText?.trim()));
        if (d) { d.setAttribute('data-ag-ph', 'del'); return true; }
        return false;
      })()`,
    });
    if (delBtn.data) {
      await exec('click', { tabId: TAB_ID, target: '[data-ag-ph="del"]' });
      await sleep(1000);
      await exec('eval', {
        tabId: TAB_ID,
        code: `[...document.querySelectorAll('button')].filter(b => /^Удалить$/i.test(b.innerText?.trim()) && b.getBoundingClientRect().height > 20).pop()?.click()`,
      });
      await sleep(1800);
      console.log('Deleted auto photo post!');
    }
  }

  // 2. Pin the "ARTR — добро пожаловать!" post (top post now)
  await exec('navigate', { tabId: TAB_ID, url: 'https://vk.ru/artrhub' });
  await sleep(2500);
  const topAct = await exec('eval', {
    tabId: TAB_ID,
    code: `(() => {
      const b = [...document.querySelectorAll('button')].find(x => x.innerText?.trim() === 'Действия' && x.getBoundingClientRect().y > 400);
      if (b) { b.scrollIntoView({block:'center'}); b.setAttribute('data-ag-pin', 'more'); return true; }
      return false;
    })()`,
  });
  if (topAct.data) {
    await sleep(250);
    await exec('click', { tabId: TAB_ID, target: '[data-ag-pin="more"]' });
    await sleep(800);
    const pinOpt = await exec('eval', {
      tabId: TAB_ID,
      code: `(() => {
        const p = [...document.querySelectorAll('[role=menuitem], [role=button], div, a, button')].find(e => e.getBoundingClientRect().height > 15 && e.getBoundingClientRect().height < 60 && e.innerText?.trim() === 'Закрепить');
        if (p) { p.setAttribute('data-ag-pin', 'ok'); return true; }
        return false;
      })()`,
    });
    if (pinOpt.data) {
      await exec('click', { tabId: TAB_ID, target: '[data-ag-pin="ok"]' });
      await sleep(1600);
      console.log('Pinned welcome post!');
    }
  }

  // 3. Update Name & Description cleanly via Управление
  await exec('navigate', { tabId: TAB_ID, url: 'https://vk.ru/artrhub' });
  await sleep(2400);
  await exec('eval', {
    tabId: TAB_ID,
    code: `[...document.querySelectorAll('a')].find(a => a.innerText?.trim() === 'Управление' && a.getBoundingClientRect().x > 750)?.setAttribute('data-ag-mng', '1')`,
  });
  await exec('click', { tabId: TAB_ID, target: '[data-ag-mng="1"]' });
  await sleep(2500);

  const newName = 'ARTR | Мемы, ИИ и упаковка каналов';
  const newDesc = [
    'ARTR — живой канал о диджитале, нейросетях и упаковке бизнеса без духоты ⚡',
    '',
    'Что здесь выходит:',
    '• Мемы и жиза про клиентов, фриланс и нейросети',
    '• Свежие новости технологий, статьи и разборы',
    '• Советы, как оформлять каналы и карточки под реальные заявки',
    '',
    'Что делаем под ключ на заказ:',
    '— Упаковка каналов и групп: ВКонтакте, Telegram, MAX, Дзен и др.',
    '— Авито под ключ: HD-обложки, карточки, тексты',
    '— ИИ-боты и автоответчики в чаты',
    '',
    '💬 Пришлите ссылку на ваш канал или объявление в сообщения — сделаем бесплатный 15-минутный разбор.'
  ].join('\n');

  const ids = await exec('eval', {
    tabId: TAB_ID,
    code: `(() => {
      const n = [...document.querySelectorAll('input[type=text]')].find(i => i.getBoundingClientRect().y > 100 && i.getBoundingClientRect().y < 300 && i.value.includes('ARTR'));
      const d = [...document.querySelectorAll('textarea')].find(t => t.getBoundingClientRect().y > 100 && t.getBoundingClientRect().height > 30);
      const s = [...document.querySelectorAll('button')].find(b => b.innerText?.trim() === 'Сохранить');
      if (n) n.setAttribute('data-ag-in', 'name');
      if (d) d.setAttribute('data-ag-in', 'desc');
      if (s) s.setAttribute('data-ag-in', 'save');
      return { nId: n?.id, dId: d?.id, oldN: n?.value };
    })()`,
  });
  console.log('Edit fields:', ids.data);

  // Set via native setter + input event AND focus/blur so VK saves properly!
  await exec('type', { tabId: TAB_ID, target: '[data-ag-in="name"]', text: newName, clear: true });
  await sleep(300);
  await exec('type', { tabId: TAB_ID, target: '[data-ag-in="desc"]', text: newDesc, clear: true });
  await sleep(300);
  await exec('click', { tabId: TAB_ID, target: '[data-ag-in="save"]' });
  await sleep(2200);

  // Reload to verify saved name/desc
  await exec('navigate', { tabId: TAB_ID, url: 'https://vk.ru/artrhub' });
  await sleep(2800);
  const titleCheck = await exec('eval', { tabId: TAB_ID, code: `document.title` });
  console.log('Verified page title:', titleCheck.data);
}

main().catch(console.error);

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

  // 1. Click "Сохранить" in currently open avatar modal!
  const avaSave = await exec('eval', {
    tabId: TAB_ID,
    code: `(() => {
      const b = [...document.querySelectorAll('button')].filter(x => x.innerText?.trim() === 'Сохранить' && x.getBoundingClientRect().height > 20).pop();
      if (b) { b.setAttribute('data-ag-av', 'save'); return true; }
      return false;
    })()`,
  });
  console.log('Open avatar Save btn:', avaSave.data);
  if (avaSave.data) {
    await exec('click', { tabId: TAB_ID, target: '[data-ag-av="save"]' });
    await sleep(2500);
    // Just in case there is a 2nd Save step
    const avaSave2 = await exec('eval', {
      tabId: TAB_ID,
      code: `(() => {
        const b = [...document.querySelectorAll('button')].filter(x => /Сохранить/i.test(x.innerText?.trim()) && x.getBoundingClientRect().height > 20).pop();
        if (b) { b.setAttribute('data-ag-av', 'save2'); return b.innerText.trim(); }
        return null;
      })()`,
    });
    if (avaSave2.data) {
      await exec('click', { tabId: TAB_ID, target: '[data-ag-av="save2"]' });
      await sleep(2200);
    }
  }

  // 2. Navigate to vk.ru/artrhub and click "Управление" via SPA!
  await exec('navigate', { tabId: TAB_ID, url: 'https://vk.ru/artrhub' });
  await sleep(2500);

  await exec('eval', {
    tabId: TAB_ID,
    code: `[...document.querySelectorAll('a')].find(a => a.innerText?.trim() === 'Управление' && a.getBoundingClientRect().x > 750)?.setAttribute('data-ag-mng', '1')`,
  });
  await exec('click', { tabId: TAB_ID, target: '[data-ag-mng="1"]' });
  await sleep(2500);

  const editTargets = await exec('eval', {
    tabId: TAB_ID,
    code: `(() => {
      const n = [...document.querySelectorAll('input[type=text]')].find(i => i.getBoundingClientRect().y > 100 && i.getBoundingClientRect().y < 300 && i.value.includes('ARTR'));
      const d = [...document.querySelectorAll('textarea')].find(t => t.getBoundingClientRect().y > 100 && t.getBoundingClientRect().height > 30);
      const s = [...document.querySelectorAll('button')].find(b => b.innerText?.trim() === 'Сохранить');
      if (n) n.setAttribute('data-ag-fn', '1');
      if (d) d.setAttribute('data-ag-fd', '1');
      if (s) s.setAttribute('data-ag-fs', '1');
      return { hasN: !!n, hasD: !!d, hasS: !!s, oldN: n?.value };
    })()`,
  });
  console.log('Manage edit targets:', editTargets.data);

  if (editTargets.data?.hasN) {
    await clearAndType('[data-ag-fn="1"]', 'ARTR | Мемы, ИИ и упаковка каналов');
  }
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
  if (editTargets.data?.hasD) {
    await clearAndType('[data-ag-fd="1"]', newDesc);
  }
  if (editTargets.data?.hasS) {
    await exec('click', { tabId: TAB_ID, target: '[data-ag-fs="1"]' });
    await sleep(1800);
  }

  // 3. Back to vk.ru/artrhub: delete old pinned post if present, and pin new welcome post
  await exec('navigate', { tabId: TAB_ID, url: 'https://vk.ru/artrhub' });
  await sleep(2800);

  const firstIsOld = await exec('eval', {
    tabId: TAB_ID,
    code: `(() => {
      const b = [...document.querySelectorAll('button')].find(x => x.innerText?.trim() === 'Действия' && x.getBoundingClientRect().y > 400);
      const text = document.body.innerText;
      const idxOld = text.indexOf('ARTR — упаковка ВКонтакте, объявления на Авито');
      const idxNew = text.indexOf('ARTR — добро пожаловать!');
      if (b) { b.scrollIntoView({block:'center'}); b.setAttribute('data-ag-act1', '1'); }
      return { hasBtn: !!b, oldIsAboveNew: idxOld > -1 && (idxNew === -1 || idxOld < idxNew) };
    })()`,
  });
  console.log('First post state:', firstIsOld.data);

  if (firstIsOld.data?.hasBtn && firstIsOld.data?.oldIsAboveNew) {
    await sleep(250);
    await exec('click', { tabId: TAB_ID, target: '[data-ag-act1="1"]' });
    await sleep(800);
    const delOpt = await exec('eval', {
      tabId: TAB_ID,
      code: `(() => {
        const d = [...document.querySelectorAll('[role=menuitem], [role=button], div, a, button')].find(e => e.getBoundingClientRect().height > 15 && e.getBoundingClientRect().height < 60 && /^Удалить/i.test(e.innerText?.trim()));
        if (d) { d.setAttribute('data-ag-delp', '1'); return d.innerText.trim(); }
        return null;
      })()`,
    });
    console.log('Delete option:', delOpt.data);
    if (delOpt.data) {
      await exec('click', { tabId: TAB_ID, target: '[data-ag-delp="1"]' });
      await sleep(1200);
      await exec('eval', {
        tabId: TAB_ID,
        code: `[...document.querySelectorAll('button')].filter(b => /^Удалить$/i.test(b.innerText?.trim()) && b.getBoundingClientRect().height > 20).pop()?.click()`,
      });
      await sleep(1800);
    }
  }

  // Reload and pin top post ("ARTR — добро пожаловать!")
  await exec('navigate', { tabId: TAB_ID, url: 'https://vk.ru/artrhub' });
  await sleep(2800);
  const topAct = await exec('eval', {
    tabId: TAB_ID,
    code: `(() => {
      const b = [...document.querySelectorAll('button')].find(x => x.innerText?.trim() === 'Действия' && x.getBoundingClientRect().y > 400);
      if (b) { b.scrollIntoView({block:'center'}); b.setAttribute('data-ag-act2', '1'); return true; }
      return false;
    })()`,
  });
  if (topAct.data) {
    await sleep(250);
    await exec('click', { tabId: TAB_ID, target: '[data-ag-act2="1"]' });
    await sleep(800);
    const pinOpt = await exec('eval', {
      tabId: TAB_ID,
      code: `(() => {
        const p = [...document.querySelectorAll('[role=menuitem], [role=button], div, a, button')].find(e => e.getBoundingClientRect().height > 15 && e.getBoundingClientRect().height < 60 && e.innerText?.trim() === 'Закрепить');
        if (p) { p.setAttribute('data-ag-pinp', '1'); return true; }
        return false;
      })()`,
    });
    console.log('Pin new welcome post:', pinOpt.data);
    if (pinOpt.data) {
      await exec('click', { tabId: TAB_ID, target: '[data-ag-pinp="1"]' });
      await sleep(1600);
    }
  }

  console.log('V2 FINISH SCRIPT DONE!');
}

main().catch(console.error);

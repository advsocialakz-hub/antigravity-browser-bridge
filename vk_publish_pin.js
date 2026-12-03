const http = require('http');
const TAB_ID = 1244355201;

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
  await sleep(300);

  // Click "Пост" in open dropdown
  await exec('eval', {
    tabId: TAB_ID,
    code: `(() => { const el = Array.from(document.querySelectorAll('[role=menuitem], a, button, div')).find(e => e.innerText?.trim() === 'Пост'); if (el) el.setAttribute('data-ag-pitem','1'); })()`,
  });
  await exec('click', { tabId: TAB_ID, target: '[data-ag-pitem="1"]' });
  await sleep(1800);

  const postText = [
    'Нитка — ателье полного цикла в Матвеевом Кургане 🧵',
    '',
    'Что делаем:',
    '• Шьём одежду, спецодежду и форму от выкройки до готового изделия (4 профессиональные машины)',
    '• Вышиваем на ЧПУ Velles: шевроны, логотипы, имена, позывные — от 1 штуки до тиража',
    '• Ремонт и подгонка одежды по фигуре',
    '',
    '🎄 К Новому году: принимаем заказы на именную вышивку и подарки до 20 декабря. Успеть к празднику можно, если написать сейчас!',
    '',
    'Как заказать: пришлите фото, идею или эскиз в сообщения сообщества — назовём цену и срок.',
    '📍 ул. Южная, 30Б, 2 этаж (бывшие «Шторы»)',
    '🕐 Ежедневно с 8:00 до 16:00 • 📞 +7 (900) 133-52-22',
  ].join('\n');

  await exec('eval', {
    tabId: TAB_ID,
    code: `(() => {
      const ce = Array.from(document.querySelectorAll('[contenteditable=true], textarea')).find(e => e.getBoundingClientRect().width > 200 && e.getBoundingClientRect().y > 80);
      if (ce) ce.setAttribute('data-ag-pedit','1');
    })()`,
  });
  await exec('type', { tabId: TAB_ID, target: '[data-ag-pedit="1"]', text: postText, clear: false });
  await sleep(600);

  // Click "Далее" or "Опубликовать"
  const step1 = await exec('eval', {
    tabId: TAB_ID,
    code: `(() => {
      const b = Array.from(document.querySelectorAll('button')).find(e => ['Далее', 'Опубликовать'].includes(e.innerText?.trim()) && e.getBoundingClientRect().width > 50);
      if (b) { b.setAttribute('data-ag-pnext','1'); return b.innerText.trim(); }
      return null;
    })()`,
  });
  if (step1.data) {
    await exec('click', { tabId: TAB_ID, target: '[data-ag-pnext="1"]' });
    await sleep(1400);
    if (step1.data === 'Далее') {
      await exec('eval', {
        tabId: TAB_ID,
        code: `(() => {
          const b = Array.from(document.querySelectorAll('button')).find(e => e.innerText?.trim() === 'Опубликовать' && e.getBoundingClientRect().width > 50);
          if (b) b.setAttribute('data-ag-ppub','1');
        })()`,
      });
      await exec('click', { tabId: TAB_ID, target: '[data-ag-ppub="1"]' });
      await sleep(2500);
    }
  }

  // Reload page and pin top post
  await exec('navigate', { tabId: TAB_ID, url: 'https://vk.ru/nitkaofficial' });
  await sleep(2500);
  await exec('eval', {
    tabId: TAB_ID,
    code: `(() => {
      const more = Array.from(document.querySelectorAll('button, [role=button]')).find(e => {
        const r = e.getBoundingClientRect();
        return r.x > 550 && r.x < 700 && r.y > 500 && r.y < 750 && (e.getAttribute('aria-label')||'').includes('Действ');
      });
      if (more) more.setAttribute('data-ag-pmore','1');
    })()`,
  });
  const pinRes = await exec('click', { tabId: TAB_ID, target: '[data-ag-pmore="1"]' });
  if (pinRes.ok) {
    await sleep(700);
    await exec('eval', {
      tabId: TAB_ID,
      code: `Array.from(document.querySelectorAll('[role=menuitem], a, button, div')).find(e => e.innerText?.trim() === 'Закрепить')?.click()`,
    });
    await sleep(1200);
    console.log('Pinned post!');
  }
  console.log('Post flow finished!');
}
main().catch(console.error);

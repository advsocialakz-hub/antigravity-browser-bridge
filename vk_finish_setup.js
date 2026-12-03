const http = require('http');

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

async function clearAndType(tabId, selector, text) {
  await exec('eval', {
    tabId,
    code: `(() => { const el = document.querySelector(${JSON.stringify(selector)}); if (el) { el.focus(); el.select && el.select(); } })()`,
  });
  await sleep(150);
  await exec('key', { tabId, key: 'Backspace' });
  await sleep(150);
  await exec('type', { tabId, target: selector, text, clear: false });
  await sleep(250);
}

async function main() {
  // 1. Delete the 7th empty service card on 1244355200
  await exec('focus', { tabId: 1244355200 });
  await sleep(300);
  const delClicked = await exec('eval', {
    tabId: 1244355200,
    code: `(() => {
      // Find the last "⋮" menu button in services list (y > 600, x > 450)
      const btns = Array.from(document.querySelectorAll('button, [role=button]')).filter(e => {
        const r = e.getBoundingClientRect();
        return r.x > 500 && r.x < 600 && r.y > 580 && r.y < 700 && r.width < 40;
      });
      if (btns.length > 0) { btns[btns.length - 1].click(); return true; }
      return false;
    })()`,
  });
  if (delClicked.data) {
    await sleep(600);
    await exec('eval', {
      tabId: 1244355200,
      code: `Array.from(document.querySelectorAll('[role=menuitem], a, button, div')).find(e => e.innerText?.trim() === 'Удалить')?.click()`,
    });
    await sleep(700);
    await exec('eval', {
      tabId: 1244355200,
      code: `Array.from(document.querySelectorAll('button')).find(e => e.innerText?.trim() === 'Удалить')?.click()`,
    });
    await sleep(1200);
    console.log('Deleted empty 7th service card');
  }

  // 2. Update menu links for Шевроны and Спецодежда -> https://vk.ru/uslugi-239858474
  await exec('navigate', { tabId: 1244355200, url: 'https://vk.ru/nitkaofficial/settings/menu' });
  await sleep(2000);
  for (const name of ['Шевроны', 'Спецодежда']) {
    await exec('eval', {
      tabId: 1244355200,
      code: `Array.from(document.querySelectorAll('[role=button]')).find(e => e.innerText.includes(${JSON.stringify(name)}))?.click()`,
    });
    await sleep(800);
    await clearAndType(1244355200, 'input[placeholder="Добавьте ссылку"]', 'https://vk.ru/uslugi-239858474');
    await exec('eval', {
      tabId: 1244355200,
      code: `Array.from(document.querySelectorAll('button')).find(e => e.innerText.includes('Сохранить изменения'))?.click()`,
    });
    await sleep(1400);
    console.log('Updated link for menu:', name);
  }

  // 3. Create & pin welcome post on 1244355201 (https://vk.ru/nitkaofficial)
  await exec('focus', { tabId: 1244355201 });
  await sleep(400);
  await exec('eval', {
    tabId: 1244355201,
    code: `Array.from(document.querySelectorAll('button, [role=button], div')).find(e => e.innerText?.trim() === 'Создать' && e.getBoundingClientRect().y > 350 && e.getBoundingClientRect().y < 600)?.click()`,
  });
  await sleep(800);
  await exec('eval', {
    tabId: 1244355201,
    code: `Array.from(document.querySelectorAll('[role=menuitem], a, button, div')).find(e => e.innerText?.trim() === 'Запись')?.click()`,
  });
  await sleep(1500);

  const postText = [
    'Нитка — ателье полного цикла в Матвеевом Кургане 🧵',
    '',
    'Что делаем:',
    '• Шьём одежду, спецодежду и форму от выкройки до готового изделия (4 проф. машины)',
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
    tabId: 1244355201,
    code: `(() => { const ce = Array.from(document.querySelectorAll('[contenteditable=true], textarea')).find(e => e.getBoundingClientRect().width > 200); if (ce) ce.setAttribute('data-ag-post','1'); })()`,
  });
  await exec('type', { tabId: 1244355201, target: '[data-ag-post="1"]', text: postText, clear: false });
  await sleep(600);
  await exec('eval', {
    tabId: 1244355201,
    code: `Array.from(document.querySelectorAll('button')).find(e => e.innerText?.trim() === 'Опубликовать')?.click()`,
  });
  await sleep(2500);
  console.log('Published welcome post!');
}
main().catch(console.error);

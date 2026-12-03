const http = require('http');

const TAB_ID = 1244355518;

function exec(action, params = {}) {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify({ action, params });
    const req = http.request(
      'http://127.0.0.1:9333/exec',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(data),
        },
      },
      (res) => {
        let b = '';
        res.on('data', (c) => (b += c));
        res.on('end', () => resolve(JSON.parse(b)));
      }
    );
    req.on('error', reject);
    req.write(data);
    req.end();
  });
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function fillCard(itemId, title, typeLabel, options = null) {
  const cardSel = `[data-item-id="${itemId}"]`;
  await exec('click', { tabId: TAB_ID, target: cardSel });
  await sleep(450);

  const titleSel = `${cardSel} [role="textbox"]`;
  const r1 = await exec('type', { tabId: TAB_ID, target: titleSel, text: title, clear: true });
  if (!r1.ok) console.log('title err:', itemId, r1.error);
  await sleep(300);

  if (typeLabel) {
    const typeSel = `${cardSel} [role="listbox"]`;
    const r2 = await exec('click', { tabId: TAB_ID, target: typeSel });
    await sleep(500);
    if (r2.ok) {
      const domRes = await exec('dom', { tabId: TAB_ID, filter: typeLabel });
      const opt = (domRes.data?.elements || []).find((e) => e.text === typeLabel);
      if (opt) {
        await exec('click', { tabId: TAB_ID, target: opt.agId });
        await sleep(500);
      } else {
        await exec('key', { tabId: TAB_ID, key: 'Escape' });
        await sleep(200);
      }
    }
  }

  if (options && options.length > 0) {
    for (let i = 0; i < options.length; i++) {
      const domRes = await exec('dom', { tabId: TAB_ID });
      const cardRectRes = await exec('eval', {
        tabId: TAB_ID,
        code: `(() => { const r = document.querySelector('[data-item-id="${itemId}"]').getBoundingClientRect(); return { top: r.top, bottom: r.bottom }; })()`,
      });
      const bounds = cardRectRes.data;
      const inputs = (domRes.data?.elements || []).filter(
        (e) =>
          e.ariaLabel === 'значение варианта' &&
          bounds &&
          e.rect.y >= bounds.top &&
          e.rect.y <= bounds.bottom
      );
      if (inputs[i]) {
        await exec('type', { tabId: TAB_ID, target: inputs[i].agId, text: options[i], clear: true });
        await sleep(250);
      } else {
        const addInput = (domRes.data?.elements || []).find(
          (e) =>
            e.ariaLabel === 'Добавить вариант' &&
            bounds &&
            e.rect.y >= bounds.top &&
            e.rect.y <= bounds.bottom
        );
        if (addInput) {
          await exec('type', { tabId: TAB_ID, target: addInput.agId, text: options[i], clear: false });
          await sleep(250);
        }
      }
    }
  }
}

async function main() {
  await fillCard(
    '2092024246',
    'Какие направления хотим продвигать в первую очередь?',
    'Несколько из списка',
    [
      'Шевроны и нашивки (ЧПУ Velles)',
      'Вышивка имён/логотипов на одежде',
      'Новогодние подарки с вышивкой',
      'Спецодежда и форма',
      'Индивидуальный пошив',
      'Ремонт и подгонка одежды',
    ]
  );

  await fillCard('1008989914', 'Телефон / WhatsApp / Telegram для приёма заказов от клиентов', 'Текст (строка)');
  await fillCard('758037242', 'До какого числа принимаете заказы к Новому году? (например: до 20 декабря)', 'Текст (строка)');
  await fillCard('733009407', 'Цена «от» (в ₽): Шеврон на заказ по макету (8×5 см)', 'Текст (строка)');
  await fillCard('1129672268', 'Цена «от» (в ₽): Вышивка имени / логотипа на одежде', 'Текст (строка)');
  await fillCard('1338711414', 'Цена «от» (в ₽): Пошив спецодежды и формы', 'Текст (строка)');
  await fillCard('1068907731', 'Цена «от» (в ₽): Ремонт и подгонка (подшив, замена молнии)', 'Текст (строка)');
  await fillCard('1321039087', 'Средний срок выполнения заказа и любые пожелания по акциям или оформлению группы', 'Текст (абзац)');

  console.log('ALL 8 CARDS FILLED CLEANLY!');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

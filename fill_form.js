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

async function getDom() {
  const res = await exec('dom', { tabId: TAB_ID });
  return res.data.elements;
}

async function addTextQuestion(title, isParagraph = false) {
  await exec('click', { tabId: TAB_ID, target: 'div[aria-label="Добавить вопрос"]' });
  await sleep(700);

  // Focus active question title (last "Вопрос без заголовка" or active card)
  const els = await getDom();
  const titleEl = [...els].reverse().find((e) => e.text === 'Вопрос без заголовка');
  if (titleEl) {
    await exec('type', { tabId: TAB_ID, target: titleEl.agId, text: title, clear: true });
    await sleep(300);
  }

  // Change type from "Один из списка" to "Текст (строка)" or "Текст (абзац)"
  const els2 = await getDom();
  const typeBtn = [...els2].reverse().find((e) => e.role === 'option' || (e.text === 'Один из списка'));
  if (typeBtn) {
    await exec('click', { tabId: TAB_ID, target: typeBtn.agId });
    await sleep(500);
    const els3 = await getDom();
    const targetType = isParagraph ? 'Текст (абзац)' : 'Текст (строка)';
    const opt = els3.find((e) => e.text === targetType && e.rect.y > 0);
    if (opt) {
      await exec('click', { tabId: TAB_ID, target: opt.agId });
      await sleep(500);
    }
  }
}

async function addMultiChoiceQuestion(title, options, isCheckboxes = true) {
  await exec('click', { tabId: TAB_ID, target: 'div[aria-label="Добавить вопрос"]' });
  await sleep(700);

  const els = await getDom();
  const titleEl = [...els].reverse().find((e) => e.text === 'Вопрос без заголовка');
  if (titleEl) {
    await exec('type', { tabId: TAB_ID, target: titleEl.agId, text: title, clear: true });
    await sleep(300);
  }

  if (isCheckboxes) {
    const els2 = await getDom();
    const typeBtn = [...els2].reverse().find((e) => e.text === 'Один из списка');
    if (typeBtn) {
      await exec('click', { tabId: TAB_ID, target: typeBtn.agId });
      await sleep(500);
      const els3 = await getDom();
      const opt = els3.find((e) => e.text === 'Несколько из списка');
      if (opt) {
        await exec('click', { tabId: TAB_ID, target: opt.agId });
        await sleep(500);
      }
    }
  }

  // Fill first option
  const els4 = await getDom();
  const opt1 = [...els4].reverse().find((e) => e.ariaLabel === 'значение варианта');
  if (opt1) {
    await exec('type', { tabId: TAB_ID, target: opt1.agId, text: options[0], clear: true });
    await sleep(250);
  }

  for (let i = 1; i < options.length; i++) {
    const elsN = await getDom();
    const addOpt = [...elsN].reverse().find((e) => e.ariaLabel === 'Добавить вариант');
    if (addOpt) {
      await exec('type', { tabId: TAB_ID, target: addOpt.agId, text: options[i], clear: false });
      await sleep(250);
    }
  }
}

async function main() {
  // 1. Fix Вариант 1 and Вариант 3 in Question 1
  const els = await getDom();
  const v1 = els.find((e) => e.ariaLabel === 'значение варианта' && e.value === 'Вариант 1');
  if (v1) {
    await exec('type', { tabId: TAB_ID, target: v1.agId, text: 'От 1 штуки', clear: true });
    await sleep(250);
  }
  const els2 = await getDom();
  const v3 = els2.find((e) => e.ariaLabel === 'значение варианта' && e.value === 'Вариант 3');
  if (v3) {
    await exec('type', { tabId: TAB_ID, target: v3.agId, text: 'От 10 штук / Зависит от задачи', clear: true });
    await sleep(250);
  }

  // 2. Sync document title (clicking top-left input auto-fills from form title)
  await exec('click', { tabId: TAB_ID, target: 'input[aria-label="Название документа"]' });
  await sleep(300);

  // 3. Add Question 2 (Checkboxes)
  await addMultiChoiceQuestion(
    'Какие направления хотим продвигать в первую очередь?',
    [
      'Шевроны и нашивки (ЧПУ Velles)',
      'Вышивка имён/логотипов на одежде',
      'Новогодние подарки с вышивкой',
      'Спецодежда и форма',
      'Индивидуальный пошив',
      'Ремонт и подгонка одежды',
    ],
    true
  );

  // 4. Text questions
  await addTextQuestion('Телефон / WhatsApp / Telegram для приёма заказов от клиентов', false);
  await addTextQuestion('До какого числа принимаете заказы к Новому году? (например: до 20 декабря)', false);
  await addTextQuestion('Цена «от» (в ₽): Шеврон на заказ по макету (8×5 см)', false);
  await addTextQuestion('Цена «от» (в ₽): Вышивка имени / логотипа на одежде', false);
  await addTextQuestion('Цена «от» (в ₽): Пошив спецодежды и формы', false);
  await addTextQuestion('Цена «от» (в ₽): Ремонт и подгонка (подшив, замена молнии)', false);
  await addTextQuestion('Средний срок выполнения заказа и любые пожелания по акциям или оформлению группы', true);

  console.log('ALL QUESTIONS ADDED!');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

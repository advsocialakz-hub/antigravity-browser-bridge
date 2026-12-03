const http = require('http');
const TAB_ID = 1244355200;
const ASSETS = 'C:\\Users\\workflow\\.gemini\\antigravity\\scratch\\nitka_vk_research\\assets';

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

const SERVICES = [
  {
    img: 'card_1_shevron.png',
    title: 'Шеврон на заказ (ЧПУ Velles)',
    desc: 'Вышиваем шевроны на профессиональной ЧПУ-машине Velles. По вашему макету или разработаем дизайн с нуля. От 1 штуки до любого тиража. Пришлите фото или эскиз в сообщения — рассчитаем стоимость и срок.',
    photoAlreadyUploaded: true,
  },
  {
    img: 'card_2_vyshivka.png',
    title: 'Вышивка имени или логотипа на одежде',
    desc: 'Имена, логотипы, монограммы, позывные — вышиваем на вашей одежде и текстиле. ЧПУ Velles даёт чёткие края и долговечную строчку, которая не выцветает и держит стирку.',
  },
  {
    img: 'card_3_podarok.png',
    title: 'Подарок к НГ: вышивка на худи и свитшотах',
    desc: 'Оригинальный подарок к Новому году — худи, свитшот, халат или шапка с именной вышивкой или рисунком. Принимаем заказы к празднику до 20 декабря!',
  },
  {
    img: 'card_4_specodezhda.png',
    title: 'Пошив спецодежды и формы',
    desc: 'Пошив рабочей одежды и формы под заказ: халаты, жилеты, комбинезоны, фартуки. Нанесение логотипа и шевронов компании на Velles. От 1 единицы до корпоративного тиража.',
  },
  {
    img: 'card_5_remont.png',
    title: 'Ремонт и подгонка одежды по фигуре',
    desc: 'Подшив брюк, юбок и штор, замена молнии, ушить или выпустить по фигуре, аккуратная штопка. Любимые вещи сидят идеально и служат дольше.',
  },
  {
    img: 'card_6_poshiv.png',
    title: 'Индивидуальный пошив одежды на заказ',
    desc: 'Шьём от выкройки до готового изделия на 4 профессиональных машинах: платья, костюмы, брюки, юбки, верхняя одежда. Поможем с подбором ткани и посадкой.',
  },
];

async function addOne(s, isFirst) {
  if (!isFirst) {
    await exec('eval', {
      tabId: TAB_ID,
      code: `Array.from(document.querySelectorAll('button, a')).find(e => e.innerText?.trim() === 'Добавить услугу')?.click()`,
    });
    await sleep(1600);
  }

  if (!s.photoAlreadyUploaded) {
    await exec('eval', {
      tabId: TAB_ID,
      code: `(() => {
        const f = Array.from(document.querySelectorAll('input[type=file]')).find(e => (e.accept || '').includes('image')) || document.querySelectorAll('input[type=file]')[1];
        if (f) f.setAttribute('data-ag-sfile', '1');
      })()`,
    });
    await exec('upload', { tabId: TAB_ID, selector: '[data-ag-sfile="1"]', filePath: `${ASSETS}\\${s.img}` });
    await sleep(2000);
  }

  // Confirm crop modal "Сохранить изменения"
  await exec('eval', {
    tabId: TAB_ID,
    code: `Array.from(document.querySelectorAll('button')).find(e => e.innerText?.trim() === 'Сохранить изменения')?.click()`,
  });
  await sleep(1400);

  // Stamp title input (x > 250, y between 300 and 500, width > 300)
  await exec('eval', {
    tabId: TAB_ID,
    code: `(() => {
      const inp = Array.from(document.querySelectorAll('input[type=text]')).find(e => {
        const r = e.getBoundingClientRect();
        return r.width > 300 && r.x > 250 && r.y > 250 && r.y < 520;
      });
      if (inp) inp.setAttribute('data-ag-stitle', '1');
    })()`,
  });
  await exec('type', { tabId: TAB_ID, target: '[data-ag-stitle="1"]', text: s.title, clear: true });
  await sleep(250);

  // Price -> По договорённости
  const priceChanged = await exec('eval', {
    tabId: TAB_ID,
    code: `(() => { const el = Array.from(document.querySelectorAll('input')).find(e => e.value === 'Фиксированная цена'); if (el) { el.click(); return true; } return false; })()`,
  });
  if (priceChanged.data) {
    await sleep(500);
    await exec('eval', {
      tabId: TAB_ID,
      code: `Array.from(document.querySelectorAll('[role=option]')).find(e => e.innerText?.trim() === 'По договорённости')?.click()`,
    });
    await sleep(400);
  }

  // Category -> Изготовление на заказ › Изготовление и ремонт одежды, обуви, аксессуаров
  await exec('click', { tabId: TAB_ID, target: "input[placeholder='Выберите категорию']" });
  await sleep(500);
  await exec('eval', {
    tabId: TAB_ID,
    code: `Array.from(document.querySelectorAll('[role=option], li')).find(e => e.innerText?.includes('Изготовление и ремонт одежды'))?.click()`,
  });
  await sleep(400);

  // Description
  await exec('type', { tabId: TAB_ID, target: "textarea[placeholder*='Расскажите']", text: s.desc, clear: true });
  await sleep(300);

  // Submit
  await exec('eval', {
    tabId: TAB_ID,
    code: `(() => { const btns = Array.from(document.querySelectorAll('button')).filter(e => e.innerText?.trim() === 'Добавить услугу'); const b = btns[btns.length - 1]; if (b) b.setAttribute('data-ag-ssub','1'); })()`,
  });
  await exec('click', { tabId: TAB_ID, target: '[data-ag-ssub="1"]' });
  await sleep(2500);
  console.log('Added with photo:', s.title);
}

async function main() {
  await exec('focus', { tabId: TAB_ID });
  await sleep(300);
  for (let i = 0; i < SERVICES.length; i++) {
    await addOne(SERVICES[i], i === 0);
  }
  console.log('ALL 6 SERVICES WITH PHOTOS DONE!');
}
main().catch(console.error);

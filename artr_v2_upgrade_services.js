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

const CARDS = [
  {
    url: 'https://vk.ru/market/product/avito-pod-klyuch-hd-oblozhki-43-i-seo-text-210651170-13221965',
    img: 'service_v3_1_avito.png',
    name: 'Авито под ключ',
  },
  {
    url: 'https://vk.ru/market/product/upakovka-soobschestva-vkontakte-pod-klyuch-210651170-13221967',
    img: 'service_v3_2_channels.png',
    name: 'Упаковка каналов и групп (ВК, TG, MAX и др.)',
    newTitle: 'Упаковка каналов и групп: ВК, Telegram, MAX и др.',
    newDesc: 'Полное оформление, дизайн и запуск канала или сообщества на любой площадке (ВКонтакте, Telegram, MAX, Дзен и др.): шапки под ПК и мобильный экран, фирменный аватар, меню, карточки услуг, бот-приветствие, закреп и контент-старт. Сделаем так, чтобы канал выглядел дорого и сразу продавал.',
  },
  {
    url: 'https://vk.ru/market/product/kartochki-tovarov-infografika-i-bannery-2x-hd-210651170-13221971',
    img: 'service_v3_3_design.png',
    name: 'Дизайн карточек и инфографика',
  },
  {
    url: 'https://vk.ru/market/product/nastroyka-avtootvetchika-i-ii-pomoschnika-dlya-chatov-210651170-13221973',
    img: 'service_v3_4_bot.png',
    name: 'ИИ-боты для чатов',
  },
];

async function main() {
  await exec('focus', { tabId: TAB_ID });

  for (const c of CARDS) {
    await exec('navigate', { tabId: TAB_ID, url: c.url });
    await sleep(2200);

    await exec('eval', {
      tabId: TAB_ID,
      code: `[...document.querySelectorAll('button')].find(e => e.innerText?.trim() === 'Управление услугой' && e.getBoundingClientRect().height > 15)?.setAttribute('data-ag-v', 'menu')`,
    });
    await exec('click', { tabId: TAB_ID, target: '[data-ag-v="menu"]' });
    await sleep(800);

    await exec('eval', {
      tabId: TAB_ID,
      code: `[...document.querySelectorAll('[role=button]')].find(e => e.innerText?.trim() === 'Редактировать' && e.getBoundingClientRect().height > 15 && e.getBoundingClientRect().height < 60)?.setAttribute('data-ag-v', 'edit')`,
    });
    await exec('click', { tabId: TAB_ID, target: '[data-ag-v="edit"]' });
    await sleep(2200);

    // Delete old photo
    const hasDel = await exec('eval', {
      tabId: TAB_ID,
      code: `(() => {
        const d = [...document.querySelectorAll('button')].find(e => e.innerText?.trim() === 'Удалить' && e.getBoundingClientRect().y > 180 && e.getBoundingClientRect().y < 380 && e.getBoundingClientRect().width < 40);
        if (d) { d.setAttribute('data-ag-v', 'del'); return true; }
        return false;
      })()`,
    });
    if (hasDel.data) {
      await exec('click', { tabId: TAB_ID, target: '[data-ag-v="del"]' });
      await sleep(800);
    }

    // Upload new crisp 5:6 (2000x2400) image
    const hasFile = await exec('eval', {
      tabId: TAB_ID,
      code: `(() => {
        const f = [...document.querySelectorAll('input[type=file]')].find(e => (e.accept||'').includes('image')) || [...document.querySelectorAll('input[type=file]')].pop();
        if (f) { f.setAttribute('data-ag-v', 'file'); return true; }
        return false;
      })()`,
    });
    console.log(`${c.name} file input:`, hasFile.data);
    if (hasFile.data) {
      await exec('upload', { tabId: TAB_ID, selector: '[data-ag-v="file"]', filePath: `${ASSETS}\\${c.img}` });
      await sleep(2500);
      // Confirm VK crop dialog ("Сохранить изменения")
      const cropBtn = await exec('eval', {
        tabId: TAB_ID,
        code: `(() => {
          const b = [...document.querySelectorAll('button')].find(e => e.getBoundingClientRect().height > 20 && /Сохранить изменения|Сохранить и продолжить/i.test(e.innerText?.trim()));
          if (b) { b.setAttribute('data-ag-v', 'crop'); return b.innerText.trim(); }
          return null;
        })()`,
      });
      console.log(`${c.name} crop:`, cropBtn.data);
      if (cropBtn.data) {
        await exec('click', { tabId: TAB_ID, target: '[data-ag-v="crop"]' });
        await sleep(1600);
      }
    }

    // Optionally update title & desc (for multi-platform card #2)
    if (c.newTitle) {
      await exec('eval', {
        tabId: TAB_ID,
        code: `(() => {
          const titleInp = [...document.querySelectorAll('input[type=text]')].find(i => i.getBoundingClientRect().width > 300 && i.getBoundingClientRect().x > 300 && i.getBoundingClientRect().y > 300 && i.getBoundingClientRect().y < 540);
          if (titleInp) titleInp.setAttribute('data-ag-v', 'title');
          const ta = document.querySelector("textarea[placeholder*='Расскажите']") || [...document.querySelectorAll('textarea')].find(t => t.getBoundingClientRect().y > 300);
          if (ta) ta.setAttribute('data-ag-v', 'desc');
        })()`,
      });
      await exec('type', { tabId: TAB_ID, target: '[data-ag-v="title"]', text: c.newTitle, clear: true });
      await sleep(250);
      await exec('type', { tabId: TAB_ID, target: '[data-ag-v="desc"]', text: c.newDesc, clear: true });
      await sleep(250);
    }

    // Save service
    const saveBtn = await exec('eval', {
      tabId: TAB_ID,
      code: `(() => {
        const b = [...document.querySelectorAll('button')].filter(e => e.getBoundingClientRect().height > 25 && /Сохранить/i.test(e.innerText?.trim())).pop();
        if (b) { b.scrollIntoView({ block: 'center' }); b.setAttribute('data-ag-v', 'save'); return b.innerText.trim(); }
        return null;
      })()`,
    });
    if (saveBtn.data) {
      await sleep(200);
      await exec('click', { tabId: TAB_ID, target: '[data-ag-v="save"]' });
      await sleep(2600);
    }
    console.log('Upgraded service:', c.name);
  }
}

main().catch(console.error);

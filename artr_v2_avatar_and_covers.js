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

async function main() {
  await exec('focus', { tabId: TAB_ID });

  // 1. Upload Avatar on https://vk.ru/artrhub
  await exec('navigate', { tabId: TAB_ID, url: 'https://vk.ru/artrhub' });
  await sleep(2200);
  await exec('eval', {
    tabId: TAB_ID,
    code: `(() => { const img = [...document.querySelectorAll('img')].find(i => i.getBoundingClientRect().width === 96 && i.getBoundingClientRect().x > 200); if (img) img.setAttribute('data-ag-ava', '1'); })()`,
  });
  await exec('click', { tabId: TAB_ID, target: '[data-ag-ava="1"]' });
  await sleep(800);

  const hasEditAva = await exec('eval', {
    tabId: TAB_ID,
    code: `(() => {
      const b = [...document.querySelectorAll('[role=button], div, a')].find(e => e.innerText?.trim() === 'Изменить фото' && e.getBoundingClientRect().height > 15 && e.getBoundingClientRect().height < 60);
      if (b) { b.setAttribute('data-ag-ava', 'edit'); return true; }
      return false;
    })()`,
  });
  if (hasEditAva.data) {
    await exec('click', { tabId: TAB_ID, target: '[data-ag-ava="edit"]' });
    await sleep(1200);
  }

  const avaFile = await exec('eval', {
    tabId: TAB_ID,
    code: `(() => {
      const f = [...document.querySelectorAll('input[type=file]')].pop();
      if (f) { f.setAttribute('data-ag-ava', 'file'); return true; }
      return false;
    })()`,
  });
  console.log('Avatar file input:', avaFile.data);
  if (avaFile.data) {
    await exec('upload', { tabId: TAB_ID, selector: '[data-ag-ava="file"]', filePath: `${ASSETS}\\avatar_v2.png` });
    await sleep(2500);
    // Step 1 crop confirm ("Сохранить и продолжить")
    const step1 = await exec('eval', {
      tabId: TAB_ID,
      code: `(() => {
        const b = [...document.querySelectorAll('button')].find(e => e.getBoundingClientRect().height > 20 && /Сохранить и продолжить/i.test(e.innerText?.trim()));
        if (b) { b.setAttribute('data-ag-ava', 'c1'); return b.innerText.trim(); }
        return null;
      })()`,
    });
    console.log('Avatar step 1 btn:', step1.data);
    if (step1.data) {
      await exec('click', { tabId: TAB_ID, target: '[data-ag-ava="c1"]' });
      await sleep(1600);
    }
    // Step 2 miniature confirm ("Сохранить изменения" / "Сохранить")
    const step2 = await exec('eval', {
      tabId: TAB_ID,
      code: `(() => {
        const b = [...document.querySelectorAll('button')].filter(e => e.getBoundingClientRect().height > 20 && /Сохранить/i.test(e.innerText?.trim())).pop();
        if (b) { b.setAttribute('data-ag-ava', 'c2'); return b.innerText.trim(); }
        return null;
      })()`,
    });
    console.log('Avatar step 2 btn:', step2.data);
    if (step2.data) {
      await exec('click', { tabId: TAB_ID, target: '[data-ag-ava="c2"]' });
      await sleep(2200);
    }
  }

  // 2. Upload updated PC & Mobile covers on ?act=edit
  await exec('navigate', { tabId: TAB_ID, url: 'https://vk.ru/artrhub?act=edit' });
  await sleep(2200);
  await exec('eval', {
    tabId: TAB_ID,
    code: `(() => {
      const a = [...document.querySelectorAll('a, button')].find(e => e.innerText?.trim() === 'Управление' && e.getBoundingClientRect().x > 400 && e.getBoundingClientRect().x < 750);
      if (a) a.setAttribute('data-ag-cov', 'open');
    })()`,
  });
  await exec('click', { tabId: TAB_ID, target: '[data-ag-cov="open"]' });
  await sleep(2200);

  await exec('eval', {
    tabId: TAB_ID,
    code: `(() => {
      const f = [...document.querySelectorAll('input[type="file"]')][0];
      if (f) f.setAttribute('data-ag-covpc', '1');
    })()`,
  });
  await exec('upload', { tabId: TAB_ID, selector: '[data-ag-covpc="1"]', filePath: `${ASSETS}\\cover_pc_v2.png` });
  await sleep(2500);
  const pcCrop = await exec('eval', {
    tabId: TAB_ID,
    code: `(() => {
      const b = [...document.querySelectorAll('button')].find(x => x.getBoundingClientRect().height > 20 && /Сохранить и продолжить|Установить|Применить/i.test(x.innerText.trim()));
      if (b) { b.click(); return b.innerText.trim(); }
      return null;
    })()`,
  });
  console.log('PC v2 crop:', pcCrop.data);
  await sleep(2000);

  await exec('eval', {
    tabId: TAB_ID,
    code: `(() => {
      const f = [...document.querySelectorAll('input[type="file"]')].find(i => (i.accept||'').includes('video')) || [...document.querySelectorAll('input[type="file"]')][1];
      if (f) f.setAttribute('data-ag-covmob', '1');
    })()`,
  });
  await exec('upload', { tabId: TAB_ID, selector: '[data-ag-covmob="1"]', filePath: `${ASSETS}\\cover_mobile_v2.png` });
  await sleep(2500);
  console.log('Uploaded v2 avatar + covers!');
}

main().catch(console.error);

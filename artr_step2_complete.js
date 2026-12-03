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

async function clickRightLink(text) {
  const pos = await exec('eval', {
    tabId: TAB_ID,
    code: `(() => {
      const a = [...document.querySelectorAll('a')].find(e => e.innerText?.trim() === ${JSON.stringify(text)} && e.getBoundingClientRect().x > 750 && e.getBoundingClientRect().height > 20);
      if (!a) return null;
      a.scrollIntoView({ block: 'center' });
      const r = a.getBoundingClientRect();
      return { x: Math.round(r.x + r.width / 2), y: Math.round(r.y + r.height / 2) };
    })()`,
  });
  if (!pos.data) return false;
  await sleep(200);
  await exec('click', { tabId: TAB_ID, x: pos.data.x, y: pos.data.y });
  await sleep(2800);
  return true;
}

async function waitForSelector(selector, timeout = 5000) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    const res = await exec('eval', { tabId: TAB_ID, code: `document.querySelectorAll(${JSON.stringify(selector)}).length` });
    if (res.data > 0) return res.data;
    await sleep(400);
  }
  return 0;
}

async function main() {
  await exec('focus', { tabId: TAB_ID });

  // 1. Open Разделы and wait for .idd_wrap
  await clickRightLink('Разделы');
  const cnt = await waitForSelector('.idd_wrap', 6000);
  console.log('Sections .idd_wrap count:', cnt);

  if (cnt > 0) {
    const wraps = await exec('eval', {
      tabId: TAB_ID,
      code: `[...document.querySelectorAll('.idd_wrap')].map(w => ({ id: w.id, text: w.querySelector('.idd_selected_value')?.innerText?.trim() }))`,
    });
    console.log('Wraps:', wraps.data);
    const uslWrap = (wraps.data || []).find(w => /service|uslug/i.test(w.id)) || (wraps.data || []).filter(w => w.text === 'Отключены').pop();
    if (uslWrap && uslWrap.text === 'Отключены') {
      const pos = await exec('eval', {
        tabId: TAB_ID,
        code: `(() => {
          const el = document.querySelector(${JSON.stringify('#' + uslWrap.id + ' .idd_selected_value')});
          el.scrollIntoView({ block: 'center' });
          const r = el.getBoundingClientRect();
          return { x: Math.round(r.x + r.width / 2), y: Math.round(r.y + r.height / 2) };
        })()`,
      });
      await sleep(250);
      await exec('click', { tabId: TAB_ID, x: pos.data.x, y: pos.data.y });
      await sleep(600);
      const optPos = await exec('eval', {
        tabId: TAB_ID,
        code: `(() => {
          const list = [...document.querySelectorAll('.idd_item')].filter(e => e.getBoundingClientRect().height > 0);
          const pick = list.find(e => /Базов|Включ/i.test(e.innerText.trim()));
          if (!pick) return { opts: list.map(e => e.innerText.trim()) };
          const r = pick.getBoundingClientRect();
          return { text: pick.innerText.trim(), x: Math.round(r.x + 20), y: Math.round(r.y + r.height / 2) };
        })()`,
      });
      console.log('Услуги opt:', optPos.data);
      if (optPos.data?.x) {
        await exec('click', { tabId: TAB_ID, x: optPos.data.x, y: optPos.data.y });
        await sleep(600);
      }
      // Save
      const savePos = await exec('eval', {
        tabId: TAB_ID,
        code: `(() => {
          const b = [...document.querySelectorAll('button')].find(x => x.innerText.trim() === 'Сохранить' && x.getBoundingClientRect().height > 0);
          if (!b) return null;
          b.scrollIntoView({ block: 'center' });
          const r = b.getBoundingClientRect();
          return { x: Math.round(r.x + r.width / 2), y: Math.round(r.y + r.height / 2) };
        })()`,
      });
      if (savePos.data) {
        await sleep(250);
        await exec('click', { tabId: TAB_ID, x: savePos.data.x, y: savePos.data.y });
        await sleep(2200);
      }
    }
  }

  // Verify Услуги enabled
  await clickRightLink('Разделы');
  await waitForSelector('.idd_wrap', 5000);
  const v = await exec('eval', {
    tabId: TAB_ID,
    code: `[...document.querySelectorAll('.idd_wrap')].slice(-3).map(w => ({ id: w.id, text: w.querySelector('.idd_selected_value')?.innerText?.trim() }))`,
  });
  console.log('Verified last 3 wraps:', v.data);

  // 2. Приоритетный блок -> Услуги
  await clickRightLink('Приоритетный блок');
  const prioSet = await exec('eval', {
    tabId: TAB_ID,
    code: `(() => {
      const opt = [...document.querySelectorAll('label, div, span, [role="radio"]')].find(e => e.innerText?.trim() === 'Услуги' && e.getBoundingClientRect().x < 750 && e.getBoundingClientRect().height > 15 && e.getBoundingClientRect().height < 60);
      if (!opt) return { ok: false };
      opt.scrollIntoView({ block: 'center' });
      const r = opt.getBoundingClientRect();
      return { ok: true, x: Math.round(r.x + 25), y: Math.round(r.y + r.height / 2) };
    })()`,
  });
  console.log('Prio Услуги target:', prioSet.data);
  if (prioSet.data?.ok) {
    await sleep(200);
    await exec('click', { tabId: TAB_ID, x: prioSet.data.x, y: prioSet.data.y });
    await sleep(800);
    const savePrio = await exec('eval', {
      tabId: TAB_ID,
      code: `(() => {
        const b = [...document.querySelectorAll('button')].find(x => x.innerText.trim() === 'Сохранить' && x.getBoundingClientRect().height > 0);
        if (!b) return null;
        const r = b.getBoundingClientRect();
        return { x: Math.round(r.x + r.width / 2), y: Math.round(r.y + r.height / 2) };
      })()`,
    });
    if (savePrio.data) {
      await exec('click', { tabId: TAB_ID, x: savePrio.data.x, y: savePrio.data.y });
      await sleep(1500);
    }
  }

  // 3. Inspect Сообщения page
  await clickRightLink('Сообщения');
  const msgText = await exec('eval', {
    tabId: TAB_ID,
    code: `document.body.innerText.slice(300, 1800)`,
  });
  console.log('Сообщения settings:\n', msgText.data);
}

main().catch(console.error);

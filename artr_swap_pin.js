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
  await sleep(3000);

  // 1. Check first Действия button -> Открепить
  await exec('eval', {
    tabId: TAB_ID,
    code: `(() => {
      const btns = [...document.querySelectorAll('button')].filter(b => b.innerText?.trim() === 'Действия');
      if (btns[0]) { btns[0].scrollIntoView({ block: 'center' }); btns[0].setAttribute('data-ag-sw', 'b0'); }
    })()`,
  });
  await sleep(300);
  await exec('click', { tabId: TAB_ID, target: '[data-ag-sw="b0"]' });
  await sleep(800);
  const unpin = await exec('eval', {
    tabId: TAB_ID,
    code: `(() => {
      const u = [...document.querySelectorAll('[role=menuitem], [role=button], div, a, button')].find(e => e.getBoundingClientRect().height > 15 && e.getBoundingClientRect().height < 60 && e.innerText?.trim() === 'Открепить');
      if (u) { u.setAttribute('data-ag-sw', 'unpin'); return true; }
      return false;
    })()`,
  });
  console.log('Unpin 1st post:', unpin.data);
  if (unpin.data) {
    await exec('click', { tabId: TAB_ID, target: '[data-ag-sw="unpin"]' });
    await sleep(1800);
  }

  // 2. Reload and pin "ARTR — добро пожаловать!" (find the post containing that text and take its Действия button!)
  await exec('navigate', { tabId: TAB_ID, url: 'https://vk.ru/artrhub' });
  await sleep(3000);
  const targetPin = await exec('eval', {
    tabId: TAB_ID,
    code: `(() => {
      const el = [...document.querySelectorAll('div, span')].find(e => (e.innerText||'').includes('ARTR — добро пожаловать!'));
      if (!el) return { found: false };
      let box = el.parentElement;
      for (let i = 0; i < 10 && box; i++) {
        const b = [...box.querySelectorAll('button')].find(btn => btn.innerText?.trim() === 'Действия');
        if (b) { b.scrollIntoView({ block: 'center' }); b.setAttribute('data-ag-sw', 'wbtn'); return { found: true, lvl: i }; }
        box = box.parentElement;
      }
      return { found: false, noBtn: true };
    })()`,
  });
  console.log('Welcome Действия button:', targetPin.data);
  if (targetPin.data?.found) {
    await sleep(300);
    await exec('click', { tabId: TAB_ID, target: '[data-ag-sw="wbtn"]' });
    await sleep(800);
    const pinOpt = await exec('eval', {
      tabId: TAB_ID,
      code: `(() => {
        const p = [...document.querySelectorAll('[role=menuitem], [role=button], div, a, button')].find(e => e.getBoundingClientRect().height > 15 && e.getBoundingClientRect().height < 60 && e.innerText?.trim() === 'Закрепить');
        if (p) { p.setAttribute('data-ag-sw', 'pin'); return true; }
        return false;
      })()`,
    });
    console.log('Pin welcome option:', pinOpt.data);
    if (pinOpt.data) {
      await exec('click', { tabId: TAB_ID, target: '[data-ag-sw="pin"]' });
      await sleep(1800);
    }
  }

  // Reload top and take verification screenshot
  await exec('navigate', { tabId: TAB_ID, url: 'https://vk.ru/artrhub' });
  await sleep(3200);
  await exec('scroll', { tabId: TAB_ID, y: 780 });
  await sleep(600);
}

main().catch(console.error);

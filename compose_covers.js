const fs = require('fs');
const http = require('http');

const pcBgB64 = fs
  .readFileSync('C:/Users/workflow/.gemini/antigravity/brain/1e148c6d-c0f4-4abe-956f-93b3da36f1b0/nitka_vk_header_bg_1796130864815.jpg')
  .toString('base64');
const mobBgB64 = fs
  .readFileSync('C:/Users/workflow/.gemini/antigravity/brain/1e148c6d-c0f4-4abe-956f-93b3da36f1b0/nitka_vk_mobile_cover_bg_1796130918291.jpg')
  .toString('base64');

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

function makePcOverlaySvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="3840" height="1536" viewBox="0 0 1920 768">
    <defs>
      <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#F5E2AF"/>
        <stop offset="50%" stop-color="#C9A96E"/>
        <stop offset="100%" stop-color="#9A7840"/>
      </linearGradient>
      <radialGradient id="scrim" cx="50%" cy="50%" r="48%">
        <stop offset="0%" stop-color="#0B0B0E" stop-opacity="0.70"/>
        <stop offset="100%" stop-color="#0B0B0E" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="1920" height="768" fill="url(#scrim)"/>
    <!-- Зона Телефон (верхняя полоса y: 0..145) -->
    <text x="960" y="92" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="24" font-weight="600" letter-spacing="7" fill="#C9A96E">ЧПУ VELLES • 4 ПРОФ. МАШИНЫ • +7 (900) 133-52-22</text>
    <!-- Зона Компьютер (ниже y: 150) -->
    <text x="960" y="232" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="25" font-weight="600" letter-spacing="9" fill="#C9A96E">МАТВЕЕВ КУРГАН • АТЕЛЬЕ ПОЛНОГО ЦИКЛА</text>
    <text x="960" y="362" text-anchor="middle" font-family="Georgia, serif" font-size="140" font-weight="bold" letter-spacing="28" fill="#F5F0E6">НИТКА</text>
    <text x="960" y="426" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="30" letter-spacing="4" fill="#E5DFD3">ОТ ВЫКРОЙКИ ДО ГОТОВОГО ИЗДЕЛИЯ И ВЫШИВКИ</text>
    <g transform="translate(960, 514)" font-family="Segoe UI, Arial, sans-serif" font-size="23" font-weight="600" fill="#F5F0E6">
      <rect x="-560" y="-30" width="250" height="54" rx="27" fill="#121217" fill-opacity="0.90" stroke="url(#gold)" stroke-width="2"/>
      <text x="-435" y="5" text-anchor="middle">СПЕЦОДЕЖДА</text>
      <rect x="-275" y="-30" width="235" height="54" rx="27" fill="#121217" fill-opacity="0.90" stroke="url(#gold)" stroke-width="2"/>
      <text x="-157" y="5" text-anchor="middle">ШЕВРОНЫ ЧПУ</text>
      <rect x="-5" y="-30" width="265" height="54" rx="27" fill="#121217" fill-opacity="0.90" stroke="url(#gold)" stroke-width="2"/>
      <text x="127" y="5" text-anchor="middle">ПОШИВ НА ЗАКАЗ</text>
      <rect x="295" y="-30" width="235" height="54" rx="27" fill="#121217" fill-opacity="0.90" stroke="url(#gold)" stroke-width="2"/>
      <text x="412" y="5" text-anchor="middle">РЕМОНТ ОДЕЖДЫ</text>
    </g>
    <text x="960" y="612" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="23" letter-spacing="3" fill="#E6C78B">ул. Южная, 30Б (2 эт.) • Ежедневно 8:00–16:00 • +7 (900) 133-52-22</text>
  </svg>`;
}

function makeMobOverlaySvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="2160" height="3840" viewBox="0 0 1080 1920">
    <defs>
      <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#F5E2AF"/>
        <stop offset="50%" stop-color="#C9A96E"/>
        <stop offset="100%" stop-color="#9A7840"/>
      </linearGradient>
      <radialGradient id="scrimM" cx="50%" cy="48%" r="45%">
        <stop offset="0%" stop-color="#0B0B0E" stop-opacity="0.70"/>
        <stop offset="100%" stop-color="#0B0B0E" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="1080" height="1920" fill="url(#scrimM)"/>
    <text x="540" y="520" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="28" font-weight="600" letter-spacing="8" fill="#C9A96E">МАТВЕЕВ КУРГАН</text>
    <text x="540" y="655" text-anchor="middle" font-family="Georgia, serif" font-size="140" font-weight="bold" letter-spacing="22" fill="#F5F0E6">НИТКА</text>
    <text x="540" y="725" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="32" letter-spacing="4" fill="#E5DFD3">АТЕЛЬЕ • ПОШИВ • ЧПУ VELLES</text>
    <line x1="280" y1="780" x2="800" y2="780" stroke="url(#gold)" stroke-width="2" opacity="0.75"/>
    <g transform="translate(540, 890)" font-family="Segoe UI, Arial, sans-serif" font-size="34" font-weight="600" fill="#F5F0E6">
      <rect x="-320" y="-42" width="640" height="72" rx="36" fill="#121217" fill-opacity="0.90" stroke="url(#gold)" stroke-width="2"/>
      <text x="0" y="6" text-anchor="middle">Спецодежда и форма</text>
      <rect x="-320" y="56" width="640" height="72" rx="36" fill="#121217" fill-opacity="0.90" stroke="url(#gold)" stroke-width="2"/>
      <text x="0" y="104" text-anchor="middle">Шевроны и вышивка от 1 шт.</text>
      <rect x="-320" y="154" width="640" height="72" rx="36" fill="#121217" fill-opacity="0.90" stroke="url(#gold)" stroke-width="2"/>
      <text x="0" y="202" text-anchor="middle">Индивидуальный пошив и ремонт</text>
    </g>
    <text x="540" y="1235" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="28" fill="#E6C78B">ул. Южная, 30Б, 2 эт. • 8:00–16:00</text>
  </svg>`;
}

async function compose(tabId, bgB64, overlaySvg, w, h, outFile) {
  const code = `(() => new Promise((resolve, reject) => {
    const bg = new Image();
    bg.onload = () => {
      const ov = new Image();
      ov.onload = () => {
        const c = document.createElement('canvas');
        c.width = ${w}; c.height = ${h};
        const ctx = c.getContext('2d');
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.filter = 'contrast(1.08) brightness(1.04)';
        const scale = Math.max(${w} / bg.width, ${h} / bg.height);
        const dw = bg.width * scale, dh = bg.height * scale;
        ctx.drawImage(bg, (${w} - dw) / 2, (${h} - dh) / 2, dw, dh);
        ctx.filter = 'none';
        ctx.drawImage(ov, 0, 0, ${w}, ${h});
        resolve(c.toDataURL('image/jpeg', 0.96));
      };
      ov.onerror = () => reject('ov err');
      ov.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(${JSON.stringify(overlaySvg)});
    };
    bg.onerror = () => reject('bg err');
    bg.src = 'data:image/jpeg;base64,' + ${JSON.stringify(bgB64)};
  }))()`;

  const res = await exec('eval', { tabId, code });
  if (!res.ok || !res.data) throw new Error(res.error || 'compose failed');
  const b64 = res.data.replace(/^data:image\/jpeg;base64,/, '');
  const outPath = `C:/Users/workflow/.gemini/antigravity/scratch/nitka_vk_research/assets/${outFile}`;
  fs.writeFileSync(outPath, Buffer.from(b64, 'base64'));
  console.log('Composed 2x:', outFile, `${w}x${h}`, Math.round(fs.statSync(outPath).size / 1024) + 'KB');
}

async function main() {
  const tab = await exec('open', { url: 'about:blank' });
  const tabId = tab.data.id;
  await new Promise(r => setTimeout(r, 600));
  await compose(tabId, pcBgB64, makePcOverlaySvg(), 3840, 1536, 'cover_pc_hd.jpg');
  await compose(tabId, mobBgB64, makeMobOverlaySvg(), 2160, 3840, 'cover_mobile_hd.jpg');
  await exec('eval', { tabId, code: 'window.close()' });
  // Remove 1x covers so no duplicates remain
  try { fs.unlinkSync('C:/Users/workflow/.gemini/antigravity/scratch/nitka_vk_research/assets/cover_pc.png'); } catch {}
  try { fs.unlinkSync('C:/Users/workflow/.gemini/antigravity/scratch/nitka_vk_research/assets/cover_mobile.png'); } catch {}
  console.log('2X HD COVERS READY!');
}
main().catch(console.error);

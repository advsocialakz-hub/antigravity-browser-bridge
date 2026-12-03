const fs = require('fs');
const path = require('path');
const http = require('http');

const OUT_DIR = 'C:\\Users\\workflow\\.gemini\\antigravity\\scratch\\antigravity-browser-bridge\\artr_assets_v2';
if (!fs.existsSync(OUT_DIR)) fs.mkdirSync(OUT_DIR, { recursive: true });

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

const DEFS = `
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#09090D"/>
      <stop offset="50%" stop-color="#14141C"/>
      <stop offset="100%" stop-color="#07070A"/>
    </linearGradient>
    <radialGradient id="glow" cx="50%" cy="42%" r="52%">
      <stop offset="0%" stop-color="#FF2E2E" stop-opacity="0.25"/>
      <stop offset="100%" stop-color="#09090D" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="redGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#FF4747"/>
      <stop offset="100%" stop-color="#CC1B1B"/>
    </linearGradient>
    <pattern id="grid" width="56" height="56" patternUnits="userSpaceOnUse">
      <path d="M 56 0 L 0 0 0 56" fill="none" stroke="#FFFFFF" stroke-width="1" opacity="0.045"/>
    </pattern>
  </defs>
`;

const ICONS = {
  avito: `<rect x="-44" y="-32" width="88" height="64" rx="12" fill="none" stroke="#FFFFFF" stroke-width="6"/><circle cx="-14" cy="-6" r="13" fill="#FF3B3B"/><circle cx="18" cy="-12" r="8" fill="#FFFFFF"/><circle cx="18" cy="11" r="10" fill="#FF3B3B"/><line x1="-26" y1="21" x2="26" y2="21" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round"/>`,
  channels: `<rect x="-46" y="-34" width="92" height="68" rx="12" fill="none" stroke="#FFFFFF" stroke-width="6"/><rect x="-32" y="-20" width="64" height="18" rx="5" fill="#FF3B3B"/><rect x="-32" y="6" width="28" height="16" rx="4" fill="none" stroke="#FFFFFF" stroke-width="4.5"/><rect x="4" y="6" width="28" height="16" rx="4" fill="none" stroke="#FF3B3B" stroke-width="4.5"/>`,
  design: `<rect x="-36" y="-42" width="54" height="72" rx="10" fill="#14141C" stroke="#FFFFFF" stroke-width="5.5"/><rect x="-14" y="-26" width="54" height="72" rx="10" fill="#14141C" stroke="#FF3B3B" stroke-width="6"/><line x1="0" y1="-6" x2="26" y2="-6" stroke="#FFFFFF" stroke-width="5.5" stroke-linecap="round"/><line x1="0" y1="12" x2="20" y2="12" stroke="#FF3B3B" stroke-width="5.5" stroke-linecap="round"/>`,
  bot: `<rect x="-40" y="-26" width="80" height="58" rx="16" fill="none" stroke="#FFFFFF" stroke-width="6"/><line x1="0" y1="-26" x2="0" y2="-44" stroke="#FF3B3B" stroke-width="6"/><circle cx="0" cy="-46" r="6" fill="#FF3B3B"/><circle cx="-16" cy="-1" r="8" fill="#FF3B3B"/><circle cx="16" cy="-1" r="8" fill="#FF3B3B"/><path d="M-16,18 Q0,27 16,18" fill="none" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round"/>`,
};

// 2000x2000 square (matches VK default 1:1 crop!) with all content inside x:140..860 (fits 5:6 vertical grid crop!) and y:90..910!
function makeSafeCard(iconKey, line1, line2, sub, badge) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1000" viewBox="0 0 1000 1000">
    ${DEFS}
    <rect width="1000" height="1000" fill="url(#bg)"/>
    <rect width="1000" height="1000" fill="url(#grid)"/>
    <rect width="1000" height="1000" fill="url(#glow)"/>

    <!-- Inner safe frame strictly inside 5:6 width (x:120..880) and 1:1 height (y:55..945) -->
    <rect x="122" y="56" width="756" height="888" rx="34" fill="#0F0F16" fill-opacity="0.72" stroke="#FFFFFF" stroke-opacity="0.16" stroke-width="2.5"/>
    <path d="M122,136 L122,90 Q122,56 156,56 L210,56" fill="none" stroke="#FF3B3B" stroke-width="6"/>
    <path d="M878,864 L878,910 Q878,944 844,944 L790,944" fill="none" stroke="#FF3B3B" stroke-width="6"/>

    <!-- Top brand comfortably inside safe zone -->
    <text x="500" y="138" text-anchor="middle" font-family="Arial Black, Impact, sans-serif" font-size="40" font-weight="900" letter-spacing="7" fill="#FFFFFF">AR<tspan fill="#FF3B3B">TR</tspan></text>

    <!-- Icon circle -->
    <circle cx="500" cy="332" r="136" fill="#15151F" stroke="#FF3B3B" stroke-width="5.5"/>
    <circle cx="500" cy="332" r="116" fill="none" stroke="#FFFFFF" stroke-opacity="0.22" stroke-width="2" stroke-dasharray="10 8"/>
    <g transform="translate(500, 332) scale(1.72)">
      ${ICONS[iconKey]}
    </g>

    <!-- Bold legible title & subtitle -->
    <text x="500" y="576" text-anchor="middle" font-family="Arial Black, Impact, Segoe UI, sans-serif" font-size="72" font-weight="900" fill="#FFFFFF">${line1}</text>
    <text x="500" y="652" text-anchor="middle" font-family="Arial Black, Impact, Segoe UI, sans-serif" font-size="72" font-weight="900" fill="#FF3B3B">${line2}</text>
    <text x="500" y="726" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="36" font-weight="700" fill="#DCDCE8">${sub}</text>

    <!-- Bottom pill safely inside x:180..820, y:780..872 -->
    <rect x="190" y="782" width="620" height="88" rx="44" fill="url(#redGrad)"/>
    <text x="500" y="839" text-anchor="middle" font-family="Arial Black, Segoe UI, sans-serif" font-size="40" font-weight="900" letter-spacing="2" fill="#FFFFFF">${badge}</text>
  </svg>`;
}

const JOBS = [
  { file: 'service_v3_1_avito.png', w: 2000, h: 2000, svg: makeSafeCard('avito', 'АВИТО', 'ПОД КЛЮЧ', 'Обложки + SEO', 'ОТ 500 ₽') },
  { file: 'service_v3_2_channels.png', w: 2000, h: 2000, svg: makeSafeCard('channels', 'УПАКОВКА', 'КАНАЛОВ', 'ВК • TG • MAX • др.', 'ОТ 2 500 ₽') },
  { file: 'service_v3_3_design.png', w: 2000, h: 2000, svg: makeSafeCard('design', 'ДИЗАЙН', 'КАРТОЧЕК', 'Инфографика • Посты', 'ОТ 350 ₽') },
  { file: 'service_v3_4_bot.png', w: 2000, h: 2000, svg: makeSafeCard('bot', 'ИИ-БОТЫ', 'ДЛЯ ЧАТОВ', 'Автоответы 24/7', 'ОТ 1 500 ₽') },
];

async function main() {
  const tab = await exec('open', { url: 'about:blank' });
  const tabId = tab.data.id;
  await new Promise(r => setTimeout(r, 800));

  for (const job of JOBS) {
    const code = `(() => new Promise((resolve, reject) => {
      const svg = ${JSON.stringify(job.svg)};
      const img = new Image();
      img.onload = () => {
        const c = document.createElement('canvas');
        c.width = ${job.w};
        c.height = ${job.h};
        const ctx = c.getContext('2d');
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, ${job.w}, ${job.h});
        resolve(c.toDataURL('image/png'));
      };
      img.onerror = () => reject('SVG load error');
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    }))()`;

    const res = await exec('eval', { tabId, code });
    if (!res.ok || !res.data) throw new Error(`Failed ${job.file}: ${res.error}`);
    const b64 = res.data.replace(/^data:image\/png;base64,/, '');
    fs.writeFileSync(path.join(OUT_DIR, job.file), Buffer.from(b64, 'base64'));
    console.log('Saved:', job.file, `(${job.w}x${job.h})`);
  }

  await exec('eval', { tabId, code: 'window.close()' });
  console.log('ALL V3 SAFE-ZONE CARDS READY!');
}

main().catch(err => { console.error(err); process.exit(1); });

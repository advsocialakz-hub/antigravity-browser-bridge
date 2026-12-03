const fs = require('fs');
const path = require('path');
const http = require('http');

const OUT_DIR = 'C:\\Users\\workflow\\.gemini\\antigravity\\scratch\\antigravity-browser-bridge\\artr_assets';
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
      <stop offset="0%" stop-color="#09090C"/>
      <stop offset="50%" stop-color="#13131A"/>
      <stop offset="100%" stop-color="#08080A"/>
    </linearGradient>
    <radialGradient id="redGlow" cx="50%" cy="45%" r="58%">
      <stop offset="0%" stop-color="#E62B2B" stop-opacity="0.22"/>
      <stop offset="65%" stop-color="#E62B2B" stop-opacity="0.04"/>
      <stop offset="100%" stop-color="#09090C" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="redGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#FF4747"/>
      <stop offset="100%" stop-color="#C81E1E"/>
    </linearGradient>
    <pattern id="grid" width="64" height="64" patternUnits="userSpaceOnUse">
      <path d="M 64 0 L 0 0 0 64" fill="none" stroke="#FFFFFF" stroke-width="1" opacity="0.04"/>
    </pattern>
  </defs>
`;

const ICONS = {
  services: `<rect x="-38" y="-38" width="32" height="32" rx="6" fill="none" stroke="#FFFFFF" stroke-width="4.5"/><rect x="6" y="-38" width="32" height="32" rx="6" fill="none" stroke="#FF4747" stroke-width="4.5"/><rect x="-38" y="6" width="32" height="32" rx="6" fill="none" stroke="#FF4747" stroke-width="4.5"/><rect x="6" y="6" width="32" height="32" rx="6" fill="none" stroke="#FFFFFF" stroke-width="4.5"/>`,
  portfolio: `<rect x="-44" y="-32" width="88" height="64" rx="8" fill="none" stroke="#FFFFFF" stroke-width="4.5"/><circle cx="-18" cy="-8" r="9" fill="none" stroke="#FF4747" stroke-width="4"/><path d="M-38,24 L-12,0 L8,16 L24,-4 L40,24" fill="none" stroke="#FF4747" stroke-width="4.5" stroke-linejoin="round"/>`,
  audit: `<circle cx="-8" cy="-8" r="30" fill="none" stroke="#FFFFFF" stroke-width="4.5"/><line x1="14" y1="14" x2="40" y2="40" stroke="#FF4747" stroke-width="6" stroke-linecap="round"/><path d="M-20,-8 L-10,2 L6,-18" fill="none" stroke="#FF4747" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>`,
  chat: `<path d="M-44,-30 L44,-30 C48,-30 50,-28 50,-24 L50,18 C50,22 48,24 44,24 L-6,24 L-30,42 L-30,24 L-44,24 C-48,24 -50,22 -50,18 L-50,-24 C-50,-28 -48,-30 -44,-30 Z" fill="none" stroke="#FFFFFF" stroke-width="4.5" stroke-linejoin="round"/><line x1="-26" y1="-6" x2="26" y2="-6" stroke="#FF4747" stroke-width="4.5" stroke-linecap="round"/><line x1="-26" y1="8" x2="10" y2="8" stroke="#FF4747" stroke-width="4.5" stroke-linecap="round"/>`,
  avito: `<rect x="-44" y="-32" width="88" height="64" rx="10" fill="none" stroke="#FFFFFF" stroke-width="4.5"/><circle cx="-14" cy="-6" r="12" fill="#FF4747"/><circle cx="18" cy="-12" r="7" fill="#FFFFFF"/><circle cx="18" cy="10" r="9" fill="#FF4747"/><line x1="-26" y1="20" x2="26" y2="20" stroke="#FFFFFF" stroke-width="3.5" stroke-linecap="round"/>`,
  vk: `<rect x="-44" y="-34" width="88" height="68" rx="10" fill="none" stroke="#FFFFFF" stroke-width="4.5"/><rect x="-32" y="-22" width="64" height="18" rx="4" fill="#FF4747" opacity="0.85"/><rect x="-32" y="4" width="28" height="18" rx="4" fill="none" stroke="#FFFFFF" stroke-width="3"/><rect x="4" y="4" width="28" height="18" rx="4" fill="none" stroke="#FF4747" stroke-width="3"/>`,
  cards: `<rect x="-36" y="-42" width="52" height="72" rx="8" fill="#13131A" stroke="#FFFFFF" stroke-width="4"/><rect x="-16" y="-28" width="52" height="72" rx="8" fill="#13131A" stroke="#FF4747" stroke-width="4.5"/><line x1="-2" y1="-8" x2="24" y2="-8" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round"/><line x1="-2" y1="8" x2="20" y2="8" stroke="#FF4747" stroke-width="4" stroke-linecap="round"/>`,
  bot: `<rect x="-38" y="-26" width="76" height="58" rx="14" fill="none" stroke="#FFFFFF" stroke-width="4.5"/><line x1="0" y1="-26" x2="0" y2="-44" stroke="#FF4747" stroke-width="4.5"/><circle cx="0" cy="-46" r="5" fill="#FF4747"/><circle cx="-15" cy="0" r="7" fill="#FF4747"/><circle cx="15" cy="0" r="7" fill="#FF4747"/><path d="M-16,18 Q0,26 16,18" fill="none" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round"/>`,
};

function makeCoverPC() {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="768" viewBox="0 0 1920 768">
    ${DEFS}
    <rect width="1920" height="768" fill="url(#bg)"/>
    <rect width="1920" height="768" fill="url(#grid)"/>
    <rect width="1920" height="768" fill="url(#redGlow)"/>
    <!-- Safe zone frame keeping y:0..145 clean for mobile overlay -->
    <rect x="170" y="158" width="1580" height="480" rx="22" fill="#0F0F15" fill-opacity="0.72" stroke="#FFFFFF" stroke-opacity="0.14" stroke-width="2"/>
    <path d="M170,220 L170,180 Q170,158 192,158 L260,158" fill="none" stroke="#FF4747" stroke-width="4"/>
    <path d="M1750,576 L1750,616 Q1750,638 1728,638 L1660,638" fill="none" stroke="#FF4747" stroke-width="4"/>

    <!-- Top badge -->
    <text x="960" y="218" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="24" font-weight="700" letter-spacing="8" fill="#FF4747">ЦИФРОВАЯ МАСТЕРСКАЯ</text>
    <!-- ARTR wordmark -->
    <text x="960" y="346" text-anchor="middle" font-family="Arial Black, Impact, Segoe UI, sans-serif" font-size="134" font-weight="900" letter-spacing="8" fill="#FFFFFF">AR<tspan fill="#FF3B3B">TR</tspan></text>

    <!-- Subtitle -->
    <text x="960" y="408" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="33" font-weight="600" letter-spacing="3" fill="#EAEAEF">УПАКОВКА ВК  •  АВИТО ПОД КЛЮЧ  •  ИИ-АВТОМАТИЗАЦИЯ</text>

    <!-- 4 pills inside safe width -->
    <g transform="translate(960, 494)" font-family="Segoe UI, Arial, sans-serif" font-size="23" font-weight="700" fill="#FFFFFF">
      <rect x="-590" y="-28" width="275" height="54" rx="27" fill="#181822" stroke="#FF3B3B" stroke-width="2"/>
      <text x="-452" y="7" text-anchor="middle">АВИТО + HD 4:3</text>

      <rect x="-290" y="-28" width="275" height="54" rx="27" fill="#181822" stroke="#FFFFFF" stroke-opacity="0.35" stroke-width="2"/>
      <text x="-152" y="7" text-anchor="middle">ГРУППЫ ВК</text>

      <rect x="10" y="-28" width="275" height="54" rx="27" fill="#181822" stroke="#FFFFFF" stroke-opacity="0.35" stroke-width="2"/>
      <text x="147" y="7" text-anchor="middle">ИНФОГРАФИКА</text>

      <rect x="310" y="-28" width="280" height="54" rx="27" fill="#181822" stroke="#FF3B3B" stroke-width="2"/>
      <text x="450" y="7" text-anchor="middle">БОТЫ И СКРИПТЫ</text>
    </g>

    <text x="960" y="592" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="24" font-weight="600" letter-spacing="2" fill="#B8B8C7">БЕСПЛАТНЫЙ 15-МИНУТНЫЙ РАЗБОР ВАШЕЙ КАРТОЧКИ ИЛИ ГРУППЫ → ПИШИТЕ В ЛС</text>
  </svg>`;
}

function makeCoverMobile() {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">
    ${DEFS}
    <rect width="1080" height="1920" fill="url(#bg)"/>
    <rect width="1080" height="1920" fill="url(#grid)"/>
    <rect width="1080" height="1920" fill="url(#redGlow)"/>
    <rect x="76" y="380" width="928" height="940" rx="28" fill="#0F0F15" fill-opacity="0.78" stroke="#FFFFFF" stroke-opacity="0.16" stroke-width="2.5"/>
    <text x="540" y="490" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="28" font-weight="700" letter-spacing="8" fill="#FF4747">ЦИФРОВАЯ МАСТЕРСКАЯ</text>
    <text x="540" y="635" text-anchor="middle" font-family="Arial Black, Impact, sans-serif" font-size="146" font-weight="900" letter-spacing="10" fill="#FFFFFF">AR<tspan fill="#FF3B3B">TR</tspan></text>
    <text x="540" y="705" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="34" font-weight="600" fill="#EAEAEF">ВК  •  АВИТО  •  ИИ-АВТОМАТИЗАЦИЯ</text>
    <line x1="250" y1="760" x2="830" y2="760" stroke="#FF3B3B" stroke-width="3" opacity="0.7"/>
    <g transform="translate(540, 865)" font-family="Segoe UI, Arial, sans-serif" font-size="34" font-weight="700" fill="#FFFFFF">
      <rect x="-340" y="-42" width="680" height="74" rx="37" fill="#181822" stroke="#FF3B3B" stroke-width="2.5"/>
      <text x="0" y="7" text-anchor="middle">Объявления и HD-обложки Авито</text>
      <rect x="-340" y="56" width="680" height="74" rx="37" fill="#181822" stroke="#FFFFFF" stroke-opacity="0.35" stroke-width="2"/>
      <text x="0" y="105" text-anchor="middle">Упаковка групп ВКонтакте под ключ</text>
      <rect x="-340" y="154" width="680" height="74" rx="37" fill="#181822" stroke="#FF3B3B" stroke-width="2.5"/>
      <text x="0" y="203" text-anchor="middle">Боты и автоответчики для чатов</text>
    </g>
    <text x="540" y="1225" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="28" font-weight="600" fill="#B8B8C7">Напишите в сообщения — сделаем разбор</text>
  </svg>`;
}

function makeMenuTile(iconKey) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="376" height="256" viewBox="0 0 376 256">
    ${DEFS}
    <rect width="376" height="256" fill="url(#bg)"/>
    <rect width="376" height="256" fill="url(#redGlow)"/>
    <circle cx="188" cy="128" r="68" fill="#14141C" stroke="#FF3B3B" stroke-width="3"/>
    <circle cx="188" cy="128" r="57" fill="none" stroke="#FFFFFF" stroke-opacity="0.2" stroke-width="1.5"/>
    <g transform="translate(188, 128) scale(0.9)">
      ${ICONS[iconKey]}
    </g>
  </svg>`;
}

function makeServiceCard(iconKey, title, subtitle, pricePill) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1000" viewBox="0 0 1000 1000">
    ${DEFS}
    <rect width="1000" height="1000" fill="url(#bg)"/>
    <rect width="1000" height="1000" fill="url(#grid)"/>
    <rect width="1000" height="1000" fill="url(#redGlow)"/>
    <rect x="46" y="46" width="908" height="908" rx="34" fill="none" stroke="#FFFFFF" stroke-opacity="0.2" stroke-width="2.5"/>
    <path d="M46,130 L46,80 Q46,46 80,46 L140,46" fill="none" stroke="#FF3B3B" stroke-width="6"/>
    <path d="M954,870 L954,920 Q954,954 920,954 L860,954" fill="none" stroke="#FF3B3B" stroke-width="6"/>

    <text x="500" y="138" text-anchor="middle" font-family="Arial Black, sans-serif" font-size="38" font-weight="900" letter-spacing="8" fill="#FFFFFF">AR<tspan fill="#FF3B3B">TR</tspan></text>

    <circle cx="500" cy="400" r="172" fill="#14141C" stroke="#FF3B3B" stroke-width="4"/>
    <circle cx="500" cy="400" r="152" fill="none" stroke="#FFFFFF" stroke-opacity="0.22" stroke-width="2" stroke-dasharray="10 8"/>
    <g transform="translate(500, 400) scale(2.1)">
      ${ICONS[iconKey]}
    </g>

    <text x="500" y="675" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="56" font-weight="800" fill="#FFFFFF">${title}</text>
    <text x="500" y="742" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="31" font-weight="500" fill="#C4C4D2">${subtitle}</text>

    <rect x="170" y="804" width="660" height="74" rx="37" fill="url(#redGrad)"/>
    <text x="500" y="851" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="29" font-weight="800" letter-spacing="2" fill="#FFFFFF">${pricePill}</text>
  </svg>`;
}

const JOBS = [
  { file: 'cover_pc.png', vw: 1920, vh: 768, w: 3840, h: 1536, svg: makeCoverPC() },
  { file: 'cover_mobile.png', vw: 1080, vh: 1920, w: 2160, h: 3840, svg: makeCoverMobile() },
  { file: 'menu_1_services.png', vw: 376, vh: 256, w: 752, h: 512, svg: makeMenuTile('services') },
  { file: 'menu_2_portfolio.png', vw: 376, vh: 256, w: 752, h: 512, svg: makeMenuTile('portfolio') },
  { file: 'menu_3_audit.png', vw: 376, vh: 256, w: 752, h: 512, svg: makeMenuTile('audit') },
  { file: 'menu_4_chat.png', vw: 376, vh: 256, w: 752, h: 512, svg: makeMenuTile('chat') },
  { file: 'service_1_avito.png', vw: 1000, vh: 1000, w: 2000, h: 2000, svg: makeServiceCard('avito', 'Авито под ключ', 'HD-обложки 4:3 • Кроп 1:1 • SEO-тексты', 'ОТ 500 ₽ • БЫСТРЫЙ ЗАПУСК') },
  { file: 'service_2_vk.png', vw: 1000, vh: 1000, w: 2000, h: 2000, svg: makeServiceCard('vk', 'Упаковка группы ВК', 'Обложка • Меню • Услуги • Закреп', 'ОТ 2 500 ₽ • ПОД КЛЮЧ') },
  { file: 'service_3_cards.png', vw: 1000, vh: 1000, w: 2000, h: 2000, svg: makeServiceCard('cards', 'Карточки и баннеры', 'Инфографика • Посты • Превью без мыла', 'ОТ 350 ₽ • 2X HD PNG') },
  { file: 'service_4_bot.png', vw: 1000, vh: 1000, w: 2000, h: 2000, svg: makeServiceCard('bot', 'Автоответчик и боты', '1 аккаунт = 1 тема • Контроль заявок', 'ОТ 1 500 ₽ • ПОД НИШУ') },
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
  console.log('ALL 10 ARTR ASSETS GENERATED!');
}

main().catch(err => { console.error(err); process.exit(1); });

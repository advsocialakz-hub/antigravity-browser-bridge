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
    <radialGradient id="glow" cx="50%" cy="42%" r="58%">
      <stop offset="0%" stop-color="#FF2E2E" stop-opacity="0.26"/>
      <stop offset="60%" stop-color="#E62B2B" stop-opacity="0.06"/>
      <stop offset="100%" stop-color="#09090D" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="redGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#FF4747"/>
      <stop offset="100%" stop-color="#CC1B1B"/>
    </linearGradient>
    <pattern id="grid" width="64" height="64" patternUnits="userSpaceOnUse">
      <path d="M 64 0 L 0 0 0 64" fill="none" stroke="#FFFFFF" stroke-width="1.2" opacity="0.045"/>
    </pattern>
  </defs>
`;

const ICONS = {
  avito: `<rect x="-44" y="-32" width="88" height="64" rx="12" fill="none" stroke="#FFFFFF" stroke-width="6"/><circle cx="-14" cy="-6" r="13" fill="#FF3B3B"/><circle cx="18" cy="-12" r="8" fill="#FFFFFF"/><circle cx="18" cy="11" r="10" fill="#FF3B3B"/><line x1="-26" y1="21" x2="26" y2="21" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round"/>`,
  channels: `<rect x="-46" y="-34" width="92" height="68" rx="12" fill="none" stroke="#FFFFFF" stroke-width="6"/><rect x="-32" y="-20" width="64" height="18" rx="5" fill="#FF3B3B"/><rect x="-32" y="6" width="28" height="16" rx="4" fill="none" stroke="#FFFFFF" stroke-width="4.5"/><rect x="4" y="6" width="28" height="16" rx="4" fill="none" stroke="#FF3B3B" stroke-width="4.5"/>`,
  design: `<rect x="-36" y="-42" width="54" height="72" rx="10" fill="#14141C" stroke="#FFFFFF" stroke-width="5.5"/><rect x="-14" y="-26" width="54" height="72" rx="10" fill="#14141C" stroke="#FF3B3B" stroke-width="6"/><line x1="0" y1="-6" x2="26" y2="-6" stroke="#FFFFFF" stroke-width="5.5" stroke-linecap="round"/><line x1="0" y1="12" x2="20" y2="12" stroke="#FF3B3B" stroke-width="5.5" stroke-linecap="round"/>`,
  bot: `<rect x="-40" y="-26" width="80" height="58" rx="16" fill="none" stroke="#FFFFFF" stroke-width="6"/><line x1="0" y1="-26" x2="0" y2="-44" stroke="#FF3B3B" stroke-width="6"/><circle cx="0" cy="-46" r="6" fill="#FF3B3B"/><circle cx="-16" cy="-1" r="8" fill="#FF3B3B"/><circle cx="16" cy="-1" r="8" fill="#FF3B3B"/><path d="M-16,18 Q0,27 16,18" fill="none" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round"/>`,
};

function makeAvatar() {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800" viewBox="0 0 800 800">
    ${DEFS}
    <rect width="800" height="800" fill="url(#bg)"/>
    <rect width="800" height="800" fill="url(#glow)"/>
    <circle cx="400" cy="400" r="340" fill="#101016" stroke="url(#redGrad)" stroke-width="10"/>
    <circle cx="400" cy="400" r="308" fill="none" stroke="#FFFFFF" stroke-opacity="0.16" stroke-width="3" stroke-dasharray="18 14"/>
    <text x="400" y="425" text-anchor="middle" font-family="Arial Black, Impact, sans-serif" font-size="168" font-weight="900" letter-spacing="4" fill="#FFFFFF">AR<tspan fill="#FF3B3B">TR</tspan></text>
    <rect x="245" y="476" width="310" height="52" rx="26" fill="#1B1B24" stroke="#FF3B3B" stroke-width="3"/>
    <text x="400" y="510" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="23" font-weight="800" letter-spacing="6" fill="#FFFFFF">DIGITAL HUB</text>
  </svg>`;
}

function makeCoverPC() {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="768" viewBox="0 0 1920 768">
    ${DEFS}
    <rect width="1920" height="768" fill="url(#bg)"/>
    <rect width="1920" height="768" fill="url(#grid)"/>
    <rect width="1920" height="768" fill="url(#glow)"/>
    <!-- Mobile browser safe central zone (y:150..650, x:240..1680) -->
    <rect x="220" y="156" width="1480" height="492" rx="24" fill="#0F0F15" fill-opacity="0.78" stroke="#FFFFFF" stroke-opacity="0.15" stroke-width="2"/>
    <path d="M220,230 L220,180 Q220,156 244,156 L320,156" fill="none" stroke="#FF3B3B" stroke-width="5"/>
    <path d="M1700,574 L1700,624 Q1700,648 1676,648 L1600,648" fill="none" stroke="#FF3B3B" stroke-width="5"/>

    <text x="960" y="216" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="25" font-weight="800" letter-spacing="7" fill="#FF3B3B">МЕМЫ • НОВОСТИ ИИ • СТАТЬИ • УПАКОВКА ПОД КЛЮЧ</text>
    <text x="960" y="346" text-anchor="middle" font-family="Arial Black, Impact, sans-serif" font-size="138" font-weight="900" letter-spacing="8" fill="#FFFFFF">AR<tspan fill="#FF3B3B">TR</tspan></text>
    <text x="960" y="410" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="34" font-weight="700" letter-spacing="2" fill="#F2F2F7">УПАКОВКА КАНАЛОВ: ВК • TELEGRAM • MAX • АВИТО</text>

    <g transform="translate(960, 496)" font-family="Segoe UI, Arial, sans-serif" font-size="23" font-weight="800" fill="#FFFFFF">
      <rect x="-575" y="-28" width="265" height="54" rx="27" fill="#181822" stroke="#FF3B3B" stroke-width="2.5"/>
      <text x="-442" y="8" text-anchor="middle">ВК / TG / MAX</text>

      <rect x="-285" y="-28" width="265" height="54" rx="27" fill="#181822" stroke="#FFFFFF" stroke-opacity="0.35" stroke-width="2"/>
      <text x="-152" y="8" text-anchor="middle">АВИТО + HD</text>

      <rect x="5" y="-28" width="275" height="54" rx="27" fill="#181822" stroke="#FFFFFF" stroke-opacity="0.35" stroke-width="2"/>
      <text x="142" y="8" text-anchor="middle">МЕМЫ И СТАТЬИ</text>

      <rect x="305" y="-28" width="270" height="54" rx="27" fill="#181822" stroke="#FF3B3B" stroke-width="2.5"/>
      <text x="440" y="8" text-anchor="middle">ИИ-БОТЫ 24/7</text>
    </g>

    <text x="960" y="596" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="24" font-weight="700" letter-spacing="2" fill="#D0D0DF">СВЯЗЬ В ЛС И МЕССЕНДЖЕРАХ • БЕСПЛАТНЫЙ РАЗБОР КАНАЛА ЗА 15 МИН</text>
  </svg>`;
}

function makeCoverMobile() {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">
    ${DEFS}
    <rect width="1080" height="1920" fill="url(#bg)"/>
    <rect width="1080" height="1920" fill="url(#grid)"/>
    <rect width="1080" height="1920" fill="url(#glow)"/>
    <rect x="76" y="360" width="928" height="980" rx="30" fill="#0F0F15" fill-opacity="0.82" stroke="#FFFFFF" stroke-opacity="0.18" stroke-width="2.5"/>
    <text x="540" y="465" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="28" font-weight="800" letter-spacing="6" fill="#FF3B3B">МЕМЫ • НОВОСТИ • УПАКОВКА</text>
    <text x="540" y="610" text-anchor="middle" font-family="Arial Black, Impact, sans-serif" font-size="148" font-weight="900" letter-spacing="8" fill="#FFFFFF">AR<tspan fill="#FF3B3B">TR</tspan></text>
    <text x="540" y="685" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="35" font-weight="700" fill="#F2F2F7">ВК • TELEGRAM • MAX • АВИТО</text>
    <line x1="220" y1="742" x2="860" y2="742" stroke="#FF3B3B" stroke-width="3.5" opacity="0.8"/>
    <g transform="translate(540, 845)" font-family="Segoe UI, Arial, sans-serif" font-size="33" font-weight="700" fill="#FFFFFF">
      <rect x="-350" y="-42" width="700" height="76" rx="38" fill="#181822" stroke="#FF3B3B" stroke-width="2.5"/>
      <text x="0" y="8" text-anchor="middle">Упаковка каналов: ВК, TG, MAX</text>
      <rect x="-350" y="58" width="700" height="76" rx="38" fill="#181822" stroke="#FFFFFF" stroke-opacity="0.35" stroke-width="2"/>
      <text x="0" y="108" text-anchor="middle">Авито + карточки без мыла</text>
      <rect x="-350" y="158" width="700" height="76" rx="38" fill="#181822" stroke="#FF3B3B" stroke-width="2.5"/>
      <text x="0" y="208" text-anchor="middle">Боты + ИИ-мемы и статьи</text>
    </g>
    <text x="540" y="1235" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="29" font-weight="700" fill="#D0D0DF">Пишите в ЛС — разберём ваш канал</text>
  </svg>`;
}

// Strict 5:6 vertical ratio (viewBox 1000x1200 -> exported 2000x2400) matching VK 333x400 preview!
// Wide safe padding (>=110px left/right) and HUGE crisp bold typography so 163x195 thumbnails stay razor sharp!
function makeServiceCard56(iconKey, line1, line2, sub, badge) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1200" viewBox="0 0 1000 1200">
    ${DEFS}
    <rect width="1000" height="1200" fill="url(#bg)"/>
    <rect width="1000" height="1200" fill="url(#grid)"/>
    <rect width="1000" height="1200" fill="url(#glow)"/>
    <rect x="44" y="44" width="912" height="1112" rx="38" fill="none" stroke="#FFFFFF" stroke-opacity="0.2" stroke-width="3"/>
    <path d="M44,140 L44,82 Q44,44 82,44 L150,44" fill="none" stroke="#FF3B3B" stroke-width="8"/>
    <path d="M956,1060 L956,1118 Q956,1156 918,1156 L850,1156" fill="none" stroke="#FF3B3B" stroke-width="8"/>

    <text x="500" y="138" text-anchor="middle" font-family="Arial Black, Impact, sans-serif" font-size="46" font-weight="900" letter-spacing="8" fill="#FFFFFF">AR<tspan fill="#FF3B3B">TR</tspan></text>

    <circle cx="500" cy="390" r="165" fill="#15151E" stroke="#FF3B3B" stroke-width="6"/>
    <circle cx="500" cy="390" r="142" fill="none" stroke="#FFFFFF" stroke-opacity="0.25" stroke-width="2.5" stroke-dasharray="12 10"/>
    <g transform="translate(500, 390) scale(2.1)">
      ${ICONS[iconKey]}
    </g>

    <text x="500" y="680" text-anchor="middle" font-family="Arial Black, Impact, Segoe UI, sans-serif" font-size="88" font-weight="900" fill="#FFFFFF">${line1}</text>
    <text x="500" y="772" text-anchor="middle" font-family="Arial Black, Impact, Segoe UI, sans-serif" font-size="88" font-weight="900" fill="#FF3B3B">${line2}</text>
    <text x="500" y="865" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="44" font-weight="700" fill="#DCDCE8">${sub}</text>

    <rect x="130" y="948" width="740" height="104" rx="52" fill="url(#redGrad)"/>
    <text x="500" y="1017" text-anchor="middle" font-family="Arial Black, Segoe UI, sans-serif" font-size="48" font-weight="900" letter-spacing="2" fill="#FFFFFF">${badge}</text>
  </svg>`;
}

function makeMemeSlide() {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="900" viewBox="0 0 1200 900">
    ${DEFS}
    <rect width="1200" height="900" fill="url(#bg)"/>
    <rect width="1200" height="900" fill="url(#grid)"/>
    <rect width="1200" height="900" fill="url(#glow)"/>
    <rect x="52" y="52" width="1096" height="796" rx="28" fill="#111118" stroke="#FF3B3B" stroke-width="3.5"/>
    <text x="100" y="128" font-family="Arial Black, sans-serif" font-size="36" font-weight="900" fill="#FFFFFF">AR<tspan fill="#FF3B3B">TR</tspan> <tspan fill="#8E8EA0" font-family="Segoe UI, Arial" font-size="28" font-weight="600">  •  ЖИЗА ДИДЖИТАЛА</tspan></text>

    <!-- Left box: Ожидание -->
    <rect x="96" y="185" width="475" height="515" rx="22" fill="#181822" stroke="#FFFFFF" stroke-opacity="0.2" stroke-width="2"/>
    <rect x="128" y="218" width="330" height="46" rx="23" fill="#2A2A36"/>
    <text x="293" y="249" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="21" font-weight="800" fill="#D4D4E0">КАК БЫВАЕТ ОБЫЧНО</text>
    <text x="132" y="335" font-family="Segoe UI, Arial, sans-serif" font-size="36" font-weight="800" fill="#FFFFFF">«Скиньте фотку</text>
    <text x="132" y="385" font-family="Segoe UI, Arial, sans-serif" font-size="36" font-weight="800" fill="#FFFFFF">просто с телефона»</text>
    <text x="132" y="465" font-family="Segoe UI, Arial, sans-serif" font-size="27" fill="#9E9EB0">• 360p мыло + кривой кроп</text>
    <text x="132" y="515" font-family="Segoe UI, Arial, sans-serif" font-size="27" fill="#9E9EB0">• Текст обрезало на мобиле</text>
    <text x="132" y="565" font-family="Segoe UI, Arial, sans-serif" font-size="27" fill="#9E9EB0">• 1 просмотр в неделю</text>
    <text x="132" y="645" font-family="Segoe UI, Arial, sans-serif" font-size="29" font-weight="800" fill="#FF5A5A">Итог: тишина в личке</text>

    <!-- Right box: ARTR -->
    <rect x="628" y="185" width="475" height="515" rx="22" fill="#171217" stroke="#FF3B3B" stroke-width="3"/>
    <rect x="660" y="218" width="340" height="46" rx="23" fill="url(#redGrad)"/>
    <text x="830" y="249" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="21" font-weight="800" fill="#FFFFFF">ПОСЛЕ УПАКОВКИ ARTR</text>
    <text x="664" y="335" font-family="Segoe UI, Arial, sans-serif" font-size="36" font-weight="800" fill="#FFFFFF">Чётко на ПК</text>
    <text x="664" y="385" font-family="Segoe UI, Arial, sans-serif" font-size="36" font-weight="800" fill="#FF3B3B">и на экране телефона</text>
    <text x="664" y="465" font-family="Segoe UI, Arial, sans-serif" font-size="27" fill="#ECECF4">• 2x/3x HD без артефактов</text>
    <text x="664" y="515" font-family="Segoe UI, Arial, sans-serif" font-size="27" fill="#ECECF4">• ВК + Telegram + MAX + Авито</text>
    <text x="664" y="565" font-family="Segoe UI, Arial, sans-serif" font-size="27" fill="#ECECF4">• Бот отвечает за 3 секунды</text>
    <text x="664" y="645" font-family="Segoe UI, Arial, sans-serif" font-size="29" font-weight="800" fill="#4ADE80">Итог: заявки сразу в диалог</text>

    <text x="600" y="782" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="24" font-weight="700" fill="#B8B8C8">Подписывайся на ARTR — мемы, новости ИИ и разборы каналов без воды</text>
  </svg>`;
}

const JOBS = [
  { file: 'avatar_v2.png', w: 1600, h: 1600, svg: makeAvatar() },
  { file: 'cover_pc_v2.png', w: 3840, h: 1536, svg: makeCoverPC() },
  { file: 'cover_mobile_v2.png', w: 2160, h: 3840, svg: makeCoverMobile() },
  { file: 'service_v2_1_avito.png', w: 2000, h: 2400, svg: makeServiceCard56('avito', 'АВИТО', 'ПОД КЛЮЧ', 'Обложки + SEO', 'ОТ 500 ₽') },
  { file: 'service_v2_2_channels.png', w: 2000, h: 2400, svg: makeServiceCard56('channels', 'УПАКОВКА', 'КАНАЛОВ', 'ВК • TG • MAX • др.', 'ОТ 2 500 ₽') },
  { file: 'service_v2_3_design.png', w: 2000, h: 2400, svg: makeServiceCard56('design', 'ДИЗАЙН', 'КАРТОЧЕК', 'Инфографика • Посты', 'ОТ 350 ₽') },
  { file: 'service_v2_4_bot.png', w: 2000, h: 2400, svg: makeServiceCard56('bot', 'ИИ-БОТЫ', 'ДЛЯ ЧАТОВ', 'Автоответы 24/7', 'ОТ 1 500 ₽') },
  { file: 'post_meme_ai.png', w: 2400, h: 1800, svg: makeMemeSlide() },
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
  console.log('ALL V2 HD ASSETS GENERATED!');
}

main().catch(err => { console.error(err); process.exit(1); });

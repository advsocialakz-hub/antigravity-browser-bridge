const fs = require('fs');
const path = require('path');
const http = require('http');

const OUT_DIR = 'C:\\Users\\workflow\\.gemini\\antigravity\\scratch\\nitka_vk_research\\assets';
if (!fs.existsSync(OUT_DIR)) fs.mkdirSync(OUT_DIR, { recursive: true });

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

const DEFS = `
  <defs>
    <linearGradient id="bgGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0B0B0E"/>
      <stop offset="50%" stop-color="#14141A"/>
      <stop offset="100%" stop-color="#09090C"/>
    </linearGradient>
    <radialGradient id="glow" cx="50%" cy="45%" r="55%">
      <stop offset="0%" stop-color="#C9A96E" stop-opacity="0.16"/>
      <stop offset="100%" stop-color="#0B0B0E" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#F2DDA6"/>
      <stop offset="50%" stop-color="#C9A96E"/>
      <stop offset="100%" stop-color="#9A7840"/>
    </linearGradient>
    <linearGradient id="cardGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#17171D"/>
      <stop offset="100%" stop-color="#0D0D11"/>
    </linearGradient>
  </defs>
`;

// Clean geometric SVG icons (stroke-based, gold)
const ICONS = {
  // Message / Order
  order: `<path d="M-42,-28 L42,-28 C48,-28 52,-24 52,-18 L52,22 C52,28 48,32 42,32 L-42,32 C-48,32 -52,28 -52,22 L-52,-18 C-52,-24 -48,-28 -42,-28 Z" fill="none" stroke="url(#gold)" stroke-width="4.5"/><path d="M-50,-22 L0,10 L50,-22" fill="none" stroke="url(#gold)" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>`,
  // Workwear / Vest
  workwear: `<path d="M-28,-48 L-14,-48 L0,-24 L14,-48 L28,-48 L46,-26 L36,-4 L36,48 L-36,48 L-36,-4 L-46,-26 Z" fill="none" stroke="url(#gold)" stroke-width="4.5" stroke-linejoin="round"/><line x1="0" y1="-24" x2="0" y2="48" stroke="url(#gold)" stroke-width="3.5"/><line x1="-26" y1="16" x2="26" y2="16" stroke="url(#gold)" stroke-width="3.5"/>`,
  // Chevron / Shield + Star
  chevron: `<path d="M0,-50 L40,-34 L40,4 C40,30 0,52 0,52 C0,52 -40,30 -40,4 L-40,-34 Z" fill="none" stroke="url(#gold)" stroke-width="4.5" stroke-linejoin="round"/><polygon points="0,-24 7,-6 26,-6 11,5 17,23 0,12 -17,23 -11,5 -26,-6 -7,-6" fill="none" stroke="url(#gold)" stroke-width="3.5" stroke-linejoin="round"/>`,
  // Scissors / Works
  works: `<circle cx="-24" cy="28" r="14" fill="none" stroke="url(#gold)" stroke-width="4.5"/><circle cx="24" cy="28" r="14" fill="none" stroke="url(#gold)" stroke-width="4.5"/><line x1="-14" y1="18" x2="28" y2="-44" stroke="url(#gold)" stroke-width="4.5" stroke-linecap="round"/><line x1="14" y1="18" x2="-28" y2="-44" stroke="url(#gold)" stroke-width="4.5" stroke-linecap="round"/>`,
  // Reviews / Star Ribbon
  reviews: `<polygon points="0,-46 13,-15 46,-12 21,10 29,43 0,25 -29,43 -21,10 -46,-12 -13,-15" fill="none" stroke="url(#gold)" stroke-width="4.5" stroke-linejoin="round"/>`,
  // Contacts / Map Pin
  contacts: `<path d="M0,-48 C-22,-48 -38,-32 -38,-10 C-38,18 0,50 0,50 C0,50 38,18 38,-10 C38,-32 22,-48 0,-48 Z" fill="none" stroke="url(#gold)" stroke-width="4.5"/><circle cx="0" cy="-12" r="13" fill="none" stroke="url(#gold)" stroke-width="4.5"/>`,
  // Needle & Thread (Tailoring / Embroidery)
  needle: `<path d="M-36,42 C-10,48 16,24 6,4 C-4,-16 32,-18 42,-40" fill="none" stroke="url(#gold)" stroke-width="4" stroke-linecap="round"/><line x1="-24" y1="24" x2="36" y2="-36" stroke="url(#gold)" stroke-width="5" stroke-linecap="round"/><circle cx="30" cy="-30" r="4" fill="#0B0B0E" stroke="url(#gold)" stroke-width="2.5"/>`,
  // Gift / NY
  gift: `<rect x="-38" y="-12" width="76" height="54" rx="6" fill="none" stroke="url(#gold)" stroke-width="4.5"/><rect x="-44" y="-26" width="88" height="16" rx="4" fill="none" stroke="url(#gold)" stroke-width="4.5"/><line x1="0" y1="-26" x2="0" y2="42" stroke="url(#gold)" stroke-width="4"/><path d="M0,-26 C-16,-48 -36,-34 -18,-26 Z" fill="none" stroke="url(#gold)" stroke-width="3.5"/><path d="M0,-26 C16,-48 36,-34 18,-26 Z" fill="none" stroke="url(#gold)" stroke-width="3.5"/>`,
  // Zipper / Repair
  repair: `<path d="M-20,-46 L20,-46 M-20,-32 L20,-32 M-20,-18 L20,-18 M-20,-4 L20,-4 M-20,10 L20,10 M-20,24 L20,24" stroke="url(#gold)" stroke-width="4" stroke-linecap="round"/><line x1="0" y1="-46" x2="0" y2="42" stroke="url(#gold)" stroke-width="4.5"/><rect x="-12" y="18" width="24" height="30" rx="5" fill="#14141A" stroke="url(#gold)" stroke-width="4"/>`,
  // Dress / Custom Tailoring
  tailoring: `<path d="M-20,-46 L-8,-46 L0,-30 L8,-46 L20,-46 L24,-14 L14,-4 L34,46 L-34,46 L-14,-4 L-24,-14 Z" fill="none" stroke="url(#gold)" stroke-width="4.5" stroke-linejoin="round"/><line x1="-14" y1="-4" x2="14" y2="-4" stroke="url(#gold)" stroke-width="3.5"/>`,
};

function makeAvatar() {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800" viewBox="0 0 800 800">
    ${DEFS}
    <rect width="800" height="800" fill="url(#bgGrad)"/>
    <rect width="800" height="800" fill="url(#glow)"/>
    <circle cx="400" cy="400" r="340" fill="none" stroke="url(#gold)" stroke-width="4" opacity="0.85"/>
    <circle cx="400" cy="400" r="320" fill="none" stroke="#C9A96E" stroke-width="2" stroke-dasharray="10 10" opacity="0.5"/>
    <!-- Monogram Н + needle -->
    <g transform="translate(400, 355)">
      <path d="M-110,-110 L-110,110 M110,-110 L110,110 M-110,0 L110,0" stroke="url(#gold)" stroke-width="22" stroke-linecap="square"/>
      <path d="M-150,70 C-40,145 110,80 155,-95" fill="none" stroke="#F5F0E6" stroke-width="5" stroke-dasharray="10 8" opacity="0.75"/>
    </g>
    <text x="400" y="575" text-anchor="middle" font-family="Georgia, serif" font-size="72" font-weight="bold" letter-spacing="16" fill="#F5F0E6">НИТКА</text>
    <text x="400" y="628" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="24" letter-spacing="8" fill="#C9A96E">АТЕЛЬЕ • ВЫШИВКА</text>
  </svg>`;
}

function makeCoverPC() {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="768" viewBox="0 0 1920 768">
    ${DEFS}
    <rect width="1920" height="768" fill="url(#bgGrad)"/>
    <rect width="1920" height="768" fill="url(#glow)"/>
    <!-- Subtle luxury frame in safe zone -->
    <rect x="180" y="120" width="1560" height="528" rx="18" fill="none" stroke="url(#gold)" stroke-width="2" opacity="0.4"/>
    <rect x="196" y="136" width="1528" height="496" rx="14" fill="none" stroke="#C9A96E" stroke-width="1.5" stroke-dasharray="12 10" opacity="0.3"/>
    <!-- Decorative needle lines -->
    <path d="M100,660 Q500,520 960,590 T1820,500" fill="none" stroke="url(#gold)" stroke-width="2" opacity="0.25"/>
    <!-- Center Safe Zone (1590x400) -->
    <text x="960" y="218" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="26" letter-spacing="10" fill="#C9A96E">МАТВЕЕВ КУРГАН • ЧПУ VELLES • 4 ПРОФ. МАШИНЫ</text>
    <text x="960" y="345" text-anchor="middle" font-family="Georgia, serif" font-size="136" font-weight="bold" letter-spacing="26" fill="#F5F0E6">НИТКА</text>
    <text x="960" y="410" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="34" letter-spacing="4" fill="#E5DFD3">АТЕЛЬЕ ПОЛНОГО ЦИКЛА • ОТ ВЫКРОЙКИ ДО ВЫШИВКИ</text>
    <!-- Badges -->
    <g transform="translate(960, 495)" font-family="Segoe UI, Arial, sans-serif" font-size="24" font-weight="600" fill="#F5F0E6">
      <rect x="-560" y="-30" width="250" height="54" rx="27" fill="#181820" stroke="#C9A96E" stroke-width="2"/>
      <text x="-435" y="5" text-anchor="middle">СПЕЦОДЕЖДА</text>
      <rect x="-275" y="-30" width="235" height="54" rx="27" fill="#181820" stroke="#C9A96E" stroke-width="2"/>
      <text x="-157" y="5" text-anchor="middle">ШЕВРОНЫ ЧПУ</text>
      <rect x="-5" y="-30" width="265" height="54" rx="27" fill="#181820" stroke="#C9A96E" stroke-width="2"/>
      <text x="127" y="5" text-anchor="middle">ПОШИВ НА ЗАКАЗ</text>
      <rect x="295" y="-30" width="235" height="54" rx="27" fill="#181820" stroke="#C9A96E" stroke-width="2"/>
      <text x="412" y="5" text-anchor="middle">РЕМОНТ ОДЕЖДЫ</text>
    </g>
    <text x="960" y="592" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="24" letter-spacing="3" fill="#C9A96E">ул. Южная, 30Б (2 эт.) • Ежедневно 8:00–16:00 • Пишите в сообщения</text>
  </svg>`;
}

function makeCoverMobile() {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">
    ${DEFS}
    <rect width="1080" height="1920" fill="url(#bgGrad)"/>
    <rect width="1080" height="1920" fill="url(#glow)"/>
    <rect x="70" y="340" width="940" height="1060" rx="28" fill="none" stroke="url(#gold)" stroke-width="2.5" opacity="0.4"/>
    <rect x="92" y="362" width="896" height="1016" rx="22" fill="none" stroke="#C9A96E" stroke-width="1.5" stroke-dasharray="12 10" opacity="0.3"/>
    <!-- Center block safe from top bar & bottom avatar/white card -->
    <text x="540" y="520" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="28" letter-spacing="8" fill="#C9A96E">МАТВЕЕВ КУРГАН</text>
    <text x="540" y="655" text-anchor="middle" font-family="Georgia, serif" font-size="140" font-weight="bold" letter-spacing="22" fill="#F5F0E6">НИТКА</text>
    <text x="540" y="725" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="32" letter-spacing="4" fill="#E5DFD3">АТЕЛЬЕ • ПОШИВ • ЧПУ VELLES</text>
    <line x1="280" y1="780" x2="800" y2="780" stroke="url(#gold)" stroke-width="2" opacity="0.6"/>
    <g transform="translate(540, 890)" font-family="Segoe UI, Arial, sans-serif" font-size="34" font-weight="600" fill="#F5F0E6">
      <rect x="-320" y="-42" width="640" height="72" rx="36" fill="#181820" stroke="#C9A96E" stroke-width="2"/>
      <text x="0" y="6" text-anchor="middle">Спецодежда и форма</text>
      <rect x="-320" y="56" width="640" height="72" rx="36" fill="#181820" stroke="#C9A96E" stroke-width="2"/>
      <text x="0" y="104" text-anchor="middle">Шевроны и вышивка от 1 шт.</text>
      <rect x="-320" y="154" width="640" height="72" rx="36" fill="#181820" stroke="#C9A96E" stroke-width="2"/>
      <text x="0" y="202" text-anchor="middle">Индивидуальный пошив и ремонт</text>
    </g>
    <text x="540" y="1235" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="28" fill="#C9A96E">ул. Южная, 30Б, 2 этаж • 8:00–16:00</text>
  </svg>`;
}

function makeMenuTile(iconKey, label) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="376" height="256" viewBox="0 0 376 256">
    ${DEFS}
    <rect width="376" height="256" fill="url(#cardGrad)"/>
    <rect width="376" height="256" fill="url(#glow)"/>
    <circle cx="188" cy="128" r="68" fill="#14141A" stroke="url(#gold)" stroke-width="2.5" opacity="0.85"/>
    <circle cx="188" cy="128" r="59" fill="none" stroke="#C9A96E" stroke-width="1" stroke-dasharray="5 5" opacity="0.4"/>
    <g transform="translate(188, 128) scale(0.88)">
      ${ICONS[iconKey]}
    </g>
  </svg>`;
}

function makeMarketCard(iconKey, title, subtitle, badge) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1000" viewBox="0 0 1000 1000">
    ${DEFS}
    <rect width="1000" height="1000" fill="url(#bgGrad)"/>
    <rect width="1000" height="1000" fill="url(#glow)"/>
    <rect x="44" y="44" width="912" height="912" rx="32" fill="none" stroke="url(#gold)" stroke-width="3" opacity="0.7"/>
    <rect x="64" y="64" width="872" height="872" rx="24" fill="none" stroke="#C9A96E" stroke-width="1.5" stroke-dasharray="12 10" opacity="0.35"/>
    <!-- Brand header -->
    <text x="500" y="135" text-anchor="middle" font-family="Georgia, serif" font-size="34" font-weight="bold" letter-spacing="10" fill="#C9A96E">НИТКА • АТЕЛЬЕ</text>
    <!-- Center circle + SVG icon -->
    <circle cx="500" cy="410" r="175" fill="#15151C" stroke="url(#gold)" stroke-width="3.5"/>
    <circle cx="500" cy="410" r="158" fill="none" stroke="#C9A96E" stroke-width="1.5" stroke-dasharray="8 8" opacity="0.5"/>
    <g transform="translate(500, 410) scale(2.1)">
      ${ICONS[iconKey]}
    </g>
    <!-- Title & Subtitle -->
    <text x="500" y="685" text-anchor="middle" font-family="Georgia, serif" font-size="56" font-weight="bold" fill="#F5F0E6">${title}</text>
    <text x="500" y="750" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="32" fill="#C8C0B4">${subtitle}</text>
    <!-- Bottom pill -->
    <rect x="240" y="810" width="520" height="68" rx="34" fill="#1A1A22" stroke="url(#gold)" stroke-width="2.5"/>
    <text x="500" y="854" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="28" font-weight="700" letter-spacing="2" fill="#F2DDA6">${badge}</text>
  </svg>`;
}

const JOBS = [
  { file: 'avatar.png', w: 800, h: 800, svg: makeAvatar() },
  { file: 'cover_pc.png', w: 1920, h: 768, svg: makeCoverPC() },
  { file: 'cover_mobile.png', w: 1080, h: 1920, svg: makeCoverMobile() },
  { file: 'menu_1_zakazat.png', w: 376, h: 256, svg: makeMenuTile('order', 'Заказать') },
  { file: 'menu_2_specodezhda.png', w: 376, h: 256, svg: makeMenuTile('workwear', 'Спецодежда') },
  { file: 'menu_3_shevrony.png', w: 376, h: 256, svg: makeMenuTile('chevron', 'Шевроны') },
  { file: 'menu_4_raboty.png', w: 376, h: 256, svg: makeMenuTile('works', 'Работы') },
  { file: 'menu_5_otzyvy.png', w: 376, h: 256, svg: makeMenuTile('reviews', 'Отзывы') },
  { file: 'menu_6_kontakty.png', w: 376, h: 256, svg: makeMenuTile('contacts', 'Контакты') },
  { file: 'card_1_shevron.png', w: 1000, h: 1000, svg: makeMarketCard('chevron', 'Шеврон на заказ', 'По макету или с нуля • Velles', 'ОТ 1 ШТУКИ • ЧПУ ВЫШИВКА') },
  { file: 'card_2_vyshivka.png', w: 1000, h: 1000, svg: makeMarketCard('needle', 'Вышивка на одежде', 'Имена, логотипы, позывные', 'ТОЧНАЯ СТРОЧКА VELLES') },
  { file: 'card_3_podarok.png', w: 1000, h: 1000, svg: makeMarketCard('gift', 'Подарок с вышивкой', 'Худи, свитшоты, шапки к НГ', 'ЗАКАЗЫ ДО 20 ДЕКАБРЯ') },
  { file: 'card_4_specodezhda.png', w: 1000, h: 1000, svg: makeMarketCard('workwear', 'Спецодежда и форма', 'Халаты, жилеты, комбинезоны', 'ОТ 1 ЕД. ДО ТИРАЖА') },
  { file: 'card_5_remont.png', w: 1000, h: 1000, svg: makeMarketCard('repair', 'Ремонт и подгонка', 'Молнии, подшив, по фигуре', 'БЫСТРО И АККУРАТНО') },
  { file: 'card_6_poshiv.png', w: 1000, h: 1000, svg: makeMarketCard('tailoring', 'Пошив на заказ', 'От выкройки до готовой вещи', '4 ПРОФ. МАШИНЫ') },
];

async function main() {
  const tab = await exec('open', { url: 'about:blank' });
  const tabId = tab.data.id;
  await new Promise((r) => setTimeout(r, 800));

  for (const job of JOBS) {
    const code = `(() => new Promise((resolve, reject) => {
      const svg = ${JSON.stringify(job.svg)};
      const img = new Image();
      img.onload = () => {
        const c = document.createElement('canvas');
        c.width = ${job.w};
        c.height = ${job.h};
        const ctx = c.getContext('2d');
        ctx.drawImage(img, 0, 0);
        resolve(c.toDataURL('image/png'));
      };
      img.onerror = () => reject('SVG load error');
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    }))()`;

    const res = await exec('eval', { tabId, code });
    if (!res.ok || !res.data) {
      throw new Error(`Failed ${job.file}: ${res.error}`);
    }
    const b64 = res.data.replace(/^data:image\/png;base64,/, '');
    fs.writeFileSync(path.join(OUT_DIR, job.file), Buffer.from(b64, 'base64'));
    console.log('Saved:', job.file, `(${job.w}x${job.h})`);
  }

  // Close helper tab
  await exec('eval', { tabId, code: 'window.close()' });
  console.log('ALL 15 ASSETS GENERATED IN:', OUT_DIR);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

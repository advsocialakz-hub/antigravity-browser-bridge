const fs = require('fs');
const http = require('http');

const imgB64 = fs
  .readFileSync('C:/Users/workflow/.gemini/antigravity/scratch/nitka_vk_research/assets/avatar_brand.jpg')
  .toString('base64');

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

async function main() {
  const tab = await exec('open', { url: 'about:blank' });
  const tabId = tab.data.id;
  await new Promise((r) => setTimeout(r, 600));

  const code = `(() => new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const w = img.width, h = img.height;
      const c = document.createElement('canvas');
      c.width = 800;
      c.height = 800;
      const ctx = c.getContext('2d');

      const tmp = document.createElement('canvas');
      tmp.width = w;
      tmp.height = h;
      const tctx = tmp.getContext('2d');
      tctx.drawImage(img, 0, 0);

      // Sample edge color of the monogram crop
      const sx = Math.floor(w * 0.34);
      const sy = Math.floor(h * 0.21);
      const sw = Math.floor(w * 0.32);
      const sh = Math.floor(h * 0.29);

      const p = tctx.getImageData(sx + 5, sy + 5, 1, 1).data;
      ctx.fillStyle = 'rgb(' + p[0] + ',' + p[1] + ',' + p[2] + ')';
      ctx.fillRect(0, 0, 800, 800);

      // Make dark background pixels transparent on a temp canvas for the monogram so it blends seamlessly
      const cropCanvas = document.createElement('canvas');
      cropCanvas.width = sw;
      cropCanvas.height = sh;
      const cctx = cropCanvas.getContext('2d');
      cctx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);
      const imgData = cctx.getImageData(0, 0, sw, sh);
      const d = imgData.data;
      for (let i = 0; i < d.length; i += 4) {
        const lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
        if (lum < 32) {
          d[i + 3] = 0;
        } else if (lum < 55) {
          d[i + 3] = Math.round(((lum - 32) / 23) * 255);
        }
      }
      cctx.putImageData(imgData, 0, 0);

      // Rich deep matte dark radial background
      const grad = ctx.createRadialGradient(400, 400, 40, 400, 400, 420);
      grad.addColorStop(0, '#16161B');
      grad.addColorStop(1, '#0B0B0E');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 800, 800);

      const destH = 470;
      const destW = Math.round(destH * (sw / sh));
      ctx.drawImage(cropCanvas, 0, 0, sw, sh, Math.round((800 - destW) / 2), Math.round((800 - destH) / 2), destW, destH);
      resolve({ dataUrl: c.toDataURL('image/png') });
    };
    img.onerror = () => reject('img error');
    img.src = 'data:image/jpeg;base64,${imgB64}';
  }))()`;

  const res = await exec('eval', { tabId, code });
  await exec('eval', { tabId, code: 'window.close()' });
  if (!res.ok) throw new Error(res.error);

  const b64 = res.data.dataUrl.replace(/^data:image\/png;base64,/, '');
  fs.writeFileSync(
    'C:/Users/workflow/.gemini/antigravity/scratch/nitka_vk_research/assets/avatar_final.png',
    Buffer.from(b64, 'base64')
  );
  console.log('Saved seamless avatar_final.png');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

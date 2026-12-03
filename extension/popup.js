const BRIDGE = 'http://127.0.0.1:9333';
const badge = document.getElementById('statusBadge');
const toggleBtn = document.getElementById('toggleBtn');
const logsEl = document.getElementById('logs');

let enabled = true;

function renderToggle() {
  toggleBtn.textContent = enabled ? '⏸ Пауза управления' : '▶ Возобновить управление';
}

chrome.storage.local.get(['enabled'], (res) => {
  if (typeof res.enabled === 'boolean') enabled = res.enabled;
  renderToggle();
});

toggleBtn.addEventListener('click', () => {
  enabled = !enabled;
  chrome.storage.local.set({ enabled }, renderToggle);
});

async function refresh() {
  try {
    const res = await fetch(`${BRIDGE}/status`);
    const data = await res.json();
    if (!enabled) {
      badge.className = 'badge off';
      badge.textContent = 'На паузе';
    } else if (data.connected) {
      badge.className = 'badge ok';
      badge.textContent = 'Подключено';
    } else {
      badge.className = 'badge err';
      badge.textContent = 'Ждёт расширение';
    }

    if (data.logs && data.logs.length > 0) {
      logsEl.innerHTML = data.logs
        .map((l) => {
          const t = l.ts.slice(11, 19);
          const cls = l.ok ? 'log-ok' : 'log-fail';
          return `<div class="log-item"><span class="${cls}">${l.ok ? '✓' : '✕'} ${l.action}</span><span>${t}</span></div>`;
        })
        .join('');
    }
  } catch {
    badge.className = 'badge err';
    badge.textContent = 'Сервер выкл';
  }
}

refresh();
setInterval(refresh, 2000);

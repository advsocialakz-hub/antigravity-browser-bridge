const BRIDGE = 'http://127.0.0.1:9333';
const attachedTabs = new Set();
let polling = false;
let isEnabled = true;

chrome.storage.local.get(['enabled'], (res) => {
  if (typeof res.enabled === 'boolean') isEnabled = res.enabled;
  updateBadge(isEnabled ? 'WAIT' : 'OFF');
  if (isEnabled) startPolling();
});

chrome.storage.onChanged.addListener((changes) => {
  if (changes.enabled) {
    isEnabled = !!changes.enabled.newValue;
    if (isEnabled) {
      updateBadge('WAIT');
      startPolling();
    } else {
      updateBadge('OFF');
    }
  }
});

chrome.alarms.create('keepalive', { periodInMinutes: 0.4 });
chrome.alarms.onAlarm.addListener(() => {
  if (isEnabled && !polling) startPolling();
  sendHeartbeat();
});

chrome.debugger.onDetach.addListener((source) => {
  if (source.tabId) attachedTabs.delete(source.tabId);
});

function updateBadge(state) {
  if (state === 'ON') {
    chrome.action.setBadgeText({ text: 'ON' });
    chrome.action.setBadgeBackgroundColor({ color: '#16a34a' });
  } else if (state === 'BUSY') {
    chrome.action.setBadgeText({ text: '...' });
    chrome.action.setBadgeBackgroundColor({ color: '#2563eb' });
  } else if (state === 'OFF') {
    chrome.action.setBadgeText({ text: 'OFF' });
    chrome.action.setBadgeBackgroundColor({ color: '#6b7280' });
  } else if (state === 'ERR') {
    chrome.action.setBadgeText({ text: 'ERR' });
    chrome.action.setBadgeBackgroundColor({ color: '#dc2626' });
  } else {
    chrome.action.setBadgeText({ text: '...' });
    chrome.action.setBadgeBackgroundColor({ color: '#ca8a04' });
  }
}

async function sendHeartbeat() {
  try {
    const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
    await fetch(`${BRIDGE}/heartbeat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        enabled: isEnabled,
        activeUrl: tabs[0]?.url || null,
        activeTabId: tabs[0]?.id || null,
      }),
    });
  } catch {}
}

async function ensureDebugger(tabId) {
  if (attachedTabs.has(tabId)) return;
  await chrome.debugger.attach({ tabId }, '1.3');
  attachedTabs.add(tabId);
}

function sendDbg(tabId, method, params = {}) {
  return chrome.debugger.sendCommand({ tabId }, method, params);
}

async function focusTab(tabId) {
  const tab = await chrome.tabs.get(tabId);
  await chrome.windows.update(tab.windowId, { focused: true });
  await chrome.tabs.update(tabId, { active: true });
  return tab;
}

async function getElementCenter(tabId, target) {
  const [res] = await chrome.scripting.executeScript({
    target: { tabId },
    func: (selOrId) => {
      const sel = /^ag-\d+$/.test(selOrId) ? `[data-ag-id="${selOrId}"]` : selOrId;
      const el = document.querySelector(sel);
      if (!el) return { found: false, selector: sel };
      el.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' });
      const r = el.getBoundingClientRect();
      return {
        found: true,
        x: Math.round(r.left + r.width / 2),
        y: Math.round(r.top + r.height / 2),
        tag: el.tagName,
        text: (el.innerText || el.value || '').slice(0, 80),
      };
    },
    args: [target],
  });
  return res.result;
}

async function handleAction(action, params) {
  switch (action) {
    case 'tabs': {
      const tabs = await chrome.tabs.query({});
      return tabs.map((t) => ({
        id: t.id,
        windowId: t.windowId,
        active: t.active,
        title: t.title,
        url: t.url,
      }));
    }

    case 'open': {
      const tab = await chrome.tabs.create({ url: params.url, active: true });
      return { id: tab.id, url: tab.url, title: tab.title };
    }

    case 'focus': {
      const tab = await focusTab(params.tabId);
      return { id: tab.id, url: tab.url, title: tab.title };
    }

    case 'navigate': {
      const tab = await chrome.tabs.update(params.tabId, { url: params.url });
      return { id: tab.id, url: tab.url };
    }

    case 'screenshot': {
      let tab;
      if (params.tabId) {
        tab = await focusTab(params.tabId);
        await new Promise((r) => setTimeout(r, 250));
      } else {
        const [active] = await chrome.tabs.query({ active: true, currentWindow: true });
        tab = active;
      }
      const dataUrl = await chrome.tabs.captureVisibleTab(tab.windowId, { format: 'png' });
      return {
        tabId: tab.id,
        url: tab.url,
        title: tab.title,
        filename: params.filename || `shot_${Date.now()}.png`,
        screenshotBase64: dataUrl,
      };
    }

    case 'dom': {
      const [res] = await chrome.scripting.executeScript({
        target: { tabId: params.tabId },
        func: (filterText) => {
          const selectors = [
            'a[href]',
            'button',
            'input',
            'textarea',
            'select',
            '[role="button"]',
            '[role="textbox"]',
            '[role="radio"]',
            '[role="checkbox"]',
            '[role="option"]',
            '[role="tab"]',
            '[role="menuitem"]',
            '[contenteditable="true"]',
          ].join(',');

          const nodes = Array.from(document.querySelectorAll(selectors));
          const elements = [];
          let idx = 1;
          const q = (filterText || '').toLowerCase();

          for (const el of nodes) {
            const rect = el.getBoundingClientRect();
            const style = window.getComputedStyle(el);
            if (
              rect.width < 2 ||
              rect.height < 2 ||
              style.visibility === 'hidden' ||
              style.display === 'none'
            ) {
              continue;
            }
            const agId = `ag-${idx++}`;
            el.setAttribute('data-ag-id', agId);
            const text = (el.innerText || el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 120);
            const ariaLabel = el.getAttribute('aria-label') || '';
            const placeholder = el.getAttribute('placeholder') || '';
            const value = typeof el.value === 'string' ? el.value.slice(0, 100) : '';
            const type = el.getAttribute('type') || '';
            const role = el.getAttribute('role') || '';

            const haystack = `${text} ${ariaLabel} ${placeholder} ${value}`.toLowerCase();
            if (q && !haystack.includes(q)) continue;

            elements.push({
              agId,
              tag: el.tagName.toLowerCase(),
              type,
              role,
              text,
              ariaLabel,
              placeholder,
              value,
              rect: {
                x: Math.round(rect.left),
                y: Math.round(rect.top),
                w: Math.round(rect.width),
                h: Math.round(rect.height),
              },
            });
            if (elements.length >= 160) break;
          }

          return {
            url: location.href,
            title: document.title,
            count: elements.length,
            elements,
          };
        },
        args: [params.filter || ''],
      });
      return res.result;
    }

    case 'text': {
      const [res] = await chrome.scripting.executeScript({
        target: { tabId: params.tabId },
        func: () => ({
          url: location.href,
          title: document.title,
          text: (document.body?.innerText || '').slice(0, 10000),
        }),
      });
      return res.result;
    }

    case 'click': {
      await focusTab(params.tabId);
      const pos = await getElementCenter(params.tabId, params.target);
      if (!pos.found) throw new Error(`Element not found: ${params.target}`);
      await ensureDebugger(params.tabId);
      await sendDbg(params.tabId, 'Input.dispatchMouseEvent', {
        type: 'mouseMoved',
        x: pos.x,
        y: pos.y,
      });
      await sendDbg(params.tabId, 'Input.dispatchMouseEvent', {
        type: 'mousePressed',
        x: pos.x,
        y: pos.y,
        button: 'left',
        clickCount: 1,
      });
      await sendDbg(params.tabId, 'Input.dispatchMouseEvent', {
        type: 'mouseReleased',
        x: pos.x,
        y: pos.y,
        button: 'left',
        clickCount: 1,
      });
      return { clicked: pos };
    }

    case 'type': {
      await focusTab(params.tabId);
      const pos = await getElementCenter(params.tabId, params.target);
      if (!pos.found) throw new Error(`Element not found: ${params.target}`);
      await ensureDebugger(params.tabId);
      await sendDbg(params.tabId, 'Input.dispatchMouseEvent', {
        type: 'mousePressed',
        x: pos.x,
        y: pos.y,
        button: 'left',
        clickCount: 1,
      });
      await sendDbg(params.tabId, 'Input.dispatchMouseEvent', {
        type: 'mouseReleased',
        x: pos.x,
        y: pos.y,
        button: 'left',
        clickCount: 1,
      });
      if (params.clear) {
        await sendDbg(params.tabId, 'Input.dispatchKeyEvent', {
          type: 'keyDown',
          modifiers: 2, // Ctrl
          key: 'a',
          code: 'KeyA',
          windowsVirtualKeyCode: 65,
        });
        await sendDbg(params.tabId, 'Input.dispatchKeyEvent', {
          type: 'keyUp',
          modifiers: 2,
          key: 'a',
          code: 'KeyA',
          windowsVirtualKeyCode: 65,
        });
        await sendDbg(params.tabId, 'Input.dispatchKeyEvent', {
          type: 'keyDown',
          key: 'Backspace',
          code: 'Backspace',
          windowsVirtualKeyCode: 8,
        });
        await sendDbg(params.tabId, 'Input.dispatchKeyEvent', {
          type: 'keyUp',
          key: 'Backspace',
          code: 'Backspace',
          windowsVirtualKeyCode: 8,
        });
      }
      await sendDbg(params.tabId, 'Input.insertText', { text: params.text });
      return { typed: params.text.length, target: pos };
    }

    case 'key': {
      await focusTab(params.tabId);
      await ensureDebugger(params.tabId);
      const keyMap = {
        Enter: { key: 'Enter', code: 'Enter', vk: 13 },
        Tab: { key: 'Tab', code: 'Tab', vk: 9 },
        Escape: { key: 'Escape', code: 'Escape', vk: 27 },
        Backspace: { key: 'Backspace', code: 'Backspace', vk: 8 },
        ArrowDown: { key: 'ArrowDown', code: 'ArrowDown', vk: 40 },
        ArrowUp: { key: 'ArrowUp', code: 'ArrowUp', vk: 38 },
      };
      const k = keyMap[params.key] || { key: params.key, code: params.key, vk: 0 };
      await sendDbg(params.tabId, 'Input.dispatchKeyEvent', {
        type: 'keyDown',
        key: k.key,
        code: k.code,
        windowsVirtualKeyCode: k.vk,
      });
      await sendDbg(params.tabId, 'Input.dispatchKeyEvent', {
        type: 'keyUp',
        key: k.key,
        code: k.code,
        windowsVirtualKeyCode: k.vk,
      });
      return { key: params.key };
    }

    case 'scroll': {
      await chrome.scripting.executeScript({
        target: { tabId: params.tabId },
        func: (dy) => window.scrollBy(0, dy),
        args: [params.dy || 500],
      });
      return { scrolled: params.dy || 500 };
    }

    case 'eval': {
      await ensureDebugger(params.tabId);
      const res = await sendDbg(params.tabId, 'Runtime.evaluate', {
        expression: params.code,
        returnByValue: true,
        awaitPromise: true,
      });
      if (res.exceptionDetails) {
        throw new Error(res.exceptionDetails.text || 'JS eval error');
      }
      return res.result?.value ?? null;
    }

    case 'upload': {
      await ensureDebugger(params.tabId);
      const doc = await sendDbg(params.tabId, 'DOM.getDocument', { depth: -1 });
      const sel = /^ag-\d+$/.test(params.selector)
        ? `[data-ag-id="${params.selector}"]`
        : params.selector;
      const node = await sendDbg(params.tabId, 'DOM.querySelector', {
        nodeId: doc.root.nodeId,
        selector: sel,
      });
      if (!node.nodeId) throw new Error(`File input not found: ${sel}`);
      await sendDbg(params.tabId, 'DOM.setFileInputFiles', {
        nodeId: node.nodeId,
        files: [params.filePath],
      });
      return { uploaded: params.filePath, selector: sel };
    }

    default:
      throw new Error(`Unknown action: ${action}`);
  }
}

async function startPolling() {
  if (polling) return;
  polling = true;

  while (isEnabled) {
    try {
      const resp = await fetch(`${BRIDGE}/poll`, { cache: 'no-store' });
      updateBadge('ON');

      if (resp.status === 204) {
        continue;
      }
      if (!resp.ok) {
        await new Promise((r) => setTimeout(r, 2000));
        continue;
      }

      const cmd = await resp.json();
      if (!cmd || !cmd.id) continue;

      updateBadge('BUSY');
      let ok = true;
      let data = null;
      let error = null;

      try {
        data = await handleAction(cmd.action, cmd.params || {});
      } catch (e) {
        ok = false;
        error = e.message || String(e);
      }

      await fetch(`${BRIDGE}/result`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: cmd.id, ok, data, error }),
      });

      updateBadge('ON');
    } catch (e) {
      updateBadge('ERR');
      await new Promise((r) => setTimeout(r, 2500));
    }
  }

  polling = false;
}

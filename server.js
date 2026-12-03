const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 9333;
const HOST = '127.0.0.1';
const SCREENSHOT_DIR = path.join(__dirname, 'screenshots');

if (!fs.existsSync(SCREENSHOT_DIR)) {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
}

let nextCmdId = 1;
const commandQueue = [];
const pendingExecs = new Map(); // id -> { res, timer, action, createdAt }
let waitingPoll = null; // { res, timer }
let lastPollAt = 0;
let lastHeartbeat = { ts: 0, info: null };
const actionLog = [];

function addLog(entry) {
  actionLog.unshift({ ts: new Date().toISOString(), ...entry });
  if (actionLog.length > 30) actionLog.length = 30;
}

function sendJson(res, status, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  });
  res.end(body);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on('data', (c) => chunks.push(c));
    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf8');
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch (e) {
        reject(e);
      }
    });
    req.on('error', reject);
  });
}

function dispatchNextToPoll() {
  if (waitingPoll && commandQueue.length > 0) {
    const cmd = commandQueue.shift();
    const { res, timer } = waitingPoll;
    waitingPoll = null;
    clearTimeout(timer);
    sendJson(res, 200, cmd);
    return true;
  }
  return false;
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    });
    return res.end();
  }

  const url = new URL(req.url, `http://${HOST}:${PORT}`);

  if (req.method === 'GET' && url.pathname === '/status') {
    const now = Date.now();
    const lastSeenMs = Math.max(lastPollAt, lastHeartbeat.ts);
    const connected = lastSeenMs > 0 && now - lastSeenMs < 25000;
    return sendJson(res, 200, {
      ok: true,
      connected,
      lastSeenMsAgo: lastSeenMs ? now - lastSeenMs : null,
      queueLength: commandQueue.length,
      pendingCount: pendingExecs.size,
      info: lastHeartbeat.info,
      logs: actionLog.slice(0, 10),
    });
  }

  if (req.method === 'POST' && url.pathname === '/heartbeat') {
    try {
      const body = await readBody(req);
      lastHeartbeat = { ts: Date.now(), info: body };
      return sendJson(res, 200, { ok: true });
    } catch (e) {
      return sendJson(res, 400, { ok: false, error: e.message });
    }
  }

  if (req.method === 'GET' && url.pathname === '/poll') {
    lastPollAt = Date.now();
    if (commandQueue.length > 0) {
      const cmd = commandQueue.shift();
      return sendJson(res, 200, cmd);
    }
    if (waitingPoll) {
      clearTimeout(waitingPoll.timer);
      sendJson(waitingPoll.res, 204, {});
      waitingPoll = null;
    }
    const timer = setTimeout(() => {
      if (waitingPoll && waitingPoll.res === res) {
        waitingPoll = null;
        res.writeHead(204, {
          'Access-Control-Allow-Origin': '*',
        });
        res.end();
      }
    }, 18000);

    waitingPoll = { res, timer };
    req.on('close', () => {
      if (waitingPoll && waitingPoll.res === res) {
        clearTimeout(waitingPoll.timer);
        waitingPoll = null;
      }
    });
    return;
  }

  if (req.method === 'POST' && url.pathname === '/result') {
    lastPollAt = Date.now();
    try {
      const body = await readBody(req);
      const { id, ok, data, error } = body;
      const pending = pendingExecs.get(id);

      if (data && data.screenshotBase64) {
        const fname = (data.filename || `shot_${Date.now()}.png`).replace(/[^a-zA-Z0-9._-]/g, '_');
        const outPath = path.join(SCREENSHOT_DIR, fname);
        const b64 = data.screenshotBase64.replace(/^data:image\/\w+;base64,/, '');
        fs.writeFileSync(outPath, Buffer.from(b64, 'base64'));
        delete data.screenshotBase64;
        data.screenshotPath = outPath;
      }

      if (pending) {
        clearTimeout(pending.timer);
        pendingExecs.delete(id);
        addLog({ id, action: pending.action, ok: !!ok, error: error || null });
        sendJson(pending.res, 200, { ok: !!ok, data, error });
      }
      return sendJson(res, 200, { received: true });
    } catch (e) {
      return sendJson(res, 400, { ok: false, error: e.message });
    }
  }

  if (req.method === 'POST' && url.pathname === '/exec') {
    try {
      const body = await readBody(req);
      const { action, params = {}, timeoutMs = 35000 } = body;
      if (!action) {
        return sendJson(res, 400, { ok: false, error: 'Missing action' });
      }
      const id = nextCmdId++;
      const timer = setTimeout(() => {
        if (pendingExecs.has(id)) {
          pendingExecs.delete(id);
          addLog({ id, action, ok: false, error: 'Timeout waiting for Chrome extension' });
          sendJson(res, 504, {
            ok: false,
            error: 'Timeout waiting for Chrome extension. Is the extension loaded and enabled in Chrome?',
          });
        }
      }, timeoutMs);

      pendingExecs.set(id, { res, timer, action, createdAt: Date.now() });
      commandQueue.push({ id, action, params });
      dispatchNextToPoll();
      return;
    } catch (e) {
      return sendJson(res, 400, { ok: false, error: e.message });
    }
  }

  sendJson(res, 404, { ok: false, error: 'Not found' });
});

server.listen(PORT, HOST, () => {
  console.log(`Antigravity Browser Bridge listening on http://${HOST}:${PORT}`);
});

const http = require('http');

const BASE = 'http://127.0.0.1:9333';

function request(method, pathname, body = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(pathname, BASE);
    const data = body ? JSON.stringify(body) : null;
    const req = http.request(
      url,
      {
        method,
        headers: data
          ? { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(data) }
          : {},
      },
      (res) => {
        const chunks = [];
        res.on('data', (c) => chunks.push(c));
        res.on('end', () => {
          const text = Buffer.concat(chunks).toString('utf8');
          try {
            resolve(JSON.parse(text));
          } catch {
            resolve({ raw: text, status: res.statusCode });
          }
        });
      }
    );
    req.on('error', reject);
    if (data) req.write(data);
    req.end();
  });
}

async function exec(action, params = {}) {
  const res = await request('POST', '/exec', { action, params });
  console.log(JSON.stringify(res, null, 2));
  if (!res.ok) process.exit(1);
}

async function main() {
  const [, , cmd, ...args] = process.argv;
  if (!cmd || cmd === 'status') {
    const res = await request('GET', '/status');
    console.log(JSON.stringify(res, null, 2));
    return;
  }

  switch (cmd) {
    case 'tabs':
      return exec('tabs');
    case 'open':
      return exec('open', { url: args[0] });
    case 'focus':
      return exec('focus', { tabId: Number(args[0]) });
    case 'navigate':
      return exec('navigate', { tabId: Number(args[0]), url: args[1] });
    case 'screenshot':
      return exec('screenshot', {
        tabId: args[0] ? Number(args[0]) : null,
        filename: args[1] || `shot_${Date.now()}.png`,
      });
    case 'dom':
      return exec('dom', { tabId: Number(args[0]), filter: args[1] || '' });
    case 'text':
      return exec('text', { tabId: Number(args[0]) });
    case 'click':
      return exec('click', { tabId: Number(args[0]), target: args[1] });
    case 'type': {
      const clear = args.includes('--clear');
      const filtered = args.filter((a) => a !== '--clear');
      return exec('type', {
        tabId: Number(filtered[0]),
        target: filtered[1],
        text: filtered.slice(2).join(' '),
        clear,
      });
    }
    case 'key':
      return exec('key', { tabId: Number(args[0]), key: args[1] });
    case 'scroll':
      return exec('scroll', { tabId: Number(args[0]), dy: Number(args[1] || 500) });
    case 'eval':
      return exec('eval', { tabId: Number(args[0]), code: args.slice(1).join(' ') });
    case 'upload':
      return exec('upload', {
        tabId: Number(args[0]),
        selector: args[1],
        filePath: args[2],
      });
    default:
      console.error(`Unknown command: ${cmd}`);
      process.exit(1);
  }
}

main().catch((err) => {
  console.error('Bridge CLI error:', err.message);
  process.exit(1);
});

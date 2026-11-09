// 通用 CDP 截图:node shot.js <url> <out.png> [宽] [高] [full]
// 只启动/关闭自己拉起的 headless Chrome,不影响用户浏览器
const http = require('http');
const fs   = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const CHROME_CANDIDATES = [
  String.raw`C:\Program Files\Google\Chrome\Application\chrome.exe`,
  String.raw`C:\Program Files (x86)\Google\Chrome\Application\chrome.exe`,
  String.raw`C:\Program Files\Microsoft\Edge\Application\msedge.exe`,
];

function cdp(port, target, method, params = {}) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(`ws://127.0.0.1:${port}/devtools/page/${target}`);
    const id = Math.floor(Math.random() * 1e9);
    const timer = setTimeout(() => { try { ws.close(); } catch {} reject(new Error('timeout ' + method)); }, 60000);
    ws.addEventListener('open', () => ws.send(JSON.stringify({ id, method, params })));
    ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id === id) {
        clearTimeout(timer);
        ws.close();
        if (msg.error) reject(new Error(msg.error.message));
        else resolve(msg.result);
      }
    });
    ws.addEventListener('error', (e) => { clearTimeout(timer); reject(e); });
  });
}

function httpJson(port, urlPath) {
  return new Promise((resolve, reject) => {
    http.get({ host: '127.0.0.1', port, path: urlPath, headers: { Host: `localhost:${port}` } }, (res) => {
      let buf = '';
      res.on('data', c => buf += c);
      res.on('end', () => { try { resolve(JSON.parse(buf)); } catch (e) { reject(e); } });
    }).on('error', reject);
  });
}

const sleep = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  const url = process.argv[2];
  const out = process.argv[3];
  const W = parseInt(process.argv[4] || '1440', 10);
  const H = parseInt(process.argv[5] || '900', 10);
  const full = process.argv[6] === 'full';
  const scrollY = parseInt(process.argv[7] || '0', 10);
  if (!url || !out) { console.log('用法: node shot.js <url> <out.png> [宽] [高] [full]'); process.exit(2); }

  const chrome = CHROME_CANDIDATES.find(p => fs.existsSync(p));
  if (!chrome) { console.log('找不到 Chrome/Edge'); process.exit(3); }

  const userData = path.join('C:\\', `tmp_shot_${Date.now()}`);
  fs.rmSync(userData, { recursive: true, force: true });
  fs.mkdirSync(userData, { recursive: true });

  const port = 9400 + Math.floor(Math.random() * 300);
  const args = [
    '--headless=new', '--disable-gpu', '--no-sandbox', '--disable-dev-shm-usage', '--hide-scrollbars',
    '--disable-features=Translate,BackForwardCache', '--no-first-run', '--no-default-browser-check',
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${userData}`,
    `--window-size=${W},${H}`,
    'about:blank',
  ];
  const proc = spawn(chrome, args, { stdio: 'ignore', detached: true });
  proc.unref();

  let target = null;
  for (let i = 0; i < 40; i++) {
    await sleep(400);
    try {
      const list = await httpJson(port, '/json');
      const t = list.find(x => x.type === 'page');
      if (t) { target = t.webSocketDebuggerUrl.split('/').pop(); break; }
    } catch {}
  }
  if (!target) {
    console.log('FAIL: 无法连接 Chrome');
    try { process.kill(-proc.pid); } catch {}
    process.exit(4);
  }

  try {
    await cdp(port, target, 'Page.enable');
    await cdp(port, target, 'Emulation.setDeviceMetricsOverride', {
      width: W, height: H, deviceScaleFactor: 1, mobile: false,
    });
    await cdp(port, target, 'Page.navigate', { url });
    await sleep(3200);
    // 等图片解码完成
    await cdp(port, target, 'Runtime.evaluate', {
      expression: "(async()=>{try{if(document.images){await Promise.all([...document.images].map(i=>i.decode().catch(()=>{})))}}catch(e){}})()",
      awaitPromise: true,
    }).catch(() => {});
    await sleep(600);

    const params = { format: 'png' };
    if (full) { params.captureBeyondViewport = true; }
    else if (scrollY > 0) {
      // 按 y 偏移直接截取整页区域(不依赖滚动)
      params.captureBeyondViewport = true;
      params.clip = { x: 0, y: scrollY, width: W, height: H, scale: 1 };
    }
    const shot = await cdp(port, target, 'Page.captureScreenshot', params);
    fs.mkdirSync(path.dirname(out), { recursive: true });
    fs.writeFileSync(out, Buffer.from(shot.data, 'base64'));
    console.log(`OK ${out}  ${(fs.statSync(out).size / 1024).toFixed(0)}KB  ${W}x${H}${full ? ' (full)' : ''}`);
  } catch (e) {
    console.log('ERR', e.message);
  } finally {
    try { spawn('taskkill', ['/F', '/PID', String(proc.pid), '/T'], { stdio: 'ignore' }); } catch {}
    try { fs.rmSync(userData, { recursive: true, force: true }); } catch {}
  }
  process.exit(0);
})();

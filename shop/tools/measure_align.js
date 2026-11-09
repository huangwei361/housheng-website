// CDP 量测:读取页面各栏目容器的实际左右边界,判断是否居中
const http = require('http');
const fs = require('fs');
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
    ws.addEventListener('message', ev => {
      const msg = JSON.parse(ev.data);
      if (msg.id === id) {
        clearTimeout(timer); ws.close();
        if (msg.error) reject(new Error(msg.error.message)); else resolve(msg.result);
      }
    });
    ws.addEventListener('error', e => { clearTimeout(timer); reject(e); });
  });
}
function httpJson(port, urlPath) {
  return new Promise((resolve, reject) => {
    http.get({ host: '127.0.0.1', port, path: urlPath, headers: { Host: `localhost:${port}` } }, res => {
      let buf = '';
      res.on('data', c => buf += c);
      res.on('end', () => { try { resolve(JSON.parse(buf)); } catch (e) { reject(e); } });
    }).on('error', reject);
  });
}
const sleep = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  const url = process.argv[2];
  const W = parseInt(process.argv[3] || '1440', 10);
  const H = parseInt(process.argv[4] || '900', 10);

  const chrome = CHROME_CANDIDATES.find(p => fs.existsSync(p));
  const userData = path.join('C:\\', `tmp_measure_${Date.now()}`);
  fs.mkdirSync(userData, { recursive: true });
  const port = 9700 + Math.floor(Math.random() * 200);
  const args = ['--headless=new', '--disable-gpu', '--no-sandbox', '--disable-dev-shm-usage',
    '--hide-scrollbars', '--no-first-run', `--remote-debugging-port=${port}`,
    `--user-data-dir=${userData}`, `--window-size=${W},${H}`, 'about:blank'];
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
  if (!target) { console.log('FAIL chrome'); process.exit(4); }

  try {
    await cdp(port, target, 'Page.enable');
    await cdp(port, target, 'Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false });
    await cdp(port, target, 'Page.navigate', { url });
    await sleep(3500);
    const expr = `(()=>{
      const out = {vw: innerWidth, docW: document.documentElement.scrollWidth, items: []};
      const add = (label, el) => {
        if(!el) return;
        const r = el.getBoundingClientRect();
        const cs = getComputedStyle(el);
        out.items.push({label, left: Math.round(r.left), right: Math.round(r.right),
          w: Math.round(r.width), ml: cs.marginLeft, mr: cs.marginRight,
          maxw: cs.maxWidth, pad: cs.paddingLeft, cls: (el.className||'').toString().slice(0,40)});
      };
      add('body', document.body);
      document.querySelectorAll('.container').forEach((el,i)=>{
        const sec = el.closest('section') || el;
        const t = (el.querySelector('.section-title')||{}).textContent||'';
        add('container['+i+'] '+(t.trim().slice(0,12)), el);
      });
      add('flashGrid', document.getElementById('flashGrid'));
      add('categoryGrid', document.getElementById('categoryGrid'));
      add('featuredGrid', document.getElementById('featuredGrid'));
      add('couponGrid', document.getElementById('couponGrid'));
      add('advisorGrid', document.getElementById('advisorGrid'));
      add('careGrid', document.getElementById('careGrid'));
      return JSON.stringify(out);
    })()`;
    const r = await cdp(port, target, 'Runtime.evaluate', { expression: expr, returnByValue: true });
    const data = JSON.parse(r.result.value);
    console.log(`viewport=${data.vw} scrollWidth=${data.docW}`);
    console.log(`期望内容区 left=${(data.vw - 1280) / 2 + 20} right=${(data.vw + 1280) / 2 - 20}`);
    console.log('-'.repeat(96));
    for (const it of data.items) {
      console.log(`${(it.label + ' ').padEnd(30)} left=${String(it.left).padStart(5)} right=${String(it.right).padStart(5)} w=${String(it.w).padStart(5)}  ml=${it.ml} mr=${it.mr} maxw=${it.maxw} pad=${it.pad}`);
    }
  } catch (e) {
    console.log('ERR', e.message);
  } finally {
    try { spawn('taskkill', ['/F', '/PID', String(proc.pid), '/T'], { stdio: 'ignore' }); } catch {}
    try { fs.rmSync(userData, { recursive: true, force: true }); } catch {}
  }
  process.exit(0);
})();

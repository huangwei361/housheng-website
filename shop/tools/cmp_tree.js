// 精确比对：本地 vs 远端树（用 -z 避免路径转义），并找出模式差异
const fs = require('fs');
const os = require('os');
const path = require('path');
const https = require('https');
const { execFileSync } = require('child_process');

const ROOT = String.raw`C:\Users\64549\.minimax\大健康公司`;
const REPO = 'huangwei361/housheng-website';
const API = `https://api.github.com/repos/${REPO}`;

const raw = fs.readFileSync(path.join(os.homedir(), '.git-credentials'), 'utf8');
const TOKEN = raw.match(/https:\/\/[^:]+:([^@]+)@github\.com/)[1];

function api(method, p) {
  return new Promise((resolve, reject) => {
    const req = https.request(API + p, {
      method,
      headers: { 'Authorization': 'Bearer ' + TOKEN, 'Accept': 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28', 'User-Agent': 'housheng-push' },
      timeout: 90000,
    }, res => {
      const cs = []; res.on('data', c => cs.push(c));
      res.on('end', () => {
        const t = Buffer.concat(cs).toString('utf8');
        if (res.statusCode >= 200 && res.statusCode < 300) { try { resolve(JSON.parse(t)); } catch { resolve(t); } }
        else reject(new Error(res.statusCode + ' ' + t.slice(0, 200)));
      });
    });
    req.on('error', reject);
    req.on('timeout', () => req.destroy(new Error('timeout')));
    req.end();
  });
}
const gitBuf = (...a) => execFileSync('git', a, { cwd: ROOT, maxBuffer: 128 * 1024 * 1024 });
const git = (...a) => gitBuf(...a).toString('utf8').trim();

(async () => {
  const ref = await api('GET', '/git/ref/heads/main');
  const remoteSha = ref.object.sha;
  const commit = await api('GET', '/git/commits/' + remoteSha);
  console.log('远端 main =', remoteSha, ' 远端 tree =', commit.tree.sha);

  const remoteTree = await api('GET', '/git/trees/' + commit.tree.sha + '?recursive=1');
  const rMap = new Map();
  for (const e of remoteTree.tree) if (e.type === 'blob') rMap.set(e.path, e.mode + ' ' + e.sha);

  const lMap = new Map();
  const raw = gitBuf('ls-tree', '-r', '-z', 'HEAD').toString('utf8');
  for (const rec of raw.split('\0')) {
    if (!rec) continue;
    const tab = rec.indexOf('\t');
    const meta = rec.slice(0, tab).split(/\s+/);
    lMap.set(rec.slice(tab + 1), meta[0] + ' ' + meta[2]);
  }

  const diffs = [];
  for (const [p, v] of lMap) {
    if (!rMap.has(p)) diffs.push('仅本地: ' + p);
    else if (rMap.get(p) !== v) {
      const [lm, ls] = v.split(' '), [rm, rs] = rMap.get(p).split(' ');
      diffs.push((lm === rm ? '内容不同: ' : '模式不同: ') + p + '  本地[' + v + '] 远端[' + rMap.get(p) + ']');
    }
  }
  for (const [p] of rMap) if (!lMap.has(p)) diffs.push('仅远端: ' + p);

  console.log('本地文件数=' + lMap.size + ' 远端文件数=' + rMap.size);
  console.log(diffs.length ? '⚠ 差异 ' + diffs.length + ' 处:\n  ' + diffs.join('\n  ') : '✓ 文件内容与模式完全一致');
  console.log('本地 tree=' + git('rev-parse', 'HEAD^{tree}') + '  远端 tree=' + commit.tree.sha);
})().catch(e => { console.error('✗', e.message); process.exit(1); });

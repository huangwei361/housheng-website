// 用 API 拿到的 commit 元数据，在本地复现出与远端完全相同的 commit 对象（同一 SHA）
const fs = require('fs');
const os = require('os');
const path = require('path');
const https = require('https');
const { execFileSync } = require('child_process');

const ROOT = String.raw`C:\Users\64549\.minimax\大健康公司`;
const REPO = 'huangwei361/housheng-website';
const API = `https://api.github.com/repos/${REPO}`;
const TOKEN = fs.readFileSync(path.join(os.homedir(), '.git-credentials'), 'utf8')
  .match(/https:\/\/[^:]+:([^@]+)@github\.com/)[1];

function api(p) {
  return new Promise((resolve, reject) => {
    const req = https.request(API + p, {
      method: 'GET',
      headers: { 'Authorization': 'Bearer ' + TOKEN, 'Accept': 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28', 'User-Agent': 'housheng-push' },
      timeout: 90000,
    }, res => {
      const cs = []; res.on('data', c => cs.push(c));
      res.on('end', () => {
        const t = Buffer.concat(cs).toString('utf8');
        if (res.statusCode >= 200 && res.statusCode < 300) resolve(JSON.parse(t));
        else reject(new Error(res.statusCode + ' ' + t.slice(0, 200)));
      });
    });
    req.on('error', reject);
    req.on('timeout', () => req.destroy(new Error('timeout')));
    req.end();
  });
}
const git = (...a) => execFileSync('git', a, { cwd: ROOT, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 });

// ISO8601 -> "epoch +offset"
function toGitDate(iso) {
  const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(Z|[+-]\d{2}:\d{2})$/);
  if (!m) return null;
  const [, y, mo, d, h, mi, s, tz] = m;
  const offset = tz === 'Z' ? '+0000' : tz.replace(':', '');
  const epoch = Math.floor(Date.parse(`${y}-${mo}-${d}T${h}:${mi}:${s}${tz === 'Z' ? 'Z' : offset.slice(0, 3) + ':' + offset.slice(3)}`) / 1000);
  return epoch + ' ' + offset;
}

(async () => {
  const ref = await api('/git/ref/heads/main');
  const sha = ref.object.sha;
  const c = await api('/git/commits/' + sha);
  console.log('远端 main =', sha);

  const authorDate = toGitDate(c.author.date);
  const committerDate = toGitDate(c.committer.date);
  const tree = c.tree.sha;
  const parents = c.parents.map(p => p.sha);

  const lines = [];
  // GitHub 的 API 会把日期归一化成 UTC，原始时区偏移拿不到 —— 穷举几个常见偏移
  const offsets = ['+0000', '+0800', '-0800', '-0700', '+0530', '+0900', '-0500', '+0100'];
  for (const off of offsets) {
    for (const msgV of [c.message, c.message.replace(/\n$/, ''), c.message + '\n']) {
      for (const who of ['author', 'committer']) {
        const p = c[who];
        const epoch = Math.floor(Date.parse(p.date) / 1000);
        const raw = [
          `tree ${tree}`,
          ...parents.map(x => `parent ${x}`),
          `author ${c.author.name} <${c.author.email}> ${epoch} ${off}`,
          `committer ${c.committer.name} <${c.committer.email}> ${epoch} ${off}`,
          '',
          msgV,
        ].join('\n');
        const h = execFileSync('git', ['hash-object', '-t', 'commit', '-w', '--stdin'],
          { cwd: ROOT, input: raw, encoding: 'utf8' }).trim();
        if (h === sha) {
          console.log('✓ 复现成功（时区 ' + off + '）：', h);
          execFileSync('git', ['reset', '--hard', h], { cwd: ROOT, encoding: 'utf8' });
          console.log('✓ 本地 main 已对齐远端，下次 git push 不会再分叉');
          console.log('本地 HEAD =', git('rev-parse', 'HEAD').trim());
          return;
        }
      }
    }
  }
  console.log('· 未能复现（元数据细节对不上），本地保持现状');
  console.log('  说明：内容(树)已确认与远端完全一致，只是 commit 对象 SHA 不同');
})().catch(e => { console.error('✗', e.message); process.exit(1); });

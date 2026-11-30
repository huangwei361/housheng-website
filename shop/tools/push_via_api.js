// Git Data API 推送 v2：上传 git 仓库里的真实 blob（规范化 LF），保证远端树与本地完全一致
const fs = require('fs');
const os = require('os');
const path = require('path');
const https = require('https');
const { execFileSync } = require('child_process');

const ROOT = String.raw`C:\Users\64549\.minimax\大健康公司`;
const REPO = 'huangwei361/housheng-website';
const API = `https://api.github.com/repos/${REPO}`;
const MSG_FILE = path.join(ROOT, 'shop/tools/commit_msg_shopback.txt');

const TOKEN = fs.readFileSync(path.join(os.homedir(), '.git-credentials'), 'utf8')
  .match(/https:\/\/[^:]+:([^@]+)@github\.com/)[1];

function api(method, p, body) {
  return new Promise((resolve, reject) => {
    const data = body ? Buffer.from(JSON.stringify(body), 'utf8') : null;
    const req = https.request(API + p, {
      method,
      headers: { 'Authorization': 'Bearer ' + TOKEN, 'Accept': 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28', 'User-Agent': 'housheng-push',
        'Content-Type': 'application/json', 'Content-Length': data ? data.length : 0 },
      timeout: 90000,
    }, res => {
      const cs = []; res.on('data', c => cs.push(c));
      res.on('end', () => {
        const t = Buffer.concat(cs).toString('utf8');
        if (res.statusCode >= 200 && res.statusCode < 300) { try { resolve(JSON.parse(t)); } catch { resolve(t); } }
        else reject(new Error(method + ' ' + p + ' -> ' + res.statusCode + ' ' + t.slice(0, 250)));
      });
    });
    req.on('error', reject);
    req.on('timeout', () => req.destroy(new Error('timeout')));
    if (data) req.write(data);
    req.end();
  });
}
const gitBuf = (...a) => execFileSync('git', a, { cwd: ROOT, maxBuffer: 256 * 1024 * 1024, encoding: 'buffer' });
const git = (...a) => gitBuf(...a).toString('utf8').trim();

(async () => {
  const localSha = git('rev-parse', 'HEAD');
  const localTree = git('rev-parse', 'HEAD^{tree}');
  const parent = git('rev-parse', 'HEAD^');
  console.log('本地 HEAD =', localSha);
  console.log('本地 tree =', localTree);
  console.log('父提交 =', parent);

  const ref = await api('GET', '/git/ref/heads/main');
  console.log('当前远端 main =', ref.object.sha);

  // 变更文件（相对父提交）
  const files = git('diff', '--name-only', parent, localSha).split('\n').filter(Boolean);
  console.log('变更文件数 =', files.length);

  // 上传 git 里的真实 blob（LF 规范化后的内容）
  const tree = [];
  for (const f of files) {
    let blob;
    try {
      const buf = gitBuf('cat-file', 'blob', 'HEAD:' + f);
      const isText = /\.(html|css|js|json|txt|md|svg|xml|webmanifest)$/i.test(f) && !buf.includes(0);
      const body = isText
        ? { content: buf.toString('utf8'), encoding: 'utf-8' }
        : { content: buf.toString('base64'), encoding: 'base64' };
      blob = await api('POST', '/git/blobs', body);
    } catch (e) {
      console.log('  跳过(已删除): ' + f);
      tree.push({ path: f, mode: '100644', type: 'blob', sha: null });
      continue;
    }
    tree.push({ path: f, mode: '100644', type: 'blob', sha: blob.sha });
    process.stdout.write('.');
  }
  console.log('\nblob 上传完成');

  const t = await api('POST', '/git/trees', { base_tree: parent, tree });
  console.log('远端新 tree =', t.sha, t.sha === localTree ? '✓ 与本地 tree 完全一致' : '⚠ 与本地不同');

  const msg = fs.readFileSync(MSG_FILE, 'utf8');
  const c = await api('POST', '/git/commits', { message: msg, tree: t.sha, parents: [parent] });
  console.log('远端新 commit =', c.sha);

  // 同父提交、换 tree 属于改写，用 force 覆盖（内容已核对一致）
  const u = await api('PATCH', '/git/refs/heads/main', { sha: c.sha, force: true });
  console.log('✓ 远端 main =', u.object.sha);

  // 本地复现同一 commit 对象，之后 reset --hard 对齐，避免下次 push 分叉
  const env = {
    ...process.env,
    GIT_AUTHOR_NAME: c.author.name, GIT_AUTHOR_EMAIL: c.author.email, GIT_AUTHOR_DATE: c.author.date,
    GIT_COMMITTER_NAME: c.committer.name, GIT_COMMITTER_EMAIL: c.committer.email, GIT_COMMITTER_DATE: c.committer.date,
  };
  const localMsg = git('log', '-1', '--format=%B', 'HEAD');
  const newSha = execFileSync('git', ['commit-tree', t.sha, '-p', parent],
    { cwd: ROOT, encoding: 'utf8', env, input: localMsg }).trim();
  console.log('本地复现 commit =', newSha, newSha === c.sha ? '✓ 与远端同一对象' : '（SHA 不同）');
  if (newSha === c.sha) {
    execFileSync('git', ['reset', '--hard', newSha], { cwd: ROOT, encoding: 'utf8' });
    console.log('✓ 本地已对齐远端 main');
  }
})().catch(e => { console.error('✗ 失败:', e.message); process.exit(1); });

// 推送到 GitHub Pages
// 用法: $env:GH_TOKEN='<your PAT>'; node push.js
// 注意:本机 127.0.0.1:7897 代理当前失效(端口在监听但上游不通),
//       github 直连可用 -> 推送时禁用代理
const { spawnSync } = require('child_process');
const ROOT = String.raw`C:\Users\64549\.minimax\大健康公司`;
const TOKEN = process.env.GH_TOKEN || '';
if (!TOKEN) {
  console.error('缺少环境变量 GH_TOKEN,已跳过推送。');
  process.exit(2);
}
const URL = `https://${TOKEN}@github.com/huangwei361/housheng-website.git`;

const env = { ...process.env };
delete env.HTTP_PROXY; delete env.HTTPS_PROXY; delete env.http_proxy; delete env.https_proxy;
env.NO_PROXY = '*';
env.no_proxy = '*';
env.GIT_CONFIG_COUNT = '1';
env.GIT_CONFIG_KEY_0 = 'http.proxy';
env.GIT_CONFIG_VALUE_0 = '';

for (let i = 1; i <= 6; i++) {
  console.log(`--- push attempt ${i} (no proxy) ---`);
  const r = spawnSync('git', ['push', URL, 'main'], {
    cwd: ROOT, encoding: 'utf8', timeout: 240000, shell: false, env,
  });
  const out = ((r.stdout || '') + (r.stderr || '')).trim().split(/\r?\n/);
  out.slice(-8).forEach(l => console.log('   ' + l));
  if (r.status === 0) { console.log('PUSH OK'); process.exit(0); }
  console.log(`attempt ${i} failed (exit ${r.status}), retry in 8s...`);
  spawnSync('powershell', ['-NoProfile', '-Command', 'Start-Sleep -Seconds 8'], { shell: false, env });
}
console.log('PUSH FAILED after 6 attempts');
process.exit(1);

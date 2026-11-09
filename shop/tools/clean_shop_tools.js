// 清理会被发布到 GitHub Pages 的开发残留(website/shop/tools/)
const fs = require('fs');
const path = require('path');
const ROOT = String.raw`C:\Users\64549\.minimax\大健康公司`;
const T = path.join(ROOT, 'website', 'shop', 'tools');

const files = ['cdp_run.log', 'real_click.log', '_check.py', '_inject.html',
  '_preload_cart.html', '_test_cart.html'];
for (const f of files) {
  const p = path.join(T, f);
  if (fs.existsSync(p)) { fs.rmSync(p, { force: true }); console.log('rm', f); }
}
const smoke = path.join(T, 'smoke');
if (fs.existsSync(smoke)) { fs.rmSync(smoke, { recursive: true, force: true }); console.log('rm smoke/ (recursively)'); }
console.log('剩余:', fs.existsSync(T) ? fs.readdirSync(T) : '(tools 目录已空)');

// 第二轮修复: 暴力替换所有 broken 块
const fs = require('fs');
const path = require('path');

const ROOT = String.raw`C:\Users\64549\.minimax\大健康公司`;

function walk(dir, files = []) {
  for (const name of fs.readdirSync(dir)) {
    const p = path.join(dir, name);
    const stat = fs.statSync(p);
    if (stat.isDirectory()) {
      if (['smoke', 'tools', '_edge_profile', '_edge_p5', '_edge_p6'].includes(name) || name.startsWith('_')) continue;
      walk(p, files);
    } else if (p.endsWith('.html')) {
      files.push(p);
    }
  }
  return files;
}

const allHtml = walk(path.join(ROOT, 'website'));
let fixed = 0;

for (const f of allHtml) {
  let html = fs.readFileSync(f, 'utf8');
  const rel = path.relative(ROOT, f).replace(/\\/g, '/');
  const dirDepth = rel.split('/').length - 1;
  const prefix = dirDepth === 1 ? './' : '../'.repeat(dirDepth - 1);
  const swPath = `${prefix}sw.js`;
  const dmPath = `${prefix}darkmode.js`;
  const replacement = `<script src="${dmPath}"></script>\n<script>\nif('serviceWorker' in navigator){\n  navigator.serviceWorker.register('${swPath}').catch(()=>{});\n}\n</script>`;

  // 暴力替换:任何在 if('serviceWorker' in navigator){ 块中包含 navigator.serviceWorker.register 的整块
  // 用宽松的 regex
  const patterns = [
    // 完整 broken 块: <script>\nif(...){<script src=..></script>\n<script>\nif(...){ navigator.serviceWorker.register(...)\n}\n}</script>
    /<script>\s*if\('serviceWorker' in navigator\)\{[\s\S]*?<script src="[^"]*darkmode\.js"[^>]*><\/script>\s*<script>\s*if\('serviceWorker' in navigator\)\{[\s\S]*?navigator\.serviceWorker\.register\([^)]*\)[\s\S]*?\}\s*\}<\/script>/g,
    // 单独的 broken: <script>\nif(...){<script src=..></script>\n<script>\nif(...){...register...}\n}</script>
    /<script>\s*if\('serviceWorker' in navigator\)\{[\s\S]*?navigator\.serviceWorker\.register\('website\/details\/sw\.js'\)[\s\S]*?\}\s*\}<\/script>/g,
    // 单层: <script>\nif(...){ register(...) }\n}</script> with absolute path
    /<script>\s*if\('serviceWorker' in navigator\)\{\s*navigator\.serviceWorker\.register\('website[^']*'\)\.catch\(\(\)=>\{\}\);\s*\}\s*\}<\/script>/g,
  ];

  let before = html;
  for (const re of patterns) {
    html = html.replace(re, replacement);
  }
  if (html !== before) {
    fs.writeFileSync(f, html, 'utf8');
    fixed++;
  }
}
console.log('Processed/fixed:', fixed, '/', allHtml.length);
// 全站本地资源引用校验:扫描所有 HTML/JS/CSS 的 src/href,报告 404
const fs = require('fs');
const path = require('path');
const ROOT = String.raw`C:\Users\64549\.minimax\大健康公司`;

function walk(dir, out, exts) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.name === 'node_modules' || e.name === '.git') continue;
    if (e.isDirectory()) walk(p, out, exts);
    else if (exts.some(x => e.name.endsWith(x))) out.push(p);
  }
  return out;
}

const files = walk(path.join(ROOT, 'website'), [], ['.html', '.js', '.css']);
const bad = [];
let checked = 0;

for (const f of files) {
  const rel = path.relative(ROOT, f).replace(/\\/g, '/');
  const s = fs.readFileSync(f, 'utf8');
  const refs = [];
  // HTML: src / href
  for (const m of s.matchAll(/(?:src|href)\s*=\s*["']([^"']+)["']/g)) refs.push(m[1]);
  // CSS: url(...)
  for (const m of s.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/g)) refs.push(m[1]);
  // JS 字符串里的路径
  for (const m of s.matchAll(/["']((?:\.\.?\/)?(?:assets|images|js|css)\/[^"']+\.(?:jpg|jpeg|png|svg|gif|webp|css|js|json))["']/g)) refs.push(m[1]);

  const dir = path.dirname(f);
  // JS 文件里的相对路径应相对页面目录(website/shop/),而非 js/
  const baseDir = f.endsWith('.js') ? path.join(ROOT, 'website', 'shop') : dir;
  for (const r of refs) {
    if (!r || /^(https?:|data:|mailto:|tel:|#|javascript:)/i.test(r)) continue;
    if (r.includes('${') || r.includes('{{')) continue;   // 模板变量,运行时拼接
    const clean = r.split('#')[0].split('?')[0];
    if (!clean) continue;
    const target = path.resolve(baseDir, clean);
    if (!target.startsWith(ROOT)) continue;
    checked++;
    if (!fs.existsSync(target)) bad.push(`${rel}  ->  ${clean}`);
  }
}

console.log(`检查引用 ${checked} 条`);
if (bad.length) {
  console.log(`\n❌ 缺失 ${bad.length} 条:`);
  [...new Set(bad)].forEach(b => console.log('  ' + b));
} else {
  console.log('\n✅ 全部本地资源引用有效');
}

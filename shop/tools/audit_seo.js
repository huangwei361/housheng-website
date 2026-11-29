// SEO 精细审计：重复 title / description 及其文件、无 H1 页面、og:image 缺失
const fs = require('fs');
const path = require('path');
const ROOT = String.raw`C:\Users\64549\.minimax\大健康公司`;
const SITE = path.join(ROOT, 'website');
function walk(dir, out) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.name === 'node_modules' || e.name === '.git') continue;
    if (e.isDirectory()) walk(p, out);
    else if (e.name.endsWith('.html')) out.push(p);
  }
  return out;
}
const files = walk(SITE, []);
const titles = new Map(), descs = new Map();
const noH1 = [], noOg = [];
for (const f of files) {
  const rel = path.relative(ROOT, f).replace(/\\/g, '/');
  const s = fs.readFileSync(f, 'utf8');
  const t = (s.match(/<title>([^<]*)<\/title>/) || [, ''])[1].trim();
  const d = (s.match(/<meta name="description" content="([^"]*)"/) || [, ''])[1].trim();
  if (t) { if (!titles.has(t)) titles.set(t, []); titles.get(t).push(rel); }
  if (d) { if (!descs.has(d)) descs.set(d, []); descs.get(d).push(rel); }
  if (!/<h1[\s>]/.test(s)) noH1.push(rel);
  if (!/property="og:image"/.test(s)) noOg.push(rel);
}
console.log('===== 重复 TITLE =====');
for (const [k, v] of titles) if (v.length > 1) {
  console.log(`\n「${k}」 ×${v.length}`);
  v.forEach(x => console.log('   ' + x));
}
console.log('\n===== 重复 DESCRIPTION =====');
for (const [k, v] of descs) if (v.length > 1) {
  console.log(`\n「${k}」 ×${v.length}`);
  v.forEach(x => console.log('   ' + x));
}
console.log('\n===== 无 H1 =====');
noH1.forEach(x => console.log('   ' + x));
console.log('\n===== 无 og:image =====');
noOg.forEach(x => console.log('   ' + x));

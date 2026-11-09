// 修复 60 个详情页的样式表路径:style.css → ../style.css(原来一直 404,页面裸奔)
// 同时兜底检查 logo / favicon 等相对路径
const fs = require('fs');
const path = require('path');

const ROOT = String.raw`C:\Users\64549\.minimax\大健康公司`;
const DIR = path.join(ROOT, 'website', 'details');

let fixed = 0, other = [];
for (const f of fs.readdirSync(DIR).filter(x => x.endsWith('.html'))) {
  const p = path.join(DIR, f);
  let s = fs.readFileSync(p, 'utf8');
  const before = s;
  s = s.replace('<link rel="stylesheet" href="style.css">', '<link rel="stylesheet" href="../style.css">');
  // 兜底:任何指向 website/details 内不存在文件的相对引用
  const refs = [...s.matchAll(/(?:src|href)="([^"#:]+)"/g)].map(m => m[1]);
  for (const r of refs) {
    if (/^(https?:|mailto:|tel:|data:|\/)/.test(r)) continue;
    const abs = path.resolve(DIR, r);
    if (!fs.existsSync(abs)) other.push(`${f} -> ${r}`);
  }
  if (s !== before) { fs.writeFileSync(p, s, 'utf8'); fixed++; }
}
console.log(`详情页样式表路径修复:${fixed}/60 页`);
if (other.length) {
  console.log('其他失效相对引用:');
  [...new Set(other)].forEach(x => console.log('  ' + x));
} else {
  console.log('其他相对引用全部有效');
}

// 全站修正 HTML 里的失效相对路径(manifest / stylesheet / 图标 / 页面链接)
// 对每个 <link rel=manifest>、<link rel=stylesheet> 按所在目录重算正确相对路径
const fs = require('fs');
const path = require('path');

const ROOT = String.raw`C:\Users\64549\.minimax\大健康公司`;
const WEB = path.join(ROOT, 'website');

function walk(dir, out = []) {
  for (const n of fs.readdirSync(dir)) {
    const p = path.join(dir, n);
    const st = fs.statSync(p);
    if (st.isDirectory()) walk(p, out);
    else if (p.endsWith('.html')) out.push(p);
  }
  return out;
}

const files = walk(WEB);
let manifestFix = 0, cssFix = 0, broken = [];

for (const f of files) {
  const rel = path.relative(ROOT, f).replace(/\\/g, '/');
  const dir = path.dirname(f);
  let s = fs.readFileSync(f, 'utf8');
  const before = s;

  // manifest: 统一指向 website/manifest.json
  s = s.replace(/<link rel="manifest" href="[^"]*">/g, () => {
    manifestFix++;
    const target = path.relative(dir, path.join(WEB, 'manifest.json')).replace(/\\/g, '/');
    return `<link rel="manifest" href="${target}">`;
  });

  // stylesheet: 指向同目录或上级的 style.css / shop/css/style.css
  s = s.replace(/<link rel="stylesheet" href="([^"]+)">/g, (m, href) => {
    if (/^(https?:|\/)/.test(href)) return m;
    if (fs.existsSync(path.resolve(dir, href))) return m;
    // 尝试找真实的样式表
    const cands = [
      path.join(WEB, 'style.css'),
      path.join(WEB, 'shop', 'css', 'style.css'),
    ];
    for (const c of cands) {
      const t = path.relative(dir, c).replace(/\\/g, '/');
      if (fs.existsSync(c)) { cssFix++; return `<link rel="stylesheet" href="${t}">`; }
    }
    return m;
  });

  if (s !== before) fs.writeFileSync(f, s, 'utf8');

  // 扫描失效引用
  const refs = [...s.matchAll(/(?:src|href)="([^"#:]+)"/g)].map(m => m[1]);
  for (const r of refs) {
    if (/^(https?:|mailto:|tel:|data:|javascript:|\/)/.test(r)) continue;
    if (r.startsWith('#')) continue;
    const abs = path.resolve(dir, r.split('?')[0].split('#')[0]);
    if (!fs.existsSync(abs)) broken.push(`${rel} -> ${r}`);
  }
}

console.log(`扫描 ${files.length} 个 HTML`);
console.log(`manifest 路径修正 ${manifestFix} 处`);
console.log(`stylesheet 路径修正 ${cssFix} 处`);
if (broken.length) {
  console.log(`\n仍失效的相对引用 ${broken.length} 条:`);
  [...new Set(broken)].forEach(x => console.log('  ' + x));
} else {
  console.log('\n所有相对引用均有效');
}

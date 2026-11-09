// 扫描全站残留的 emoji / 纯色块视觉占位,输出精确位置便于批量替换
const fs = require('fs');
const path = require('path');

const ROOT = String.raw`C:\Users\64549\.minimax\大健康公司`;
const WEB = path.join(ROOT, 'website');

function walk(dir, out = []) {
  for (const n of fs.readdirSync(dir)) {
    const p = path.join(dir, n);
    if (fs.statSync(p).isDirectory()) { if (!n.startsWith('_') && n !== 'smoke' && n !== 'tools') walk(p, out); }
    else if (p.endsWith('.html')) out.push(p);
  }
  return out;
}

// 占位特征:元素内容只有一个 emoji / 短符号,且带大字号或渐变背景
const PATTERNS = [
  { name: 'icon-emoji', re: /<div style="font-size:\s*(\d+)px;[^"]*">\s*([^\u4e00-\u9fa5<]{1,3})\s*<\/div>/g },
  { name: 'tile-emoji', re: /<div style="([^"]*background:\s*linear-gradient[^"]*)">\s*([^\u4e00-\u9fa5<]{1,4})\s*<\/div>/g },
];

const rows = [];
for (const f of walk(WEB)) {
  const rel = path.relative(ROOT, f).replace(/\\/g, '/');
  const s = fs.readFileSync(f, 'utf8');
  const lines = s.split(/\r?\n/);
  lines.forEach((line, i) => {
    for (const p of PATTERNS) {
      p.re.lastIndex = 0;
      let m;
      while ((m = p.re.exec(line))) {
        const sym = m[2].trim();
        if (!sym || /^[\s\d.,:;%+\-/*()#'"()\[\]]+$/.test(sym)) continue;
        // 过滤普通图标(< 3 字符且是常用符号,主要排除 emoji)
        if (!/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(sym)) continue;
        rows.push({ rel, line: i + 1, kind: p.name, sym, text: line.trim().slice(0, 120) });
      }
    }
  });
}

// 按文件汇总
const byFile = {};
for (const r of rows) (byFile[r.rel] ||= []).push(r);
console.log(`共发现 ${rows.length} 处残留占位\n`);
for (const [f, rs] of Object.entries(byFile)) {
  console.log(`${f}  (${rs.length})`);
  const kinds = {};
  rs.forEach(r => { kinds[r.kind] ||= new Set(); kinds[r.kind].add(r.sym); });
  for (const [k, set] of Object.entries(kinds)) console.log(`   ${k}: ${[...set].join(' ')}`);
  console.log(`   首个 L${rs[0].line}: ${rs[0].text}`);
}

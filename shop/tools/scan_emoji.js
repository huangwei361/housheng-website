// 扫描全站 HTML 中残留的 emoji 占位 + 其容器上下文
const fs = require('fs');
const path = require('path');

const ROOT = String.raw`C:\Users\64549\.minimax\大健康公司`;
const WEB = path.join(ROOT, 'website');

const EMOJI = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}\u{2190}-\u{21FF}\u{1F000}-\u{1F2FF}]/u;

function walk(dir, out) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (e.name.endsWith('.html')) out.push(p);
  }
  return out;
}

const files = walk(WEB, []);
const rows = [];

for (const f of files) {
  const rel = path.relative(ROOT, f).replace(/\\/g, '/');
  const lines = fs.readFileSync(f, 'utf8').split(/\r?\n/);
  lines.forEach((ln, i) => {
    if (!EMOJI.test(ln)) return;
    // 找开标签
    const openMatch = ln.match(/<(\w+)([^>]*)>/);
    const inner = ln.replace(/<[^>]*>/g, '').trim();
    const emojis = [...new Set((inner.match(new RegExp(EMOJI.source, 'gu')) || []))];
    if (!emojis.length) return;
    rows.push({
      file: rel,
      line: i + 1,
      tag: openMatch ? openMatch[1] : '?',
      cls: openMatch ? (openMatch[2].match(/class="([^"]*)"/) || [])[1] || '' : '',
      style: openMatch ? (openMatch[2].match(/style="([^"]*)"/) || [])[1] || '' : '',
      emojis: emojis.join(' '),
    });
  });
}

const byFile = {};
for (const r of rows) {
  byFile[r.file] = byFile[r.file] || [];
  byFile[r.file].push(r);
}

for (const [f, list] of Object.entries(byFile)) {
  console.log(`\n### ${f}  (${list.length})`);
  for (const r of list) {
    console.log(`  L${r.line}\t<${r.tag}${r.cls ? ' class="' + r.cls + '"' : ''}>\t${r.emojis}\t${r.style.slice(0, 70)}`);
  }
}
console.log(`\n总计 ${rows.length} 行含 emoji`);

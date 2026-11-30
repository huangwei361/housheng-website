// 扫描 HTML 里的嵌套 <a>：外层 <a> 内部还有 <a> 会让 HTML5 解析器重建元素，
// 把外层锚点拆散（子元素被挤到锚点外面），布局直接坏掉。
// 用法：node audit_nested_anchor.js [目录]
const fs = require('fs');
const path = require('path');

const root = process.argv[2] || path.join(__dirname, '..', '..', 'website');
const skip = new Set(['node_modules', '.git', 'tools', '原始记录']);

const files = [];
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (skip.has(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (e.name.endsWith('.html')) files.push(p);
  }
})(root);

let total = 0;
for (const file of files) {
  const html = fs.readFileSync(file, 'utf8');
  const re = /<a\b[^>]*>/gi;
  const hits = [];
  let m;
  while ((m = re.exec(html)) !== null) {
    const tag = m[0];
    if (/\/>$/.test(tag)) continue;
    // 找到对应的 </a>：从当前位置起数 a 标签的开关
    const rest = html.slice(m.index);
    const closeRe = /<a\b[^>]*>|<\/a>/gi;
    let depth = 0, cm, endIdx = -1;
    while ((cm = closeRe.exec(rest)) !== null) {
      if (cm[0][1] === '/') { depth--; if (depth === 0) { endIdx = m.index + cm.index; break; } }
      else if (!/\/>$/.test(cm[0])) depth++;
    }
    if (endIdx === -1) continue;
    const inner = html.slice(m.index + tag.length, endIdx);
    const innerA = (inner.match(/<a\b/gi) || []).length;
    if (innerA > 0) {
      const line = html.slice(0, m.index).split('\n').length;
      const titleMatch = (inner.match(/>([^<>]{0,40})</) || [])[1] || '';
      hits.push({ line, outerTag: tag.slice(0, 90), innerCount: innerA, firstText: titleMatch.trim() });
      total += innerA;
      re.lastIndex = endIdx;
    }
  }
  if (hits.length) {
    console.log(path.relative(root, file) + '  -> ' + hits.length + ' 处');
    for (const h of hits) console.log('   L' + h.line + '  内嵌 <a> ×' + h.innerCount + '  ' + h.outerTag + '  | 首个文本: ' + h.firstText);
  }
}
console.log('\n合计内嵌 <a>：' + total + ' 处');

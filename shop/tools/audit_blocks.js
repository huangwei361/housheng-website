// 区块级图片审计：找出"有标题有正文但整块没有任何图片"的卡片/section
// 识别能力：<img>、background-image:、内联 background: 简写里的 url()、<source srcset>、<video poster>
const fs = require('fs');
const path = require('path');
const ROOT = String.raw`C:\Users\64549\.minimax\大健康公司`;
const SITE = path.join(ROOT, 'website');

function walk(dir, out) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === 'node_modules' || e.name === '.git') continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (e.name.endsWith('.html')) out.push(p);
  }
  return out;
}

const VOID = new Set(['area','base','br','col','embed','hr','img','input','link','meta','source','track','wbr']);

// 极简 HTML 树解析
function parse(html) {
  const root = { tag: '#root', attrs: {}, children: [], parent: null };
  let cur = root;
  const stack = [root];
  const re = /<!--[\s\S]*?-->|<\/([a-zA-Z][a-zA-Z0-9-]*)\s*>|<([a-zA-Z][a-zA-Z0-9-]*)((?:"[^"]*"|'[^']*'|[^>"'])*?)(\/?)>|<\?[\s\S]*?\?>|<!DOCTYPE[^>]*>/gi;
  let m, last = 0;
  while ((m = re.exec(html))) {
    if (m.index > last) {
      const txt = html.slice(last, m.index);
      if (txt.trim()) cur.children.push({ tag: '#text', text: txt, parent: cur });
    }
    last = re.lastIndex;
    if (m[0].startsWith('<!--') || m[0].startsWith('<?') || m[0].startsWith('<!')) continue;
    if (m[1]) { // 闭合
      for (let i = stack.length - 1; i > 0; i--) {
        if (stack[i].tag === m[1].toLowerCase()) { stack.length = i; cur = stack[i - 1]; break; }
      }
      continue;
    }
    const tag = m[2].toLowerCase();
    const attrs = {};
    const ar = /([a-zA-Z_:][-a-zA-Z0-9_:.]*)\s*=\s*("([^"]*)"|'([^']*)'|([^\s"'>]+))/g;
    let a;
    while ((a = ar.exec(m[3] || ''))) attrs[a[1].toLowerCase()] = (a[3] !== undefined ? a[3] : a[4] !== undefined ? a[4] : a[5] || '');
    const node = { tag, attrs, children: [], parent: cur };
    cur.children.push(node);
    if (!VOID.has(tag) && !m[4]) { stack.push(node); cur = node; }
  }
  return root;
}

function innerHTML(node) {
  return node.children.map(c => c.tag === '#text' ? c.text : `<${c.tag}>`).join(' ');
}
function textOf(node) {
  if (!node) return '';
  if (node.tag === '#text') return node.text;
  if (!Array.isArray(node.children)) return '';
  return node.children.map(textOf).join(' ');
}
function cls(node) { return ((node.attrs || {}).class || '').toLowerCase(); }
function hasImg(node) {
  if (node.tag === 'img' || node.tag === 'source' || node.tag === 'video') return true;
  const st = ((node.attrs || {}).style || '');
  // 覆盖三种写法：
  //   background-image: url(...)          —— 直接长写法
  //   background-image:linear-gradient(...),url(...) —— 渐变 + 图（长写法）
  //   background: linear-gradient(...),url(...)      —— 简写
  if (/background-image\s*:[^;]*url\(/i.test(st)) return true;
  if (/(^|[;\s])background\s*:[^;]*url\(/i.test(st)) return true;
  if (/background\s*:\s*url\(/i.test(st)) return true;
  return false;
}
function imgCount(node) {
  if (!node || !Array.isArray(node.children)) return 0;
  let n = hasImg(node) ? 1 : 0;
  for (const c of node.children) n += imgCount(c);
  return n;
}
function isBlock(node) {
  const c = cls(node);
  if (node.tag === 'section') return true;
  if (node.tag === 'div' && /(card|panel|block|feature|item|grid-item|tile|step|band|row|hero|strip|box|module|list|wrap)/.test(c)) return true;
  return false;
}
function headingOf(node) {
  for (const c of node.children) {
    if (c.tag === 'h1' || c.tag === 'h2' || c.tag === 'h3' || c.tag === 'h4') {
      const t = textOf(c).trim().replace(/\s+/g, ' ');
      if (t) return { tag: c.tag, text: t };
    }
  }
  for (const c of node.children) {
    if (isBlock(c)) { const h = headingOf(c); if (h) return h; }
  }
  return null;
}
function walkBlocks(node, out, depth, ancImg) {
  const selfImg = hasImg(node);
  const here = ancImg || selfImg;
  for (const c of node.children) {
    if (c.tag === '#text') continue;
    if (isBlock(c) && depth < 6) {
      const h = headingOf(c);
      if (h) {
        const t = textOf(c).replace(/\s+/g, ' ').trim();
        // 祖先已含背景图（如 .hero 的 background-image）时，本块不再算"无图"
        out.push({ node: c, heading: h, chars: t.length, imgs: imgCount(c), anc: here, cls: cls(c) });
      }
    }
    walkBlocks(c, out, depth + 1, here);
  }
}

const files = walk(SITE, []).sort();
const NODETAIL = process.argv.includes('--nodetail');
const report = [];
for (const f of files) {
  const rel = path.relative(ROOT, f).replace(/\\/g, '/');
  if (NODETAIL && rel.includes('/details/')) continue;
  const html = fs.readFileSync(f, 'utf8');
  const tree = parse(html);
  const body = tree.children.find(c => c.tag === 'body') || tree;
  const blocks = [];
  walkBlocks(body, blocks, 0, false);
  // 区块套区块会产生重复：只保留"最外层有标题的块"
  const seen = new Set();
  const bare = blocks.filter(b => {
    if (b.imgs > 0) return false;
    if (b.anc) return false;            // 祖先已有背景图
    if (b.chars < 60) return false;       // 太短不算"纯文字区块"
    const key = b.heading.text;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  if (bare.length) report.push({ rel, bare, total: blocks.length, pageImgs: imgCount(body) });
}

console.log('='.repeat(100));
console.log('【区块级图片审计】纯文字区块（≥60字符正文、整块 0 图）');
console.log('='.repeat(100));
let n = 0;
for (const r of report) {
  console.log(`\n■ ${r.rel}   (页面共 ${r.total} 个带标题区块 / ${r.pageImgs} 张图)`);
  for (const b of r.bare) {
    n++;
    console.log(`   - [${b.heading.tag}] ${b.heading.text.slice(0, 40)}   正文${b.chars}字  class="${b.cls.slice(0, 60)}"`);
  }
}
console.log('\n' + '='.repeat(100));
console.log(`合计纯文字区块：${n}`);

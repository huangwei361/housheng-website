// 全站审计:结构 / 逻辑 / 图片 / SEO
const fs = require('fs');
const path = require('path');
const ROOT = String.raw`C:\Users\64549\.minimax\大健康公司`;
const SITE = path.join(ROOT, 'website');

function walk(dir, out, exts) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.name === 'node_modules' || e.name === '.git') continue;
    if (e.isDirectory()) walk(p, out, exts);
    else if (!exts || exts.some(x => e.name.endsWith(x))) out.push(p);
  }
  return out;
}

const files = walk(SITE, [], ['.html']);
const EMOJI_BIG = /<div[^>]*(font-size:\s*(?:3[0-9]|[4-9][0-9]|\d{3,})px|class="(?:emoji-xl|card-image|photo-tile|empty-state)[^"]*")[^>]*>\s*([\s\S]{0,6}?)\s*<\/div>/g;

const rows = [];
const linkMap = new Map();   // target -> [sources]
const titles = new Map();
const descs = new Map();

for (const f of files) {
  const rel = path.relative(ROOT, f).replace(/\\/g, '/');
  const s = fs.readFileSync(f, 'utf8');
  const dir = path.dirname(f);

  const title = (s.match(/<title>([^<]*)<\/title>/) || [])[1] || '';
  const desc = (s.match(/<meta name="description" content="([^"]*)"/) || [])[1] || '';
  const ogImg = (s.match(/<meta property="og:image" content="([^"]*)"/) || [])[1] || '';
  const ogTitle = (s.match(/<meta property="og:title"/) || [])[0] || '';
  const canonical = (s.match(/<link rel="canonical" href="([^"]*)"/) || [])[1] || '';
  const h1 = (s.match(/<h1[\s>]/g) || []).length;
  const imgs = (s.match(/<img\s/g) || []).length;
  // 背景图要同时认三种写法，否则会误报 NO-IMG：
  //   background-image: url(...)                 长写法
  //   background-image:linear-gradient(...),url(...)  渐变+图（长写法）
  //   background: linear-gradient(...),url(...)       简写
  const bgImgs = (s.match(/background(?:-image)?\s*:[^;"']*url\(/gi) || []).length;
  const emojis = [...s.matchAll(EMOJI_BIG)].map(m => m[2].trim()).filter(Boolean);

  // 内部链接
  const links = [];
  for (const m of s.matchAll(/href="([^"]+)"/g)) {
    const h = m[1];
    if (!h || /^(https?:|mailto:|tel:|#|javascript:|data:)/i.test(h)) continue;
    const clean = h.split('#')[0].split('?')[0];
    if (!clean) continue;
    const target = path.resolve(dir, clean);
    if (!target.startsWith(ROOT)) continue;
    if (!linkMap.has(target)) linkMap.set(target, new Set());
    linkMap.get(target).add(rel);
    links.push(clean);
  }

  rows.push({ rel, title, desc, ogImg, ogTitle, canonical, h1, imgs, bgImgs, emojiCount: emojis.length, emojis, links: links.length });
  if (title) { if (!titles.has(title)) titles.set(title, []); titles.get(title).push(rel); }
  if (desc) { if (!descs.has(desc)) descs.set(desc, []); descs.get(desc).push(rel); }
}

console.log('='.repeat(100));
console.log('【1】逐页概况  (img=img标签数  bg=背景图  emoji=大号emoji占位  h1)');
console.log('='.repeat(100));
console.log('页面'.padEnd(48) + 'img'.padStart(4) + 'bg'.padStart(4) + 'emoji'.padStart(6) + 'h1'.padStart(4) + '  标题');
for (const r of rows.sort((a, b) => a.rel.localeCompare(b.rel))) {
  const flag = (r.emojiCount ? 'E' : '') + (r.imgs + r.bgImgs === 0 ? ' NO-IMG' : '') + (r.h1 !== 1 ? ' H1!' : '');
  console.log(r.rel.padEnd(48) + String(r.imgs).padStart(4) + String(r.bgImgs).padStart(4) +
    String(r.emojiCount).padStart(6) + String(r.h1).padStart(4) + '  ' + r.title.slice(0, 28) + flag);
}

console.log('\n' + '='.repeat(100));
console.log('【2】死链(指向不存在的本地文件)');
console.log('='.repeat(100));
let dead = 0;
for (const [target, srcs] of linkMap) {
  if (!fs.existsSync(target)) {
    dead++;
    console.log('  ✗ ' + path.relative(ROOT, target).replace(/\\/g, '/') + '   ← ' + [...srcs].join(', '));
  }
}
if (!dead) console.log('  无死链');

console.log('\n' + '='.repeat(100));
console.log('【3】孤儿页面(没有任何页面链到它)');
console.log('='.repeat(100));
const htmlSet = new Set(files.map(f => path.resolve(f)));
let orphan = 0;
for (const f of files) {
  const t = path.resolve(f);
  if (!linkMap.has(t)) {
    // 根 index 与首页单独判断
    orphan++;
    console.log('  ○ ' + path.relative(ROOT, f).replace(/\\/g, '/'));
  }
}
if (!orphan) console.log('  无孤儿');

console.log('\n' + '='.repeat(100));
console.log('【4】SEO 缺失');
console.log('='.repeat(100));
const noDesc = rows.filter(r => !r.desc);
const noOg = rows.filter(r => !r.ogImg);
const noTitle = rows.filter(r => !r.title);
const dupTitle = [...titles].filter(([, v]) => v.length > 1);
const dupDesc = [...descs].filter(([, v]) => v.length > 1);
console.log('  无 description: ' + noDesc.length + (noDesc.length ? ' → ' + noDesc.slice(0, 8).map(r => r.rel).join(', ') : ''));
console.log('  无 og:image   : ' + noOg.length + (noOg.length ? ' → ' + noOg.slice(0, 8).map(r => r.rel).join(', ') : ''));
console.log('  无 title      : ' + noTitle.length);
console.log('  title 重复   : ' + dupTitle.length);
for (const [t, v] of dupTitle.slice(0, 5)) console.log('      "' + t.slice(0, 40) + '" ← ' + v.length + ' 页');
console.log('  description 重复: ' + dupDesc.length);
for (const [t, v] of dupDesc.slice(0, 5)) console.log('      "' + t.slice(0, 40) + '" ← ' + v.length + ' 页');

console.log('\n' + '='.repeat(100));
console.log('【5】残留大号 emoji 占位明细');
console.log('='.repeat(100));
for (const r of rows.filter(r => r.emojiCount)) {
  console.log('  ' + r.rel.padEnd(46) + r.emojis.join(' '));
}

console.log('\n总页面数: ' + rows.length);

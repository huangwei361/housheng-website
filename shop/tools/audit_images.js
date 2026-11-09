// 扫描 website/ 全部图片引用,输出: 缺失 / 占位 / 正常
const fs = require('fs');
const path = require('path');

const ROOT = String.raw`C:\Users\64549\.minimax\大健康公司`;
const WEB = path.join(ROOT, 'website');

function walk(dir, files = []) {
  for (const name of fs.readdirSync(dir)) {
    const p = path.join(dir, name);
    const st = fs.statSync(p);
    if (st.isDirectory()) {
      if (['smoke', 'tools', '_edge_profile', '_edge_p5', '_edge_p6'].includes(name) || name.startsWith('_')) continue;
      walk(p, files);
    } else if (p.endsWith('.html') || p.endsWith('.css')) {
      files.push(p);
    }
  }
  return files;
}

const files = walk(WEB);
const missing = new Map();   // 引用路径 -> 使用页面数
const ok = new Set();
const placeholders = [];     // emoji 占位/渐变块

for (const f of files) {
  const rel = path.relative(WEB, f).replace(/\\/g, '/');
  const content = fs.readFileSync(f, 'utf8');
  const dir = path.dirname(rel);

  // img src
  const imgRe = /(?:src|href)=["']([^"']+\.(?:png|jpg|jpeg|svg|gif|webp))["']/gi;
  let m;
  while ((m = imgRe.exec(content))) {
    const ref = m[1];
    if (/^https?:\/\//i.test(ref)) continue;
    const target = path.join(WEB, dir, ref.split('?')[0].split('#')[0]);
    if (fs.existsSync(target)) { ok.add(ref); continue; }
    if (!missing.has(ref)) missing.set(ref, new Set());
    missing.get(ref).add(rel);
  }

  // CSS background url()
  const cssRe = /url\(\s*['"]?([^'")]+)['"]?\s*\)/gi;
  while ((m = cssRe.exec(content))) {
    const ref = m[1];
    if (/^(https?:|data:)/i.test(ref)) continue;
    const target = path.join(WEB, dir, ref.split('?')[0].split('#')[0]);
    if (fs.existsSync(target)) { ok.add(ref); continue; }
    if (!missing.has(ref)) missing.set(ref, new Set());
    missing.get(ref).add(rel);
  }
}

console.log('=== 存在的图片资源 ===');
console.log([...ok].sort().join('\n'));
console.log('\n=== 缺失的图片引用 ===');
if (missing.size === 0) console.log('(无)');
for (const [ref, pages] of missing) {
  console.log(`  ${ref}  <- ${pages.size} 页: ${[...pages].slice(0, 3).join(', ')}${pages.size > 3 ? ' ...' : ''}`);
}

// 扫描 emoji/渐变占位块(缺视觉素材的地方)
console.log('\n=== 潜在视觉占位(大 emoji / 纯渐变块) ===');
for (const f of files) {
  if (!f.endsWith('.html')) continue;
  const rel = path.relative(WEB, f).replace(/\\/g, '/');
  const content = fs.readFileSync(f, 'utf8');
  const hits = [];
  // font-size 40px 以上且内容是 emoji
  const bigEmoji = content.match(/font-size:\s*(4[0-9]|[5-9][0-9]|[1-9][0-9]{2})px[^>]*>([^<]{1,4})</g);
  if (bigEmoji) hits.push(`大字号图标 x${bigEmoji.length}`);
  // 渐变背景块(可能缺真实照片)
  const gradBlocks = content.match(/linear-gradient\([^)]*\)[^"']*"/g);
  if (gradBlocks) hits.push(`渐变块 x${gradBlocks.length}`);
  if (hits.length) console.log(`  ${rel}: ${hits.join(', ')}`);
}

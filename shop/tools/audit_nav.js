// 导航一致性 + 入口跳转逻辑审计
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

// 1. 导航项抽取:找 <nav> 里的链接文本
console.log('='.repeat(100));
console.log('【导航一致性】各页导航链接(取 nav 区 a 标签文本)');
console.log('='.repeat(100));
const navSets = new Map();
for (const f of files) {
  const rel = path.relative(ROOT, f).replace(/\\/g, '/');
  const s = fs.readFileSync(f, 'utf8');
  const navBlock = (s.match(/<nav[^>]*>[\s\S]*?<\/nav>/g) || []).join('\n');
  if (!navBlock) continue;
  const items = [...navBlock.matchAll(/<a[^>]*href="([^"]*)"[^>]*>([\s\S]{0,40}?)<\/a>/g)]
    .map(m => m[2].replace(/<[^>]*>/g, '').trim()).filter(Boolean);
  if (!items.length) continue;
  const key = items.join(' | ');
  if (!navSets.has(key)) navSets.set(key, []);
  navSets.get(key).push(rel);
}
const arr = [...navSets.entries()].sort((a, b) => b[1].length - a[1].length);
for (const [k, v] of arr) {
  console.log(`\n▸ ${v.length} 页共用: ${k}`);
  console.log('   ' + (v.length <= 6 ? v.join(', ') : v.slice(0, 6).join(', ') + ` … 共${v.length}页`));
}

// 2. 入口跳转:JS 里的 location.href / href= 赋值
console.log('\n' + '='.repeat(100));
console.log('【跳转逻辑】孤儿页的可点击入口');
console.log('='.repeat(100));
const targets = ['account.html', 'checkout.html', 'compare.html', 'consult.html', 'admin.html', 'chat.html'];
for (const t of targets) {
  const hits = [];
  for (const f of files) {
    const rel = path.relative(ROOT, f).replace(/\\/g, '/');
    if (rel.endsWith('/shop/' + t)) continue;
    const s = fs.readFileSync(f, 'utf8');
    const pats = [
      new RegExp(`href=["'][^"']*${t}["']`, 'g'),
      new RegExp(`location\\.href\\s*=\\s*["'][^"']*${t}["']`, 'g'),
      new RegExp(`["'](?:\\.\\./)?${t}["']`, 'g'),
    ];
    for (const p of pats) {
      for (const m of s.matchAll(p)) { hits.push(`${rel}  ::  ${m[0].slice(0, 60)}`); break; }
    }
  }
  const uniq = [...new Set(hits)];
  console.log(`\n▸ ${t}  →  ${uniq.length} 处引用`);
  uniq.slice(0, 8).forEach(h => console.log('    ' + h));
  if (!uniq.length) console.log('    ⚠ 无任何入口(孤儿页)');
}

// 3. 联系方式一致性
console.log('\n' + '='.repeat(100));
console.log('【信息一致性】联系方式 / 品牌名 / slogan');
console.log('='.repeat(100));
const keys = [
  ['手机号', /13971691656/g], ['邮箱', /huangwei_361@163\.com/g],
  ['地址', /冶金大道松阅/g], ['品牌名', /厚生\s*HOUSHENG/g], ['slogan', /厚待众生/g],
  ['备字号', /厚待众生健康/g],
];
for (const [name, re] of keys) {
  const cnt = files.filter(f => re.test(fs.readFileSync(f, 'utf8'))).length;
  console.log(`  ${name.padEnd(8)} 出现在 ${cnt} 个页面`);
}
// 查找其它可能的手机号/邮箱(不一致的)
console.log('\n  其它手机号/邮箱(可能不一致):');
const seen = new Map();
for (const f of files) {
  const s = fs.readFileSync(f, 'utf8');
  for (const m of s.matchAll(/1[3-9]\d{9}/g)) {
    if (m[0] === '13971691656') continue;
    const k = m[0]; seen.set(k, (seen.get(k) || 0) + 1);
  }
  for (const m of s.matchAll(/[\w.+-]+@[\w-]+\.[\w.]+/g)) {
    if (m[0] === 'huangwei_361@163.com') continue;
    const k = m[0]; seen.set(k, (seen.get(k) || 0) + 1);
  }
}
if (!seen.size) console.log('    无');
else [...seen].forEach(([k, v]) => console.log(`    ${k}  ×${v}`));

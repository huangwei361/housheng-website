// 商城图片收尾：
//  1) data.js 里 9 处境外 picsum 随机图 -> 本地生成的晒单实拍图
//  2) admin.html 里 11 处旧 SVG 商品占位图 -> 与前台一致的 prod-*.jpg 实拍图
const fs = require('fs');
const path = require('path');
const ROOT = String.raw`C:\Users\64549\.minimax\大健康公司`;
const SHOP = path.join(ROOT, 'website', 'shop');

// picsum seed -> 本地晒单图
const SEED_MAP = {
  'r1':  'review-d3k2-1',
  'r3':  'review-d3k2-2',
  'r4':  'review-d3k2-3',
  'r5':  'review-bcomplex-1',
  'r7':  'review-omega3-1',
  'r8':  'review-probiotic-1',
  'r9':  'review-probiotic-2',
  'r10': 'review-protein-1',
  'r11': 'review-sleeptime-1',
};

console.log('===== 1. data.js 晒单图外链 -> 本地 =====');
const dp = path.join(SHOP, 'js', 'data.js');
let data = fs.readFileSync(dp, 'utf8');
let n = 0;
data = data.replace(/https:\/\/picsum\.photos\/seed\/([a-z0-9]+)\/\d+\/\d+/gi, (m, seed) => {
  const local = SEED_MAP[seed];
  if (!local) { console.log(`  !! 未知 seed ${seed}，保留原样`); return m; }
  n++;
  return `../assets/generated/${local}.jpg`;
});
fs.writeFileSync(dp, data, 'utf8');
console.log(`  已替换 ${n} 处`);

console.log('\n===== 2. admin.html SVG 占位图 -> prod-*.jpg 实拍 =====');
const ap = path.join(SHOP, 'admin.html');
let admin = fs.readFileSync(ap, 'utf8');
let m2 = 0;
admin = admin.replace(/assets\/products\/([a-z0-9]+)\.svg/gi, (m, id) => {
  const jpg = path.join(ROOT, 'website', 'assets', 'generated', `prod-${id}.jpg`);
  if (!fs.existsSync(jpg)) { console.log(`  !! ${id} 无对应实拍图，保留 SVG`); return m; }
  m2++;
  return `../assets/generated/prod-${id}.jpg`;
});
fs.writeFileSync(ap, admin, 'utf8');
console.log(`  已替换 ${m2} 处`);

console.log('\n===== 3. 复核 =====');
const d2 = fs.readFileSync(dp, 'utf8');
const a2 = fs.readFileSync(ap, 'utf8');
console.log('  data.js 残留 picsum: ' + (d2.match(/picsum\.photos/g) || []).length + ' 处');
console.log('  admin.html 残留 products/*.svg: ' + (a2.match(/assets\/products\/[a-z0-9]+\.svg/gi) || []).length + ' 处');
// 本地路径文件是否存在
// 注意：data.js 里的相对路径是"页面相对"（相对 website/shop/），
// 因为这些图是通过 innerHTML 注入文档、由文档 URL 解析的，不是脚本 URL 解析的
let miss = 0;
for (const m of d2.matchAll(/\.\.\/assets\/generated\/(review-[a-z0-9-]+)\.jpg/g)) {
  if (!fs.existsSync(path.join(SHOP, '..', 'assets', 'generated', m[1] + '.jpg'))) { console.log('  !! 缺文件 ' + m[1]); miss++; }
}
console.log('  晒单图引用缺文件: ' + miss + ' 个');
for (const m of d2.matchAll(/\.\.\/assets\/generated\/(prod-[a-z0-9-]+)\.jpg/g)) {
  if (!fs.existsSync(path.join(SHOP, '..', 'assets', 'generated', m[1] + '.jpg'))) { console.log('  !! 缺文件 ' + m[1]); miss++; }
}
for (const m of a2.matchAll(/\.\.\/assets\/generated\/(prod-[a-z0-9-]+)\.jpg/g)) {
  if (!fs.existsSync(path.join(SHOP, '..', 'assets', 'generated', m[1] + '.jpg'))) { console.log('  !! admin 缺文件 ' + m[1]); miss++; }
}
console.log('  全部商品图引用缺文件: ' + miss + ' 个');

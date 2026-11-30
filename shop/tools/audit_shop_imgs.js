// 商城各页图片引用明细：静态 HTML + JS 动态渲染（js/data.js）
const fs = require('fs');
const path = require('path');
const ROOT = String.raw`C:\Users\64549\.minimax\大健康公司`;
const SHOP = path.join(ROOT, 'website', 'shop');

const htmlFiles = fs.readdirSync(SHOP).filter(f => f.endsWith('.html')).sort();
console.log('================ 商城静态 HTML 图片引用 ================');
for (const f of htmlFiles) {
  const s = fs.readFileSync(path.join(SHOP, f), 'utf8');
  const imgs = [...s.matchAll(/<img[^>]*src=["']([^"']+)["']/g)].map(m => m[1]);
  const bgs = [...s.matchAll(/background(?:-image)?\s*:[^;"']*url\(([^)]+)\)/gi)].map(m => m[1]);
  const emoji = [...s.matchAll(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}]/gu)].map(m => m[0]);
  console.log(`\n--- ${f}   img=${imgs.length} bg=${bgs.length} emoji=${emoji.length}`);
  const uniq = [...new Set([...imgs, ...bgs])];
  uniq.forEach(u => console.log('     ' + u));
  if (emoji.length) console.log('     emoji: ' + emoji.join(' '));
}

console.log('\n================ js/data.js 里的商品图 ================');
const data = fs.readFileSync(path.join(SHOP, 'js', 'data.js'), 'utf8');
const prodImgs = [...new Set([...data.matchAll(/["']([^"']*\.(?:jpg|jpeg|png|webp|svg))["']/gi)].map(m => m[1]))];
console.log('data.js 引用图片文件 ' + prodImgs.length + ' 个：');
prodImgs.forEach(p => {
  const onDisk = fs.existsSync(path.join(SHOP, p.replace(/^\.\.\//, ''))) || fs.existsSync(path.join(ROOT, 'website', p.replace(/^\.\.\//, '')));
  console.log(`     ${onDisk ? 'OK ' : '缺失'} ${p}`);
});

console.log('\n================ 商品图资产库存 ================');
const pd = path.join(SHOP, 'assets', 'products');
const files = fs.readdirSync(pd);
const buckets = {};
for (const f of files) {
  const k = f.startsWith('full-') ? 'full-* 完整宣传图' : f.startsWith('clean-') ? 'clean-* 去角标' : f.endsWith('.svg') ? '*.svg 矢量占位' : '原海报图';
  (buckets[k] = buckets[k] || []).push(f);
}
for (const k of Object.keys(buckets)) {
  console.log(`\n  ${k} (${buckets[k].length}):`);
  console.log('    ' + buckets[k].join(', '));
}

// data.js 里的商品条目数 与 实际用到图的商品数
const prodBlock = data.slice(data.indexOf('HS.products'), data.indexOf('HS.advisors') > 0 ? data.indexOf('HS.advisors') : undefined);
const withImg = [...prodBlock.matchAll(/img:\s*["']([^"']+)["']/g)].map(m => m[1]);
console.log('\n  data.js 商品条目 img 字段: ' + withImg.length + ' 条');
const noImg = (prodBlock.match(/\{id:/g) || []).length - withImg.length;
console.log('  商品条目总数: ' + (prodBlock.match(/\{id:/g) || []).length + '，无 img 字段: ' + noImg);
const uniqProdImgs = [...new Set(withImg)];
console.log('  用到的不同商品图: ' + uniqProdImgs.length + ' 个');
uniqProdImgs.forEach(p => {
  const onDisk = fs.existsSync(path.join(SHOP, p.replace(/^\.\.\//, ''))) || fs.existsSync(path.join(ROOT, 'website', p.replace(/^\.\.\//, '')));
  console.log(`     ${onDisk ? 'OK ' : '缺失'} ${p}`);
});

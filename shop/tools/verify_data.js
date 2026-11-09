// 校验 data.js + 商品图片完整性
const fs = require('fs');
const path = require('path');
const ROOT = String.raw`C:\Users\64549\.minimax\大健康公司`;
const SHOP = path.join(ROOT, 'website', 'shop');

global.window = global;
global.HS = {};
const src = fs.readFileSync(path.join(SHOP, 'js', 'data.js'), 'utf8');
eval(src);

console.log('商品总数:', HS.products.length);
const ids = new Set();
let dup = 0;
for (const p of HS.products) {
  if (ids.has(p.id)) { console.log('  重复 ID:', p.id); dup++; }
  ids.add(p.id);
  for (const k of ['id','cat','name','spec','price','stock','rating','tags','img','blurb','nutrition']) {
    if (p[k] === undefined) console.log(`  ${p.id} 缺字段 ${k}`);
  }
  const imgPath = path.join(SHOP, p.img);
  if (!fs.existsSync(imgPath)) console.log('  图片缺失:', p.id, p.img);
}
console.log('重复 ID:', dup);

const byCat = {};
HS.products.forEach(p => byCat[p.cat] = (byCat[p.cat] || 0) + 1);
console.log('分类分布:', byCat);

const real = HS.products.filter(p => p.img.endsWith('.jpg'));
console.log('\n真实商品 (JPG):', real.length);
real.forEach(p => console.log(`  ${p.id.padEnd(22)} ¥${String(p.price).padStart(4)}  ${p.name}`));

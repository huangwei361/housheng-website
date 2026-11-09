// 把裁好的真实商品图安装到商城 assets/products/,并输出映射表
const fs = require('fs');
const path = require('path');

const ROOT = String.raw`C:\Users\64549\.minimax\大健康公司`;
const SRC = path.join(ROOT, 'shop', 'smoke', 'cropped');
const DST = path.join(ROOT, 'website', 'shop', 'assets', 'products');

// [裁剪序号, 新文件名, 商品ID]
const MAP = [
  ['01', 'synutra-protein-red.jpg', 'synutra-protein-red'],
  ['08', 'synutra-milk-white.jpg',   'synutra-milk-white'],
  ['32', 'geben-protein-bar.jpg',     'geben-protein-bar'],
  ['09', 'aalkidz-d3k2.jpg',           'aalkidz-d3k2'],
  ['10', 'aalkidz-vd3-calcium.jpg',    'aalkidz-vd3-calcium'],
  ['13', 'aalkidz-d3-senior.jpg',      'aalkidz-d3-senior'],
  ['20', 'aalkidz-lutein.jpg',         'aalkidz-lutein'],
  ['23', 'aalkidz-liver.jpg',          'aalkidz-liver'],
  ['19', 'flord-lutein.jpg',           'flord-lutein'],
  ['53', 'yixian-inulin.jpg',          'yixian-inulin'],
  ['39', 'yuewo-oat.jpg',              'yuewo-oat'],
  ['48', 'xiandao-seabass.jpg',        'xiandao-seabass'],
];

if (!fs.existsSync(DST)) fs.mkdirSync(DST, { recursive: true });

let ok = 0;
for (const [num, name, id] of MAP) {
  const found = fs.readdirSync(SRC).find(f => f.startsWith(num + '_'));
  if (!found) { console.log(`MISS ${num} -> ${name}`); continue; }
  const s = path.join(SRC, found);
  const d = path.join(DST, name);
  fs.copyFileSync(s, d);
  const kb = (fs.statSync(d).size / 1024).toFixed(0);
  console.log(`${num} ${found}  ->  ${name}  (${kb} KB)`);
  ok++;
}
console.log(`\ninstalled ${ok}/${MAP.length}`);

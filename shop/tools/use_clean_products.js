// 真实商品图接线:
//  1) data.js —— 有干净裁图的商品改用 clean-<id>.jpg(网格里不再出现带文案的详情页海报)
//  2) 商城首页 banner 轮播 —— 换成 3 张干净的真实商品实拍(不再截供应商文案)
//  3) 商城首页侧边圆形图 —— 换成干净实拍
//  4) 内容站首页 13 张卡图 —— 有真实商品的一律用真实商品,没有的才用生成图
const fs = require('fs');
const path = require('path');

const ROOT = String.raw`C:\Users\64549\.minimax\大健康公司`;
const WEB = path.join(ROOT, 'website');
const SHOP = path.join(WEB, 'shop');
const PROD = path.join(SHOP, 'assets', 'products');

const clean = id => fs.existsSync(path.join(PROD, 'clean-' + id + '.jpg'));
const CLEAN_IDS = fs.readdirSync(PROD)
  .filter(f => f.startsWith('clean-'))
  .map(f => f.slice(6, -4));

let touched = 0;

// ---------- 1. data.js 商品图 ----------
{
  const f = path.join(SHOP, 'js', 'data.js');
  let s = fs.readFileSync(f, 'utf8');
  let n = 0;
  for (const id of CLEAN_IDS) {
    const from = `assets/products/${id}.jpg`;
    const to = `assets/products/clean-${id}.jpg`;
    if (s.includes(from)) { s = s.split(from).join(to); n++; }
  }
  if (n) { fs.writeFileSync(f, s, 'utf8'); touched += n; console.log(`data.js  ${n} 个商品改用干净实拍`); }
  else console.log('data.js  无需改(已接入)');
}

// ---------- 2+3. 商城首页 banner / 侧边圆图 ----------
{
  const f = path.join(SHOP, 'index.html');
  let s = fs.readFileSync(f, 'utf8');
  const MAP = {
    'assets/products/synutra-protein-red.jpg': 'assets/products/clean-synutra-protein-red.jpg',
    'assets/products/aalkidz-d3k2.jpg': 'assets/products/clean-aalkidz-d3k2.jpg',
    'assets/products/yixian-inulin.jpg': 'assets/products/clean-yixian-inulin.jpg',
    'assets/products/synutra-milk-white.jpg': 'assets/products/clean-synutra-milk-white.jpg',
  };
  let n = 0;
  for (const [a, b] of Object.entries(MAP)) {
    if (!fs.existsSync(path.join(SHOP, b))) continue;
    if (s.includes(a)) { s = s.split(a).join(b); n++; }
  }
  // 轮播图重新定位:干净裁图按居中/偏上取景
  s = s.replace(/imgPos:"center \d+%"/g, 'imgPos:"center 30%"');
  if (n) { fs.writeFileSync(f, s, 'utf8'); touched += n; console.log(`商城首页  ${n} 处真实商品图`); }
  else console.log('商城首页  无需改(已接入)');
}

// ---------- 4. 内容站首页 13 张卡图:真实商品优先 ----------
{
  const f = path.join(WEB, 'index.html');
  let s = fs.readFileSync(f, 'utf8');
  // 第 1..13 个 .card-image,按出现顺序
  const ORDER = [
    ['shop/assets/products/clean-synutra-protein-red.jpg', '公共营养学'],   // 1 真实
    ['shop/assets/products/clean-geben-protein-bar.jpg', '运动健康'],      // 2 真实
    ['assets/generated/cat-gongfa.jpg', '传统功法'],                        // 3 生成
    ['assets/generated/cat-tcm.jpg', '中医理疗'],                           // 4 生成
    ['assets/generated/cat-mind.jpg', '心理+睡眠'],                          // 5 生成
    ['assets/generated/cat-checkup.jpg', '检测+慢病'],                       // 6 生成
    ['shop/assets/products/clean-yuewo-oat.jpg', '营养商城'],                // 7 真实
    ['assets/generated/biz-gongfa-teacher.jpg', '课程中心'],                 // 8 生成
    ['assets/generated/biz-tcm-massage.jpg', '调理服务'],                    // 9 生成
    ['assets/generated/biz-checkup-device.jpg', '健康检测'],                 // 10 生成
    ['assets/generated/biz-gongfa-baduanjin.jpg', '八段锦 21 天入门训练营'],  // 11 生成
    ['assets/generated/news-tcm.jpg', '本草调理祛湿茶包'],                    // 12 生成
    ['assets/generated/biz-tcm-moxa.jpg', '肩颈调理推拿艾灸'],                // 13 生成
  ];
  let i = 0, n = 0;
  s = s.replace(/<div class="card-image([^"]*)">[^<]*<\/div>/g, (m, cls) => {
    const item = ORDER[i++];
    if (!item) return m;
    const [src, alt] = item;
    const abs = path.join(WEB, src);
    if (!fs.existsSync(abs)) return m;   // 图还没生成就保持原样
    n++;
    return `<div class="card-image${cls}"><img src="${src}" alt="${alt}" loading="lazy"></div>`;
  });
  if (n) { fs.writeFileSync(f, s, 'utf8'); touched += n; console.log(`内容站首页  ${n} 张卡图接入`); }
  else console.log('内容站首页  无需改(已接入)');
}

console.log('合计改动', touched, '处');

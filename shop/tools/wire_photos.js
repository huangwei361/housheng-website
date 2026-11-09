// 全站 emoji 占位 → 真实摄影图 接线（按序映射，避免同 emoji 歧义）
// A) card-image 卡片大图  B) 36px 特性图标 → 卡片顶部照片
// C) 32px/48px 小图标 → 圆形照片   D) 商城空状态 / 分类栅格
const fs = require('fs');
const path = require('path');

const ROOT = String.raw`C:\Users\64549\.minimax\大健康公司`;
const GEN = path.join(ROOT, 'website', 'assets', 'generated');

const relImg = (fromFile, name) =>
  path.relative(path.dirname(path.join(ROOT, fromFile)), path.join(GEN, name + '.jpg')).replace(/\\/g, '/');

const report = [];
const missing = new Set();

function load(f) { return fs.readFileSync(path.join(ROOT, f), 'utf8'); }
function save(f, s) { fs.writeFileSync(path.join(ROOT, f), s, 'utf8'); }
function has(name) { return fs.existsSync(path.join(GEN, name + '.jpg')); }

/** 按出现顺序，把第 i 个匹配替换为 photos[i] */
function applyOrdered(file, regex, photos, build, label) {
  const p = path.join(ROOT, file);
  if (!fs.existsSync(p)) return;
  let s = fs.readFileSync(p, 'utf8');
  let idx = 0, n = 0;
  s = s.replace(regex, (m, ...rest) => {
    const offset = rest[rest.length - 2];
    const whole = rest[rest.length - 1];
    const photo = photos[idx];
    idx++;
    if (!photo) return m;
    if (!has(photo)) { missing.add(photo); return m; }
    n++;
    return build(relImg(file, photo), photo, offset, whole, m);
  });
  if (n) {
    save(file, s);
    report.push(`  ${file.padEnd(30)} ${label} ${n} 处`);
  }
  if (idx < photos.length) report.push(`  ! ${file} ${label} 期望 ${photos.length} 实际 ${idx}`);
}

const esc = s => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** 从 offset 后面的内容里取标题 */
function titleAfter(whole, offset, len, re) {
  const seg = whole.slice(offset + len, offset + len + 700);
  const m = seg.match(re);
  return m ? m[1].trim() : '';
}

/* ============ A) 内容站 card-image 大图（按顺序） ============ */
const CARD_PHOTOS = {
  'website/biz-nutrition.html': ['p-herb-tea', 'p-fish-oil', 'p-vitd3k2', 'p-probiotic', 'p-chrysanthemum-tea',
    'p-bazhen-powder', 'p-honey', 'p-body-scale', 'p-slow-cooker'],
  'website/biz-fitness.html': ['p-yoga-mat', 'p-pilates-ring', 'p-yoga-block', 'p-dumbbell',
    'p-resistance-band', 'p-foam-roller'],
  'website/biz-gongfa.html': ['p-taiji-uniform', 'p-taiji-shoes', 'p-taiji-socks', 'p-meditation-cushion', 'p-taiji-book'],
  'website/biz-tcm.html': ['p-moxa-stick', 'p-moxa-box-portable', 'p-foot-moxa-box', 'p-gua-sha-board',
    'p-cupping-set', 'p-massage-hammer'],
  'website/biz-mind.html': ['p-sleep-tea', 'p-sleep-band', 'p-lavender-diffuser', 'p-meditation-cushion', 'p-sleep-headphone'],
  'website/biz-checkup.html': ['p-body-scale', 'p-blood-pressure', 'p-glucometer', 'p-oximeter', 'p-dna-kit'],
  'website/consult.html': ['p-consult-nutrition', 'p-consult-nutrition-pack', 'biz-nutrition-family',
    'p-consult-psych', 'p-consult-psych-pack'],
};

console.log('A) 内容站 card-image 大图');
for (const [file, photos] of Object.entries(CARD_PHOTOS)) {
  applyOrdered(file,
    /<div class="card-image([^"]*)">([\s\S]*?)<\/div>/g,
    photos,
    (src, photo, offset, whole, m) => {
      const inner = m.replace(/^<div class="card-image[^"]*">/, '').replace(/<\/div>$/, '');
      if (inner.includes('<')) return m;                 // 已被替换过
      const alt = titleAfter(whole, offset, m.length, /class="card-title">([^<]*)/) || photo;
      return `<div class="card-image${/^<div class="card-image([^"]*)">/.exec(m)[1]}"><img src="${src}" alt="${alt}" loading="lazy"></div>`;
    }, '卡片大图');
}

/* ============ B) 业务页 36px 特性图标 → 卡片顶部照片 ============ */
const FEATURE_PHOTOS = {
  'website/biz-nutrition.html': ['biz-nutrition-consult', 'biz-nutrition-ingredients', 'brand-team'],
  'website/biz-fitness.html': ['biz-fitness-yoga', 'biz-fitness-pt', 'biz-fitness-pilates'],
  'website/biz-gongfa.html': ['biz-gongfa-morning', 'biz-gongfa-baduanjin', 'biz-gongfa-meditation'],
  'website/biz-tcm.html': ['biz-tcm-massage', 'biz-tcm-moxa', 'biz-tcm-consult'],
  'website/biz-mind.html': ['biz-mind-therapy', 'biz-mind-sleep', 'biz-mind-meditation'],
  'website/biz-checkup.html': ['biz-checkup-device', 'biz-checkup-consult', 'biz-checkup-team'],
};

console.log('B) 业务页特性照片');
for (const [file, photos] of Object.entries(FEATURE_PHOTOS)) {
  applyOrdered(file,
    /<div style="font-size: 36px; margin-bottom: 12px;">([^<]*)<\/div>/g,
    photos,
    (src, photo, offset, whole, m) => {
      const alt = titleAfter(whole, offset, m.length, /<h3[^>]*>([^<]*)/) || photo;
      return `<img class="feature-photo" src="${src}" alt="${alt}" loading="lazy">`;
    }, '特性照片');
}

/* ============ C) 内容站 48px / 32px 大图标 → 圆形照片 ============ */
console.log('C) 圆形图标');
applyOrdered('website/index.html',
  /<div style="font-size: 48px; margin-bottom: 16px;">([^<]*)<\/div>/g,
  ['brand-team', 'biz-checkup-consult', 'biz-nutrition-family'],
  (src, photo, offset, whole, m) => {
    const alt = titleAfter(whole, offset, m.length, /<h3[^>]*>([^<]*)/) || photo;
    return `<img class="round-photo" src="${src}" alt="${alt}" loading="lazy">`;
  }, '首页圆形图标');

applyOrdered('website/consult.html',
  /<div style="font-size: 32px;">([^<]*)<\/div>/g,
  ['consult-room', 'biz-checkup-consult', 'biz-nutrition-consult', 'biz-nutrition-family'],
  (src, photo, offset, whole, m) => {
    const alt = titleAfter(whole, offset, m.length, /font-weight: 700[^>]*>([^<]*)/) || photo;
    return `<img class="round-photo" src="${src}" alt="${alt}" loading="lazy">`;
  }, '咨询承诺图标');

applyOrdered('website/consult.html',
  /<div style="font-size: 32px; margin-bottom: 12px;">([^<]*)<\/div>/g,
  ['biz-checkup-team'],
  (src, photo) => `<img class="round-photo" src="${src}" alt="顾问团队" loading="lazy">`,
  '咨询底部图标');

/* ============ D) 商城 ============ */
console.log('D) 商城');

// D1 首页 六大服务入口 40px
applyOrdered('website/shop/index.html',
  /<div style="font-size:40px">([^<]*)<\/div>/g,
  ['store-front'],
  (src, photo) => `<img class="entry-photo" src="${src}" alt="六大服务完整介绍" loading="lazy">`,
  '服务入口图标');

// D2 首页 厚生承诺 4 个 36px
applyOrdered('website/shop/index.html',
  /<div style="font-size:36px">([^<]*)<\/div>/g,
  ['biz-nutrition-consult', 'biz-nutrition-ingredients', 'empty-order', 'biz-nutrition-family'],
  (src, photo, offset, whole, m) => {
    const alt = titleAfter(whole, offset, m.length, /<h4[^>]*>([^<]*)/) || photo;
    return `<img class="round-photo" src="${src}" alt="${alt}" loading="lazy">`;
  }, '承诺图标');

// D3 service.html 六个 svc-icon
applyOrdered('website/shop/service.html',
  /<div class="svc-icon" style="background:([^"]*)">([^<]*)<\/div>/g,
  ['biz-nutrition-consult', 'biz-fitness-yoga', 'biz-gongfa-morning',
    'biz-tcm-massage', 'biz-mind-therapy', 'biz-checkup-consult'],
  (src, photo, offset, whole, m) => {
    const alt = titleAfter(whole, offset, m.length, /<h2[^>]*>([^<]*)/) || photo;
    const bg = /background:([^"]*)"/.exec(m)[1];
    return `<div class="svc-icon" style="background:${bg};overflow:hidden"><img src="${src}" alt="${alt}" loading="lazy"></div>`;
  }, '服务图标');

// D4 空状态
const EMPTY = [
  ['website/shop/cart.html', /<div style="font-size:60px;margin-bottom:14px">🛒<\/div>/, 'empty-cart', '购物车为空'],
  ['website/shop/product.html', /<div style="font-size:60px;margin-bottom:14px">🤔<\/div>/, 'empty-search', '没有匹配的商品'],
  ['website/shop/chat.html', /<div style="font-size:60px;opacity:0\.4;margin-bottom:14px">💬<\/div>/, 'empty-chat', '暂无会话'],
];
for (const [file, re, photo, alt] of EMPTY) {
  const p = path.join(ROOT, file);
  let s = fs.readFileSync(p, 'utf8');
  if (!re.test(s)) { report.push(`  ! ${file} 空状态未命中`); continue; }
  if (!has(photo)) { missing.add(photo); continue; }
  const src = relImg(file, photo);
  s = s.replace(re, () => `<img class="empty-photo" src="${src}" alt="${alt}" loading="lazy">`);
  save(file, s);
  report.push(`  ${file.padEnd(30)} 空状态 1 处`);
}

// D5 user.html 订单空态
{
  const file = 'website/shop/user.html';
  const re = /<div class="empty-state"><div class="icon">📦<\/div>/;
  const p = path.join(ROOT, file);
  let s = fs.readFileSync(p, 'utf8');
  if (re.test(s) && has('empty-order')) {
    s = s.replace(re, () => `<div class="empty-state"><img class="empty-photo" src="${relImg(file, 'empty-order')}" alt="暂无订单" loading="lazy">`);
    save(file, s);
    report.push(`  ${file.padEnd(30)} 订单空态 1 处`);
  } else if (!re.test(s)) report.push(`  ! ${file} 订单空态未命中`);
}

/* ============ E) 商城首页 六大分类栅格(JS 渲染) ============ */
{
  const file = 'website/shop/index.html';
  const p = path.join(ROOT, file);
  let s = fs.readFileSync(p, 'utf8');
  const cats = [
    ['🥗', 'cat-nutrition'], ['🏃', 'cat-fitness'], ['🌿', 'cat-gongfa'],
    ['💆', 'cat-tcm'], ['💭', 'cat-mind'], ['🩺', 'cat-checkup'],
  ];
  let n = 0;
  for (const [icon, photo] of cats) {
    if (!has(photo)) { missing.add(photo); continue; }
    const from = `icon:"${icon}"`;
    const to = `icon:"${icon}",img:"${photo}"`;
    if (s.includes(from)) { s = s.replace(from, to); n++; }
  }
  const oldTpl = '<div style="font-size:46px">${s.icon}</div>';
  const newTpl = '<img src="../assets/generated/${s.img}.jpg" alt="${s.name}" class="cat-photo" loading="lazy">';
  if (s.includes(oldTpl)) { s = s.replace(oldTpl, newTpl); n++; }
  save(file, s);
  report.push(`  ${file.padEnd(30)} 分类栅格 ${n} 处`);
}

/* ============ F) CSS ============ */
console.log('F) CSS');
{
  const cssAdd = `
/* ===== 真实摄影图 · 卡片与图标位 ===== */
.feature-photo{width:100%;height:150px;object-fit:cover;border-radius:12px;margin-bottom:16px;display:block}
.round-photo{width:56px;height:56px;object-fit:cover;border-radius:50%;margin:0 auto 10px;display:block;box-shadow:0 6px 18px rgba(0,60,66,.16)}
.card-image img{width:100%;height:100%;object-fit:cover;display:block}
`;
  const f = path.join(ROOT, 'website', 'style.css');
  let s = fs.readFileSync(f, 'utf8');
  if (!s.includes('.feature-photo')) {
    s = s.replace(/\s*$/, '\n') + cssAdd;
    fs.writeFileSync(f, s, 'utf8');
    report.push('  website/style.css 追加图片样式');
  }
}
{
  const cssAdd = `
/* ===== 真实摄影图 · 商城 ===== */
.svc-icon img{width:100%;height:100%;object-fit:cover;display:block}
.empty-photo{width:120px;height:120px;object-fit:cover;border-radius:16px;margin:0 auto 14px;display:block;box-shadow:0 8px 24px rgba(0,60,66,.12)}
.cat-photo{width:76px;height:76px;object-fit:cover;border-radius:50%;margin:0 auto;display:block;box-shadow:0 8px 22px rgba(0,60,66,.18)}
.entry-photo{width:56px;height:56px;object-fit:cover;border-radius:12px;flex-shrink:0;display:block}
.round-photo{width:52px;height:52px;object-fit:cover;border-radius:50%;margin:0 auto 8px;display:block;box-shadow:0 6px 18px rgba(0,60,66,.16)}
`;
  const f = path.join(ROOT, 'website', 'shop', 'css', 'style.css');
  let s = fs.readFileSync(f, 'utf8');
  if (!s.includes('.cat-photo')) {
    s = s.replace(/\s*$/, '\n') + cssAdd;
    fs.writeFileSync(f, s, 'utf8');
    report.push('  website/shop/css/style.css 追加图片样式');
  }
}

console.log('\n--- 接线报告 ---');
report.forEach(r => console.log(r));
if (missing.size) {
  console.log('\n缺图(需先生成):');
  [...missing].forEach(x => console.log('  ' + x));
} else {
  console.log('\n全部图片齐备 ✅');
}

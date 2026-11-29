// Phase 3: 补齐图片缺口
const fs = require('fs');
const path = require('path');
const ROOT = String.raw`C:\Users\64549\.minimax\大健康公司`;
const SITE = path.join(ROOT, 'website');
const G = 'assets/generated/';

function rw(rel, fn) {
  const p = path.join(SITE, rel);
  const s = fs.readFileSync(p, 'utf8');
  const out = fn(s);
  if (out !== s) { fs.writeFileSync(p, out, 'utf8'); console.log('✓ ' + rel); }
  else console.log('— ' + rel + ' (无变化)');
}

// ================= 1. corporate.html =================
rw('corporate.html', s => {
  // 1.1 hero 加实拍背景
  s = s.replace(
    '<header class="hero corp-hero">',
    `<header class="hero corp-hero" style="background-image:linear-gradient(135deg,rgba(0,63,70,.90) 0%,rgba(0,109,119,.78) 55%,rgba(42,157,143,.58) 100%),url('${G}brand-team.jpg');background-size:cover;background-position:center 28%;background-repeat:no-repeat;">`);
  // 1.2 价值主张 section 下方加实拍图
  s = s.replace(
    '    </div>\n  </div>\n</section>\n\n<!-- 保险关联服务矩阵 -->',
    `    </div>\n    <img class="feature-photo" style="height:260px;margin:28px 0 0" src="${G}hero-family.jpg" alt="企业员工家庭健康关怀 · 厚生团险增值服务" loading="lazy">\n  </div>\n</section>\n\n<!-- 保险关联服务矩阵 -->`);
  // 1.3 六个交付板块各配一张实拍图
  const SVC = [
    ['🔍', 'biz-checkup-device.jpg', '健康筛查 · 员工基线体检与异常指标分层'],
    ['🫀', 'biz-nutrition-consult.jpg', '慢病干预 · 三高与代谢综合征生活方式管理'],
    ['🌙', 'biz-mind-sleep.jpg', '心理与睡眠 · 员工援助与睡眠管理'],
    ['🧘', 'biz-fitness-yoga.jpg', '运动养生 · 零基础课程与驻场教学'],
    ['🌿', 'biz-tcm-moxa.jpg', '中医调理 · 颈肩腰腿日常外治服务'],
    ['🥗', 'biz-nutrition-ingredients.jpg', '营养管理 · 食堂与工位场景营养改善'],
  ];
  for (const [emoji, img, alt] of SVC) {
    const from = `<div class="svc-icon">${emoji}</div>`;
    const to = `${from}\n        <img class="feature-photo" style="height:132px;margin-bottom:12px" src="${G}${img}" alt="${alt}" loading="lazy">`;
    if (s.includes(from)) s = s.replace(from, to);
  }
  return s;
});

// ================= 2. nutrition/index.html =================
rw('nutrition/index.html', s => {
  s = s.replace(
    '  <h1 class="page-h1">每日营养跟踪 · 记录一日三餐，核算热量与营养素</h1>',
    `  <section class="page-hero">
    <img class="page-hero-img" src="../${G}biz-nutrition-ingredients.jpg" alt="新鲜食材与一餐搭配 · 每日营养跟踪" loading="lazy">
    <div class="page-hero-txt">
      <h1 class="page-h1">每日营养跟踪 · 记录一日三餐，核算热量与营养素</h1>
      <p>把每天吃的菜饭记下来，自动核算热量与 7 项营养素，并给出当天最该注意的一件事。</p>
    </div>
  </section>`);
  return s;
});

// ================= 3. shop/account.html =================
rw('shop/account.html', s => {
  // 3.1 积分兑换 4 张卡：emoji → 商品实拍
  const CARDS = [
    ['🥛', '../assets/generated/prod-protein.jpg', '蛋白粉试用装'],
    ['🍵', '../assets/generated/p-herb-tea.jpg', '酸枣仁茶 1 盒'],
    ['📋', '../assets/generated/biz-checkup-device.jpg', '体质检测 1 次'],
    ['💆', '../assets/generated/biz-nutrition-consult.jpg', '营养师 30 分钟'],
  ];
  for (const [emoji, img, alt] of CARDS) {
    const from = `<div style="font-size:36px">${emoji}</div>`;
    const to = `<img src="${img}" alt="${alt}" style="width:100%;height:96px;object-fit:cover;border-radius:10px;margin-bottom:8px" loading="lazy">`;
    if (s.includes(from)) s = s.replace(from, to);
  }
  // 3.2 财务 Hero 加装饰实拍
  s = s.replace(
    '  <div class="account-hero">\n',
    `  <div class="account-hero">
    <div style="position:absolute;right:-16px;bottom:-18px;width:180px;height:180px;background-image:url('../${G}biz-nutrition-consult.jpg');background-size:cover;background-position:center;border-radius:50%;opacity:.22;transform:rotate(8deg);pointer-events:none"></div>
`);
  return s;
});

// ================= 4. shop/consult.html =================
rw('shop/consult.html', s => {
  s = s.replace(
    '<div style="background:linear-gradient(135deg,var(--primary),#1a5d52);color:#fff;border-radius:var(--radius-lg);padding:30px;margin-bottom:20px;position:relative;overflow:hidden">',
    `<div style="background:linear-gradient(135deg,rgba(0,109,119,.93),rgba(26,93,82,.86)),url('../${G}biz-nutrition-consult.jpg') center 30%/cover no-repeat;color:#fff;border-radius:var(--radius-lg);padding:30px;margin-bottom:20px;position:relative;overflow:hidden">`);
  return s;
});

// ================= 5. shop 其它页：加照片条 =================
const BANDS = [
  ['shop/product.html',  'shop-banner.jpg',             '商城首页 · 严选全球好物与授权经销商品'],
  ['shop/user.html',     'consult-room.jpg',            '会员中心 · 订单、收藏、优惠券与健康积分'],
  ['shop/checkout.html', 'store-front.jpg',             '提交订单 · 填写收货与发票信息'],
  ['shop/compare.html',  'hero-family.jpg',             '商品对比 · 成分、营养与价格横向比较'],
  ['shop/chat.html',     'biz-checkup-consult.jpg',     '消息中心 · 营养师与客服回复'],
];
for (const [rel, img, alt] of BANDS) {
  rw(rel, s => {
    const marker = /<div class="container" style="padding:20px">/;
    if (!marker.test(s)) return s;
    return s.replace(marker, m =>
      `${m}\n\n  <div class="page-photo"><img src="../${G}${img}" alt="${alt}" loading="lazy"></div>`);
  });
}

console.log('\n--- 给 shop 样式表追加 .page-photo ---');
{
  const p = path.join(SITE, 'shop', 'css', 'style.css');
  let s = fs.readFileSync(p, 'utf8');
  if (!s.includes('.page-photo{')) {
    s = s.replace(/\s*$/, '') + `
/* ===== 页面照片条 ===== */
.page-photo{position:relative;height:168px;border-radius:var(--radius-lg);overflow:hidden;margin-bottom:18px;box-shadow:var(--shadow)}
.page-photo img{width:100%;height:100%;object-fit:cover;display:block}
.page-photo::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,rgba(0,63,70,.55),rgba(0,109,119,.18));pointer-events:none}
@media (max-width:768px){.page-photo{height:128px}}
`;
    fs.writeFileSync(p, s, 'utf8');
    console.log('✓ shop/css/style.css');
  }
}

console.log('\n--- 给营养页样式表追加 .page-hero ---');
{
  const p = path.join(SITE, 'nutrition', 'style.css');
  let s = fs.readFileSync(p, 'utf8');
  if (!s.includes('.page-hero{')) {
    s = s.replace(/\s*$/, '') + `
/* ===== 页面头图 ===== */
.page-hero{display:flex;align-items:stretch;background:var(--c-card);border-radius:16px;overflow:hidden;box-shadow:var(--shadow);margin-bottom:16px}
.page-hero-img{width:188px;flex:0 0 188px;height:auto;min-height:134px;object-fit:cover;display:block}
.page-hero-txt{padding:16px 18px;display:flex;flex-direction:column;justify-content:center}
.page-hero-txt p{margin:0;font-size:13px;line-height:1.7;color:var(--c-ink-2)}
@media (max-width:600px){.page-hero{flex-direction:column}.page-hero-img{width:100%;flex:0 0 auto;height:158px}}
`;
    fs.writeFileSync(p, s, 'utf8');
    console.log('✓ nutrition/style.css');
  }
}

// 全站升级: SEO meta + PWA + 暗色模式 + sitemap + robots
// 用法: node upgrade_seo_pwa.js
const fs = require('fs');
const path = require('path');

const ROOT = String.raw`C:\Users\64549\.minimax\大健康公司`;
const SITE = 'https://huangwei361.github.io/housheng-website';
const SITE_NAME = '厚生 HOUSHENG';
const SITE_DESC = '中产家庭的全周期健康管理伙伴 — 营养·运动·功法·中医·心理·检测';
const THEME_COLOR = '#006d77';

// 页面元数据(基于文件名,自动生成 description + keywords)
const PAGE_META = {
  'index.html':       { desc: '厚生 HOUSHENG — 6 大健康业务,内容站 + 商城合一,从 9.9 元体验到年度方案全包。', kw: '厚生,健康管理,营养,运动,功法,中医,心理咨询,检测' },
  'biz-nutrition.html':{ desc: '公共营养学 — 国家注册营养师 + 严选自有品牌 + 1v1 调理方案。吃对比吃多更重要。', kw: '营养,营养师,营养品,调理方案' },
  'biz-fitness.html': { desc: '运动健康 — 瑜伽/普拉提/有氧/无氧/体态课程 + 教练 1v8 小班 + 1v1 私教。', kw: '运动,瑜伽,普拉提,HIIT,减脂,私教' },
  'biz-gongfa.html':  { desc: '传统功法 — 太极/八段锦/金刚功/冥想,国家级非遗教练带练。', kw: '八段锦,太极,金刚功,冥想,传统功法' },
  'biz-tcm.html':     { desc: '中医理疗 — 推拿/艾灸/刮痧/拔罐/穴位,专业技师 + 中医师辨证。', kw: '中医,推拿,艾灸,刮痧,拔罐,理疗' },
  'biz-mind.html':    { desc: '心理+睡眠 — 国家二级咨询师 + 睡眠医学师,CBT-I / 正念 / 冥想。', kw: '心理咨询,睡眠,CBT-I,正念,失眠' },
  'biz-checkup.html': { desc: '检测+慢病 — 免费体测 / 基因 / 深度检测 + 4 人专家组 12 个月慢病管家。', kw: '健康检测,基因检测,慢病管理,体测' },
  'brand.html':       { desc: '品牌 VI — 厚生 HOUSHENG 视觉识别、品牌故事、设计资产展示。', kw: '品牌,VI,设计,厚生' },
  'consult.html':     { desc: '1v1 营养师咨询 — 选择议题 / 选顾问 / 选时段,顾问 5 分钟内主动联系。', kw: '营养咨询,1v1咨询,健康咨询' },
  'shop/index.html':  { desc: '厚生商城首页 — 严选好物 + 自有品牌,新人首单立减,1v1 营养师免费咨询。', kw: '营养品,保健品,商城' },
  'shop/product.html':{ desc: '全部商品 — 厚生严选健康产品,自有品牌 + 全球精选。', kw: '产品,商品,商城' },
  'shop/detail.html': { desc: '商品详情 — 营养成分、用户评价、相关推荐一站搞定。', kw: '商品详情' },
  'shop/cart.html':   { desc: '购物车 — 选好商品,结算享优惠。', kw: '购物车,结算' },
  'shop/checkout.html': { desc: '订单结算 — 多种支付方式,新人首单立减。', kw: '结算,支付,订单' },
  'shop/user.html':   { desc: '会员中心 — 订单管理、收藏、优惠券、健康档案。', kw: '会员,订单,收藏,优惠券' },
  'shop/account.html':{ desc: '财务中心 — 储值卡、账单、积分、优惠券管理。', kw: '财务,储值,积分,优惠券' },
  'shop/consult.html':{ desc: '1v1 营养师咨询预约 — 选择议题、营养师、时间段。', kw: '营养师,咨询,预约' },
  'shop/chat.html':   { desc: '消息中心 — 商家、顾问、售后实时沟通。', kw: '消息,客服' },
  'shop/compare.html':{ desc: '商品对比 — 最多 4 款商品横向对比,选对不吃亏。', kw: '对比,商品比较' },
  'shop/service.html':{ desc: '6 大健康服务 — 公共营养学/运动健康/传统功法/中医理疗/心理+睡眠/检测+慢病。', kw: '服务,六大业务' },
  'shop/admin.html':  { desc: '厚生后台 — 仪表盘、订单、客户、库存、营销、客服工作台。', kw: '后台,管理,ERP' },
};

// 详情页关键词
function detailMeta(filename) {
  const base = filename.replace('.html', '');
  const [cat, ...rest] = base.split('-');
  const catNames = {
    nutrition: '公共营养学',
    fitness: '运动健康',
    gongfa: '传统功法',
    tcm: '中医理疗',
    mind: '心理+睡眠',
    checkup: '检测+慢病',
  };
  const c = rest[0]; // c = course, p = product
  const type = c === 'c' ? '课程' : '商品';
  return {
    desc: `${catNames[cat] || '健康'} ${type}详情 — 厚生 HOUSHENG 健康严选。`,
    kw: `${catNames[cat] || '健康'},${type},${base}`
  };
}

function buildMetaTags(filePath, baseUrl) {
  const meta = PAGE_META[filePath] || (filePath.includes('/details/')
    ? detailMeta(path.basename(filePath))
    : { desc: SITE_DESC, kw: '厚生,健康管理' });
  return [
    `<meta name="description" content="${meta.desc}">`,
    `<meta name="keywords" content="${meta.kw}">`,
    `<meta name="author" content="${SITE_NAME}">`,
    `<meta name="theme-color" content="${THEME_COLOR}">`,
    `<meta property="og:type" content="website">`,
    `<meta property="og:site_name" content="${SITE_NAME}">`,
    `<meta property="og:title" content="${SITE_NAME}">`,
    `<meta property="og:description" content="${meta.desc}">`,
    `<meta property="og:url" content="${baseUrl}">`,
    `<meta property="og:image" content="${SITE}/website/og-cover.png">`,
    `<meta property="og:locale" content="zh_CN">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<meta name="twitter:title" content="${SITE_NAME}">`,
    `<meta name="twitter:description" content="${meta.desc}">`,
    `<meta name="twitter:image" content="${SITE}/website/og-cover.png">`,
    `<link rel="canonical" href="${baseUrl}">`,
    `<link rel="manifest" href="${path.posix.join(path.dirname(filePath).replace(/\\/g,'/'), 'manifest.json')}">`,
  ].join('\n  ');
}

function injectToFile(absFile) {
  let html = fs.readFileSync(absFile, 'utf8');
  const relPath = path.relative(ROOT, absFile).replace(/\\/g, '/');
  // 计算 baseUrl
  let baseUrl;
  if (relPath.startsWith('website/')) {
    baseUrl = `${SITE}/${relPath}`;
  } else if (relPath === 'index.html') {
    baseUrl = `${SITE}/`;
  } else {
    return false; // 跳过根目录 index.html
  }

  // 1. 注入 SEO meta 到 <head>
  const metaTags = buildMetaTags(relPath, baseUrl);
  if (!html.includes('og:title')) {
    html = html.replace(
      /<title>([\s\S]*?)<\/title>/,
      (m, t) => `<title>${t}</title>\n  ${metaTags}`
    );
  }

  // 2. 注入 PWA SW 注册脚本到 </body> 前
  if (!html.includes('navigator.serviceWorker')) {
    const swPath = path.posix.join(path.dirname(relPath).replace(/\\/g,'/'), 'sw.js');
    const swScript = `\n<script>
if('serviceWorker' in navigator){
  navigator.serviceWorker.register('${swPath}').catch(()=>{});
}
</script>\n`;
    html = html.replace(/<\/body>/i, swScript + '</body>');
  }

  fs.writeFileSync(absFile, html, 'utf8');
  return true;
}

function walk(dir, files = []) {
  for (const name of fs.readdirSync(dir)) {
    const p = path.join(dir, name);
    const stat = fs.statSync(p);
    if (stat.isDirectory()) {
      if (['smoke', 'tools', '_edge_profile', '_edge_p5', '_edge_p6'].includes(name) || name.startsWith('_')) continue;
      walk(p, files);
    } else if (p.endsWith('.html')) {
      files.push(p);
    }
  }
  return files;
}

// === 执行 ===
const allHtml = walk(path.join(ROOT, 'website'));
console.log('Scanning', allHtml.length, 'HTML files...');
let count = 0;
for (const f of allHtml) {
  if (injectToFile(f)) count++;
}
console.log('✓ 注入 SEO + PWA 脚本到', count, '个文件');

// === 生成 sitemap.xml ===
const sitemapEntries = [
  `${SITE}/`, `${SITE}/website/index.html`,
];
// 顶层 page
for (const [f] of Object.entries(PAGE_META)) {
  if (!f.startsWith('shop/')) sitemapEntries.push(`${SITE}/website/${f}`);
}
for (const f of allHtml) {
  const rel = path.relative(ROOT, f).replace(/\\/g, '/');
  if (rel.includes('/details/')) {
    sitemapEntries.push(`${SITE}/${rel}`);
  }
}
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapEntries.map(u => `  <url><loc>${u}</loc><changefreq>weekly</changefreq><priority>0.8</priority></url>`).join('\n')}
</urlset>
`;
fs.writeFileSync(path.join(ROOT, 'website', 'sitemap.xml'), sitemap, 'utf8');
console.log('✓ sitemap.xml (' + sitemapEntries.length + ' URLs)');

// === 生成 robots.txt ===
const robots = `# 厚生 HOUSHENG
User-agent: *
Allow: /

Sitemap: ${SITE}/website/sitemap.xml
`;
fs.writeFileSync(path.join(ROOT, 'website', 'robots.txt'), robots, 'utf8');
console.log('✓ robots.txt');

console.log('Done.');

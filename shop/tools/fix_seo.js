// Phase 2: SEO 修复 —— title/description 去重、9 页补 H1、nutrition 补 og:image
const fs = require('fs');
const path = require('path');
const ROOT = String.raw`C:\Users\64549\.minimax\大健康公司`;
const SITE = path.join(ROOT, 'website');
const BASE = 'https://huangwei361.github.io/housheng-website/website';

// ---------- 25 个共用 slogan 描述的页面，逐页给专属描述 ----------
const DESC_MAP = {
  'website/index.html': '厚生 HOUSHENG 首页：营养、运动健康、传统功法、中医调理、心理睡眠、健康检测与慢病养护六大板块，一站式中产家庭全周期健康管理。',
  'website/biz-checkup.html': '厚生健康检测与慢病养护：基础体测、深度检测、血压血糖监测、DNA 检测与慢病年度方案，把健康数据变成每天可执行的安排。',
  'website/biz-fitness.html': '厚生运动健康：瑜伽、普拉提、减脂塑形课程与 1v1 私教，配套哑铃、弹力带、泡沫轴等训练器材，零基础也能跟练。',
  'website/biz-gongfa.html': '厚生传统功法：太极、八段锦、冥想静坐等日常功法课程与配套器具，把养生的运动方法落进每天十几分钟。',
  'website/biz-mind.html': '厚生心理与睡眠：CBT-I 失眠非药物干预、正念减压、青少年心理与家庭关系咨询，配合助眠好物，帮你把睡眠和情绪管起来。',
  'website/biz-nutrition.html': '厚生公共营养学：基于膳食指南与家庭食谱的营养方案，覆盖成人减脂、三高、孕产、儿童与全周期家庭营养支持。',
  'website/biz-tcm.html': '厚生中医理疗：艾灸、拔罐、刮痧、拍打、砭石等日常外治法与器具，按体质做日常调理，缓解久坐与换季不适。',
  'website/brand.html': '厚生 HOUSHENG 品牌 VI 规范：标志、色彩、字体与视觉识别系统的完整说明，含合作洽谈与授权使用方式。',
  'website/consult.html': '厚生 1v1 咨询流程：从预约、预沟通、正式咨询、方案交付到跟踪回访的完整 5 步，含价格、套餐与隐私承诺。',
  'website/news.html': '厚生健康资讯：营养、心理健康、睡眠与中医调理相关的科普长文，帮你在家也能把健康知识用起来。',
  'website/news/detail-1-nutrition-protein.html': '蛋白质到底要吃多少？厚生营养师拆解每日蛋白质摄入量、优质蛋白来源与不同人群的补充方案。',
  'website/news/detail-2-sleep-cbt.html': '失眠别急着吃药：厚生解读 CBT-I 这一国际通行的失眠非药物干预方案的原理、适用人群与常见误区。',
  'website/news/detail-3-tcm-winter.html': '冬季怎么养？厚生从起居、饮食、艾灸与功法四个方面讲清冬季日常养护的重点与常见误区。',
  'website/shop/index.html': '厚生营养商城：严选全球好物与品牌方授权经销商品，覆盖基础营养、慢病养护、肠胃健康与运动营养，每件都附营养师建议。',
  'website/shop/product.html': '厚生营养商城商品列表：按基础营养、慢病养护、肠胃健康、运动营养分类筛选，可查看成分、价格、评分与用户评价。',
  'website/shop/detail.html': '厚生营养商城商品详情：查看商品实拍图、成分表、营养信息、适用人群与用户评价，可加入购物车或加入对比。',
  'website/shop/cart.html': '厚生营养商城购物车：确认已选商品的数量与金额、查看优惠凑单提示，可一键进入结算或继续挑选。',
  'website/shop/checkout.html': '厚生营养商城结算页：填写收货与发票信息，选择支付方式并提交订单，支付完成后可回会员中心查看。',
  'website/shop/user.html': '厚生营养商城会员中心：查看我的订单、收藏、优惠券与健康积分，领取新人权益与积分奖励。',
  'website/shop/compare.html': '厚生营养商城商品对比：把多件商品的成分、营养含量、价格与适用人群放在一张表里横向比较。',
  'website/shop/account.html': '厚生营养商城财务中心：储值充值、账单明细、健康积分与优惠券管理、发票抬头设置与发票记录。',
  'website/shop/chat.html': '厚生营养商城消息中心：查看营养师与客服的回复，以及系统通知与订单提醒。',
  'website/shop/consult.html': '厚生营养师在线咨询：选择擅长方向与咨询时段，提交健康问卷后预约 1v1 营养咨询。',
  'website/shop/service.html': '厚生营养商城六大健康服务：公共营养学、运动健康、传统功法、中医理疗、心理睡眠、健康检测与慢病养护的完整介绍。',
  'website/shop/admin.html': '厚生营养商城后台管理：商品、订单、用户、优惠券与内容配置的管理入口（演示环境）。',
};

// ---------- 9 页补 H1 ----------
const H1_FIX = {
  'website/shop/index.html': {
    anchor: '  <!-- 横幅广告位 3 张轮播 -->\n',
    insert: '  <section style="background:linear-gradient(135deg,#e6f3f1,#c8e6e0);padding:22px 0 0">\n  <div class="container">\n    <h1 class="shop-h1">厚生营养商城 · 严选全球好物与品牌方授权经销商品</h1>\n  </div>\n',
  },
};

function walk(dir, out) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.name === 'node_modules' || e.name === '.git') continue;
    if (e.isDirectory()) walk(p, out);
    else if (e.name.endsWith('.html')) out.push(p);
  }
  return out;
}

function setDesc(s, desc) {
  if (/<meta name="description" content="[^"]*"\s*\/?>/.test(s)) {
    return s.replace(/<meta name="description" content="[^"]*"\s*\/?>/,
      `<meta name="description" content="${desc}">`);
  }
  return s.replace(/<title>[\s\S]*?<\/title>/, m => m + `\n  <meta name="description" content="${desc}">`);
}
function setTitle(s, title) {
  return s.replace(/<title>[\s\S]*?<\/title>/, `<title>${title}</title>`);
}

let nTitle = 0, nDesc = 0, nH1 = 0, nOg = 0;
const files = walk(SITE, []);

for (const f of files) {
  const rel = path.relative(ROOT, f).replace(/\\/g, '/');
  let s = fs.readFileSync(f, 'utf8');
  const before = s;

  // ---- 1) 详情页：title / description 个性化 ----
  if (rel.startsWith('website/details/')) {
    const h1 = (s.match(/<h1[^>]*>([^<]+)<\/h1>/) || [, ''])[1].trim();
    const sub = (s.match(/<p class="subtitle">([^<]*)<\/p>/) || [, ''])[1].trim();
    // 分类必须从面包屑里取，不能从导航里取（导航也有 biz- 链接）
    const crumbM = s.match(/<div class="breadcrumb">([\s\S]*?)<\/div>/);
    const crumb = crumbM ? ((crumbM[1].match(/biz-[a-z]+\.html">([^<]*)<\/a>/) || [, ''])[1].trim()) : '';
    const afterSub = sub ? s.split('<p class="subtitle">').slice(1).join('<p class="subtitle">') : s;
    const paraM = afterSub.match(/<p[^>]*>([^<]{12,})<\/p>/);
    const body = paraM ? paraM[1].replace(/\s+/g, ' ').trim() : '';
    if (h1) {
      const title = `${h1} · ${crumb || '厚生'} · 厚生 HOUSHENG`;
      const desc = `${h1}（${crumb || '厚生'}）· ${sub ? sub + '。' : ''}${body}厚生 HOUSHENG 严选。`;
      const t2 = setTitle(s, title);
      if (t2 !== s) { nTitle++; s = t2; }
      const d2 = setDesc(s, desc);
      if (d2 !== s) { nDesc++; s = d2; }
    }
  }

  // ---- 2) 共用 slogan 描述的 25 页 ----
  if (DESC_MAP[rel]) {
    const d2 = setDesc(s, DESC_MAP[rel]);
    if (d2 !== s) { nDesc++; s = d2; }
  }

  // ---- 3) 补 H1 ----
  if (!/<h1[\s>]/.test(s)) {
    const INSERTS = {
      'website/shop/index.html': [
        /([ \t]*)<!-- 横幅广告位 3 张轮播 -->/,
        (m, ind) => `${ind}<section style="background:linear-gradient(135deg,#e6f3f1,#c8e6e0);padding:22px 0 0">\n${ind}<div class="container">\n${ind}  <h1 class="shop-h1">厚生营养商城 · 严选全球好物与品牌方授权经销商品</h1>\n${ind}</div>\n${ind}</section>\n${ind}${m}`,
      ],
      'website/shop/product.html': [
        /([ \t]*)<div class="breadcrumb" id="breadcrumb"><\/div>/,
        (m, ind) => `${m}\n${ind}</div>\n\n${ind}<div class="container">\n${ind}<h1 class="shop-h1">全部商品</h1>`,
      ],
      'website/shop/user.html': [
        /([ \t]*)<!-- 用户头 -->/,
        (m, ind) => `${ind}<h1 class="shop-h1">会员中心</h1>\n\n${ind}<!-- 用户头 -->`,
      ],
      'website/shop/account.html': [
        /([ \t]*)<!-- 财务 Hero -->/,
        (m, ind) => `${ind}<h1 class="shop-h1">财务中心</h1>\n\n${ind}<!-- 财务 Hero -->`,
      ],
      'website/shop/checkout.html': [
        /([ \t]*)<!-- 步骤条 -->/,
        (m, ind) => `${ind}<h1 class="shop-h1">填写并核对订单</h1>\n\n${ind}<!-- 步骤条 -->`,
      ],
      'website/shop/chat.html': [
        /<div style="font-weight:700;font-size:16px">💬 消息中心<\/div>/,
        () => '<h1 style="font-weight:700;font-size:16px;margin:0">💬 消息中心</h1>',
      ],
      'website/shop/compare.html': [
        /<h2 style="font-size:22px;font-weight:700">🔍 商品对比<\/h2>/,
        () => '<h1 style="font-size:22px;font-weight:700;margin:0 0 14px">🔍 商品对比</h1>',
      ],
      'website/shop/admin.html': [
        /<h2 id="pageTitle">📊 仪表盘<\/h2>/,
        () => '<h1 id="pageTitle">📊 仪表盘</h1>',
      ],
      'website/nutrition/index.html': [
        /([ \t]*)<main class="wrap">/,
        (m, ind) => `${ind}<main class="wrap">\n${ind}<h1 class="page-h1">每日营养跟踪 · 记录一日三餐，核算热量与营养素</h1>`,
      ],
    };
    const fx = INSERTS[rel];
    if (fx) {
      const out = s.replace(fx[0], fx[1]);
      if (out !== s) { s = out; nH1++; }
    }
  }

  // ---- 4) nutrition 补 og:image 等社交卡片 ----
  if (rel === 'website/nutrition/index.html' && !/property="og:image"/.test(s)) {
    const ogBlock = [
      '  <meta property="og:type" content="website">',
      '  <meta property="og:site_name" content="厚生 HOUSHENG">',
      '  <meta property="og:title" content="每日营养跟踪 · 厚生 HOUSHENG">',
      '  <meta property="og:description" content="记录一日三餐，核算热量与营养素，查看分析建议与长期趋势。">',
      `  <meta property="og:url" content="${BASE}/nutrition/index.html">`,
      `  <meta property="og:image" content="${BASE}/og-cover.png">`,
      '  <meta property="og:locale" content="zh_CN">',
      '  <meta name="twitter:card" content="summary_large_image">',
      '  <meta name="twitter:title" content="每日营养跟踪 · 厚生 HOUSHENG">',
      '  <meta name="twitter:description" content="记录一日三餐，核算热量与营养素，查看分析建议与长期趋势。">',
      `  <meta name="twitter:image" content="${BASE}/og-cover.png">`,
      `  <link rel="canonical" href="${BASE}/nutrition/index.html">`,
    ].join('\n');
    const out = s.replace(/(<meta name="theme-color" content="#006d77">)/, `$1\n${ogBlock}`);
    if (out !== s) { s = out; nOg++; }
  }

  if (s !== before) { fs.writeFileSync(f, s, 'utf8'); }
}
console.log('改 title:', nTitle, ' 改 description:', nDesc, ' 补 H1:', nH1, ' 补 og:', nOg);

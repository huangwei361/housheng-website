// 厚生 HOUSHENG — 把 Seedream 生成的真实摄影图接入全站
// 幂等:已接入的页面/块会跳过,重复执行安全
const fs = require('fs');
const path = require('path');

const ROOT = String.raw`C:\Users\64549\.minimax\大健康公司`;
const WEB = path.join(ROOT, 'website');
const GEN = path.join(WEB, 'assets', 'generated');

function rel(pageFile, imgName) {
  const fromDir = path.dirname(path.join(ROOT, pageFile));
  return path.relative(fromDir, path.join(GEN, imgName)).replace(/\\/g, '/');
}
function has(pageFile, imgName) {
  return fs.existsSync(path.join(GEN, imgName));
}

// ============================================================
// 页面计划
// ============================================================
const PLAN = {
  'website/index.html': {
    hero: 'hero-family.jpg',
    // 13 个 card-image,按页面出现顺序
    cards: [
      ['cat-nutrition.jpg', '公共营养学'],
      ['cat-fitness.jpg', '运动健康'],
      ['cat-gongfa.jpg', '传统功法'],
      ['cat-tcm.jpg', '中医理疗'],
      ['cat-mind.jpg', '心理+睡眠'],
      ['cat-checkup.jpg', '检测+慢病'],
      ['shop-banner.jpg', '营养商城'],
      ['biz-gongfa-teacher.jpg', '课程中心'],
      ['biz-tcm-massage.jpg', '调理服务'],
      ['biz-checkup-device.jpg', '健康检测'],
      ['biz-gongfa-baduanjin.jpg', '八段锦 21 天入门训练营'],
      ['news-tcm.jpg', '本草调理祛湿茶包'],
      ['biz-tcm-moxa.jpg', '肩颈调理推拿艾灸'],
    ],
  },
  'website/consult.html': { hero: 'consult-room.jpg' },
  'website/brand.html': { hero: 'brand-team.jpg' },

  'website/biz-nutrition.html': {
    hero: 'biz-nutrition-consult.jpg',
    features: {
      '1v1 私享': 'biz-nutrition-consult.jpg',
      '21 天训练营': 'biz-nutrition-family.jpg',
      '慢病调理': 'biz-nutrition-ingredients.jpg',
      '儿童专属': 'biz-nutrition-kids.jpg',
    },
  },
  'website/biz-fitness.html': {
    hero: 'biz-fitness-yoga.jpg',
    features: {
      '瑜伽训练营': 'biz-fitness-yoga.jpg',
      '普拉提器械': 'biz-fitness-pilates.jpg',
      '产后修复': 'biz-fitness-postpartum.jpg',
      '减脂训练营': 'biz-fitness-outdoor.jpg',
      '1v1 私教': 'biz-fitness-pt.jpg',
    },
  },
  'website/biz-gongfa.html': {
    hero: 'biz-gongfa-morning.jpg',
    features: {
      '21 天训练营': 'biz-gongfa-baduanjin.jpg',
      '8 周小班': 'biz-gongfa-teacher.jpg',
      '30 天深度': 'biz-gongfa-morning.jpg',
      '14 天入门': 'biz-gongfa-meditation.jpg',
    },
  },
  'website/biz-tcm.html': {
    hero: 'biz-tcm-massage.jpg',
    features: {
      '门店服务': 'biz-tcm-massage.jpg',
      '体质调理': 'biz-tcm-consult.jpg',
      '女性专属': 'biz-tcm-moxa.jpg',
      '家庭课程': 'biz-tcm-family.jpg',
    },
  },
  'website/biz-mind.html': {
    hero: 'biz-mind-therapy.jpg',
    features: {
      '1v1 咨询': 'biz-mind-therapy.jpg',
      '失眠训练营': 'biz-mind-sleep.jpg',
      '正念 MBSR': 'biz-mind-meditation.jpg',
      '青少年': 'biz-mind-youth.jpg',
    },
  },
  'website/biz-checkup.html': {
    hero: 'biz-checkup-device.jpg',
    features: {
      '免费体测': 'biz-checkup-device.jpg',
      '深度检测': 'biz-checkup-consult.jpg',
      '慢病管家': 'biz-checkup-team.jpg',
    },
  },

  // 资讯列表:4 个封面占位块
  'website/news.html': {
    covers: [
      ['news-tcm.jpg', '中医专题'],
      ['news-protein.jpg', '营养'],
      ['news-sleep.jpg', '心理睡眠'],
      ['news-tcm.jpg', '中医'],
    ],
  },
};

// 详情页 60 页:按业务线前缀复用 6 张品类图
const DETAIL_CAT = {
  'nutrition-': 'cat-nutrition.jpg',
  'fitness-': 'cat-fitness.jpg',
  'gongfa-': 'cat-gongfa.jpg',
  'tcm-': 'cat-tcm.jpg',
  'mind-': 'cat-mind.jpg',
  'checkup-': 'cat-checkup.jpg',
};

// 资讯正文 3 篇
const NEWS_ARTICLES = {
  'website/news/detail-1-nutrition-protein.html': 'news-protein.jpg',
  'website/news/detail-2-sleep-cbt.html': 'news-sleep.jpg',
  'website/news/detail-3-tcm-winter.html': 'news-tcm.jpg',
};

// ============================================================
// 替换器
// ============================================================
const RE_HERO = /<header class="hero"([^>]*)>/;
const RE_CARD = /<div class="card-image([^"]*)">[^<]*<\/div>/g;
const RE_FEATURE = /<div style="flex: 0 0 200px; text-align: center; background: linear-gradient\([^;]*\); color: white; padding: 32px 16px; border-radius: 12px;">\s*<div style="font-size: 48px; margin-bottom: 8px;">[^<]*<\/div>\s*<div style="font-size: 14px; opacity: 0\.9;">([^<]*)<\/div>\s*<\/div>/g;
const RE_COVER = /<div style="height:(\d+)px;background:linear-gradient\([^;]*\);display:flex;align-items:center;justify-content:center;font-size:\d+px;color:#fff">[^<]*<\/div>/g;

function applyHero(html, pageFile, imgName) {
  if (!has(pageFile, imgName)) return { html, n: 0, note: `缺图 ${imgName}` };
  if (html.includes('hero-photo')) return { html, n: 0, note: '已接入' };
  if (!RE_HERO.test(html)) return { html, n: 0, note: '无 hero 结构' };
  const imgRel = rel(pageFile, imgName);
  const style = ` style="background-image:linear-gradient(135deg,rgba(0,63,70,.90) 0%,rgba(0,109,119,.76) 55%,rgba(42,157,143,.56) 100%),url('${imgRel}');background-size:cover;background-position:center 28%;background-repeat:no-repeat;"`;
  return { html: html.replace(RE_HERO, `<header class="hero hero-photo"${style}>`), n: 1, note: '' };
}

function applyCards(html, pageFile, cards) {
  let i = 0, n = 0;
  const out = html.replace(RE_CARD, (m, cls) => {
    const item = cards[i++];
    if (!item) return m;
    const [imgName, alt] = item;
    if (!has(pageFile, imgName)) return m;
    n++;
    return `<div class="card-image${cls}"><img src="${rel(pageFile, imgName)}" alt="${alt}" loading="lazy"></div>`;
  });
  return { html: out, n };
}

function applyFeatures(html, pageFile, features, fallback) {
  let n = 0, unknown = [];
  const out = html.replace(RE_FEATURE, (m, label) => {
    const key = label.trim();
    const imgName = features[key] || fallback;
    if (!imgName || !has(pageFile, imgName)) { unknown.push(key); return m; }
    n++;
    return `<div class="photo-tile"><img src="${rel(pageFile, imgName)}" alt="${key}" loading="lazy"><span>${key}</span></div>`;
  });
  return { html: out, n, unknown };
}

function applyCovers(html, pageFile, covers) {
  let i = 0, n = 0;
  const out = html.replace(RE_COVER, (m, h) => {
    const item = covers[i++];
    if (!item) return m;
    const [imgName, alt] = item;
    if (!has(pageFile, imgName)) return m;
    n++;
    return `<div style="height:${h}px;overflow:hidden"><img src="${rel(pageFile, imgName)}" alt="${alt}" loading="lazy" style="width:100%;height:100%;object-fit:cover;display:block"></div>`;
  });
  return { html: out, n };
}

function applyDetail(html, pageFile, imgName) {
  if (!has(pageFile, imgName)) return { html, n: 0, note: `缺图 ${imgName}` };
  if (html.includes('detail-img has-photo')) return { html, n: 0, note: '已接入' };
  const tag = '<div class="detail-img">';
  if (!html.includes(tag)) return { html, n: 0, note: '无 detail-img' };
  const imgRel = rel(pageFile, imgName);
  return {
    html: html.replace(tag, `<div class="detail-img has-photo" style="background-image:url('${imgRel}');background-size:cover;background-position:center;">`),
    n: 1,
  };
}

function insertArticlePhoto(html, pageFile, imgName) {
  if (!has(pageFile, imgName)) return { html, n: 0 };
  if (html.includes('article-photo')) return { html, n: 0 };
  const re = /(<article[^>]*>)/;
  if (!re.test(html)) return { html, n: 0 };
  const tag = `<img class="article-photo" src="${rel(pageFile, imgName)}" alt="" loading="lazy" style="margin-bottom:24px">`;
  return { html: html.replace(re, `$1\n  ${tag}`), n: 1 };
}

// ============================================================
// 主流程
// ============================================================
const log = [];
let total = 0;

// --- 1. 页面计划 ---
for (const [pageFile, cfg] of Object.entries(PLAN)) {
  const p = path.join(ROOT, pageFile);
  if (!fs.existsSync(p)) { log.push(`MISS PAGE ${pageFile}`); continue; }
  let html = fs.readFileSync(p, 'utf8');
  const before = html;
  let n = 0;

  if (cfg.hero) {
    const r = applyHero(html, pageFile, cfg.hero);
    html = r.html; n += r.n;
    if (r.note) log.push(`  ${pageFile} hero: ${r.note}`);
  }
  if (cfg.cards) {
    const r = applyCards(html, pageFile, cfg.cards);
    html = r.html; n += r.n;
  }
  if (cfg.features) {
    const r = applyFeatures(html, pageFile, cfg.features, cfg.hero);
    html = r.html; n += r.n;
    if (r.unknown.length) log.push(`  ${pageFile} 未匹配 feature: ${r.unknown.join(', ')}`);
  }
  if (cfg.covers) {
    const r = applyCovers(html, pageFile, cfg.covers);
    html = r.html; n += r.n;
  }

  if (html !== before) {
    fs.writeFileSync(p, html, 'utf8');
    total += n;
    log.push(`OK  ${pageFile}  ${n} 处`);
  }
}

// --- 2. 详情页 60 页 ---
const dDir = path.join(WEB, 'details');
let dCount = 0, dMissing = [];
for (const f of fs.readdirSync(dDir).filter(x => x.endsWith('.html'))) {
  const pageFile = 'website/details/' + f;
  const prefix = Object.keys(DETAIL_CAT).find(k => f.startsWith(k));
  if (!prefix) { dMissing.push(f); continue; }
  const p = path.join(dDir, f);
  const html = fs.readFileSync(p, 'utf8');
  const r = applyDetail(html, pageFile, DETAIL_CAT[prefix]);
  if (r.n) {
    fs.writeFileSync(p, r.html, 'utf8');
    dCount++; total++;
  } else if (r.note && r.note !== '已接入') {
    dMissing.push(`${f}(${r.note})`);
  }
}
log.push(`OK  website/details/  ${dCount} 页接入品类图`);
if (dMissing.length) log.push(`  详情页未接入: ${dMissing.slice(0, 6).join(', ')}`);

// --- 3. 资讯正文 3 篇 ---
let aCount = 0;
for (const [pageFile, imgName] of Object.entries(NEWS_ARTICLES)) {
  const p = path.join(ROOT, pageFile);
  if (!fs.existsSync(p)) continue;
  const html = fs.readFileSync(p, 'utf8');
  const r = insertArticlePhoto(html, pageFile, imgName);
  if (r.n) { fs.writeFileSync(p, r.html, 'utf8'); aCount++; total++; }
}
log.push(`OK  website/news/  ${aCount} 篇文章配图`);

// --- 5. 商城自有品牌商品:SVG 插画 → 真实实拍图 ---
const dataFile = path.join(WEB, 'shop', 'js', 'data.js');
if (fs.existsSync(dataFile)) {
  let d = fs.readFileSync(dataFile, 'utf8');
  let pCount = 0;
  d = d.replace(/assets\/products\/([a-z0-9]+)\.svg/g, (m, id) => {
    const imgName = `prod-${id}.jpg`;
    if (!fs.existsSync(path.join(GEN, imgName))) return m;
    pCount++;
    return `../assets/generated/${imgName}`;
  });
  if (pCount) {
    fs.writeFileSync(dataFile, d, 'utf8');
    total += pCount;
    log.push(`OK  website/shop/js/data.js  ${pCount} 个 SVG 插画换实拍图`);
  } else {
    log.push('SKIP data.js  无 SVG 商品图可替换(或已替换)');
  }
}

// --- 6. 写入公共 CSS ---
const cssFile = path.join(WEB, 'style.css');
const MARK = '/* ===== AI 生成真实摄影图 ===== */';
const CSS = `
${MARK}
.photo-tile{position:relative;flex:0 0 200px;border-radius:12px;overflow:hidden;aspect-ratio:3/4;box-shadow:0 10px 26px rgba(0,60,66,.14)}
.photo-tile img{width:100%;height:100%;object-fit:cover;display:block}
.photo-tile span{position:absolute;left:0;right:0;bottom:0;padding:18px 10px;background:linear-gradient(180deg,rgba(0,40,45,0),rgba(0,40,45,.82));color:#fff;font-size:14px;font-weight:600;text-align:center;letter-spacing:.5px}
.card-image img{width:100%;height:100%;object-fit:cover;display:block}
.hero-photo::before,.hero-photo::after{opacity:.55}
.detail-img.has-photo{position:relative;background-repeat:no-repeat;background-color:var(--primary)}
.detail-img.has-photo .emoji-xl{display:none}
.detail-img.has-photo .img-thumbs{display:none}
.detail-img.has-photo .name-on-img{position:absolute;left:14px;right:14px;bottom:14px;margin-top:0;padding:10px 14px;background:rgba(0,40,45,.62);border-radius:10px;font-size:15px;text-shadow:0 1px 3px rgba(0,0,0,.5)}
.article-photo{width:100%;height:auto;display:block;border-radius:14px;box-shadow:0 10px 30px rgba(0,60,66,.14)}
`;
let css = fs.readFileSync(cssFile, 'utf8');
if (!css.includes(MARK)) {
  fs.writeFileSync(cssFile, css.trimEnd() + '\n' + CSS, 'utf8');
  log.push('OK  website/style.css  追加图片样式');
} else {
  log.push('SKIP website/style.css  样式已存在');
}

console.log(log.join('\n'));
console.log(`\n合计接入 ${total} 处`);

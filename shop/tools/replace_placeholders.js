// 全站残留 emoji 占位 → 真实摄影图
//   A) <div class="card-image...">EMOJI</div>   → 商品实拍图(alt 取自后面的 card-title)
//   B) <div style="...font-size:Npx...">EMOJI</div> → 小尺寸实拍图
const fs = require('fs');
const path = require('path');

const ROOT = String.raw`C:\Users\64549\.minimax\大健康公司`;
const WEB = path.join(ROOT, 'website');
const GEN = path.join(WEB, 'assets', 'generated');

const MAP = {
  'website/biz-nutrition.html': {
    '🌿': 'p-herb-tea', '🐟': 'p-fish-oil', '🌞': 'p-vitd3k2', '🧬': 'p-probiotic',
    '🍵': 'p-chrysanthemum-tea', '🌰': 'p-bazhen-powder', '🍯': 'p-honey',
    '⚖️': 'p-body-scale', '🥣': 'p-slow-cooker',
  },
  'website/biz-fitness.html': {
    '⚙️': 'p-pilates-ring', '🧱': 'p-yoga-block', '🏋️': 'p-dumbbell',
    '🎽': 'p-resistance-band', '🧘': 'p-foam-roller',
  },
  'website/biz-gongfa.html': {
    '🥋': 'p-taiji-uniform', '👟': 'p-taiji-shoes', '🧦': 'p-taiji-socks',
    '🧘': 'p-meditation-cushion', '📚': 'p-taiji-book',
  },
  'website/biz-tcm.html': {
    '🌿': 'p-moxa-stick', '🔥': 'p-moxa-box-portable', '🪔': 'p-foot-moxa-box',
    '🪒': 'p-gua-sha-board', '🫙': 'p-cupping-set', '💆': 'p-massage-hammer',
  },
  'website/biz-mind.html': {
    '🌙': 'p-sleep-tea', '💤': 'p-sleep-band', '🕯️': 'p-lavender-diffuser',
    '🧘': 'p-meditation-cushion', '🎧': 'p-sleep-headphone',
  },
  'website/biz-checkup.html': {
    '⚖️': 'p-body-scale', '💗': 'p-blood-pressure', '🩸': 'p-glucometer',
    '📈': 'p-oximeter', '🧬': 'p-dna-kit',
  },
  'website/consult.html': {
    '🥗': 'p-consult-nutrition', '📋': 'p-consult-nutrition-pack',
    '🧠': 'p-consult-psych', '🧘': 'p-consult-psych-pack',
  },

  // 小图标位
  'website/biz-checkup.html':  { '📊': 'biz-checkup-device', '🧬': 'biz-checkup-consult', '📋': 'biz-checkup-team' },
  'website/biz-fitness.html':  { '🏃': 'biz-fitness-yoga', '💃': 'biz-fitness-pt' },
  'website/biz-gongfa.html':  { '🌅': 'biz-gongfa-baduanjin', '☯️': 'biz-gongfa-morning', '🧘': 'biz-gongfa-meditation' },
  'website/biz-mind.html':     { '💭': 'biz-mind-therapy', '🌙': 'biz-mind-sleep', '🧘': 'biz-mind-meditation' },
  'website/biz-nutrition.html':{ '🥗': 'biz-nutrition-consult', '🛒': 'biz-nutrition-ingredients' },
  'website/biz-tcm.html':      { '💆': 'biz-tcm-massage', '🌿': 'biz-tcm-moxa', '🪒': 'biz-tcm-consult' },
  'website/consult.html':      { '🔒': 'consult-room', '📋': 'brand-team', '🔁': 'biz-nutrition-family', '💎': 'biz-checkup-team' },
  'website/index.html':        { '🏆': 'brand-team', '🛡️': 'biz-nutrition-family', '💝': 'biz-checkup-team' },
  'website/shop/cart.html':    { '🛒': 'empty-cart' },
  'website/shop/chat.html':    { '💬': 'empty-chat' },
  'website/shop/product.html': { '🤔': 'empty-search' },
  'website/shop/user.html':    { '📊': 'empty-order' },
};

// 商品卡用单独映射(同一 emoji 在不同位置含义不同)
const CARD_MAP = {
  'website/biz-nutrition.html': {
    '🌿': 'p-herb-tea', '🐟': 'p-fish-oil', '🌞': 'p-vitd3k2', '🧬': 'p-probiotic',
    '🍵': 'p-chrysanthemum-tea', '🌰': 'p-bazhen-powder', '🍯': 'p-honey',
    '⚖️': 'p-body-scale', '🥣': 'p-slow-cooker',
  },
  'website/biz-fitness.html': {
    '⚙️': 'p-pilates-ring', '🧱': 'p-yoga-block', '🏋️': 'p-dumbbell',
    '🎽': 'p-resistance-band', '🧘': 'p-foam-roller',
  },
  'website/biz-gongfa.html': {
    '🥋': 'p-taiji-uniform', '👟': 'p-taiji-shoes', '🧦': 'p-taiji-socks',
    '🧘': 'p-meditation-cushion', '📚': 'p-taiji-book',
  },
  'website/biz-tcm.html': {
    '🌿': 'p-moxa-stick', '🔥': 'p-moxa-box-portable', '🪔': 'p-foot-moxa-box',
    '🪒': 'p-gua-sha-board', '🫙': 'p-cupping-set', '💆': 'p-massage-hammer',
  },
  'website/biz-mind.html': {
    '🌙': 'p-sleep-tea', '💤': 'p-sleep-band', '🕯️': 'p-lavender-diffuser',
    '🧘': 'p-meditation-cushion', '🎧': 'p-sleep-headphone',
  },
  'website/biz-checkup.html': {
    '⚖️': 'p-body-scale', '💗': 'p-blood-pressure', '🩸': 'p-glucometer',
    '📈': 'p-oximeter', '🧬': 'p-dna-kit',
  },
  'website/consult.html': {
    '🥗': 'p-consult-nutrition', '📋': 'p-consult-nutrition-pack',
    '🧠': 'p-consult-psych', '🧘': 'p-consult-psych-pack',
  },
};

function rel(fromFile, imgName) {
  const fromDir = path.dirname(path.join(ROOT, fromFile));
  return path.relative(fromDir, path.join(GEN, imgName + '.jpg')).replace(/\\/g, '/');
}
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

let total = 0;
const missing = [];

// ---- A) 商品卡:按出现顺序逐个替换 ----
for (const [file, map] of Object.entries(CARD_MAP)) {
  const p = path.join(ROOT, file);
  if (!fs.existsSync(p)) continue;
  let s = fs.readFileSync(p, 'utf8');
  let n = 0;
  s = s.replace(/<div class="card-image([^"]*)">\s*([^\u4e00-\u9fa5<]{1,4})\s*<\/div>([\s\S]{0,500}?)(?=<div class="card-body">|<\/div>\s*<\/div>)/g,
    (m, cls, emoji, tail) => {
      const imgName = map[emoji.trim()];
      if (!imgName) return m;
      if (!fs.existsSync(path.join(GEN, imgName + '.jpg'))) { missing.push(`${file} ${imgName}`); return m; }
      const src = rel(file, imgName);
      const title = (tail.match(/class="card-title">([^<]*)/) || [])[1] || '';
      n++;
      return `<div class="card-image${cls}"><img src="${src}" alt="${title}" loading="lazy"></div>${tail}`;
    });
  if (n) { fs.writeFileSync(p, s, 'utf8'); console.log(`OK  ${file}  商品卡 ${n} 张`); total += n; }
}

// ---- B) 小图标位 ----
for (const [file, map] of Object.entries(MAP)) {
  const p = path.join(ROOT, file);
  if (!fs.existsSync(p)) continue;
  let s = fs.readFileSync(p, 'utf8');
  let n = 0;
  const isShop = file.includes('/shop/');
  const size = isShop ? 84 : 48;
  const radius = isShop ? 16 : 12;
  for (const [emoji, imgName] of Object.entries(map)) {
    if (!fs.existsSync(path.join(GEN, imgName + '.jpg'))) { missing.push(`${file} ${imgName}`); continue; }
    const src = rel(file, imgName);
    const imgTag = `<img src="${src}" alt="" style="width:${size}px;height:${size}px;object-fit:cover;border-radius:${radius}px;display:block;box-shadow:0 6px 18px rgba(0,60,66,.14)">`;
    const re = new RegExp('(<div style="[^"]*font-size:\\s*\\d+px[^"]*">)\\s*' + esc(emoji) + '\\s*(<\\/div>)', 'g');
    s = s.replace(re, (m, open, close) => { n++; return open + imgTag + close; });
  }
  if (n) { fs.writeFileSync(p, s, 'utf8'); console.log(`OK  ${file}  图标 ${n} 处`); total += n; }
}

console.log(`\n合计替换 ${total} 处`);
if (missing.length) { console.log('缺图跳过:'); [...new Set(missing)].forEach(x => console.log('  ' + x)); }

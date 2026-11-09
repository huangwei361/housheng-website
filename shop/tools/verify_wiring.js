// 校验:是否还有未接线的 card-image / 大号特性图标占位
const fs = require('fs');
const path = require('path');
const ROOT = String.raw`C:\Users\64549\.minimax\大健康公司`;
const WEB = path.join(ROOT, 'website');

function walk(d, o) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p, o);
    else if (e.name.endsWith('.html')) o.push(p);
  }
  return o;
}

let cardLeft = 0, featLeft = 0, imgCount = 0;
for (const f of walk(WEB, [])) {
  const rel = path.relative(ROOT, f).replace(/\\/g, '/');
  const s = fs.readFileSync(f, 'utf8');
  const cards = s.match(/<div class="card-image[^"]*">[^<]*<\/div>/g) || [];
  const feats = s.match(/<div style="font-size: (?:32|36|40|48)px[^"]*">[^<]*<\/div>/g) || [];
  imgCount += (s.match(/<img /g) || []).length;
  if (cards.length) { cardLeft += cards.length; console.log(`card-image 残留 ${rel}: ${cards.length}`); }
  if (feats.length) { featLeft += feats.length; console.log(`大号图标残留 ${rel}: ${feats.length}`); }
}
console.log(`\n未接线 card-image: ${cardLeft}   未接线大号图标: ${featLeft}`);
console.log(`全站 <img> 总数: ${imgCount}`);

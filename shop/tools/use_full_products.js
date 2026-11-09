// 把商品宣传图引用从 clean-*(紧裁) 切到 full-*(完整宣传图)
const fs = require('fs');
const path = require('path');
const ROOT = String.raw`C:\Users\64549\.minimax\大健康公司`;

function rw(rel, fn) {
  const p = path.join(ROOT, rel);
  let s = fs.readFileSync(p, 'utf8');
  const before = s;
  s = fn(s);
  if (s !== before) { fs.writeFileSync(p, s, 'utf8'); console.log('更新', rel); }
  else console.log('无变化', rel);
}

/* ---- 1. 商城 data.js: 12 个真实商品全部用 full-* ---- */
rw('website/shop/js/data.js', s => s
  .replace(/assets\/products\/clean-/g, 'assets/products/full-')
  .replace(/assets\/products\/(aalkidz-d3-senior|aalkidz-lutein|flord-lutein)\.jpg/g,
    'assets/products/full-$1.jpg'));

/* ---- 2. 内容站首页 3 张卡 ---- */
rw('website/index.html', s => s
  .replace(/shop\/assets\/products\/clean-/g, 'shop/assets/products/full-'));

/* ---- 3. 商城首页: 装饰圆 + banner 配图 ---- */
rw('website/shop/index.html', s => {
  s = s.replace(/assets\/products\/clean-/g, 'assets/products/full-');
  // 装饰圆: 定位到商品主体
  s = s.replace(/background-position:center 25%/g, 'background-position:center 45%');
  // banner 配图: 整张宣传图完整显示, 底色与 banner 渐变末端一致
  s = s.replace(
    /bg:"linear-gradient\(135deg,#006d77,#2a9d8f\)", img:"([^"]+)", imgPos:"[^"]*"/,
    'bg:"linear-gradient(135deg,#006d77,#2a9d8f)", img:"$1", shotBg:"#2a9d8f"');
  s = s.replace(
    /bg:"linear-gradient\(135deg,#1a5d52,#006d77\)", img:"([^"]+)", imgPos:"[^"]*"/,
    'bg:"linear-gradient(135deg,#1a5d52,#006d77)", img:"$1", shotBg:"#006d77"');
  s = s.replace(
    /bg:"linear-gradient\(135deg,#c0392b,#e29578\)", img:"([^"]+)", imgPos:"[^"]*"/,
    'bg:"linear-gradient(135deg,#c0392b,#e29578)", img:"$1", shotBg:"#e29578"');
  // 渲染时用 shotBg + contain
  s = s.replace(
    /<div class="banner-shot" style="background-image:url\('\$\{b\.img\}'\);background-position:\$\{b\.imgPos\}"><\/div>/,
    '<div class="banner-shot" style="background-image:url(\'${b.img}\');background-color:${b.shotBg};background-size:contain;background-position:center;background-repeat:no-repeat"></div>');
  return s;
});

/* ---- 4. 商城 CSS: .banner-shot 完整显示 ---- */
rw('website/shop/css/style.css', s => s.replace(
  /\.banner-shot\{width:42%;flex-shrink:0;background-size:cover;background-repeat:no-repeat\}/,
  '.banner-shot{width:42%;flex-shrink:0;background-size:contain;background-repeat:no-repeat;background-position:center;display:flex;align-items:center;justify-content:center;padding:10px 0}'));

// 把营养页的 og / H1 / 头图 改动落到「每日营养跟踪」源码目录
const fs = require('fs');
const path = require('path');
const ROOT = String.raw`C:\Users\64549\.minimax\大健康公司`;
const SRC = path.join(ROOT, '每日营养跟踪');

// ---------- index.html ----------
{
  const p = path.join(SRC, 'index.html');
  let s = fs.readFileSync(p, 'utf8');
  console.log('源码已含 og:image:', /property="og:image"/.test(s));
  console.log('源码已含 page-hero:', /class="page-hero"/.test(s));

  if (!/property="og:image"/.test(s)) {
    const og = [
      '  <meta property="og:type" content="website">',
      '  <meta property="og:site_name" content="厚生 HOUSHENG">',
      '  <meta property="og:title" content="每日营养跟踪 · 厚生 HOUSHENG">',
      '  <meta property="og:description" content="记录一日三餐，核算热量与营养素，查看分析建议与长期趋势。">',
      '  <meta property="og:url" content="https://huangwei361.github.io/housheng-website/website/nutrition/index.html">',
      '  <meta property="og:image" content="https://huangwei361.github.io/housheng-website/website/og-cover.png">',
      '  <meta property="og:locale" content="zh_CN">',
      '  <meta name="twitter:card" content="summary_large_image">',
      '  <meta name="twitter:title" content="每日营养跟踪 · 厚生 HOUSHENG">',
      '  <meta name="twitter:description" content="记录一日三餐，核算热量与营养素，查看分析建议与长期趋势。">',
      '  <meta name="twitter:image" content="https://huangwei361.github.io/housheng-website/website/og-cover.png">',
      '  <link rel="canonical" href="https://huangwei361.github.io/housheng-website/website/nutrition/index.html">',
    ].join('\n');
    s = s.replace(/(<meta name="theme-color" content="#006d77">)/, `$1\n${og}`);
  }

  if (!/class="page-hero"/.test(s)) {
    const hero = `  <section class="page-hero">
    <img class="page-hero-img" src="../assets/generated/biz-nutrition-ingredients.jpg" alt="新鲜食材与一餐搭配 · 每日营养跟踪" loading="lazy">
    <div class="page-hero-txt">
      <h1 class="page-h1">每日营养跟踪 · 记录一日三餐，核算热量与营养素</h1>
      <p>把每天吃的菜饭记下来，自动核算热量与 7 项营养素，并给出当天最该注意的一件事。</p>
    </div>
  </section>`;
    s = s.replace(/([ \t]*)<main class="wrap">/, (m, ind) => `${ind}<main class="wrap">\n${hero}`);
  }
  fs.writeFileSync(p, s, 'utf8');
  console.log('✓ 源码 index.html 已更新');
}

// ---------- style.css ----------
{
  const p = path.join(SRC, 'style.css');
  let s = fs.readFileSync(p, 'utf8');
  if (!s.includes('.page-hero{')) {
    s = s.replace(/\s*$/, '') + `
/* ===== 页面主标题（H1）与头图 ===== */
.page-h1{margin:0 0 14px;font-size:20px;font-weight:800;letter-spacing:.3px;color:var(--c-primary);line-height:1.35}
.page-hero{display:flex;align-items:stretch;background:var(--c-card);border-radius:16px;overflow:hidden;box-shadow:var(--shadow);margin-bottom:16px}
.page-hero-img{width:188px;flex:0 0 188px;height:auto;min-height:134px;object-fit:cover;display:block}
.page-hero-txt{padding:16px 18px;display:flex;flex-direction:column;justify-content:center}
.page-hero-txt p{margin:0;font-size:13px;line-height:1.7;color:var(--c-ink-2)}
@media (max-width:600px){.page-hero{flex-direction:column}.page-hero-img{width:100%;flex:0 0 auto;height:158px}.page-h1{font-size:17px;margin-bottom:10px}}
`;
    fs.writeFileSync(p, s, 'utf8');
    console.log('✓ 源码 style.css 已更新');
  } else {
    console.log('— 源码 style.css 已有 .page-hero');
  }
}

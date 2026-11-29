// 追加 H1 样式类（shop / nutrition）
const fs = require('fs');
const path = require('path');
const ROOT = String.raw`C:\Users\64549\.minimax\大健康公司`;
const SITE = path.join(ROOT, 'website');

const SHOP_CSS = `
/* ===== 页面主标题（H1）===== */
.shop-h1{margin:0 0 16px;font-size:24px;font-weight:800;letter-spacing:.3px;color:var(--primary);line-height:1.35}
@media (max-width:768px){.shop-h1{font-size:19px;margin-bottom:12px}}
`;
const NUTRITION_CSS = `
/* ===== 页面主标题（H1）===== */
.page-h1{margin:0 0 14px;font-size:20px;font-weight:800;letter-spacing:.3px;color:var(--c-primary);line-height:1.35}
@media (max-width:600px){.page-h1{font-size:17px;margin-bottom:10px}}
`;

function append(file, block, marker) {
  let s = fs.readFileSync(file, 'utf8');
  if (s.includes(marker)) { console.log('已存在，跳过:', path.basename(file)); return; }
  s = s.replace(/\s*$/, '') + block;
  fs.writeFileSync(file, s, 'utf8');
  console.log('已追加:', path.relative(ROOT, file));
}
append(path.join(SITE, 'shop', 'css', 'style.css'), SHOP_CSS, '.shop-h1{');
append(path.join(SITE, 'nutrition', 'style.css'), NUTRITION_CSS, '.page-h1{');

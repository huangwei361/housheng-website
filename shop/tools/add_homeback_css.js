// 给商城顶栏「← 厚生官网」入口加样式
const fs = require('fs');
const path = require('path');
const p = String.raw`C:\Users\64549\.minimax\大健康公司\website\shop\css\style.css`;
let s = fs.readFileSync(p, 'utf8');
if (s.includes('.home-back')) { console.log('已存在，跳过'); process.exit(0); }
s = s.replace(/\s*$/, '') + `
/* ===== 顶栏「返回厚生官网」入口 ===== */
.top-bar a.home-back{
  color:#0f2f31;font-weight:700;
  background:linear-gradient(135deg,#83c5be,#4fd1c5);
  padding:3px 12px;border-radius:14px;margin:0 10px 0 0;display:inline-block;
}
.top-bar a.home-back:hover{color:#0f2f31;background:linear-gradient(135deg,#9ad6d0,#63ded3)}
`;
fs.writeFileSync(p, s, 'utf8');
console.log('✓ shop/css/style.css 已追加 .home-back 样式');

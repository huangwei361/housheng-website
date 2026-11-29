// 删除一次性诊断脚本（保留可复用的审计/修复脚本）
const fs = require('fs');
const path = require('path');
const DIR = String.raw`C:\Users\64549\.minimax\大健康公司\shop\tools`;
const DROP = ['diag.js', 'dump_variants.js', 'dump_footers.js', 'fix_images2.js', 'copy_nutrition_img.js', 'fix_corp_photo.js'];
for (const f of DROP) {
  const p = path.join(DIR, f);
  if (fs.existsSync(p)) { fs.rmSync(p); console.log('删除 ' + f); }
}

// 商城商品排序:真实实拍商品排前面,生成图 / 插画商品排后面
// 幂等:重复执行结果一致
const fs = require('fs');
const path = require('path');

const ROOT = String.raw`C:\Users\64549\.minimax\大健康公司`;
const FILE = path.join(ROOT, 'website', 'shop', 'js', 'data.js');

// 真实实拍 = 供应商实拍图(assets/products/*.jpg)
// 生成图 / 插画 = assets/generated/* 或 assets/products/*.svg
function isRealPhoto(img) {
  return /assets\/products\/[^/]+\.jpg$/i.test(img || '');
}

function main() {
  const src = fs.readFileSync(FILE, 'utf8');
  const start = src.indexOf('HS.products = [');
  if (start === -1) { console.log('未找到 HS.products'); return; }
  const arrStart = src.indexOf('[', start);
  const arrEnd = src.indexOf('];', arrStart);
  if (arrStart === -1 || arrEnd === -1) { console.log('数组边界异常'); return; }

  const body = src.slice(arrStart + 1, arrEnd);
  // 按行取商品条目(每个商品一行),保留注释行
  const lines = body.split(/\r?\n/);
  const entries = [];
  const others = [];
  for (const line of lines) {
    const t = line.trim();
    if (!t) { continue; }
    if (t.startsWith('//')) { others.push(line); continue; }
    if (!t.startsWith('{id:')) { others.push(line); continue; }
    const m = t.match(/img:"([^"]+)"/);
    entries.push({ line, img: m ? m[1] : '', id: (t.match(/id:"([^"]+)"/) || [])[1] });
  }

  const real = entries.filter(e => isRealPhoto(e.img));
  const rest = entries.filter(e => !isRealPhoto(e.img));

  if (real.length === 0) { console.log('没有识别到真实实拍商品'); return; }

  const out = [];
  out.push('  // ===== 严选全球好物（真实商品实拍 · 授权经销）=====');
  real.forEach(e => out.push(e.line));
  out.push('  // ===== 厚生自有系列（图片为生成实拍，非在售实物）=====');
  rest.forEach(e => out.push(e.line));

  const newBody = '\n' + out.join('\n') + '\n';
  const newSrc = src.slice(0, arrStart + 1) + newBody + src.slice(arrEnd);
  fs.writeFileSync(FILE, newSrc, 'utf8');

  console.log(`重排完成:真实实拍 ${real.length} 个在前,生成/插画 ${rest.length} 个在后`);
  console.log('真实实拍:', real.map(e => e.id).join(', '));
  console.log('生成/插画:', rest.map(e => e.id).join(', '));
}

main();

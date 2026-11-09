// 修 details/ 60 页 logo 路径缺 ../ 的 bug
const fs = require('fs');
const path = require('path');

const dir = path.join(String.raw`C:\Users\64549\.minimax\大健康公司`, 'website', 'details');
let n = 0;
for (const f of fs.readdirSync(dir).filter(x => x.endsWith('.html'))) {
  const p = path.join(dir, f);
  let c = fs.readFileSync(p, 'utf8');
  const before = c;
  c = c.split('src="logo-mark.svg"').join('src="../logo-mark.svg"');
  c = c.split('src="logo.svg"').join('src="../logo.svg"');
  if (c !== before) { fs.writeFileSync(p, c, 'utf8'); n++; }
}
console.log('修复 pages:', n);

// 详情页顶部横幅：把原始 slug（业务fitness）换成带编号的业务名
const fs = require('fs');
const path = require('path');
const DIR = String.raw`C:\Users\64549\.minimax\大健康公司\website\details`;
const MAP = {
  'nutrition': '业务 ① · 公共营养学',
  'fitness':   '业务 ② · 运动健康',
  'gongfa':    '业务 ③ · 传统功法',
  'tcm':       '业务 ④ · 中医理疗',
  'mind':      '业务 ⑤ · 心理 + 睡眠',
  'checkup':   '业务 ⑥ · 检测 + 慢病',
};
let n = 0;
for (const f of fs.readdirSync(DIR)) {
  if (!f.endsWith('.html')) continue;
  const p = path.join(DIR, f);
  let s = fs.readFileSync(p, 'utf8');
  const before = s;
  for (const [slug, label] of Object.entries(MAP)) {
    s = s.split(`业务${slug} ·`).join(`${label} ·`);
  }
  if (s !== before) { fs.writeFileSync(p, s, 'utf8'); n++; }
}
console.log('修正横幅 slug 的页面数:', n);

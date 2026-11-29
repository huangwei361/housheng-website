// 横幅去重：业务 ① · 公共营养学 · 公共营养学 · → 业务 ① · 公共营养学 ·
const fs = require('fs');
const path = require('path');
const DIR = String.raw`C:\Users\64549\.minimax\大健康公司\website\details`;
const PAIRS = [
  ['业务 ① · 公共营养学 · 公共营养学 ·', '业务 ① · 公共营养学 ·'],
  ['业务 ② · 运动健康 · 运动健康 ·',     '业务 ② · 运动健康 ·'],
  ['业务 ③ · 传统功法 · 传统功法 ·',     '业务 ③ · 传统功法 ·'],
  ['业务 ④ · 中医理疗 · 中医理疗 ·',     '业务 ④ · 中医理疗 ·'],
  ['业务 ⑤ · 心理 + 睡眠 · 心理 + 睡眠 ·', '业务 ⑤ · 心理 + 睡眠 ·'],
  ['业务 ⑥ · 检测 + 慢病 · 检测 + 慢病 ·', '业务 ⑥ · 检测 + 慢病 ·'],
];
let n = 0;
for (const f of fs.readdirSync(DIR)) {
  if (!f.endsWith('.html')) continue;
  const p = path.join(DIR, f);
  let s = fs.readFileSync(p, 'utf8');
  const before = s;
  for (const [from, to] of PAIRS) s = s.split(from).join(to);
  if (s !== before) { fs.writeFileSync(p, s, 'utf8'); n++; }
}
console.log('去重页面数:', n);

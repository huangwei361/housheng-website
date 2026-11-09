// 按顺序列出各页面 card-image / 大号图标 div 的 emoji 与后续标题
const fs = require('fs');
const path = require('path');
const ROOT = String.raw`C:\Users\64549\.minimax\大健康公司`;

const FILES = [
  'website/biz-nutrition.html', 'website/biz-fitness.html', 'website/biz-gongfa.html',
  'website/biz-tcm.html', 'website/biz-mind.html', 'website/biz-checkup.html',
  'website/consult.html',
];

const EMOJI = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}]/gu;

for (const f of FILES) {
  const s = fs.readFileSync(path.join(ROOT, f), 'utf8');
  console.log(`\n### ${f}`);

  // card-image
  const re = /<div class="card-image([^"]*)">\s*([\s\S]{0,6}?)\s*<\/div>([\s\S]{0,400}?)(?=<div class="card-body">)/g;
  let m, i = 0;
  while ((m = re.exec(s))) {
    const title = (m[3].match(/class="card-title">([^<]*)/) || [])[1] || '';
    const body = s.slice(m.index, m.index + 700);
    const bt = (body.match(/class="card-title">([^<]*)/) || [])[1] || '';
    console.log(`  card#${++i}  cls="${m[1].trim()}"  emoji=[${m[2].trim()}]  title=${bt}`);
  }

  // 大号图标 div (font-size >= 28px 且没有其它文字)
  const re2 = /<div style="([^"]*font-size:\s*(\d+)px[^"]*)">\s*([\s\S]{0,8}?)\s*<\/div>/g;
  i = 0;
  while ((m = re2.exec(s))) {
    if (+m[2] < 28) continue;
    const after = s.slice(m.index + m[0].length, m.index + m[0].length + 300);
    const h = (after.match(/<h4[^>]*>([^<]*)/) || [])[1] || '';
    console.log(`  icon#${++i}  fs=${m[2]}  emoji=[${m[3].trim()}]  nextH4=${h.trim()}`);
  }
}

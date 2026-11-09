// 给内容站顶层 nav 加 news.html 链接
const fs = require('fs');
const path = require('path');

const ROOT = String.raw`C:\Users\64549\.minimax\大健康公司`;
const targets = ['biz-nutrition.html','biz-fitness.html','biz-gongfa.html','biz-tcm.html','biz-mind.html','biz-checkup.html','brand.html','consult.html'];

let count = 0;
for (const t of targets) {
  const f = path.join(ROOT, 'website', t);
  if (!fs.existsSync(f)) continue;
  let html = fs.readFileSync(f, 'utf8');
  if (html.includes('href="news.html"')) continue;
  // 在 "营养商城" 链接后插入健康资讯
  const re = /(<li><a href="shop[^"]*">[^<]*<\/a><\/li>)/;
  if (re.test(html)) {
    html = html.replace(re, '$1\n      <li><a href="news.html">健康资讯</a></li>');
    fs.writeFileSync(f, html, 'utf8');
    count++;
  }
}
console.log('Added news link to', count, 'files');
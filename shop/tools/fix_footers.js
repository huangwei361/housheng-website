// Phase 1b: 统一全站内容站 footer（4 列标准结构）+ 自动清理页内死链
const fs = require('fs');
const path = require('path');
const ROOT = String.raw`C:\Users\64549\.minimax\大健康公司`;
const SITE = path.join(ROOT, 'website');

const PHONE = '13971691656';
const EMAIL = 'huangwei_361@163.com';
const ADDR = '武汉市青山区冶金大道松阅 2 号楼';

const BIZ = [
  ['biz-nutrition.html', '① 公共营养学'],
  ['biz-fitness.html',   '② 运动健康'],
  ['biz-gongfa.html',    '③ 传统功法'],
  ['biz-tcm.html',       '④ 中医理疗'],
  ['biz-mind.html',      '⑤ 心理睡眠'],
  ['biz-checkup.html',   '⑥ 检测慢病'],
];
const QUICK = [
  ['shop/index.html',       '营养商城'],
  ['nutrition/index.html',  '每日营养跟踪'],
  ['news.html',             '健康资讯'],
  ['consult.html',          '咨询流程'],
  ['brand.html',            '品牌 VI'],
  ['corporate.html',        '企业团健'],
];

function walk(dir, out) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.name === 'node_modules' || e.name === '.git') continue;
    if (e.isDirectory()) walk(p, out);
    else if (e.name.endsWith('.html')) out.push(p);
  }
  return out;
}

let n = 0, extraKept = 0, deadDropped = 0;
for (const f of walk(SITE, [])) {
  const rel = path.relative(ROOT, f).replace(/\\/g, '/');
  if (rel.startsWith('website/shop/') || rel.startsWith('website/nutrition/')) continue;
  let s = fs.readFileSync(f, 'utf8');
  const m = s.match(/<footer class="footer">[\s\S]*?<\/footer>/);
  if (!m) { console.log('NO FOOTER:', rel); continue; }
  const old = m[0];
  // 相对前缀按页面所在目录相对 website 根目录的深度算
  const depth = path.dirname(rel).split('/').length - 1;
  const p = depth > 0 ? '../'.repeat(depth) : '';

  // 1) 收集旧 footer 里所有链接：死链丢弃，标准列已有的跳过，其余保留为附加项
  const ids = new Set([...s.matchAll(/\bid="([^"]+)"/g)].map(x => x[1]));
  const canonicalHrefs = new Set([...QUICK.map(q => q[0]), ...BIZ.map(b => b[0])]);
  const extras = [];
  for (const a of old.matchAll(/<a href="([^"]*)">([^<]*)<\/a>/g)) {
    const href = a[1], text = a[2];
    if (href === '#') { deadDropped++; continue; }                    // 指向空锚点 = 死链
    if (href.startsWith('#')) {                                       // 页内锚点：校验 id 存在
      const id = href.slice(1);
      if (ids.has(id)) extras.push([href, text]);
      else deadDropped++;
      continue;
    }
    if (href.startsWith('http')) { deadDropped++; continue; }         // 外链不放进 footer
    const norm = href.replace(/^\.\.\//, '');
    if (canonicalHrefs.has(norm)) continue;                           // 已被标准列覆盖
    if (href.endsWith('.html')) extras.push([href, text]);
    else deadDropped++;
  }

  // 3) 生成标准 footer
  const bottom = (old.match(/<div class="footer-bottom">([\s\S]*?)<\/div>/) || [, '© 2026 厚生 HOUSHENG WELLNESS · 厚生万物 · 养心养身'])[1];
  const brandDesc = (old.match(/<p class="footer-desc">([\s\S]*?)<\/p>/) || [, '厚生万物 · 养心养身<br>营养 · 运动 · 功法 · 中医 · 心理 · 检测'])[1];

  const quickItems = QUICK.map(([h, t]) => `        <li><a href="${p}${h}">${t}</a></li>`)
    .concat(extras.map(([h, t]) => `        <li><a href="${h.startsWith('#') ? h : p + h}">${t}</a></li>`))
    .join('\n');

  const footer = `<footer class="footer">
  <div class="footer-inner">
    <div>
      <div class="footer-brand">厚生 HOUSHENG</div>
      <p class="footer-desc">${brandDesc}</p>
    </div>
    <div>
      <h4>六大业务</h4>
      <ul>
${BIZ.map(([h, t]) => `        <li><a href="${p}${h}">${t}</a></li>`).join('\n')}
      </ul>
    </div>
    <div>
      <h4>快速入口</h4>
      <ul>
${quickItems}
      </ul>
    </div>
    <div>
      <h4>联系咨询</h4>
      <ul>
        <li>客服微信：${PHONE}（微信同号）</li>
        <li>电话：${PHONE}</li>
        <li>邮箱：${EMAIL}</li>
        <li>地址：${ADDR}</li>
        <li>工作时间：9:00-21:00</li>
      </ul>
    </div>
  </div>
  <div class="footer-bottom">${bottom}</div>
</footer>`;

  if (footer !== old) {
    s = s.replace(old, footer);
    fs.writeFileSync(f, s, 'utf8');
    n++;
  }
  extraKept += extras.length;
}
console.log('统一 footer 的页面数:', n);
console.log('保留的页内锚点/跨页附加链接:', extraKept, ' 丢弃的死链:', deadDropped);

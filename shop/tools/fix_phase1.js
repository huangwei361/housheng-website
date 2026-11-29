// Phase 1: 统一全站联系方式 + 统一内容站导航
const fs = require('fs');
const path = require('path');
const ROOT = String.raw`C:\Users\64549\.minimax\大健康公司`;
const SITE = path.join(ROOT, 'website');

const PHONE = '13971691656';
const EMAIL = 'huangwei_361@163.com';
const ADDR = '武汉市青山区冶金大道松阅 2 号楼';

// ---------- 统一菜单 ----------
const MENU = [
  ['index',         '首页',         'index.html'],
  ['shop',          '营养商城',     'shop/index.html'],
  ['nutrition',     '每日营养跟踪', 'nutrition/index.html'],
  ['news',          '健康资讯',     'news.html'],
  ['biz-nutrition', '公共营养',     'biz-nutrition.html'],
  ['biz-fitness',   '运动健康',     'biz-fitness.html'],
  ['biz-gongfa',    '传统功法',     'biz-gongfa.html'],
  ['biz-tcm',       '中医调理',     'biz-tcm.html'],
  ['biz-mind',      '心理睡眠',     'biz-mind.html'],
  ['biz-checkup',   '健康检测',     'biz-checkup.html'],
  ['brand',         '品牌 VI',      'brand.html'],
  ['corporate',     '企业团健',     'corporate.html'],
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

function activeKey(rel) {
  const base = path.basename(rel);
  if (rel === 'website/index.html') return 'index';
  if (rel === 'website/news.html' || rel.startsWith('website/news/')) return 'news';
  if (rel.startsWith('website/details/')) {
    const pre = base.split('-')[0];
    if (['checkup','fitness','gongfa','tcm','mind','nutrition'].includes(pre)) return 'biz-' + pre;
    return null;
  }
  const m = rel.match(/^website\/biz-([a-z]+)\.html$/);
  if (m) return 'biz-' + m[1];
  if (rel === 'website/brand.html') return 'brand';
  if (rel === 'website/corporate.html') return 'corporate';
  return null;
}

function buildNav(prefix, active, indent) {
  const I = indent, J = indent + '  ', K = indent + '    ', L = indent + '      ';
  const items = MENU.map(([key, label, href]) => {
    const cls = key === active ? ' class="active"' : '';
    return `${K}<li><a href="${prefix}${href}"${cls}>${label}</a></li>`;
  }).join('\n');
  return [
    `${I}<nav class="nav">`,
    `${J}<div class="nav-inner">`,
    `${K}<a href="${prefix}index.html" class="nav-logo">`,
    `${L}<img src="${prefix}logo-mark.svg" width="32" height="32" alt="厚生" style="border-radius: 8px;">`,
    `${L}<span>厚生</span>`,
    `${K}</a>`,
    `${K}<ul class="nav-menu">`,
    items,
    `${K}</ul>`,
    `${K}<a href="${prefix}consult.html" class="nav-cta">预约咨询</a>`,
    `${J}</div>`,
    `${I}</nav>`,
  ].join('\n');
}

// ---------- 联系方式替换 ----------
const LINE_MAP = [
  ['<li>客服微信：HoushengHealth</li>',   `<li>客服微信：${PHONE}（微信同号）</li>`],
  ['<li>客服微信：（请补充）</li>',        `<li>客服微信：${PHONE}（微信同号）</li>`],
  ['<li>电话：400-XXX-XXXX</li>',         `<li>电话：${PHONE}</li>`],
  ['<li>邮箱：hi@yourbrand.com</li>',     `<li>邮箱：${EMAIL}</li>`],
  ['<li>邮箱：consult@yourbrand.com</li>',`<li>邮箱：${EMAIL}</li>`],
  ['<li>品牌合作：brand@yourbrand.com</li>',`<li>品牌合作：${EMAIL}</li>`],
  ['<li>商务洽谈：bd@yourbrand.com</li>',  `<li>商务洽谈：${EMAIL}</li>`],
  ['加微信：HoushengHealth',              `加微信：${PHONE}`],
  ['加微信：HoushengHealth',              `加微信：${PHONE}`],
  ['客服微信：HoushengHealth',            `客服微信：${PHONE}（微信同号）`],
  ['400-XXX-XXXX',                        PHONE],
  ['hi@yourbrand.com',                    EMAIL],
  ['consult@yourbrand.com',               EMAIL],
  ['brand@yourbrand.com',                 EMAIL],
  ['bd@yourbrand.com',                    EMAIL],
];

const ADDR_LI = `<li>地址：${ADDR}</li>`;

function fixContacts(s) {
  let n = 0;
  for (const [from, to] of LINE_MAP) {
    const parts = s.split(from);
    if (parts.length > 1) { n += parts.length - 1; s = parts.join(to); }
  }
  // 再在「联系咨询 / 联系我们 / 联系」下面的 ul 中补地址行
  s = s.replace(/(<h4>[^<]*(?:联系咨询|联系我们|联系)[^<]*<\/h4>\s*<ul>)([\s\S]*?)(<\/ul>)/g, (m, open, inner, close) => {
    if (inner.includes('地址：')) return m;
    if (!/13971691656|huangwei_361/.test(inner)) return m;
    const indent = (inner.match(/\n([ \t]*)<li>/) || [, ''])[1] || '        ';
    return open + inner.replace(/\s*$/, '\n' + indent + ADDR_LI + '\n      ') + close;
  });
  return { s, n };
}

function fixNav(s, rel) {
  const m = s.match(/([ \t]*)<nav class="nav">[\s\S]*?<\/nav>/);
  if (!m) return { s, changed: false };
  const indent = m[1];
  // 相对前缀按「页面所在目录相对 website 根目录的深度」算：
  // website/xxx.html → ''；website/details/xxx.html、website/news/xxx.html → '../'
  const depth = path.dirname(rel).split('/').length - 1;  // website=0 层，details/news=1 层
  const prefix = depth > 0 ? '../'.repeat(depth) : '';
  const nav = buildNav(prefix, activeKey(rel), indent);
  const out = s.replace(m[0], nav);
  return { s: out, changed: out !== s };
}

// ---------- 主流程 ----------
const files = walk(SITE, []);
let navChanged = 0, contactHits = 0, touched = [];
for (const f of files) {
  const rel = path.relative(ROOT, f).replace(/\\/g, '/');
  // 商城与营养跟踪子站有自己的导航体系，不动
  if (rel.startsWith('website/shop/') || rel.startsWith('website/nutrition/')) continue;
  let s = fs.readFileSync(f, 'utf8');
  const before = s;
  const c = fixContacts(s);
  s = c.s;
  contactHits += c.n;
  const nv = fixNav(s, rel);
  s = nv.s;
  if (s !== before) {
    fs.writeFileSync(f, s, 'utf8');
    touched.push(rel);
    if (nv.changed) navChanged++;
  }
}
console.log('导航已统一的页面数:', navChanged);
console.log('联系方式替换处数:', contactHits);
console.log('改动文件数:', touched.length);

// 全站补图接线：把新生成的实拍图接到真正缺视觉的区块上
// 注意：仓库工作区文件行尾以 CRLF 为主，全部替换必须沿用文件自身行尾
// 用法：node wire_photos2.js            处理全部
//       node wire_photos2.js brand      只处理 brand
const fs = require('fs');
const path = require('path');
const ROOT = String.raw`C:\Users\64549\.minimax\大健康公司`;
const SITE = path.join(ROOT, 'website');

const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function read(rel) {
  const p = path.join(SITE, rel);
  const s = fs.readFileSync(p, 'utf8');
  const crlf = (s.match(/\r\n/g) || []).length;
  const lf = (s.match(/\n/g) || []).length;
  // 多数派行尾；纯 LF 文件保持 LF
  const eol = crlf * 2 >= lf ? '\r\n' : '\n';
  return { rel, p, s, eol };
}
function write(f) {
  fs.writeFileSync(f.p, f.s, 'utf8');
}

const report = [];
function log(f, what, n, expect) {
  report.push(`${f.rel}  ${what}: ${n}${expect !== undefined ? '/' + expect : ''}`);
  if (expect !== undefined && n !== expect) console.log(`  !! ${f.rel} ${what} 数量不符: ${n} != ${expect}`);
}
const ONLY = process.argv[2] || null;
const want = name => !ONLY || name.indexOf(ONLY) >= 0;

/* ============================================================
   corporate.html — 6 张服务卡 + 3 步合作流程
   ============================================================ */
function doCorporate() {
  const f = read('corporate.html');
  const NL = f.eol;

  const CSS = [
    '  /* ===== 服务矩阵 / 合作流程 配图 ===== */',
    '  .mx-photo {',
    '    width: 100%; height: 152px; object-fit: cover;',
    '    border-radius: 8px; margin-bottom: 14px; display: block;',
    '  }',
    '  .coop-photo {',
    '    width: 100%; height: 132px; object-fit: cover;',
    '    border-radius: 8px; margin-bottom: 14px; display: block;',
    '  }',
  ].join(NL);

  const anchor = /\.mx-card p b \{ color: var\(--dark\); \}/;
  if (anchor.test(f.s)) {
    f.s = f.s.replace(anchor, m => m + NL + CSS);
  } else {
    console.log('  !! corporate.html 未找到 .mx-card 样式锚点');
  }

  const MX = [
    ['01', 'corp-service-pack', '企业健康服务包交付现场 · 厚生团险增值服务'],
    ['02', 'corp-renew-risk', '健康风险评估与续保沟通 · 厚生团险增值服务'],
    ['03', 'corp-chronic-mgmt', '慢病人群营养管理咨询 · 厚生团险增值服务'],
    ['04', 'corp-eap', '员工心理援助咨询现场 · 厚生团险增值服务'],
    ['05', 'corp-screening', '企业团体健康筛查现场 · 厚生团险增值服务'],
    ['06', 'corp-claim-continuity', '理赔后康复训练指导 · 厚生团险增值服务'],
  ];
  let mxN = 0;
  for (const [num, file, alt] of MX) {
    const re = new RegExp(`(<div class="mx-card">\\r?\\n)([ \\t]*)(<div class="mx-num">${num}</div>)`);
    const before = f.s;
    f.s = f.s.replace(re, (m, a, ind, c) =>
      a + ind + `<img class="mx-photo" src="assets/generated/${file}.jpg" alt="${alt}" loading="lazy">` + NL + ind + c
    );
    if (f.s !== before) mxN++;
  }
  log(f, 'mx-card 配图', mxN, 6);

  const COOP = [
    ['试点验证', 'corp-pilot', '企业驻场健康试点活动 · 厚生团险合作流程'],
    ['数据对齐', 'corp-data', '团险理赔数据对齐分析 · 厚生团险合作流程'],
    ['年度合作', 'corp-annual', '年度健康服务合作启动 · 厚生团险合作流程'],
  ];
  let coopN = 0;
  for (const [title, file, alt] of COOP) {
    const re = new RegExp(`([ \\t]*)(<h3>${esc(title)}</h3>)`);
    const before = f.s;
    f.s = f.s.replace(re, (m, ind, h) =>
      ind + h + NL + ind + `<img class="coop-photo" src="assets/generated/${file}.jpg" alt="${alt}" loading="lazy">`
    );
    if (f.s !== before) coopN++;
  }
  log(f, 'coop-step 配图', coopN, 3);

  write(f);
}

/* ============================================================
   consult.html — 5 步流程配图
   ============================================================ */
function doConsult() {
  const f = read('consult.html');
  const NL = f.eol;

  const CSS = [
    '  .process-detail .step-content .step-photo {',
    '    width: 100%; height: 190px; object-fit: cover;',
    '    border-radius: 10px; margin-bottom: 16px; display: block;',
    '  }',
  ].join(NL);

  const anchor = /\.process-detail \.step-content p \{/;
  if (anchor.test(f.s)) {
    f.s = f.s.replace(anchor, m => CSS + NL + '  ' + m);
  } else {
    console.log('  !! consult.html 未找到 .step-content 样式锚点');
  }

  const STEPS = [
    ['2-3 分钟', 'consult-step1', '手机线上预约健康咨询 · 厚生 1V1 咨询流程'],
    ['咨询前 1-2 天', 'consult-step2', '咨询前预沟通与基础信息收集 · 厚生 1V1 咨询流程'],
    ['60 分钟', 'consult-step3', '面对面 60 分钟深度咨询 · 厚生 1V1 咨询流程'],
    ['咨询后 24 小时内', 'consult-step4', '可执行健康方案电子档交付 · 厚生 1V1 咨询流程'],
    ['长期（无固定时长）', 'consult-step5', '3-7-30 天跟踪回访 · 厚生 1V1 咨询流程'],
  ];
  let n = 0;
  for (const [t, file, alt] of STEPS) {
    const re = new RegExp(`([ \\t]*)(<span class="step-time">)([^<]*${esc(t)}[^<]*)(</span>)`);
    const before = f.s;
    f.s = f.s.replace(re, (m, ind, o, txt, c) =>
      ind + `<img class="step-photo" src="assets/generated/${file}.jpg" alt="${alt}" loading="lazy">` +
      NL + ind + o + txt + c
    );
    if (f.s !== before) n++;
  }
  log(f, 'step 配图', n, 5);

  write(f);
}

/* ============================================================
   brand.html — 应用示例补空间实景 + 修占位电话
   ============================================================ */
function doBrand() {
  const f = read('brand.html');
  const NL = f.eol;

  const phoneBefore = f.s;
  f.s = f.s.replace(/138-XXXX-XXXX/g, '139 7169 1656');
  log(f, '占位电话修正', phoneBefore === f.s ? 0 : 1, 1);

  const CARD = [
    '      <div class="app-card" style="grid-column: 1 / -1; padding: 0; overflow: hidden;">',
    '        <img src="assets/generated/brand-scene.jpg" alt="厚生健康空间门头 · 品牌应用场景" loading="lazy" style="width:100%;height:280px;object-fit:cover;display:block;">',
    '        <div style="padding: 20px 24px;">',
    '          <div style="font-size: 14px; color: var(--gray); margin-bottom: 6px;">品牌应用 · 空间</div>',
    '          <p style="font-size: 13px; color: var(--gray); margin: 0;">门头、空间与物料沿用同一套色彩与字体规范，保持品牌一致性。</p>',
    '        </div>',
    '      </div>',
  ].join(NL);

  // 锚点必须锁定「07 · APPLICATION 应用示例」那一节里的 grid-2，
  // 不能取文件中第一个 .grid-2（那是「品牌调性」区的）
  const secIdx = f.s.indexOf('07 · APPLICATION');
  if (secIdx >= 0) {
    const anchor = '    <div class="grid-2">';
    const at = f.s.indexOf(anchor, secIdx);
    if (at >= 0) {
      const ins = at + anchor.length;
      f.s = f.s.slice(0, ins) + NL + CARD + f.s.slice(ins);
      log(f, '应用示例空间图', 1, 1);
    } else {
      console.log('  !! brand.html 应用示例节内未找到 .grid-2');
    }
  } else {
    console.log('  !! brand.html 未找到 07 · APPLICATION 锚点');
  }

  write(f);
}

/* ============================================================
   shop/service.html — 底部 CTA 配图
   ============================================================ */
function doService() {
  const f = read('shop/service.html');
  const NL = f.eol;

  const re = /  <div style="background:linear-gradient\(135deg,#006d77,#2a9d8f\);color:#fff;padding:40px;border-radius:14px;text-align:center;margin:30px 0">([\s\S]*?)\r?\n  <\/div>/;
  if (re.test(f.s)) {
    f.s = f.s.replace(re, (m, inner) => {
      const NEWOPEN = '  <div style="background:linear-gradient(135deg,#006d77,#2a9d8f);color:#fff;padding:40px;border-radius:14px;text-align:center;margin:30px 0;position:relative;overflow:hidden">';
      const IMG = '    <img src="../assets/generated/shop-service-cta.jpg" alt="健康顾问在门店为客户梳理服务需求" loading="lazy" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:.24">';
      const body = inner.replace(/\r?\n$/, '');
      return NEWOPEN + NL + IMG + NL + '    <div style="position:relative;z-index:1">' + NL +
        body + NL + '    </div>' + NL + '  </div>';
    });
    log(f, 'CTA 配图', 1, 1);
  } else {
    console.log('  !! shop/service.html 未找到底部 CTA 锚点');
  }

  write(f);
}

if (want('corporate')) doCorporate();
if (want('consult')) doConsult();
if (want('brand')) doBrand();
if (want('shop')) doService();

console.log('\n===== 接线结果 =====');
report.forEach(r => console.log('  ' + r));

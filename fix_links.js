// 批量修 website/ 里所有死链(指向已删占位文件)
// 用法: node fix_links.js
const fs = require('fs');
const path = require('path');

const ROOT = String.raw`C:\Users\64549\.minimax\大健康公司`;

// 死链 → 替代映射(根目录视角,绝对路径)
const MAP_ABS = {
  'shop.html':     'shop/index.html',     // 商城迁到 website/shop/
  'courses.html':  'biz-gongfa.html',     // 课程中心 → 传统功法
  'therapy.html':  'biz-tcm.html',        // 调理服务 → 中医理疗
  'checkup.html':  'biz-checkup.html',    // 健康检测 → 检测+慢病
  'schedule.html': 'biz-fitness.html',    // 课程表 → 运动健康
};

// 对每个 HTML 文件,按其相对路径(相对 website/)生成正确的替代
function relToAbs(referringFile, targetAbsPath) {
  // referringFile: website/biz-nutrition.html 或 website/details/nutrition-phoney.html
  // targetAbsPath: website/shop/index.html (绝对相对项目根)
  const fromDir = path.dirname(referringFile);
  let rel = path.relative(fromDir, targetAbsPath);
  rel = rel.replace(/\\/g, '/');
  return rel;
}

const TARGETS = {
  'shop.html':     path.join('website', 'shop', 'index.html'),
  'courses.html':  path.join('website', 'biz-gongfa.html'),
  'therapy.html':  path.join('website', 'biz-tcm.html'),
  'checkup.html':  path.join('website', 'biz-checkup.html'),
  'schedule.html': path.join('website', 'biz-fitness.html'),
};

function processFile(fileAbs) {
  let content = fs.readFileSync(fileAbs, 'utf8');
  const relPath = path.relative(ROOT, fileAbs).replace(/\\/g, '/');
  let count = 0;

  for (const [dead, targetAbs] of Object.entries(TARGETS)) {
    // 计算正确的相对路径
    const correctRel = relToAbs(relPath, targetAbs);
    // 匹配 href="dead" 或 href='dead' 或 href="../dead"(在 details/ 里)
    // 用一个 regex 匹配所有可能的引用
    const re = new RegExp(`(href=["'])(?:\\.\\./)?${dead.replace(/\./g, '\\.')}(["'])`, 'g');
    const matches = content.match(re);
    if (matches) {
      count += matches.length;
      content = content.replace(re, `$1${correctRel}$2`);
    }
  }

  if (count > 0) {
    fs.writeFileSync(fileAbs, content, 'utf8');
    return count;
  }
  return 0;
}

function walk(dir, files = []) {
  for (const name of fs.readdirSync(dir)) {
    const p = path.join(dir, name);
    const stat = fs.statSync(p);
    if (stat.isDirectory()) {
      if (name === 'smoke' || name.startsWith('_')) continue;  // 跳过开发残留
      walk(p, files);
    } else if (p.endsWith('.html')) {
      files.push(p);
    }
  }
  return files;
}

const allHtml = walk(path.join(ROOT, 'website'));
console.log('Scanning', allHtml.length, 'HTML files in website/...');
let totalFixed = 0;
let filesFixed = 0;
for (const f of allHtml) {
  const n = processFile(f);
  if (n > 0) {
    filesFixed++;
    totalFixed += n;
    console.log('  ' + path.relative(ROOT, f) + ': ' + n + ' fixes');
  }
}
console.log('---');
console.log('Done. Total files modified:', filesFixed, ', total link fixes:', totalFixed);

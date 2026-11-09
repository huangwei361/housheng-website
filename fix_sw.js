// 修复 inject_darkmode 导致的 SW 注册脚本 broken 块
const fs = require('fs');
const path = require('path');

const ROOT = String.raw`C:\Users\64549\.minimax\大健康公司`;

function walk(dir, files = []) {
  for (const name of fs.readdirSync(dir)) {
    const p = path.join(dir, name);
    const stat = fs.statSync(p);
    if (stat.isDirectory()) {
      if (['smoke', 'tools', '_edge_profile', '_edge_p5', '_edge_p6'].includes(name) || name.startsWith('_')) continue;
      walk(p, files);
    } else if (p.endsWith('.html')) {
      files.push(p);
    }
  }
  return files;
}

const allHtml = walk(path.join(ROOT, 'website'));
let fixed = 0;

for (const f of allHtml) {
  let html = fs.readFileSync(f, 'utf8');
  const rel = path.relative(ROOT, f).replace(/\\/g, '/');
  const dirDepth = rel.split('/').length - 1;
  const prefix = dirDepth === 1 ? './' : '../'.repeat(dirDepth - 1);
  const swPath = `${prefix}sw.js`;
  const dmPath = `${prefix}darkmode.js`;

  // 检测 broken 模式
  if (html.includes("navigator.serviceWorker.register('website/sw.js')")) {
    // 替换 broken 块为正确 2 行
    const re = /<script>\s*if\('serviceWorker' in navigator\)\{[\s\S]*?navigator\.serviceWorker\.register\('website\/sw\.js'\)\.catch\(\(\)=>\{\}\);\s*\}\s*\}<\/script>/;
    const replacement = `<script src="${dmPath}"></script>\n<script>\nif('serviceWorker' in navigator){\n  navigator.serviceWorker.register('${swPath}').catch(()=>{});\n}\n</script>`;
    if (re.test(html)) {
      html = html.replace(re, replacement);
    } else {
      // 退而求其次:替换 broken 部分
      html = html.replace(
        /<script>\s*if\('serviceWorker' in navigator\)\{\s*<script src="[^"]*"><\/script>\s*<script>\s*if\('serviceWorker' in navigator\)\{[\s\S]*?navigator\.serviceWorker\.register\('website\/sw\.js'\)[\s\S]*?\}\s*\}<\/script>/,
        replacement
      );
    }
  }
  // 确保 darkmode.js 引用 (如果没有,加一个)
  if (!html.includes('darkmode.js')) {
    html = html.replace(/<\/body>/i, `<script src="${dmPath}"></script>\n</body>`);
  }
  // 修正 SW 路径(用绝对路径的替换为相对)
  html = html.replace(/navigator\.serviceWorker\.register\('website\/sw\.js'\)/g, `navigator.serviceWorker.register('${swPath}')`);

  fs.writeFileSync(f, html, 'utf8');
  fixed++;
}
console.log('Processed', fixed, 'HTML files');
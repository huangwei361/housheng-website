// 给所有 HTML 注入 darkmode.js 引用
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
let count = 0;
for (const f of allHtml) {
  let html = fs.readFileSync(f, 'utf8');
  if (html.includes('darkmode.js')) continue;
  const rel = path.relative(ROOT, f).replace(/\\/g, '/');
  // 推算 darkmode.js 的相对路径
  const dirDepth = rel.split('/').length - 1;
  const prefix = dirDepth === 1 ? './' : '../'.repeat(dirDepth - 1);
  const src = `${prefix}darkmode.js`;
  // 在 sw.js 注册脚本前插入(避免顺序问题)
  if (html.includes("navigator.serviceWorker")) {
    html = html.replace(
      "navigator.serviceWorker.register",
      `<script src="${src}"></script>\n<script>\nif('serviceWorker' in navigator){\n  navigator.serviceWorker.register`
    );
    // 闭合 </script>\n</body> 调整
    html = html.replace(/<\/script>\n<\/body>/i, '}</script>\n</body>');
  } else {
    html = html.replace(/<\/body>/i, `<script src="${src}"></script>\n</body>`);
  }
  fs.writeFileSync(f, html, 'utf8');
  count++;
}
console.log('Injected darkmode.js into', count, 'pages');

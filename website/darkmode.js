// 暗色模式切换 — 自动添加按钮 + 处理持久化
(function(){
  const KEY = 'hs_theme';
  const saved = localStorage.getItem(KEY);
  if(saved) document.documentElement.setAttribute('data-theme', saved);

  function btn(){
    const b = document.createElement('button');
    b.className = 'theme-toggle';
    b.title = '切换主题';
    b.setAttribute('aria-label', '切换主题');
    b.textContent = saved === 'dark' ? '☀️' : '🌙';
    b.addEventListener('click', () => {
      const cur = document.documentElement.getAttribute('data-theme');
      const next = cur === 'dark' ? '' : 'dark';
      if(next) document.documentElement.setAttribute('data-theme', next);
      else document.documentElement.removeAttribute('data-theme');
      localStorage.setItem(KEY, next);
      b.textContent = next === 'dark' ? '☀️' : '🌙';
    });
    return b;
  }
  if(document.readyState === 'loading'){
    document.addEventListener('DOMContentLoaded', () => document.body.appendChild(btn()));
  } else {
    document.body.appendChild(btn());
  }
})();

// ============ 移动端导航（汉堡菜单） ============
// 窄屏(≤1150px)下主导航整块隐藏，平板上打开网站一条导航都看不到，
// 「每日营养跟踪」这类入口自然也点不到。这里自动注入一个菜单按钮，
// 点开就是完整导航 —— 不必每个页面单独改 HTML。
(function(){
  function init(){
    const inner = document.querySelector('.nav-inner');
    const menu = document.querySelector('.nav-menu');
    if(!inner || !menu) return;
    if(document.querySelector('.nav-toggle')) return;

    const b = document.createElement('button');
    b.className = 'nav-toggle';
    b.type = 'button';
    b.setAttribute('aria-label', '打开菜单');
    b.setAttribute('aria-expanded', 'false');
    b.innerHTML = '<span></span><span></span><span></span>';
    inner.appendChild(b);

    function setOpen(open){
      document.body.classList.toggle('nav-open', open);
      b.setAttribute('aria-expanded', open ? 'true' : 'false');
      b.setAttribute('aria-label', open ? '关闭菜单' : '打开菜单');
    }
    b.addEventListener('click', e => {
      e.stopPropagation();
      setOpen(!document.body.classList.contains('nav-open'));
    });
    // 点菜单里的链接后自动收起
    menu.addEventListener('click', e => { if(e.target.closest('a')) setOpen(false); });
    // 点菜单外面收起
    document.addEventListener('click', e => { if(!inner.contains(e.target)) setOpen(false); });
    document.addEventListener('keydown', e => { if(e.key === 'Escape') setOpen(false); });
    // 转成桌面宽度时收起，避免残留展开状态（断点与 style.css 的 1150px 保持一致）
    window.addEventListener('resize', () => { if(window.innerWidth > 1150) setOpen(false); });
  }
  if(document.readyState === 'loading'){
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

// ============ 浮动入口：手机上常驻直达「每日营养跟踪」 ============
// 手机上导航条窄，入口容易被挤掉，所以右下角再放一个常驻按钮，
// 什么时候打开官网都能一步点到营养跟踪页。
(function(){
  function init(){
    const path = location.pathname;
    if(path.indexOf('/nutrition/') >= 0) return;   // 跟踪页自己不需要跳自己
    if(document.querySelector('.fab-nutrition')) return;

    // 各页面所在目录深浅不一，统一按站点 website 目录拼绝对路径
    const m = path.match(/^(.*\/website\/)/);
    const href = (m ? m[1] : '/') + 'nutrition/index.html';

    const a = document.createElement('a');
    a.className = 'fab-nutrition';
    a.href = href;
    a.setAttribute('aria-label', '每日营养跟踪');
    a.innerHTML = '<span class="fab-ico">🍱</span><span>营养跟踪</span>';
    document.body.appendChild(a);
  }
  if(document.readyState === 'loading'){
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

// ============ 新版本自动刷新 ============
// Service Worker 更新后，页面可能还拿着旧缓存的脚本和样式。
// 检测到新版本装好就自动刷新一次，保证用户看到的是最新内容。
(function(){
  if(!('serviceWorker' in navigator)) return;
  let reloading = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if(reloading) return;
    reloading = true;
    location.reload();
  });
  window.addEventListener('load', () => {
    navigator.serviceWorker.getRegistration().then(reg => { if(reg) reg.update(); }).catch(() => {});
  });
})();

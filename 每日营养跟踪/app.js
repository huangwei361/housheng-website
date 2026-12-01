/* ==========================================================
   厚生 HOUSHENG · 每日营养跟踪 —— 交互逻辑
   纯前端、零依赖、离线可用；数据分两处：
     ① data.js  —— Mavis 写的营养估算与分析建议（随代码走）
     ② localStorage —— 你自己手动添加的记录（留在本机浏览器）
   同一天按条目 id 合并：本地优先。
   ========================================================== */
(function () {
  'use strict';

  /* ---------------- 常量 ---------------- */
  /* 页面可以记录多个人（我 / 爸爸）：各自独立的档案、独立的记录、独立的分析 */
  const DATA = window.NUTRITION_DATA || {};
  const PEOPLE = {
    me: {
      key: 'me', label: '我',
      profileHint: DATA.profileHint || {},
      days: DATA.days || {}
    },
    father: {
      key: 'father',
      label: (DATA.father && DATA.father.label) || '爸爸',
      profileHint: (DATA.father && DATA.father.profileHint) || {},
      days: (DATA.father && DATA.father.days) || {}
    }
  };
  const PERSON_KEYS = Object.keys(PEOPLE);
  const FOODS = window.FOOD_DB || [];
  const MEAL_DEFS = [
    { key: 'breakfast', label: '早餐', icon: '🌅' },
    { key: 'lunch', label: '午餐', icon: '☀️' },
    { key: 'dinner', label: '晚餐', icon: '🌙' },
    { key: 'snack', label: '加餐', icon: '🍎' }
  ];
  const STORE = {
    people: 'nt.people.v1',   // 各人的档案 + 本地记录（按人分开存）
    person: 'nt.person.v1',   // 上次在看谁
    theme: 'nt.theme.v1',
    notice: 'nt.notice.closed.v1'
  };
  /* 旧版本只有一份数据，首次运行时迁移到「我」名下，避免丢已有的手动记录 */
  const LEGACY_STORE = { profile: 'nt.profile.v1', days: 'nt.days.v1', hidden: 'nt.hidden.v1' };
  const DEFAULT_PROFILE = {
    sex: 'male', age: 47, height: 170, weight: 75, activity: 1.55, mode: 'keep',
    override: { kcal: '', protein: '', carbs: '', fat: '' }
  };
  const MODES = { cut: 0.8, keep: 1.0, gain: 1.1 };
  const QUICK = ['米饭（熟）', '鸡蛋（煮）', '全脂牛奶', '鸡胸肉（煮/煎）', '西兰花', '苹果', '香蕉', '无糖酸奶', '燕麦片（干）', '北豆腐（老）'];
  const NUTRIENTS = ['kcal', 'protein', 'carbs', 'fat', 'fiber', 'sodium', 'sugar'];

  /* ---------------- 工具 ---------------- */
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.prototype.slice.call((r || document).querySelectorAll(s));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ));
  const num = (v, d) => { const n = parseFloat(v); return isFinite(n) ? n : (d === undefined ? 0 : d); };
  const r1 = (n) => Math.round(n * 10) / 10;
  const r0 = (n) => Math.round(n);
  const uid = () => 'i' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const pad2 = (n) => (n < 10 ? '0' : '') + n;
  const WEEK = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  function fmtDate(d) { return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
  function parseDate(s) { const p = String(s).split('-').map(Number); return new Date(p[0], p[1] - 1, p[2]); }
  function shiftDate(s, n) { const d = parseDate(s); d.setDate(d.getDate() + n); return fmtDate(d); }
  function prettyDate(s) {
    const d = parseDate(s), now = parseDate(fmtDate(new Date()));
    const diff = Math.round((d - now) / 86400000);
    const rel = diff === 0 ? '今天' : diff === -1 ? '昨天' : diff === 1 ? '明天' : (diff < 0 ? Math.abs(diff) + ' 天前' : diff + ' 天后');
    return s.replace(/-/g, '/') + ' ' + WEEK[d.getDay()] + ' · ' + rel;
  }

  function lsGet(key, fb) {
    try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fb; }
    catch (e) { return fb; }
  }
  function lsSet(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); return true; }
    catch (e) { return false; }
  }
  function download(name, text, mime) {
    const blob = new Blob(['\uFEFF' + text], { type: (mime || 'text/plain') + ';charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = name;
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 800);
  }

  /* ---------------- 状态 ---------------- */
  const savedPeople = lsGet(STORE.people, null);
  const legacy = {
    profile: lsGet(LEGACY_STORE.profile, {}),
    days: lsGet(LEGACY_STORE.days, {}),
    hidden: lsGet(LEGACY_STORE.hidden, [])
  };
  /* 一个人的本地数据：档案 + 记录 + 已隐藏的日期 */
  function bucket(key) {
    const src = (savedPeople && savedPeople[key]) || {};
    const mine = key === 'me';
    return {
      profile: src.profile || (mine ? legacy.profile : {}),
      days: src.days || (mine ? legacy.days : {}),
      hidden: src.hidden || (mine ? legacy.hidden : [])
    };
  }
  const state = {
    person: lsGet(STORE.person, 'me'),
    date: fmtDate(new Date()),
    people: {
      me: bucket('me'),
      father: bucket('father')
    },
    currentMeal: 'lunch'
  };
  if (!PEOPLE[state.person]) state.person = 'me';

  /* 打开页面时停在「最近有记录的那一天」：今天有内容就停在今天，
     否则回退到最后一次有内容的日期，避免开页就是一片空白。 */
  if (!dayHasContent(state.person, state.date)) {
    const latest = latestRecordedDate(state.person);
    if (latest) state.date = latest;
  }

  /* 当前在看谁 */
  const cur = () => state.people[state.person];
  /* 当前这个人的种子数据（data.js 里写的那些） */
  const seedDays = () => (PEOPLE[state.person] || {}).days || {};

  /* 某一天（指定的人）有没有内容：合并后的餐次里有东西，或当天有分析/记录/备注。
     用来判断「这一天该不该被打开时选中」。 */
  function dayHasContent(personKey, date) {
    const seed = ((PEOPLE[personKey] || {}).days || {})[date] || {};
    const bucketDays = (state.people[personKey] && state.people[personKey].days) || {};
    const loc = bucketDays[date] || {};
    let has = false;
    MEAL_DEFS.forEach(m => {
      const removed = (loc.removed && loc.removed[m.key]) || [];
      ((seed.meals && seed.meals[m.key]) || []).forEach(it => {
        if (removed.indexOf(it.id) < 0) has = true;   // seed 里还没被删掉的条目
      });
      if (((loc.meals && loc.meals[m.key]) || []).length) has = true;  // 本地新增/改过的条目
    });
    if ((loc.analysis !== undefined && loc.analysis !== null) || seed.analysis) has = true;
    const mets = Object.assign({}, seed.metrics || {}, loc.metrics || {});
    Object.keys(mets).forEach(k => {
      const v = mets[k];
      if (v !== null && v !== undefined && v !== '' && !(typeof v === 'number' && isNaN(v))) has = true;
    });
    const note = (loc.note !== undefined && loc.note !== null) ? loc.note : (seed.note || '');
    if (String(note).trim()) has = true;
    return has;
  }

  /* 最近一个「有内容」的日子（只算今天及以前）。
     打开页面时默认停在这里，而不是停在空白的今天。 */
  function latestRecordedDate(personKey) {
    const seed = (PEOPLE[personKey] || {}).days || {};
    const local = (state.people[personKey] && state.people[personKey].days) || {};
    const today = fmtDate(new Date());
    const all = {};
    Object.keys(seed).forEach(d => { all[d] = true; });
    Object.keys(local).forEach(d => { all[d] = true; });
    const dates = Object.keys(all)
      .filter(d => /^\d{4}-\d{2}-\d{2}$/.test(d) && d <= today && dayHasContent(personKey, d))
      .sort();
    return dates.length ? dates[dates.length - 1] : '';
  }

  /* 档案默认值：data.js 里给的 profileHint（本人情况）→ 本机保存过的值优先 */
  function buildProfile(key) {
    const hint = (PEOPLE[key] && PEOPLE[key].profileHint) || {};
    const saved = (state.people[key] && state.people[key].profile) || {};
    const ov = saved.override || {};
    return {
      sex: saved.sex || hint.sex || DEFAULT_PROFILE.sex,
      age: num(saved.age, num(hint.age, DEFAULT_PROFILE.age)),
      height: num(saved.height, num(hint.height, DEFAULT_PROFILE.height)),
      weight: num(saved.weight, num(hint.weight, DEFAULT_PROFILE.weight)),
      activity: num(saved.activity, num(hint.activity, DEFAULT_PROFILE.activity)),
      mode: saved.mode || hint.mode || DEFAULT_PROFILE.mode,
      override: {
        kcal: ov.kcal != null ? ov.kcal : '',
        protein: ov.protein != null ? ov.protein : '',
        carbs: ov.carbs != null ? ov.carbs : '',
        fat: ov.fat != null ? ov.fat : ''
      }
    };
  }
  PERSON_KEYS.forEach(k => { state.people[k].profile = buildProfile(k); });

  /* 把所有人的数据写回本机 */
  function savePeople() { lsSet(STORE.people, state.people); }

  /* ---------------- 数据合并 ----------------
   * data.js（seed）  +  localStorage（本地改动）
   * 合并规则：seed 条目为准，本地同 id 条目覆盖；本地 removed 名单里的 seed 条目视为已删除。
   * 本地只存「与 seed 不同」的条目，seed 永远保持权威。
   */
  function isHidden(date) { return cur().hidden.indexOf(date) >= 0; }

  function getDay(date) {
    const seed = seedDays()[date] || {};
    const loc = cur().days[date] || {};
    const meals = {};
    MEAL_DEFS.forEach(m => {
      const items = [];
      const removed = (loc.removed && loc.removed[m.key]) || [];
      ((seed.meals && seed.meals[m.key]) || []).forEach(it => {
        if (removed.indexOf(it.id) < 0) items.push(Object.assign({}, it));
      });
      ((loc.meals && loc.meals[m.key]) || []).forEach(it => {
        const i = items.findIndex(x => x.id === it.id);
        if (i >= 0) items[i] = Object.assign({}, items[i], it);
        else items.push(Object.assign({}, it));
      });
      meals[m.key] = items;
    });
    return {
      meals: meals,
      analysis: (loc.analysis !== undefined) ? loc.analysis : (seed.analysis || null),
      note: (loc.note !== undefined && loc.note !== null) ? loc.note : (seed.note || ''),
      metrics: Object.assign({}, seed.metrics || {}, loc.metrics || {})
    };
  }

  /* 把合并后的视图回写成本地最小改动集 */
  function diffDay(date, day) {
    const seed = (seedDays()[date] && seedDays()[date].meals) || {};
    const meals = {};
    const removed = {};
    MEAL_DEFS.forEach(m => {
      const seedItems = seed[m.key] || [];
      const merged = day.meals[m.key] || [];
      const keep = merged.filter(it => {
        const s = seedItems.find(x => x.id === it.id);
        if (!s) return true;                       // 本地新增
        return JSON.stringify(s) !== JSON.stringify(it); // 被改过
      });
      const gone = seedItems.filter(s => !merged.some(it => it.id === s.id)).map(s => s.id);
      meals[m.key] = keep;
      removed[m.key] = gone;
    });
    return { meals: meals, removed: removed };
  }

  function saveDay() {
    const d = getDay(state.date);
    const loc = cur().days[state.date] || {};
    const diff = diffDay(state.date, d);
    const out = { meals: diff.meals, removed: diff.removed, metrics: d.metrics, updatedAt: new Date().toISOString() };
    if (loc.analysis !== undefined) out.analysis = loc.analysis;
    if (loc.note !== undefined) out.note = loc.note;
    cur().days[state.date] = out;
    savePeople();
  }

  function totals(meals) {
    const t = { kcal: 0, protein: 0, carbs: 0, fat: 0, fiber: 0, sodium: 0, sugar: 0 };
    Object.keys(meals || {}).forEach(k => {
      (meals[k] || []).forEach(it => {
        NUTRIENTS.forEach(n => { t[n] += num(it[n], 0); });
      });
    });
    return t;
  }

  /* ---------------- 目标计算 ---------------- */
  function computeTargets(p) {
    const w = num(p.weight, 70), h = num(p.height, 172), a = num(p.age, 35);
    const bmr = p.sex === 'female'
      ? 10 * w + 6.25 * h - 5 * a - 161
      : 10 * w + 6.25 * h - 5 * a + 5;
    const tdee = bmr * num(p.activity, 1.375);
    const factor = MODES[p.mode] != null ? MODES[p.mode] : 1;
    const ov = p.override || {};

    let kcal = tdee * factor;
    let protein = w * (p.mode === 'cut' ? 1.8 : 1.5);
    let fat = kcal * 0.25 / 9;
    let carbs = (kcal - protein * 4 - fat * 9) / 4;

    if (ov.kcal !== '' && ov.kcal != null) kcal = num(ov.kcal, kcal);
    if (ov.protein !== '' && ov.protein != null) protein = num(ov.protein, protein);
    if (ov.fat !== '' && ov.fat != null) fat = num(ov.fat, fat);
    if (ov.carbs !== '' && ov.carbs != null) carbs = num(ov.carbs, carbs);
    else carbs = (kcal - protein * 4 - fat * 9) / 4;

    return {
      bmr: r0(bmr), tdee: r0(tdee), factor: factor,
      kcal: r0(kcal),
      protein: r0(protein),
      carbs: r0(Math.max(carbs, 0)),
      fat: r0(Math.max(fat, 0)),
      fiber: 25,
      sodium: 2000,
      sugar: 25,
      water: Math.round(30 * w)
    };
  }

  /* ---------------- 渲染：总览 ---------------- */
  function renderOverview(day, tg) {
    const t = totals(day.meals);
    const pct = tg.kcal ? t.kcal / tg.kcal : 0;
    const C = 2 * Math.PI * 50;
    const ring = $('#ringFg');
    ring.style.strokeDasharray = C.toFixed(2);
    ring.style.strokeDashoffset = (C * (1 - Math.min(pct, 1))).toFixed(2);
    ring.classList.toggle('over', pct > 1.1);
    ring.classList.toggle('low', pct < 0.7);

    $('#kcalNow').textContent = r0(t.kcal);
    $('#kcalLeft').textContent = pct > 1
      ? '超出 ' + r0(t.kcal - tg.kcal) + ' kcal'
      : '还可吃 ' + r0(tg.kcal - t.kcal) + ' kcal';

    $('#ovTitle').textContent = prettyDate(state.date);
    $('#ovTarget').textContent = '目标 ' + tg.kcal + ' kcal（BMR ' + tg.bmr + ' · TDEE ' + tg.tdee + ' · ×' + tg.factor +
      '）· 蛋白 ' + tg.protein + 'g · 碳水 ' + tg.carbs + 'g · 脂肪 ' + tg.fat + 'g';

    const pill = $('#kcalPill');
    if (pct > 1.1) { pill.textContent = '热量超标 ' + r0((pct - 1) * 100) + '%'; pill.className = 'pill over'; }
    else if (pct > 1.05) { pill.textContent = '略超目标 ' + r0((pct - 1) * 100) + '%'; pill.className = 'pill low'; }
    else if (pct < 0.7) { pill.textContent = '热量偏低 ' + r0((1 - pct) * 100) + '%'; pill.className = 'pill low'; }
    else if (pct < 0.9) { pill.textContent = '略低于目标 ' + r0((1 - pct) * 100) + '%'; pill.className = 'pill low'; }
    else { pill.textContent = '热量达标'; pill.className = 'pill ok'; }

    const macros = [
      { k: 'protein', label: '蛋白质', unit: 'g', target: tg.protein, color: 'var(--c-primary)', note: '每公斤体重 1.5g，减脂期 1.8g' },
      { k: 'carbs', label: '碳水', unit: 'g', target: tg.carbs, color: 'var(--c-soft)', note: '优先粗粮薯类，别把配额全给精制主食' },
      { k: 'fat', label: '脂肪', unit: 'g', target: tg.fat, color: 'var(--c-accent)', note: '占总热量约 25%，坚果和深海鱼优先', overIsBad: true },
      { k: 'fiber', label: '膳食纤维', unit: 'g', target: tg.fiber, color: 'var(--c-ok)', note: '膳食指南 25–30g/天，这里按下限 25g 记' },
      { k: 'sodium', label: '钠（上限）', unit: 'mg', target: tg.sodium, color: 'var(--c-danger)', note: '<2000mg ≈ 食盐 5g，外食是主要来源', overIsBad: true },
      { k: 'sugar', label: '糖（总糖）', unit: 'g', target: tg.sugar, color: 'var(--c-warn)', note: '含水果天然糖；添加糖（饮料/甜点）建议 <25g', overIsBad: true }
    ];
    $('#macroGrid').innerHTML = macros.map(m => {
      const v = t[m.k];
      const p = m.target ? Math.round(v / m.target * 100) : 0;
      const cls = m.overIsBad ? (v > m.target ? 'over' : '') : (v > m.target * 1.1 ? 'over' : (p < 80 ? 'under' : ''));
      let note;
      if (m.overIsBad && v > m.target) note = '已超 ' + r0(v - m.target) + m.unit;
      else if (p < 80) note = '还差 ' + r0(m.target - v) + m.unit;
      else note = '已达标';
      return '<div class="macro ' + cls + '">' +
        '<div class="macro-top"><span>' + m.label + '</span><b>' + r0(v) + '<em> / ' + m.target + ' ' + m.unit + '</em></b></div>' +
        '<div class="bar"><i class="' + (cls === 'over' ? 'over' : cls === 'under' ? 'under' : '') + '" style="width:' +
        Math.min(p, 100) + '%;background:' + (cls === 'over' ? '' : m.color) + '"></i></div>' +
        '<div class="macro-note">' + note + '</div></div>';
    }).join('');

    $('#warnList').innerHTML = warnings(t, tg).map(w =>
      '<div class="warn ' + w.level + '">' + esc(w.text) + '</div>').join('');
  }

  function warnings(t, tg) {
    const out = [];
    const pk = tg.kcal ? t.kcal / tg.kcal : 0;
    if (t.kcal === 0) {
      out.push({ level: 'info', text: '今天还没记录。把吃了什么发给我，我来核算；也可以直接点餐次里的「+ 加食物」。' });
      return out;
    }
    if (pk > 1.15) out.push({ level: 'danger', text: '热量 ' + r0(t.kcal) + ' kcal，超目标 ' + r0((pk - 1) * 100) + '%。今天别加主食和油炸，走 20–30 分钟。' });
    else if (pk > 1.05) out.push({ level: 'warn', text: '热量 ' + r0(t.kcal) + ' kcal，略超目标 ' + r0((pk - 1) * 100) + '%。问题不大，晚饭清淡点、别加餐。' });
    else if (pk < 0.7) out.push({ level: 'warn', text: '热量 ' + r0(t.kcal) + ' kcal，不到目标的七成。吃太少会掉肌肉，今天补一份优质蛋白。' });
    else if (pk < 0.9) out.push({ level: 'info', text: '热量 ' + r0(t.kcal) + ' kcal，比目标少 ' + r0(tg.kcal - t.kcal) + ' kcal。偶尔一天没事，长期偏少会掉肌肉。' });
    else if (pk <= 1.05) out.push({ level: 'good', text: '热量 ' + r0(t.kcal) + ' kcal，踩在目标里，很稳。' });

    if (tg.protein && t.protein < tg.protein * 0.9) out.push({ level: 'warn', text: '蛋白质 ' + r0(t.protein) + ' g，差 ' + r0(tg.protein - t.protein) + ' g 达标。加 1 个蛋 + 1 杯奶 ≈ 11g，1 份鸡胸 ≈ 25g。' });
    else if (tg.protein && t.protein >= tg.protein) out.push({ level: 'good', text: '蛋白质 ' + r0(t.protein) + ' g，已达标，这是最值得守住的一项。' });

    if (tg.fiber && t.fiber < tg.fiber * 0.8) out.push({ level: 'warn', text: '膳食纤维 ' + r0(t.fiber) + ' g，离 ' + tg.fiber + ' g 还差不少。加一份深色蔬菜或半份杂粮饭，约补 3–5g。' });
    if (tg.sodium && t.sodium > tg.sodium * 1.1) {
      out.push({
        level: 'danger',
        text: '钠 ' + r0(t.sodium) + ' mg，是上限 ' + tg.sodium + ' mg 的 ' + r1(t.sodium / tg.sodium) +
          ' 倍（约 ' + r0(t.sodium / 390) + ' g 盐）。点餐备注「少盐少油」，汤别喝光。'
      });
    }
    else if (tg.sodium && t.sodium > tg.sodium) out.push({ level: 'warn', text: '钠 ' + r0(t.sodium) + ' mg，略超上限 ' + tg.sodium + ' mg。酱汁、卤汁是大头，少放酱油蚝油。' });
    else if (tg.sodium && t.sodium > tg.sodium * 0.8) out.push({ level: 'info', text: '钠 ' + r0(t.sodium) + ' mg，接近上限 ' + tg.sodium + ' mg。留意酱料和汤汁。' });
    if (tg.sugar && t.sugar > tg.sugar) out.push({ level: 'info', text: '总糖 ' + r0(t.sugar) + ' g，高于参考线 ' + tg.sugar + ' g。水果的糖不用减，奶茶和甜点才是重点。' });
    return out;
  }

  /* ---------------- 单道菜：营养组成 + 优缺点 ----------------
     优缺点按「当天缺什么 / 当天超什么」来算：
       优点 = 这道菜补上了当天的缺口（蛋白/碳水/纤维），或本身低钠、低糖、热量不高
       缺点 = 这道菜把当天的超标项推高（钠/糖/脂肪/热量），或一点纤维都没有
     这样任何一道菜、以后新加的菜都能自动有分析，不必手写。 */
  function dishVerdict(it, day, tg) {
    const t = totals(day.meals);
    const pros = [], cons = [];
    const pct = (v, base) => base > 0 ? Math.round(v / base * 100) : 0;
    const gapP = Math.max(0, tg.protein - t.protein);
    const gapC = Math.max(0, tg.carbs - t.carbs);
    const gapF = Math.max(0, tg.fiber - t.fiber);

    /* 优点：补上当天缺的东西 */
    if (it.protein >= 8 && gapP >= 5) pros.push({ l: '补蛋白', t: '补蛋白：' + r1(it.protein) + ' g，全天还差 ' + r0(gapP) + ' g' });
    if (it.carbs >= 15 && gapC >= 20) pros.push({ l: '补碳水', t: '补碳水：' + r1(it.carbs) + ' g，全天还差 ' + r0(gapC) + ' g' });
    if (it.fiber >= 1.5 && gapF >= 5) pros.push({ l: '补纤维', t: '补纤维：' + r1(it.fiber) + ' g，全天还差 ' + r0(gapF) + ' g' });
    if (it.sodium <= 150) pros.push({ l: '低钠', t: '钠很少：' + r0(it.sodium) + ' mg，不给盐分添负担' });
    if (it.sugar <= 3) pros.push({ l: '低糖', t: '糖很少：' + r1(it.sugar) + ' g' });
    if (it.kcal <= 200) pros.push({ l: '热量不高', t: '热量不高：' + r0(it.kcal) + ' kcal' });

    /* 缺点：把当天的超标项推高 */
    if (it.sodium >= 500) cons.push({ l: '钠高', t: '钠高：' + r0(it.sodium) + ' mg，占全天 ' + pct(it.sodium, t.sodium) + '%' });
    if (it.sugar >= 10) cons.push({ l: '糖多', t: '糖多：' + r1(it.sugar) + ' g' });
    if (it.fat >= 15) cons.push({ l: '脂肪高', t: '脂肪高：' + r1(it.fat) + ' g，占全天 ' + pct(it.fat, t.fat) + '%' });
    if (it.kcal >= 400) cons.push({ l: '热量占大头', t: '热量占大头：' + r0(it.kcal) + ' kcal，占全天 ' + pct(it.kcal, t.kcal) + '%' });
    if (!it.fiber && it.grams >= 100) cons.push({ l: '没有纤维', t: '没有膳食纤维，这道菜得配一份蔬菜' });

    return { pros: pros.slice(0, 2), cons: cons.slice(0, 2), t: t };
  }

  function dishDetailHTML(it, day, tg) {
    const v = dishVerdict(it, day, tg);
    const pct = (x, base) => base > 0 ? Math.round(x / base * 100) : 0;
    const cells = [
      ['热量', r0(it.kcal) + ' kcal', '占全天 ' + pct(it.kcal, v.t.kcal) + '%'],
      ['蛋白质', r1(it.protein) + ' g', '占全天 ' + pct(it.protein, v.t.protein) + '%'],
      ['碳水', r1(it.carbs) + ' g', '占全天 ' + pct(it.carbs, v.t.carbs) + '%'],
      ['脂肪', r1(it.fat) + ' g', '占全天 ' + pct(it.fat, v.t.fat) + '%'],
      ['膳食纤维', r1(it.fiber) + ' g', '目标 ' + tg.fiber],
      ['糖', r1(it.sugar) + ' g', '参考 ' + tg.sugar],
      ['钠', r0(it.sodium) + ' mg', '上限 ' + tg.sodium],
      ['份量', (it.grams || '—') + ' g', it.source === 'ai' ? '估算' : '自己录的']
    ];
    const verdict = (v.pros.length ? v.pros[0].l : '其他方面正常') +
      (v.cons.length ? '，但' + v.cons[0].l : '，没有明显短板');
    return '<div class="fr-detail">' +
      '<div class="fd-verdict">' + esc(verdict) + '</div>' +
      '<div class="fd-grid">' + cells.map(c =>
        '<div class="fd-cell"><span>' + c[0] + '</span><b>' + c[1] + '</b><i>' + c[2] + '</i></div>').join('') + '</div>' +
      '<div class="fd-line good"><span class="fd-tag">优点</span><p>' +
      (v.pros.length ? v.pros.map(x => esc(x.t)).join('；') : '没有明显优点') + '</p></div>' +
      '<div class="fd-line bad"><span class="fd-tag">缺点</span><p>' +
      (v.cons.length ? v.cons.map(x => esc(x.t)).join('；') : '没有明显缺点') + '</p></div>' +
      '</div>';
  }

  /* ---------------- 渲染：餐次 ---------------- */
  function renderMeals(day, tg) {
    $('#mealWrap').innerHTML = MEAL_DEFS.map(m => {
      const items = day.meals[m.key] || [];
      const s = totals({ x: items });
      const rows = items.length ? items.map(it =>
        '<li class="food-row" data-meal="' + m.key + '" data-id="' + esc(it.id) + '">' +
        '<div class="fr-main" title="点一下看这道菜的营养组成和优缺点"><span class="fr-name">' + esc(it.name) +
        (it.source === 'ai' ? ' <i class="fr-est">· 估算</i>' : '') +
        '<span class="fr-caret">▾</span></span><span class="fr-portion">' + esc(it.grams || '—') + 'g' + (it.note ? ' · ' + esc(it.note) : '') + '</span></div>' +
        '<div class="fr-nums"><b>' + r0(it.kcal) + '</b><span>kcal</span>' +
        '<span class="fr-macro">P ' + r1(it.protein) + ' · C ' + r1(it.carbs) + ' · F ' + r1(it.fat) + '</span></div>' +
        '<div class="fr-act">' +
        '<button class="btn-icon" data-action="edit" title="修改">改</button>' +
        '<button class="btn-icon danger" data-action="del" title="删除">删</button>' +
        '</div>' +
        dishDetailHTML(it, day, tg) +
        '</li>'
      ).join('') : '<li class="food-empty">还没有记录 —— 发给我，或点「+ 加食物」</li>';
      return '<section class="meal-card">' +
        '<header class="meal-head"><span class="meal-icon">' + m.icon + '</span><h3>' + m.label + '</h3>' +
        '<span class="meal-sum">' + r0(s.kcal) + ' kcal · P' + r1(s.protein) + ' C' + r1(s.carbs) + ' F' + r1(s.fat) + '</span>' +
        '<button class="btn-add" data-action="add" data-meal="' + m.key + '">+ 加食物</button></header>' +
        '<ul class="food-list">' + rows + '</ul></section>';
    }).join('');
  }

  /* ---------------- 渲染：快捷添加 ---------------- */
  function renderQuick() {
    $('#quickRow').innerHTML = QUICK.map(name => {
      const f = FOODS.find(x => x[0] === name);
      if (!f) return '';
      return '<button class="chip" data-action="quick" data-food="' + esc(name) + '">' + esc(name) +
        ' <i style="font-style:normal;opacity:.6">' + r0(f[1] * f[8] / 100) + 'kcal</i></button>';
    }).join('') +
      '<button class="chip" data-action="sel-meal" data-meal="breakfast">→早餐</button>' +
      '<button class="chip sel" data-action="sel-meal" data-meal="lunch">→午餐</button>' +
      '<button class="chip" data-action="sel-meal" data-meal="dinner">→晚餐</button>' +
      '<button class="chip" data-action="sel-meal" data-meal="snack">→加餐</button>';
  }

  /* ---------------- 文案排版工具：让内容更容易扫读 ---------------- */
  /* 把一段话按「。」「；」断成短句，每行一个要点，读起来不用找断点 */
  function splitLines(txt) {
    const out = [];
    let buf = '';
    for (const ch of String(txt == null ? '' : txt)) {
      buf += ch;
      if (ch === '。' || ch === '；') {
        /* 行尾不留「；」，读起来更干净 */
        const s = buf.replace(/；$/, '。');
        out.push(s.trim()); buf = '';
      }
    }
    if (buf.trim()) out.push(buf.trim());
    return out.filter(Boolean);
  }

  /* 关键数字加粗、冒号前的结论加粗——眼睛扫一遍就能抓住重点 */
  function markup(txt, withLead) {
    const raw = String(txt == null ? '' : txt);
    const i = raw.indexOf('：');
    const head = i >= 0 ? raw.slice(0, i) : raw;
    const tail = i >= 0 ? raw.slice(i + 1) : '';
    const num = (s) => esc(s).replace(/(\d+(?:\.\d+)?)\s*(kcal|mg|倍|g|克)(?![a-zA-Z])/g, '<b class="hl">$1 $2</b>');
    let out = num(head);
    if (withLead && i >= 0 && head.length <= 18) out = '<b class="lead">' + out + '</b>';
    if (i >= 0) out += '：' + num(tail);
    return out;
  }

  /* ---------------- 渲染：当日分析与建议（置顶） ---------------- */
  function renderAnalysis(day, tg) {
    const a = day.analysis;
    const box = $('#analysisBox');
    const t = totals(day.meals);
    const ws = warnings(t, tg);
    const hasData = NUTRIENTS.some(n => t[n] > 0);
    const KEY_ICON = { danger: '⚠️', warn: '⚠️', info: '💡', good: '✅' };

    let html = '<div class="an-head">' +
      '<h2 class="an-title">当日分析与建议</h2>' +
      '<span class="an-date">' + esc(state.date.replace(/-/g, '/')) + '</span>' +
      '</div>';

    /* 关键事实速览：让人一眼看到当天是什么局面 */
    if (hasData) {
      /* 三档配色：bad = 明显超标/明显不足，warn = 略高/略低，good = 达标 */
      const lvl = (isBad, isWarn, isGood) => isBad ? 'bad' : (isWarn ? 'warn' : (isGood ? 'good' : ''));
      /* 一天还没记完时，「偏低」多半只是还没记，不能报红。
         判据：当天还没记到晚餐，且热量明显没到目标
         （真的一天没吃晚饭时，热量通常接近目标，不会被误判成「还在记录中」） */
      const dm = day.meals || {};
      const noDinnerYet = (dm.dinner || []).length === 0;
      const partial = noDinnerYet && t.kcal < tg.kcal * 0.9;
      const facts = [
        { l: '热量', v: r0(t.kcal), u: 'kcal',
          lv: partial ? '' : lvl(t.kcal > tg.kcal * 1.1 || t.kcal < tg.kcal * 0.7,
                                t.kcal > tg.kcal * 1.05 || t.kcal < tg.kcal * 0.9, true) },
        { l: '蛋白质', v: r0(t.protein), u: '/' + tg.protein + 'g',
          lv: partial ? '' : lvl(t.protein < tg.protein * 0.9, t.protein < tg.protein, t.protein >= tg.protein) },
        { l: '钠', v: r0(t.sodium), u: 'mg',
          lv: lvl(t.sodium > tg.sodium * 1.1, t.sodium > tg.sodium * 0.8, t.sodium <= tg.sodium * 0.8) },
        { l: '膳食纤维', v: r0(t.fiber), u: '/' + tg.fiber + 'g',
          lv: partial ? '' : lvl(t.fiber < tg.fiber * 0.8, t.fiber < tg.fiber, t.fiber >= tg.fiber) }
      ];
      html += '<div class="an-facts">' + facts.map(f =>
        '<div class="an-fact' + (f.lv ? ' ' + f.lv : '') + '">' +
        '<span>' + f.l + '</span><b>' + f.v + '<i>' + f.u + '</i></b></div>').join('') + '</div>';
      if (partial) html += '<div class="an-hint">今天还没记到晚餐，数字会随添加实时更新，先别当结论看。</div>';
    }

    if (a && (a.summary || (a.tips && a.tips.length))) {
      /* 今天最该注意的一点：按严重度取第一条 */
      const order = ['danger', 'warn', 'info', 'good'];
      const key = order.find(lv => ws.some(w => w.level === lv));
      const top = key ? ws.filter(w => w.level === key)[0] : null;
      if (top) {
        html += '<div class="an-key ' + top.level + '">' +
          '<span class="an-key-lb">' + (KEY_ICON[top.level] || '') + ' 今天最该注意</span>' +
          '<p>' + markup(top.text, false) + '</p></div>';
      }

      /* 总结：拆成短句，一行一个要点 */
      if (a.summary) html += '<div class="an-sum">' + splitLines(a.summary).map(l =>
        '<p class="an-sum-line">' + markup(l, true) + '</p>').join('') + '</div>';
      if (a.tags && a.tags.length) {
        html += '<div class="an-tags">' + a.tags.map(t2 => '<span class="an-tag">' + esc(t2) + '</span>').join('') + '</div>';
      }
      if (a.tips && a.tips.length) {
        html += '<div class="an-sub">具体建议</div><ol class="an-tips">' +
          a.tips.map(t2 => '<li>' + markup(t2, true) + '</li>').join('') + '</ol>';
      }
      html += '<div class="an-by">分析：' + esc(a.by || 'Mavis · MiniMax 直连小秘书') + '</div>';
    } else {
      html += '<div class="an-empty"><span class="an-empty-ico">📋</span>' +
        '<b>' + (hasData ? '这一天有记录，但还没有分析' : '这一天还没有分析') + '</b>' +
        '<p>把当天吃的菜饭发给我（照片、订单截图或文字都行），我核算完就把当天的饮食情况分析和改进建议写在这里，刷新页面就能看到。</p>' +
        '<p class="an-empty-tip">已记录 ' + (hasData ? r0(t.kcal) + ' kcal' : '0 kcal') + '，' +
        (hasData ? '也可以直接在下面手动添加食物' : '也可以自己手动添加食物') + '</p></div>';
    }
    box.innerHTML = html;
  }

  /* ---------------- 渲染：每日记录 ---------------- */
  function renderMetrics(day) {
    $('#mWeight').value = day.metrics.weight != null ? day.metrics.weight : '';
    $('#mWater').value = day.metrics.water != null ? day.metrics.water : '';
    $('#mSleep').value = day.metrics.sleep != null ? day.metrics.sleep : '';
    $('#mExercise').value = day.metrics.exercise || '';
    $('#mNote').value = day.note || '';
  }

  /* ---------------- 渲染：趋势 + 历史 ---------------- */
  function allDates() {
    const set = {};
    Object.keys(seedDays()).forEach(d => { set[d] = 1; });
    Object.keys(cur().days).forEach(d => { set[d] = 1; });
    return Object.keys(set).filter(d => {
      if (isHidden(d)) return false;
      const day = getDay(d);
      const t = totals(day.meals);
      const hasMeal = NUTRIENTS.some(n => t[n] > 0);
      const hasMetric = Object.keys(day.metrics || {}).some(k => day.metrics[k] !== null && day.metrics[k] !== undefined && day.metrics[k] !== '');
      return hasMeal || hasMetric || (day.note && day.note.length) || !!day.analysis;
    }).sort();
  }

  function renderTrend(tg) {
    const dates = allDates();
    const recent = dates.slice(-14);
    const rows = recent.map(d => {
      const day = getDay(d);
      const t = totals(day.meals);
      return { date: d, t: t, pct: tg.kcal ? t.kcal / tg.kcal : 0 };
    });
    const maxK = Math.max(tg.kcal, ...rows.map(r => r.t.kcal), 1);
    const today = fmtDate(new Date());

    $('#chart').innerHTML = rows.length ? rows.map(r => {
      const h = Math.max(3, Math.round(r.t.kcal / maxK * 100));
      const hp = Math.max(2, Math.round(Math.min(r.t.protein / (tg.protein || 1), 1) * 100));
      const over = r.pct > 1.1;
      return '<div class="chart-col" title="' + r.date + '：' + r0(r.t.kcal) + ' kcal / 蛋白 ' + r1(r.t.protein) + 'g">' +
        '<div class="chart-bar-wrap">' +
        '<div class="chart-bar' + (over ? ' over' : '') + '" style="height:' + h + '%">' +
        '<div class="chart-pro" style="height:' + hp + '%"></div></div>' +
        '<div class="chart-target" style="bottom:' + Math.round(tg.kcal / maxK * 100) + '%"></div>' +
        '</div><span class="chart-day' + (r.date === today ? ' today' : '') + '">' +
        r.date.slice(5).replace('-', '/') + '</span></div>';
    }).join('') : '<div class="an-empty" style="flex:1">还没有任何记录</div>';

    const withData = rows.filter(r => r.t.kcal > 0);
    const avgK = withData.length ? Math.round(withData.reduce((a, b) => a + b.t.kcal, 0) / withData.length) : 0;
    const avgP = withData.length ? Math.round(withData.reduce((a, b) => a + b.t.protein, 0) / withData.length) : 0;
    const okDays = withData.filter(r => r.pct >= 0.9 && r.pct <= 1.1).length;
    const veg = withData.length ? Math.round(withData.reduce((a, b) => a + b.t.fiber, 0) / withData.length) : 0;

    $('#statRow').innerHTML =
      '<div class="stat"><b>' + avgK + '</b><span>日均热量 (kcal)</span></div>' +
      '<div class="stat"><b>' + avgP + 'g</b><span>日均蛋白质</span></div>' +
      '<div class="stat"><b>' + okDays + '/' + withData.length + '</b><span>热量达标天数</span></div>' +
      '<div class="stat"><b>' + veg + 'g</b><span>日均膳食纤维</span></div>';

    $('#histBody').innerHTML = rows.slice().reverse().map(r => {
      const st = r.t.kcal === 0 ? '<span class="tag-low">未记录</span>'
        : (r.pct > 1.1 ? '<span class="tag-over">热量超标</span>'
          : (r.pct > 1.05 ? '<span class="tag-over">略超目标</span>'
            : (r.pct < 0.7 ? '<span class="tag-low">热量偏低</span>'
              : (r.pct < 0.9 ? '<span class="tag-low">略低于目标</span>'
                : '<span class="tag-ok">热量达标</span>'))));
      return '<tr data-date="' + r.date + '" class="' + (r.date === state.date ? 'active' : '') + '">' +
        '<td>' + r.date.slice(5).replace('-', '/') + '</td>' +
        '<td>' + r0(r.t.kcal) + '</td>' +
        '<td>' + r1(r.t.protein) + '</td>' +
        '<td>' + r1(r.t.carbs) + '</td>' +
        '<td>' + r1(r.t.fat) + '</td>' +
        '<td>' + r1(r.t.fiber) + '</td>' +
        '<td>' + r0(r.t.sodium) + '</td>' +
        '<td>' + st + '</td></tr>';
    }).join('');
  }

  /* ---------------- 渲染：人物切换条 ---------------- */
  function renderPeople() {
    const bar = $('#whoSwitch');
    if (!bar) return;
    bar.innerHTML = PERSON_KEYS.map(k => {
      const p = PEOPLE[k];
      const prof = state.people[k].profile;
      const tg = computeTargets(prof);
      const on = k === state.person;
      return '<button class="pbtn' + (on ? ' on' : '') + '" data-person="' + k + '"' +
        (on ? ' aria-current="true"' : '') + '>' +
        '<span class="pname">' + esc(p.label) + '</span>' +
        '<span class="pmeta">' + prof.age + ' 岁 · ' + prof.weight + ' kg · 目标 ' + tg.kcal + ' kcal</span>' +
        '</button>';
    }).join('');
  }

  /* ---------------- 渲染：档案 ---------------- */
  function renderProfile(tg) {
    const who = (PEOPLE[state.person] || {}).label || '我';
    $('#profTitle').textContent = who === '我' ? '我的档案与目标' : who + '的档案与目标';
    $('#pSex').value = cur().profile.sex;
    $('#pAge').value = cur().profile.age;
    $('#pHeight').value = cur().profile.height;
    $('#pWeight').value = cur().profile.weight;
    $('#pActivity').value = String(cur().profile.activity);
    $('#pMode').value = cur().profile.mode;
    $('#oKcal').value = cur().profile.override.kcal;
    $('#oProtein').value = cur().profile.override.protein;
    $('#oCarbs').value = cur().profile.override.carbs;
    $('#oFat').value = cur().profile.override.fat;

    const modeName = { cut: '减脂', keep: '维持', gain: '增肌' }[cur().profile.mode] || '维持';
    $('#tcalc').innerHTML =
      '按 <b>Mifflin-St Jeor</b> 公式：基础代谢 <b>' + tg.bmr + '</b> kcal × 活动系数 <b>' + cur().profile.activity +
      '</b> = 每日消耗 <b>' + tg.tdee + '</b> kcal；' + modeName + '模式 <b>×' + tg.factor + '</b> → 目标 <b>' + tg.kcal +
      '</b> kcal。<br>蛋白 <b>' + tg.protein + 'g</b> · 碳水 <b>' + tg.carbs + 'g</b> · 脂肪 <b>' + tg.fat +
      'g</b> · 纤维 <b>' + tg.fiber + 'g</b> · 钠上限 <b>' + tg.sodium + 'mg</b> · 糖上限 <b>' + tg.sugar +
      'g</b> · 建议饮水 <b>' + tg.water + 'ml</b>。';
  }

  /* ---------------- 主渲染 ---------------- */
  function render() {
    const day = getDay(state.date);
    const tg = computeTargets(cur().profile);
    renderPeople();
    renderOverview(day, tg);
    renderMeals(day, tg);
    renderAnalysis(day, tg);
    renderMetrics(day);
    renderTrend(tg);
    renderProfile(tg);
    $('#datePick').value = state.date;
    $('#dateSub').textContent = prettyDate(state.date);
  }

  /* ---------------- 添加食物弹窗 ---------------- */
  const modal = { meal: 'lunch', tab: 'search', food: null, grams: 100, editId: null, cat: '全部' };

  function openModal(mealKey, editId) {
    modal.meal = mealKey || state.currentMeal;
    modal.editId = editId || null;
    modal.food = null;
    modal.cat = '全部';
    $('#modalTitle').textContent = (editId ? '修改记录 · ' : '添加到 ') + (MEAL_DEFS.find(m => m.key === modal.meal) || {}).label;
    $('#foodSearch').value = '';
    switchTab('search');
    $('#portionBox').classList.add('hidden');
    $('#confirmAdd').disabled = true;
    $('#modalHint').textContent = '选择食物后按份量添加';
    renderFoodList();
    $('#foodModal').classList.add('open');
    $('#foodModal').setAttribute('aria-hidden', 'false');
    if (editId) {
      const day = getDay(state.date);
      const it = (day.meals[modal.meal] || []).find(x => x.id === editId);
      if (it) {
        modal.tab = 'manual';
        switchTab('manual');
        $('#mfName').value = it.name;
        $('#mfGrams').value = it.grams;
        $('#mfKcal').value = r0(it.kcal);
        $('#mfProtein').value = r1(it.protein);
        $('#mfCarbs').value = r1(it.carbs);
        $('#mfFat').value = r1(it.fat);
        $('#mfFiber').value = r1(it.fiber);
        $('#mfSodium').value = r0(it.sodium);
        $('#mfSugar').value = r1(it.sugar);
        $('#confirmAdd').disabled = false;
        $('#modalHint').textContent = '修改后点「保存」';
        $('#confirmAdd').textContent = '保存';
      }
    } else {
      $('#confirmAdd').textContent = '加入';
    }
  }

  function closeModal(id) {
    $('#' + id).classList.remove('open');
    $('#' + id).setAttribute('aria-hidden', 'true');
  }

  function switchTab(tab) {
    modal.tab = tab;
    $$('.tab').forEach(t => t.classList.toggle('active', t.dataset.tab === tab));
    $('#tabSearch').classList.toggle('hidden', tab !== 'search');
    $('#tabManual').classList.toggle('hidden', tab !== 'manual');
    if (tab === 'search') $('#portionBox').classList.toggle('hidden', !modal.food);
    else $('#portionBox').classList.add('hidden');
  }

  function renderCats() {
    const cats = ['全部'];
    FOODS.forEach(f => { if (cats.indexOf(f[10]) < 0) cats.push(f[10]); });
    $('#catRow').innerHTML = cats.map(c =>
      '<button class="cat' + (c === modal.cat ? ' active' : '') + '" data-action="cat" data-cat="' + esc(c) + '">' + esc(c) + '</button>').join('');
  }

  function renderFoodList() {
    renderCats();
    const q = ($('#foodSearch').value || '').trim().toLowerCase();
    const list = FOODS.filter(f => {
      if (modal.cat !== '全部' && f[10] !== modal.cat) return false;
      if (!q) return true;
      return String(f[0]).toLowerCase().indexOf(q) >= 0;
    });
    $('#foodResults').innerHTML = list.length ? list.map((f, i) =>
      '<div class="fr-item' + (modal.food && modal.food[0] === f[0] ? ' sel' : '') + '" data-action="pick" data-idx="' + FOODS.indexOf(f) + '">' +
      '<span class="fi-name">' + esc(f[0]) + '<small>' + esc(f[9]) + ' · P' + f[2] + ' C' + f[3] + ' F' + f[4] + '</small></span>' +
      '<span class="fi-kcal">' + r0(f[1]) + '<small style="font-weight:400;opacity:.6"> /100g</small></span></div>'
    ).join('') : '<div class="an-empty">没找到「' + esc(q) + '」，可以用「手动录入」自己填</div>';
  }

  function pickFood(idx) {
    const f = FOODS[idx];
    if (!f) return;
    modal.food = f;
    modal.grams = f[8];
    $('#portionBox').classList.remove('hidden');
    $('#portionName').textContent = f[0];
    $('#portionBase').textContent = '每 100g：' + r0(f[1]) + ' kcal · P' + f[2] + ' C' + f[3] + ' F' + f[4] + ' · 纤维' + f[5] + 'g · 钠' + f[6] + 'mg';
    $('#pfGrams').value = f[8];
    $('#multRow').innerHTML = [0.5, 1, 1.5, 2].map(m =>
      '<button class="mult' + (Math.abs(f[8] * m - f[8]) < 0.5 && m === 1 ? ' active' : '') + '" data-action="mult" data-mult="' + m + '">' +
      (m === 1 ? f[9] : m + '份') + '</button>').join('');
    updatePreview();
    $('#confirmAdd').disabled = false;
    $('#modalHint').textContent = '确认份量后加入' + (MEAL_DEFS.find(x => x.key === modal.meal) || {}).label;
    renderFoodList();
  }

  function updatePreview() {
    const f = modal.food;
    if (!f) return;
    const g = num($('#pfGrams').value, 0);
    const k = g / 100;
    const n = {
      kcal: f[1] * k, protein: f[2] * k, carbs: f[3] * k, fat: f[4] * k,
      fiber: f[5] * k, sodium: f[6] * k, sugar: f[7] * k
    };
    $('#pfPreview').innerHTML =
      '<b>' + r0(g) + 'g</b>（' + esc(f[9]) + '）→ 热量 <b>' + r0(n.kcal) + '</b> kcal　·　蛋白 ' + r1(n.protein) +
      'g　·　碳水 ' + r1(n.carbs) + 'g　·　脂肪 ' + r1(n.fat) + 'g<br>纤维 ' + r1(n.fiber) + 'g　·　钠 ' +
      r0(n.sodium) + 'mg　·　糖 ' + r1(n.sugar) + 'g';
    $$('.mult').forEach(b => {
      const m = parseFloat(b.dataset.mult);
      b.classList.toggle('active', Math.abs(f[8] * m - g) < 1);
    });
  }

  function confirmAdd() {
    const mealKey = modal.meal;
    const day = getDay(state.date);
    let item = null;

    if (modal.tab === 'manual' || (!modal.food && modal.editId)) {
      const name = ($('#mfName').value || '').trim();
      if (!name) { $('#mfName').focus(); return; }
      item = {
        id: modal.editId || uid(),
        name: name,
        grams: num($('#mfGrams').value, 0),
        kcal: num($('#mfKcal').value, 0),
        protein: num($('#mfProtein').value, 0),
        carbs: num($('#mfCarbs').value, 0),
        fat: num($('#mfFat').value, 0),
        fiber: num($('#mfFiber').value, 0),
        sodium: num($('#mfSodium').value, 0),
        sugar: num($('#mfSugar').value, 0),
        source: 'self'
      };
    } else {
      const f = modal.food;
      const g = num($('#pfGrams').value, 0);
      const k = g / 100;
      item = {
        id: modal.editId || uid(),
        name: f[0],
        grams: g,
        kcal: f[1] * k, protein: f[2] * k, carbs: f[3] * k, fat: f[4] * k,
        fiber: f[5] * k, sodium: f[6] * k, sugar: f[7] * k,
        source: 'self'
      };
    }

    const list = day.meals[mealKey] ? day.meals[mealKey].slice() : [];
    const i = list.findIndex(x => x.id === item.id);
    if (i >= 0) list[i] = item; else list.push(item);
    day.meals[mealKey] = list;

    const loc = cur().days[state.date] || {};
    const diff = diffDay(state.date, day);
    cur().days[state.date] = Object.assign({}, loc, {
      meals: diff.meals, removed: diff.removed, metrics: day.metrics,
      updatedAt: new Date().toISOString()
    });
    savePeople();

    closeModal('foodModal');
    render();
  }

  /* ---------------- 事件绑定 ---------------- */
  function bind() {
    /* 切换人物（我 / 爸爸） */
    $('#whoSwitch').addEventListener('click', function (e) {
      const b = e.target.closest('[data-person]');
      if (!b) return;
      const k = b.dataset.person;
      if (!PEOPLE[k] || k === state.person) return;
      state.person = k;
      lsSet(STORE.person, k);
      savePeople();
      /* 换人后，如果原来那天这个人没内容，就跳到他最近有记录的一天 */
      if (!dayHasContent(k, state.date)) {
        const latest = latestRecordedDate(k);
        if (latest) state.date = latest;
      }
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    /* 日期 */
    $('#prevDay').addEventListener('click', function () { state.date = shiftDate(state.date, -1); render(); });
    $('#nextDay').addEventListener('click', function () { state.date = shiftDate(state.date, 1); render(); });
    $('#todayBtn').addEventListener('click', function () { state.date = fmtDate(new Date()); render(); });
    $('#datePick').addEventListener('change', function (e) {
      if (e.target.value) { state.date = e.target.value; render(); }
    });

    /* 提示条 */
    if (lsGet(STORE.notice, false)) $('#usageNotice').classList.add('closed');
    $('#noticeClose').addEventListener('click', function () {
      $('#usageNotice').classList.add('closed');
      lsSet(STORE.notice, true);
    });

    /* 主题 */
    const savedTheme = lsGet(STORE.theme, 'auto');
    document.documentElement.setAttribute('data-theme', savedTheme);
    $('#themeBtn').addEventListener('click', function () {
      const cur = document.documentElement.getAttribute('data-theme');
      const next = cur === 'auto' ? 'light' : (cur === 'light' ? 'dark' : 'auto');
      document.documentElement.setAttribute('data-theme', next);
      lsSet(STORE.theme, next);
    });

    /* 全局委托 */
    document.addEventListener('click', function (e) {
      const t = e.target.closest('[data-action]');
      if (t) {
        const act = t.dataset.action;
        /* 按钮本身可能不带 meal/id，向上找所在记录行 */
        const row = t.closest('.food-row');
        const mealKey = t.dataset.meal || (row && row.dataset.meal);
        const itemId = t.dataset.id || (row && row.dataset.id);
        if (act === 'add') { openModal(t.dataset.meal); return; }
        if (act === 'edit') { openModal(mealKey, itemId); return; }
        if (act === 'del') {
          if (!mealKey || !itemId) return;
          const day = getDay(state.date);
          day.meals[mealKey] = (day.meals[mealKey] || []).filter(x => x.id !== itemId);
          const loc = cur().days[state.date] || {};
          const diff = diffDay(state.date, day);
          cur().days[state.date] = Object.assign({}, loc, { meals: diff.meals, removed: diff.removed, metrics: day.metrics });
          savePeople();
          render();
          return;
        }
        if (act === 'quick') {
          const f = FOODS.find(x => x[0] === t.dataset.food);
          if (!f) return;
          const k = f[8] / 100;
          const day = getDay(state.date);
          const list = day.meals[state.currentMeal] ? day.meals[state.currentMeal].slice() : [];
          list.push({
            id: uid(), name: f[0], grams: f[8],
            kcal: f[1] * k, protein: f[2] * k, carbs: f[3] * k, fat: f[4] * k,
            fiber: f[5] * k, sodium: f[6] * k, sugar: f[7] * k, source: 'self'
          });
          day.meals[state.currentMeal] = list;
          const loc = cur().days[state.date] || {};
          const diff = diffDay(state.date, day);
          cur().days[state.date] = Object.assign({}, loc, { meals: diff.meals, removed: diff.removed, metrics: day.metrics });
          savePeople();
          render();
          return;
        }
        if (act === 'sel-meal') {
          state.currentMeal = t.dataset.meal;
          renderQuick();
          return;
        }
        if (act === 'pick') { pickFood(parseInt(t.dataset.idx, 10)); return; }
        if (act === 'cat') { modal.cat = t.dataset.cat; renderFoodList(); return; }
        if (act === 'mult') {
          const m = parseFloat(t.dataset.mult);
          if (modal.food) { $('#pfGrams').value = Math.round(modal.food[8] * m); updatePreview(); }
          return;
        }
      }
      if (e.target.closest('[data-close]')) {
        const m = e.target.closest('.modal');
        if (m) closeModal(m.id);
        return;
      }
      /* 点菜名展开这道菜的「营养组成 + 优缺点」 */
      const frMain = e.target.closest('.fr-main');
      if (frMain) {
        const row = frMain.closest('.food-row');
        if (row) row.classList.toggle('open');
      }
    });

    /* 弹窗 */
    $('#foodSearch').addEventListener('input', renderFoodList);
    $('#pfGrams').addEventListener('input', updatePreview);
    $('#confirmAdd').addEventListener('click', confirmAdd);
    $$('.tab').forEach(tab => tab.addEventListener('click', function () {
      switchTab(tab.dataset.tab);
      if (tab.dataset.tab === 'manual') {
        $('#confirmAdd').disabled = !($('#mfName').value || '').trim();
      }
    }));
    $('#mfName').addEventListener('input', function () {
      $('#confirmAdd').disabled = !this.value.trim();
    });
    $('#foodModal').addEventListener('click', function (e) {
      if (e.target.classList.contains('modal-back')) closeModal('foodModal');
    });
    $('#dataModal').addEventListener('click', function (e) {
      if (e.target.classList.contains('modal-back')) closeModal('dataModal');
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { closeModal('foodModal'); closeModal('dataModal'); }
    });

    /* 每日记录 */
    ['#mWeight', '#mWater', '#mSleep', '#mExercise', '#mNote'].forEach(sel => {
      $(sel).addEventListener('change', function () {
        const day = getDay(state.date);
        day.metrics.weight = num($('#mWeight').value, '') || null;
        day.metrics.water = num($('#mWater').value, '') || null;
        day.metrics.sleep = num($('#mSleep').value, '') || null;
        day.metrics.exercise = $('#mExercise').value.trim();
        const loc = cur().days[state.date] || {};
        const diff = diffDay(state.date, day);
        const out = Object.assign({}, loc, { meals: diff.meals, removed: diff.removed, metrics: day.metrics });
        if (loc.note !== undefined || $('#mNote').value) out.note = $('#mNote').value;
        cur().days[state.date] = out;
        savePeople();
        render();
      });
    });

    /* 档案 */
    const pBind = function (sel, key, isNum) {
      $(sel).addEventListener('change', function () {
        cur().profile[key] = isNum ? num(this.value, cur().profile[key]) : this.value;
        savePeople();
        render();
      });
    };
    pBind('#pSex', 'sex', false);
    pBind('#pAge', 'age', true);
    pBind('#pHeight', 'height', true);
    pBind('#pWeight', 'weight', true);
    pBind('#pActivity', 'activity', true);
    pBind('#pMode', 'mode', false);
    ['#oKcal', '#oProtein', '#oCarbs', '#oFat'].forEach((sel, i) => {
      const keys = ['kcal', 'protein', 'carbs', 'fat'];
      $(sel).addEventListener('change', function () {
        cur().profile.override[keys[i]] = this.value === '' ? '' : num(this.value, '');
        savePeople();
        render();
      });
    });

    /* 历史表格点行切日期 */
    $('#histBody').addEventListener('click', function (e) {
      const tr = e.target.closest('tr[data-date]');
      if (!tr) return;
      state.date = tr.dataset.date;
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    /* 数据管理 */
    $('#dataBtn').addEventListener('click', function () {
      const days = Object.keys(cur().days).length;
      const items = Object.keys(cur().days).reduce((a, d) => a + (cur().days[d].meals ? Object.keys(cur().days[d].meals).reduce((x, k) => x + cur().days[d].meals[k].length, 0) : 0), 0);
      $('#dataStat').textContent = '本地已有 ' + days + ' 天记录、约 ' + items + ' 条食物；data.js 里有 ' + Object.keys(seedDays()).length + ' 天。';
      $('#dataModal').classList.add('open');
      $('#dataModal').setAttribute('aria-hidden', 'false');
    });

    $('#btnExportJson').addEventListener('click', function () {
      const who = (PEOPLE[state.person] || {}).label || '我';
      const payload = {
        app: 'housheng-nutrition-tracker', version: 2, person: state.person,
        exportedAt: new Date().toISOString(),
        profile: cur().profile, days: cur().days
      };
      download('营养记录-' + who + '-' + fmtDate(new Date()) + '.json', JSON.stringify(payload, null, 2), 'application/json');
    });

    $('#btnImportJson').addEventListener('click', function () { $('#fileImport').click(); });
    $('#fileImport').addEventListener('change', function (e) {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = function () {
        try {
          const obj = JSON.parse(reader.result);
          /* 备份文件里带 person 就导回给那个人，没带就导给当前在看的人 */
          const target = (obj.person && PEOPLE[obj.person]) ? obj.person : state.person;
          const tb = state.people[target];
          if (obj.profile) { tb.profile = Object.assign(tb.profile, obj.profile); }
          if (obj.days) {
            Object.keys(obj.days).forEach(d => {
              tb.days[d] = Object.assign({}, tb.days[d], obj.days[d]);
            });
          }
          savePeople();
          closeModal('dataModal');
          state.person = target;
          lsSet(STORE.person, target);
          render();
          alert('导入完成，共 ' + Object.keys(obj.days || {}).length + ' 天（' + PEOPLE[target].label + '）。');
        } catch (err) {
          alert('导入失败：文件格式不对');
        }
      };
      reader.readAsText(file);
      e.target.value = '';
    });

    $('#btnExportCsv').addEventListener('click', function () {
      const rows = [['日期', '热量kcal', '蛋白g', '碳水g', '脂肪g', '纤维g', '钠mg', '糖g', '体重kg', '饮水ml', '睡眠h', '运动', '备注']];
      allDates().slice(-30).forEach(d => {
        const day = getDay(d), t = totals(day.meals), m = day.metrics;
        rows.push([d, r0(t.kcal), r1(t.protein), r1(t.carbs), r1(t.fat), r1(t.fiber), r0(t.sodium), r1(t.sugar),
          m.weight || '', m.water || '', m.sleep || '', m.exercise || '', (day.note || '').replace(/\r?\n/g, ' ')]);
      });
      download('营养记录-' + fmtDate(new Date()) + '.csv', rows.map(r => r.join(',')).join('\n'), 'text/csv');
    });

    $('#btnHideDemo').addEventListener('click', function () {
      const demos = Object.keys(seedDays()).filter(d => seedDays()[d].demo);
      if (!demos.length) { alert('当前没有示例数据。'); return; }
      if (!confirm('隐藏 ' + demos.length + ' 天示例数据？该日期在本机上的记录也会一并清除。')) return;
      demos.forEach(d => {
        if (cur().hidden.indexOf(d) < 0) cur().hidden.push(d);
        if (cur().days[d]) delete cur().days[d];
      });
      savePeople();
      savePeople();
      render();
      closeModal('dataModal');
    });

    $('#btnReset').addEventListener('click', function () {
      if (!confirm('确定清空你在这台设备上的全部记录？（data.js 里的示例和分析不受影响）')) return;
      cur().days = {};
      savePeople();
      closeModal('dataModal');
      render();
    });
  }

  /* ---------------- 启动 ---------------- */
  renderQuick();
  bind();
  render();
})();

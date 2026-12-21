/* Codinger — live app. Vanilla JS, no build step. */

/* ---------------- state ---------------- */
const KEY = 'codinger.v1';
const DEFAULT_STATE = {
  name: 'Maya',
  lang: 'en',
  xp: 2480,
  streak: 12,
  hearts: 2,
  maxHearts: 3,
  shipped: 9,
  perfect: 1,
  done: { u1l1: true, u1l2: true, u1l3: true, u2l1: true, u2l2: true, u2l3: true },
  step: {},
  owned: {},
  lessonsToday: 2,
  week: [40, 70, 55, 100, 80, 35, 60],
  settings: { ping: true, risk: true, cohort: false, sound: true, time: '19:00' },
  lbRange: 'week'
};
let S = load();
LANG = S.lang;

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return structuredClone(DEFAULT_STATE);
    const s = JSON.parse(raw);
    return Object.assign(structuredClone(DEFAULT_STATE), s,
      { settings: Object.assign({}, DEFAULT_STATE.settings, s.settings || {}) });
  } catch (e) { return structuredClone(DEFAULT_STATE); }
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

/* ---------------- helpers ---------------- */
const $ = sel => document.querySelector(sel);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const nl = s => esc(s).replace(/\n/g, '<br>');
const xpFmt = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const allLessons = () => COURSE.flatMap(u => u.lessons.map(l => ({ unit: u, lesson: l })));
const lessonDone = id => !!S.done[id];
const unitDone = u => u.lessons.every(l => lessonDone(l.id));
function unitUnlocked(i) { return i === 0 ? true : unitDone(COURSE[i - 1]); }
function level() { return Math.max(1, Math.floor(S.xp / 300) + 1); }
function heartsHTML(n) {
  let h = '';
  for (let i = 0; i < S.maxHearts; i++) h += `<i class="heart${i < n ? '' : ' empty'}"></i>`;
  return h;
}
function currentLesson() {
  for (let i = 0; i < COURSE.length; i++) {
    if (!unitUnlocked(i)) break;
    const l = COURSE[i].lessons.find(x => !lessonDone(x.id));
    if (l) return { unit: COURSE[i], unitIndex: i, lesson: l };
  }
  const u = COURSE[COURSE.length - 1];
  return { unit: u, unitIndex: COURSE.length - 1, lesson: u.lessons[u.lessons.length - 1] };
}
function myRank() {
  const rows = LEADERBOARD.concat([{ me: true, name: t('lbYou'), initials: 'MA', xp: S.xp, color: '#2E7BF6', fg: '#fff' }]);
  rows.sort((a, b) => b.xp - a.xp);
  return rows;
}
function beep(kind) {
  if (!S.settings.sound) return;
  try {
    const ac = beep.ac || (beep.ac = new (window.AudioContext || window.webkitAudioContext)());
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = 'square';
    o.frequency.value = kind === 'ok' ? 660 : kind === 'bad' ? 180 : 440;
    g.gain.value = .04;
    o.connect(g); g.connect(ac.destination);
    o.start(); o.frequency.setValueAtTime(kind === 'ok' ? 880 : 150, ac.currentTime + .07);
    o.stop(ac.currentTime + .13);
  } catch (e) {}
}
let toastTimer;
function toast(msg) {
  const el = $('#toast');
  el.textContent = msg; el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.hidden = true; }, 1900);
}

/* ---------------- router ---------------- */
let view = { name: 'home' };
const TABS = ['home', 'map', 'code', 'rank', 'profile'];

function go(name, opts) {
  view = Object.assign({ name: name }, opts || {});
  render();
}
function render() {
  const root = $('#device');
  const html = {
    home: viewHome, map: viewMap, lesson: viewLesson, result: viewResult,
    code: viewCodePractice, rank: viewRank, profile: viewProfile, shop: viewShop,
    settings: viewSettings, empty: viewEmpty, error: viewError
  }[view.name]();
  root.innerHTML = `<div class="screen enter">${html}</div><div class="toast" id="toast" hidden></div>`;
  const sc = root.querySelector('.scroll');
  if (sc && view.scrollTop) sc.scrollTop = view.scrollTop;
}

function tabbar(active) {
  const items = [['home', 'navHome'], ['map', 'navMap'], ['code', 'navCode'], ['rank', 'navRank'], ['profile', 'navYou']];
  return `<nav class="tabbar">${items.map(([k, s]) =>
    `<button data-go="${k}" aria-current="${active === k}">${t(s)}</button>`).join('')}</nav>`;
}

/* ---------------- 01 home ---------------- */
function viewHome() {
  const cur = currentLesson();
  const total = cur.lesson.steps.length;
  const at = Math.min(S.step[cur.lesson.id] || 0, total);
  const pct = Math.round(at / total * 100);
  const quests = [
    { icon: '3', bg: 'var(--vibe)', fg: '#fff', label: t('questLessons'), val: Math.min(S.lessonsToday, 3) + '/3', done: S.lessonsToday >= 3 },
    { icon: '✓', bg: 'var(--correct)', fg: '#0D0D12', label: t('questShip'), val: '+50', done: S.shipped > 0 },
    { icon: '★', bg: 'var(--gold)', fg: '#0D0D12', label: t('questPerfect'), val: S.perfect + '/1', done: S.perfect >= 1 }
  ];
  return `
  <header class="topbar">
    <span>${t('appName')}</span>
    <button class="dots" data-go="settings" aria-label="settings">${'<i></i>'.repeat(6)}</button>
  </header>
  <div class="scroll">
    <div class="statrow">
      <span class="chip streak">🔥 ${S.streak}</span>
      <span class="chip gold">${xpFmt(S.xp)} XP</span>
      <span class="chip" data-go="shop">${heartsHTML(S.hearts)}</span>
    </div>
    <div class="h1">${nl(t('greeting', { name: S.name }))}</div>
    <div class="hero" data-open="${cur.lesson.id}">
      <div class="mono">${t('unitOf', { a: cur.unit.num, b: '06' })} · ${esc(tx(cur.lesson.tag))}</div>
      <h2>${nl(tx(cur.lesson.title))}</h2>
      <div class="bar gold">${pct ? `<i style="width:${pct}%"></i>` : ''}</div>
      <div class="row" style="justify-content:space-between">
        <span class="mono">${t('steps', { a: at, b: total })}</span>
        <span class="chip" style="background:#fff;color:var(--ink)">${at ? t('resume') : t('start')}</span>
      </div>
    </div>
    <div class="label">${t('dailyQuests')}</div>
    ${quests.map(q => `
      <div class="quest${q.done ? ' done' : ''}">
        <span class="sq" style="background:${q.bg};color:${q.fg}">${q.icon}</span>
        <span class="grow" style="font:700 13px var(--sans)">${esc(q.label)}</span>
        <span class="mono">${q.val}</span>
      </div>`).join('')}
    <div class="label" style="margin-top:4px">${t('screensSec')}</div>
    <div class="row" style="flex-wrap:wrap;gap:8px">
      <button class="tag" data-go="shop">${t('shopTitle').toUpperCase()}</button>
      <button class="tag" data-go="settings">${t('settings').toUpperCase()}</button>
      <button class="tag" data-go="empty">${t('emptyTitle').split('\n')[0].toUpperCase()}</button>
      <button class="tag" data-go="error">${t('outOfHearts').toUpperCase()}</button>
    </div>
  </div>
  ${tabbar('home')}`;
}

/* ---------------- 02 course map ---------------- */
function viewMap() {
  let rows = '';
  COURSE.forEach((u, i) => {
    const unlocked = unitUnlocked(i);
    const doneCount = u.lessons.filter(l => lessonDone(l.id)).length;
    const isDone = doneCount === u.lessons.length;
    const cls = !unlocked ? 'lock' : isDone ? 'done' : (doneCount > 0 || i === currentLesson().unitIndex) ? 'now' : '';
    const sub = !unlocked ? t('locked')
      : isDone ? t('lessonsDone', { n: u.lessons.length })
        : `${doneCount}/${u.lessons.length} · ${t('inProgress')}`;
    rows += `
      <div class="node ${cls}">
        <span class="badge" ${isDone ? 'style="background:var(--correct)"' : ''}>${isDone ? '✓' : u.num}</span>
        <div class="meta" data-unit="${u.id}">
          <div style="font:${cls === 'now' ? '800 15px' : '700 14px'} var(--sans)">${esc(tx(u.title))}</div>
          <div class="mono" style="color:${cls === 'now' ? 'var(--ink)' : 'var(--muted)'};font-weight:${cls === 'now' ? 700 : 400}">${esc(sub)}</div>
        </div>
      </div>`;
    if (i < COURSE.length - 1) rows += '<div class="connector"></div>';
  });
  const openUnit = view.unit ? COURSE.find(u => u.id === view.unit) : null;
  const lessonList = openUnit ? `
    <div class="card pop" style="border-width:3px;display:flex;flex-direction:column;gap:8px">
      <div class="label">${esc(tx(openUnit.title)).toUpperCase()}</div>
      ${openUnit.lessons.map((l, idx) => {
    const d = lessonDone(l.id);
    return `<button class="quest${d ? ' done' : ''}" data-open="${l.id}" style="text-align:left;cursor:pointer;background:${d ? '#EAF9EE' : '#fff'}">
          <span class="sq" style="background:${d ? 'var(--correct)' : 'var(--blue)'};color:${d ? 'var(--ink)' : '#fff'}">${d ? '✓' : idx + 1}</span>
          <span class="grow"><span style="font:700 13px var(--sans)">${esc(tx(l.title))}</span><br><span class="mono" style="color:var(--muted);font-weight:400">${esc(tx(l.tag))} · ${l.steps.length} ${LANG === 'ms' ? 'langkah' : 'steps'}</span></span>
        </button>`;
  }).join('')}
    </div>` : '';
  return `
  <header class="topbar">
    <span>${t('unitOf', { a: currentLesson().unit.num, b: '06' })}</span>
    <span>${t('mapTitle')}</span>
  </header>
  <div class="scroll map">
    ${rows}
    ${lessonList}
    <div class="boss spacer">
      <span style="font:700 13px var(--sans)">${esc(t('bossProject'))}</span>
      <span class="mono">${t('unitSix')}</span>
    </div>
  </div>
  ${tabbar('map')}`;
}

/* ---------------- lesson runner ---------------- */
let run = null;

function openLesson(id, practice) {
  const found = allLessons().find(x => x.lesson.id === id);
  if (!found) return;
  const ui = COURSE.indexOf(found.unit);
  if (!unitUnlocked(ui)) { toast(t('finishPrev')); return; }
  if (S.hearts <= 0) { go('error'); return; }
  run = {
    unit: found.unit, lesson: found.lesson, practice: !!practice,
    i: 0, correct: 0, asked: 0, t0: Date.now(),
    picked: null, checked: false, ok: false, hint: false
  };
  go('lesson');
}

function viewLesson() {
  if (!run) return viewHome();
  const step = run.lesson.steps[run.i];
  const pct = Math.round((run.i + (run.checked ? 1 : 0)) / run.lesson.steps.length * 100);
  const head = `
    <header class="lessonbar${step.type === 'code' ? '' : ''}">
      <button class="iconbtn" data-go="map">✕</button>
      <div class="bar${step.type === 'quiz' ? ' vibe' : ''}">${pct ? `<i style="width:${pct}%"></i>` : ''}</div>
      <span class="row" style="gap:3px">${heartsHTML(S.hearts)}</span>
    </header>`;
  if (step.type === 'concept') return conceptScreen(head, step);
  if (step.type === 'quiz') return quizScreen(head, step);
  return codeScreen(step);
}

function conceptScreen(head, step) {
  return `${head}
  <div class="scroll">
    <span class="tag vibe" style="align-self:flex-start">${esc(tx(step.label))}</span>
    <div class="h2">${nl(tx(step.title))}</div>
    <div class="body">${esc(tx(step.body))}</div>
    ${step.code ? `<div class="codeblock">${step.code.lines.map(l =>
    `<div class="ln"${l.c ? ` style="color:${l.c}"` : ''}>${esc(l.t)}</div>`).join('')}</div>` : ''}
    ${step.tip ? `<div class="note"><span class="sq">!</span><span class="grow" style="font:500 13px var(--sans)">${esc(tx(step.tip))}</span></div>` : ''}
  </div>
  <div class="foot"><button class="btn primary grow" data-next="1">${t('continueBtn')}</button></div>`;
}

function quizScreen(head, step) {
  const keys = ['A', 'B', 'C', 'D', 'E'];
  return `${head}
  <div class="scroll">
    <div class="h3">${esc(tx(step.q))}</div>
    ${step.options.map((o, i) => {
    let cls = '';
    if (run.checked) cls = o.correct ? ' ok' : (run.picked === i ? ' bad' : '');
    else if (run.picked === i) cls = ' sel';
    return `<button class="opt${cls}" data-pick="${i}" ${run.checked ? 'disabled' : ''}>
        <span class="key">${keys[i]}</span><span class="grow">${esc(tx(o.t))}</span></button>`;
  }).join('')}
    ${run.hint && !run.checked ? `<div class="hint">${esc(t('hintText'))}</div>` : ''}
    ${run.checked ? `<div class="feedback${run.ok ? '' : ' bad'}">
        <span class="sq">${run.ok ? '✓' : '✕'}</span>
        <span class="grow">${run.ok ? '' : `<b>${esc(t('wrongMsg'))}</b> `}${esc(tx(step.why))}</span></div>` : ''}
  </div>
  <div class="foot">
    ${run.checked
      ? `<button class="btn ink grow" data-next="1">${t('continueBtn')}</button>`
      : `<button class="btn ghost" data-hint="1" style="flex:1">${t('hintBtn')}</button>
         <button class="btn ink" data-check="1" style="flex:2" ${run.picked === null ? 'disabled' : ''}>${t('checkBtn')}</button>`}
  </div>`;
}

function codeScreen(step) {
  const chosen = run.picked === null ? null : step.blocks[run.picked];
  const pct = Math.round((run.i + (run.checked ? 1 : 0)) / run.lesson.steps.length * 100);
  const lines = step.lines.map(l => {
    const num = `<span class="num">${l.n}</span>`;
    if (l.blank) {
      const cls = run.checked && run.ok ? 'slot filled' : 'slot';
      return `<div class="ln">${num}<span>${esc(l.t || '')}</span><span class="${cls}">${chosen ? esc(chosen.t) : ''}</span></div>`;
    }
    const hl = l.hl ? `<span class="hl">${esc(l.hl)}</span>${esc(l.after || '')}` : '';
    return `<div class="ln">${num}<span>${esc(l.t)}${hl}</span></div>`;
  }).join('');
  return `
  <div class="screen dark" style="position:static;flex:1;display:flex;flex-direction:column">
  <header class="topbar" style="background:var(--ink);color:#fff;border-color:#2A2A36">
    <span>${run.practice ? (LANG === 'ms' ? 'LATIHAN KOD' : 'CODE PRACTICE') : 'CHALLENGE ' + String(run.i + 1).padStart(2, '0')}</span>
    <span style="color:var(--gold)">${pct}%</span>
  </header>
  <div class="scroll" style="background:var(--ink);color:#fff">
    <div style="font-size:20px;font-weight:800;letter-spacing:-.03em;line-height:1.1;color:#fff">${esc(tx(step.prompt))}</div>
    <div class="editor">${lines}</div>
    <div class="label">${t('tapBlock')}</div>
    <div class="blocks">
      ${step.blocks.map((b, i) => `<button class="block${run.picked === i ? ' sel' : ''}" data-pick="${i}" ${run.checked && run.ok ? 'disabled' : ''}>${esc(b.t)}</button>`).join('')}
    </div>
    ${run.checked ? `<div class="feedback${run.ok ? '' : ' bad'}" style="${run.ok ? 'background:#122018;border-color:var(--correct);color:#B8F0C8' : ''}">
      <span class="sq">${run.ok ? '✓' : '✕'}</span>
      <span class="grow">${run.ok ? esc(tx(step.explain)) : esc(t('wrongMsg')) + ' ' + esc(t('tryAnother'))}</span></div>` : ''}
  </div>
  <div class="foot" style="background:var(--ink);border-color:#2A2A36">
    ${run.checked && run.ok
      ? `<button class="btn go grow" data-next="1">${t('continueBtn')}</button>`
      : `<button class="btn go grow" data-check="1" ${run.picked === null ? 'disabled' : ''}>${t('runBtn')}</button>`}
  </div></div>`;
}

function checkStep() {
  const step = run.lesson.steps[run.i];
  if (run.picked === null) return;
  const ok = step.type === 'quiz' ? !!step.options[run.picked].correct : !!step.blocks[run.picked].correct;
  run.checked = true; run.ok = ok; run.asked++;
  if (ok) { run.correct++; beep('ok'); }
  else {
    beep('bad');
    S.hearts = Math.max(0, S.hearts - 1);
    save();
  }
  render();
  if (!ok && S.hearts === 0) setTimeout(() => go('error'), 900);
}

function nextStep() {
  const step = run.lesson.steps[run.i];
  if (step.type === 'code' && run.checked && !run.ok) { run.checked = false; return render(); }
  run.i++; run.picked = null; run.checked = false; run.ok = false; run.hint = false;
  if (run.i >= run.lesson.steps.length) return finishLesson();
  render();
}

function finishLesson() {
  const secs = Math.max(1, Math.round((Date.now() - run.t0) / 1000));
  const gained = run.practice ? 20 : 40 + run.correct * 20;
  S.xp += gained;
  if (!run.practice) {
    if (!S.done[run.lesson.id]) S.lessonsToday++;
    S.done[run.lesson.id] = true;
    S.step[run.lesson.id] = run.lesson.steps.length;
    if (run.asked > 0 && run.correct === run.asked) S.perfect++;
    S.week[6] = Math.min(100, S.week[6] + 15);
  }
  save();
  beep('ok');
  go('result', { gained: gained, correct: run.correct, asked: run.asked, secs: secs });
}

/* ---------------- 06 result ---------------- */
function viewResult() {
  const mm = String(Math.floor(view.secs / 60));
  const ss = String(view.secs % 60).padStart(2, '0');
  const beat = 60 + Math.min(35, Math.round(S.xp / 100));
  return `
  <div class="scroll result">
    <div class="tiles"><div class="tile a">1</div><div class="tile b">2</div></div>
    <div class="bigtitle">${nl(t('resultStreak', { n: S.streak }))}</div>
    <div style="font-size:15px;font-weight:500;max-width:240px;line-height:1.45">${esc(t('resultBlurb', { p: beat }))}</div>
    <div class="stats">
      <div><b>+${view.gained}</b><span>${t('statXp')}</span></div>
      <div><b>${view.correct}/${Math.max(view.asked, 1)}</b><span>${t('statCorrect')}</span></div>
      <div><b>${mm}:${ss}</b><span>${t('statTime')}</span></div>
    </div>
    <button class="btn" data-nextlesson="1" style="width:100%;background:var(--ink);color:#fff;box-shadow:4px 4px 0 #fff">${t('nextLesson')}</button>
    <button class="btn ghost" data-go="map" style="width:100%">${t('backToMap')}</button>
    <button class="linkish" data-share="1">${t('shareClass')}</button>
  </div>`;
}

/* ---------------- code practice tab ---------------- */
function viewCodePractice() {
  const pool = [];
  COURSE.forEach((u, i) => {
    if (!unitUnlocked(i)) return;
    u.lessons.forEach(l => { if (l.steps.some(s => s.type === 'code')) pool.push({ u: u, l: l }); });
  });
  if (!pool.length) return viewEmpty();
  return `
  <header class="topbar"><span>${LANG === 'ms' ? 'LATIHAN KOD' : 'CODE PRACTICE'}</span><span>${xpFmt(S.xp)} XP</span></header>
  <div class="scroll">
    <div class="h2">${LANG === 'ms' ? 'Cabaran kod\nterbuka' : 'Open code\nchallenges'}</div>
    <div class="body">${LANG === 'ms' ? 'Ketuk mana-mana cabaran untuk berlatih. Tiada kemajuan hilang — hanya XP untuk dikumpul.' : 'Tap any challenge to practise. No progress is lost here — just XP to earn.'}</div>
    ${pool.map(p => `
      <button class="shoprow" data-practice="${p.l.id}" style="cursor:pointer;text-align:left;background:#fff">
        <span class="ic square" style="background:var(--ink);color:var(--gold);display:flex;align-items:center;justify-content:center;font:700 14px var(--mono)">&lt;/&gt;</span>
        <span class="grow"><span style="font:700 15px var(--sans)">${esc(tx(p.l.title))}</span><br><span class="mono" style="font-weight:400;color:var(--muted)">${esc(tx(p.u.title))}</span></span>
        <span class="price">+20</span>
      </button>`).join('')}
  </div>
  ${tabbar('code')}`;
}

/* ---------------- 07 leaderboard ---------------- */
function viewRank() {
  const rows = myRank();
  const mine = rows.findIndex(r => r.me);
  const above = mine > 0 ? rows[mine - 1] : null;
  const ranges = [['week', 'lbWeek'], ['month', 'lbMonth'], ['all', 'lbAll']];
  const mult = S.lbRange === 'week' ? 1 : S.lbRange === 'month' ? 3.4 : 9.1;
  return `
  <header class="topbar" style="display:block;padding:16px">
    <div class="h1" style="font-size:28px">${nl(t('lbTitle'))}</div>
    <div class="row" style="gap:6px;margin-top:10px">
      ${ranges.map(([k, s]) => `<button class="chip mono${S.lbRange === k ? ' blue' : ''}" data-range="${k}">${t(s)}</button>`).join('')}
    </div>
  </header>
  <div class="scroll">
    ${rows.map((r, i) => `
      <div class="lbrow${i === 0 ? ' first' : ''}${r.me ? ' me' : ''}">
        <span class="pos">${i + 1}</span>
        <span class="avatar" style="background:${r.color};color:${r.fg}">${r.initials}</span>
        <span class="nm">${esc(r.name)}</span>
        <span class="xp">${xpFmt(Math.round(r.xp * mult))}</span>
      </div>`).join('')}
    <div class="dashed spacer">${above ? t('lbToRank', { n: xpFmt(Math.round((above.xp - S.xp) * mult) + 1), r: mine }) : t('lbTop')}</div>
  </div>
  ${tabbar('rank')}`;
}

/* ---------------- 08 profile ---------------- */
function viewProfile() {
  const initials = S.name.slice(0, 2).toUpperCase();
  const unlocked = ACHIEVEMENTS.filter(a => a.need(S));
  return `
  <header class="phead">
    <span class="big">${esc(initials)}</span>
    <div>
      <div style="font-size:22px;font-weight:800;letter-spacing:-.03em">${esc(S.name)} A.</div>
      <div class="mono">${t('profileLevel', { n: level() })}</div>
    </div>
  </header>
  <div class="scroll">
    <div class="mini">
      <div><b>${xpFmt(S.xp)}</b><span>${t('totalXp')}</span></div>
      <div style="background:var(--streak);color:#fff"><b>${S.streak}</b><span>${t('streakCaps')}</span></div>
      <div><b>${S.shipped}</b><span>${t('shippedCaps')}</span></div>
    </div>
    <div class="label">${t('achievements')} · ${unlocked.length}/${ACHIEVEMENTS.length}</div>
    <div class="badges">
      ${ACHIEVEMENTS.map(a => a.need(S)
    ? `<div class="badge2" style="background:${a.bg};color:${a.fg}"><b>${esc(a.icon)}</b><span>${tx(a.label)}</span></div>`
    : `<div class="badge2 off"><b>?</b><span>${t('lockedCaps')}</span></div>`).join('')}
    </div>
    <div class="label">${t('thisWeek')}</div>
    <div class="week">
      ${S.week.map((v, i) => `<div class="${i === 3 ? 'on' : i === 6 ? 'today' : ''}" style="height:${Math.max(12, v)}%"></div>`).join('')}
    </div>
    <div class="row" style="gap:8px;margin-top:4px">
      <button class="btn small ghost grow" data-go="shop">${t('shopTitle')}</button>
      <button class="btn small ghost grow" data-go="settings">${t('settings')}</button>
    </div>
  </div>
  ${tabbar('profile')}`;
}

/* ---------------- 09 shop ---------------- */
function viewShop() {
  const f = SHOP_ITEMS[0];
  return `
  <header class="topbar" style="padding:14px 16px">
    <span class="h3">${t('shopTitle')}</span>
    <span class="chip mono gold">${xpFmt(S.xp)}</span>
  </header>
  <div class="scroll">
    <div class="deal">
      <div class="mono">${tx(f.badge)}</div>
      <div style="font-size:20px;font-weight:800;letter-spacing:-.03em">${esc(tx(f.title))}</div>
      <div style="font-size:13px;font-weight:500">${esc(tx(f.desc))}</div>
      <button class="btn small" data-buy="${f.id}" style="align-self:flex-start;box-shadow:none;color:var(--ink);background:#fff">${S.owned[f.id] ? t('bought') : f.price + ' XP'}</button>
    </div>
    ${SHOP_ITEMS.slice(1).map(it => `
      <div class="shoprow${it.locked ? ' off' : ''}">
        <span class="ic ${it.shape}" style="background:${it.color}"></span>
        <span class="grow"><span style="font:700 15px var(--sans)">${esc(tx(it.title))}</span><br>
          <span class="mono" style="font-weight:400;color:${it.locked ? 'inherit' : 'var(--muted)'}">${esc(tx(it.desc))}</span></span>
        ${it.locked ? `<span class="price">🔒</span>`
      : `<button class="price" data-buy="${it.id}">${S.owned[it.id] ? '✓' : it.price}</button>`}
      </div>`).join('')}
    <div class="dashed spacer">${LANG === 'ms' ? 'XP DIPEROLEH DARI PELAJARAN' : 'XP COMES FROM LESSONS'}</div>
  </div>
  ${tabbar('profile')}`;
}

function buy(id) {
  const it = SHOP_ITEMS.find(x => x.id === id);
  if (!it || it.locked) return;
  if (S.owned[id] && id !== 'hearts') { toast(t('bought')); return; }
  if (S.xp < it.price) { toast(t('notEnoughXp')); beep('bad'); return; }
  S.xp -= it.price;
  if (id === 'hearts') S.hearts = S.maxHearts;
  else S.owned[id] = true;
  if (id === 'freeze') S.streak += 0;
  save(); beep('ok'); toast(t('purchased')); render();
}

/* ---------------- 10 settings ---------------- */
function viewSettings() {
  const st = S.settings;
  const rowT = (key, label) => `
    <div class="row card"><span class="grow" style="font:700 14px var(--sans)">${esc(label)}</span>
      <button class="toggle" data-toggle="${key}" data-on="${!!st[key]}"><i></i></button></div>`;
  return `
  <header class="topbar" style="padding:14px 16px">
    <span class="h3">${t('settings')}</span>
    <button class="iconbtn" data-go="home">✕</button>
  </header>
  <div class="scroll">
    <div class="label">${t('language')}</div>
    <div class="row" style="gap:8px">
      <button class="btn small ${LANG === 'en' ? 'primary' : 'ghost'} grow" data-lang="en">${t('langEn')}</button>
      <button class="btn small ${LANG === 'ms' ? 'primary' : 'ghost'} grow" data-lang="ms">${t('langMs')}</button>
    </div>
    <div class="label">${t('reminders')}</div>
    ${rowT('ping', t('dailyPing'))}
    ${rowT('risk', t('streakAlert'))}
    ${rowT('cohort', t('cohortActivity'))}
    ${rowT('sound', t('soundFx'))}
    <div class="row card"><span class="grow" style="font:700 14px var(--sans)">${t('reminderTime')}</span>
      <button class="tag" data-time="1">${esc(st.time)}</button></div>
    <div class="label" style="margin-top:6px">${t('inbox')}</div>
    ${INBOX.map(m => `
      <div class="row card" style="align-items:flex-start;gap:10px;background:${m.unread ? 'var(--mist)' : '#fff'}">
        <span class="heart" style="background:${m.unread ? 'var(--blue)' : 'var(--line)'};margin-top:4px"></span>
        <span class="grow"><span style="font:700 13px var(--sans)">${esc(tx(m.title))}</span><br>
        <span class="mono" style="font-weight:400;color:var(--muted)">${esc(tx(m.time))}</span></span>
      </div>`).join('')}
    <div class="spacer" style="display:flex;flex-direction:column;gap:8px">
      <button class="btn ghost" data-reset="1">${t('manageAccount')}</button>
      <button class="btn ghost" data-go="empty" style="border-color:var(--danger);color:var(--danger)">${t('logOut')}</button>
    </div>
  </div>`;
}

/* ---------------- 11 empty & error ---------------- */
function viewEmpty() {
  return `
  <header class="topbar"><span>${t('appName')}</span><span class="mono">${LANG === 'ms' ? 'PROJEK' : 'PROJECTS'}</span></header>
  <div class="scroll center">
    <div class="blob">∅</div>
    <div class="h2">${nl(t('emptyTitle'))}</div>
    <div style="font-size:14px;font-weight:500;max-width:230px;line-height:1.45">${esc(t('emptyBody'))}</div>
    <button class="btn primary" data-open="${COURSE[0].lessons[0].id}">${t('startMission')}</button>
    <button class="linkish" data-go="home">${t('navHome')}</button>
  </div>
  ${tabbar('home')}`;
}

function viewError() {
  return `
  <div class="scroll center errscreen">
    <div class="blob">!</div>
    <div class="h2">${esc(t('outOfHearts'))}</div>
    <div style="font-size:14px;font-weight:500;max-width:240px;line-height:1.45">${esc(t('outOfHeartsBody', { m: 22 }))}</div>
    <div style="width:100%;display:flex;flex-direction:column;gap:10px">
      <button class="btn" data-buy="hearts">${t('refillFor')}</button>
      <button class="btn ghost" data-go="map">${t('practiceInstead')}</button>
    </div>
    <div class="mono">${t('connLost')}</div>
  </div>`;
}

/* ---------------- ui kit page ---------------- */
function renderKit() {
  const colors = [['BLUE', '#2E7BF6'], ['INK', '#0D0D12'], ['PAPER', '#FFFFFF'], ['MIST', '#F1F4FF'],
  ['XP GOLD', '#FFC93A'], ['STREAK', '#FF6A2B'], ['VIBE', '#8B6BF0'], ['CORRECT', '#67D98A']];
  $('#kit .kitwrap').innerHTML = `
    <div class="panel" style="padding:0;overflow:hidden">
      <div class="row" style="justify-content:space-between;padding:12px 20px;border-bottom:3px solid var(--ink);font:700 12px var(--mono);letter-spacing:.1em">
        <span>CODINGER / UI KIT v1.0</span><span>LEARN VIBE CODING — ${LANG.toUpperCase()}</span>
      </div>
      <div style="padding:36px 30px;display:flex;flex-direction:column;gap:20px">
        <div class="mono" style="letter-spacing:.12em">MOBILE GAME APP · DESIGN SYSTEM</div>
        <div style="font-size:clamp(48px,9vw,88px);font-weight:800;line-height:.86;letter-spacing:-.045em">Codinger<br>UI Kit</div>
        <div style="font-size:18px;line-height:1.45;max-width:520px">${LANG === 'ms'
      ? 'Aplikasi kursus bergamifikasi yang mengajar vibe coding kepada pelajar kolej. Pelajaran pendek, nyawa, streak dan XP.'
      : 'A gamified course app that teaches vibe coding to college students. Short lessons, hearts, streaks and XP — wrapped in a loud, flat, outlined system.'}</div>
        <div class="row" style="flex-wrap:wrap;gap:10px">
          <span class="chip mono gold">11 SCREENS</span>
          <span class="chip mono vibe">40+ PARTS</span>
          <span class="chip mono green">HEARTS · XP · STREAK</span>
        </div>
        <button class="btn primary" data-closekit="1" style="align-self:flex-start">${t('backToApp')}</button>
      </div>
    </div>

    <div class="secline"><h2>01 Foundations</h2><div class="rule"></div></div>
    <div class="kitgrid">
      <div class="panel">
        <div class="mono">${t('colorSec')}</div>
        <div class="swatches">${colors.map(([n, c]) =>
        `<div class="swatch"><div class="c" style="background:${c}"></div><div class="n">${n}<br>${c}</div></div>`).join('')}</div>
      </div>
      <div class="panel">
        <div class="mono">${t('typeSec')}</div>
        <div class="typerow"><div style="font-size:52px;font-weight:800;letter-spacing:-.045em;line-height:1">Ship it</div><div class="spec">Archivo 800 · 52/48</div></div>
        <div class="typerow"><div style="font-size:30px;font-weight:700;letter-spacing:-.03em">Lesson title</div><div class="spec">Archivo 700 · 30/32</div></div>
        <div class="typerow"><div style="font-size:17px;font-weight:500">Body copy explains the concept.</div><div class="spec">Archivo 500 · 17/24</div></div>
        <div class="typerow" style="border:none"><div class="mono" style="letter-spacing:.1em">LABEL / CODE / 01</div><div class="spec">Space Mono 700 · 13</div></div>
      </div>
    </div>

    <div class="secline"><h2>02 Components</h2><div class="rule"></div></div>
    <div class="kitgrid">
      <div class="panel">
        <div class="mono">BUTTONS</div>
        <button class="btn primary">Continue lesson</button>
        <button class="btn ink">Check answer</button>
        <button class="btn ghost">Skip for now</button>
        <button class="btn" disabled>Locked</button>
      </div>
      <div class="panel">
        <div class="mono">STATUS &amp; CHIPS</div>
        <div class="row" style="flex-wrap:wrap;gap:10px">
          <span class="chip streak">🔥 12 day streak</span>
          <span class="chip gold">2 480 XP</span>
          <span class="chip">${heartsHTML(2)}</span>
        </div>
        <div class="row" style="flex-wrap:wrap;gap:8px">
          <span class="tag vibe">PROMPTING</span><span class="tag">DEBUGGING</span>
          <span class="tag">SHIPPING</span><span class="tag" style="background:var(--correct)">DONE</span>
        </div>
        <div class="bar tall"><i style="width:64%"></i></div>
        <div class="bar tall gold"><i style="width:28%"></i></div>
        <div class="row" style="gap:14px">
          <span class="toggle" data-on="true"><i></i></span>
          <span class="toggle" data-on="false"><i></i></span>
          <span class="sq" style="background:var(--blue);color:#fff;border-radius:6px;width:26px;height:26px">✓</span>
        </div>
      </div>
      <div class="panel">
        <div class="mono">INPUTS &amp; TILES</div>
        <div class="card"><span class="label" style="font-size:10px">YOUR PROMPT</span><br><span style="font:500 15px var(--sans)">Build me a landing page for…</span></div>
        <div class="card" style="border-color:var(--danger);background:var(--danger-bg)"><span class="label" style="font-size:10px;color:var(--danger)">TOO VAGUE — ADD CONTEXT</span><br><span style="font:500 15px var(--sans)">make it good</span></div>
        <div class="row" style="gap:10px">
          ${[['V', '#FFC93A', '#0D0D12'], ['I', '#fff', '#0D0D12'], ['B', '#8B6BF0', '#fff'], ['E', '#FF6A2B', '#fff']].map(([c, b, f]) =>
          `<div class="sq pop" style="width:58px;height:58px;border-radius:12px;font-size:24px;background:${b};color:${f}">${c}</div>`).join('')}
        </div>
        <div class="row card" style="background:var(--mist)">
          <span class="avatar" style="background:var(--correct)">AR</span>
          <span class="grow"><b style="font:700 14px var(--sans)">Aruna R.</b><br><span class="mono" style="font-weight:400;color:var(--muted)">3 120 XP</span></span>
          <span style="font:800 18px var(--sans)">#2</span>
        </div>
      </div>
    </div>

    <div class="secline"><h2>03 Screens</h2><div class="rule"></div></div>
    <div class="panel">
      <div class="mono">${t('screensSec')} — ${LANG === 'ms' ? 'SEMUA SKRIN LANGSUNG DALAM APP' : 'ALL SCREENS ARE LIVE IN THE APP'}</div>
      <div class="row" style="flex-wrap:wrap;gap:10px">
        ${[['home', '01 HOME'], ['map', '02 COURSE MAP'], ['lessonDemo', '03 LESSON PLAYER'], ['codeDemo', '04 CODE CHALLENGE'],
        ['quizDemo', '05 QUIZ'], ['resultDemo', '06 RESULT / STREAK'], ['rank', '07 LEADERBOARD'], ['profile', '08 PROFILE'],
        ['shop', '09 SHOP'], ['settings', '10 SETTINGS'], ['empty', '11 EMPTY'], ['error', '11 ERROR']].map(([k, n]) =>
          `<button class="tag" data-kitgo="${k}">${n}</button>`).join('')}
      </div>
    </div>`;
}

function openKit(on) {
  $('#kit').hidden = !on;
  $('#stage').style.display = on ? 'none' : '';
  if (on) renderKit();
}

/* ---------------- demo jumps (from kit) ---------------- */
function kitGo(k) {
  openKit(false);
  const demo = COURSE[2].lessons[0];
  if (k === 'lessonDemo') { openLesson(demo.id, true); }
  else if (k === 'quizDemo') { openLesson(demo.id, true); run.i = 1; render(); }
  else if (k === 'codeDemo') { openLesson(demo.id, true); run.i = 2; render(); }
  else if (k === 'resultDemo') { go('result', { gained: 120, correct: 4, asked: 5, secs: 192 }); }
  else go(k);
}

/* ---------------- events ---------------- */
document.addEventListener('click', e => {
  const el = e.target.closest('[data-go],[data-open],[data-unit],[data-pick],[data-check],[data-next],[data-hint],[data-buy],[data-toggle],[data-lang],[data-range],[data-reset],[data-share],[data-practice],[data-nextlesson],[data-time],[data-openkit],[data-closekit],[data-kitgo]');
  if (!el) return;
  const d = el.dataset;

  if (d.openkit) return openKit(true);
  if (d.closekit) return openKit(false);
  if (d.kitgo) return kitGo(d.kitgo);

  if (d.go) {
    if (d.go === 'shop') return go('shop');
    return go(d.go);
  }
  if (d.unit) {
    const idx = COURSE.findIndex(u => u.id === d.unit);
    if (!unitUnlocked(idx)) { beep('bad'); return toast(t('finishPrev')); }
    return go('map', { unit: view.unit === d.unit ? null : d.unit });
  }
  if (d.open) return openLesson(d.open, false);
  if (d.practice) return openLesson(d.practice, true);
  if (d.pick !== undefined) {
    if (!run || run.checked && !(run.lesson.steps[run.i].type === 'code' && !run.ok)) return;
    run.picked = +d.pick; run.checked = false; return render();
  }
  if (d.check) return checkStep();
  if (d.next) return nextStep();
  if (d.hint) { run.hint = true; return render(); }
  if (d.nextlesson) {
    const cur = currentLesson();
    if (S.hearts <= 0) return go('error');
    return openLesson(cur.lesson.id, false);
  }
  if (d.buy) return buy(d.buy);
  if (d.toggle) {
    S.settings[d.toggle] = !S.settings[d.toggle];
    save(); beep(); return render();
  }
  if (d.time) {
    const times = ['07:00', '12:30', '19:00', '21:30'];
    S.settings.time = times[(times.indexOf(S.settings.time) + 1) % times.length];
    save(); return render();
  }
  if (d.lang) return setLang(d.lang);
  if (d.range) { S.lbRange = d.range; save(); return render(); }
  if (d.share) {
    const txt = LANG === 'ms'
      ? `Streak ${S.streak} hari · ${xpFmt(S.xp)} XP di Codinger`
      : `${S.streak} day streak · ${xpFmt(S.xp)} XP on Codinger`;
    if (navigator.clipboard) navigator.clipboard.writeText(txt).catch(() => {});
    return toast(t('shareCopied'));
  }
  if (d.reset) {
    if (!el.dataset.armed) { el.dataset.armed = '1'; el.textContent = t('resetConfirm'); return; }
    S = structuredClone(DEFAULT_STATE);
    S.xp = 0; S.streak = 0; S.hearts = 3; S.shipped = 0; S.perfect = 0;
    S.done = {}; S.lessonsToday = 0; S.week = [0, 0, 0, 0, 0, 0, 0]; S.lang = LANG;
    save(); toast(t('resetDone')); return go('home');
  }
});

document.addEventListener('keydown', e => {
  if (view.name !== 'lesson' || !run) return;
  const step = run.lesson.steps[run.i];
  if (e.key === 'Enter') { run.checked ? nextStep() : (run.picked !== null ? checkStep() : null); }
  if (step.type !== 'concept' && /^[1-5]$/.test(e.key)) {
    const n = +e.key - 1;
    const len = step.type === 'quiz' ? step.options.length : step.blocks.length;
    if (n < len && !run.checked) { run.picked = n; render(); }
  }
  if (e.key === 'Escape') go('map');
});

function setLang(l) {
  LANG = l; S.lang = l; save();
  document.documentElement.lang = l;
  $('#langLabel').innerHTML = l === 'en' ? '<b style="color:#FFC93A">EN</b> / MS' : 'EN / <b style="color:#FFC93A">MS</b>';
  if (!$('#kit').hidden) renderKit();
  render();
}

/* ---------------- boot ---------------- */
document.documentElement.lang = LANG;
$('#langLabel').innerHTML = LANG === 'en' ? '<b style="color:#FFC93A">EN</b> / MS' : 'EN / <b style="color:#FFC93A">MS</b>';
$('#langToggle').addEventListener('click', () => setLang(LANG === 'en' ? 'ms' : 'en'));
render();

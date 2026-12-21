'use strict';
/* ENJIN — keadaan permainan, fizik, gerbang soalan, cerita, HUD, input. */

/* ---------- susun atur bab: tanah [x0,x1], pijakan [x,y,w], musuh [a,b] ---------- */
var LAYOUT = [
  { g: [[0, 330], [372, 700]], p: [[140, 174, 60], [250, 150, 52], [470, 168, 64], [600, 142, 56]], e: [[420, 650]] },
  { g: [[0, 300], [344, 520], [564, 700]], p: [[120, 172, 62], [300, 150, 58], [420, 170, 58], [596, 148, 62]], e: [[150, 250], [380, 480]] },
  { g: [[0, 262], [304, 462], [508, 700]], p: [[110, 170, 56], [220, 142, 52], [380, 162, 60], [520, 150, 60], [636, 174, 52]], e: [[320, 430], [540, 650]] },
  { g: [[0, 282], [326, 482], [528, 700]], p: [[130, 164, 58], [258, 136, 52], [400, 162, 58], [560, 144, 58]], e: [[140, 240], [350, 440], [560, 660]] },
  { g: [[0, 240], [282, 500], [542, 700]], p: [[96, 168, 54], [200, 146, 60], [340, 166, 62], [470, 140, 54], [610, 164, 58]], e: [[130, 220], [330, 470]] },
  { g: [[0, 312], [356, 536], [578, 700]], p: [[150, 160, 60], [300, 140, 56], [420, 168, 60], [540, 142, 58]], e: [[170, 290], [390, 510]] }
];
var GATE0 = 770, GATE_STEP = 402;   /* setiap gerbang soalan mengambil 402 px */
var LEN = 1600, PORTAL_X = 1532;    /* dikira semula mengikut bilangan gerbang */

/* ---------- keadaan ---------- */
var MODE = TAHUN3, DUNIA = DUNIA3, NB = 6;
function BAB(i) { return MODE.bab[i === undefined ? chapter : i]; }
var state = 'menu', diff = 't3', chapter = 0, startAt = 0, qTotal = 0, semula = false;
var hearts = 3, score = 0, streak = 0, firstOk = 0, wrongs = 0, itemsTotal = 0, chStart = null;
var world = null, cam = 0, parts = [], texts = [], amb = [], splats = [];
var shake = 0, flash = 0, flashCol = INK, hitstop = 0, clearT = 0, mood = '', moodT = 0;
var cut = null, trans = null, snap = document.createElement('canvas');
var input = { left: false, right: false, jump: false, jumpPressed: false };
var player = { x: 40, y: GROUND - 28, w: 30, h: 28, vx: 0, vy: 0, onGround: true, face: 1, inv: 0, stun: 0, sq: 0, coyote: 0, jumpBuf: 0, jumping: false, t: 0, blinkT: 2, lastSafe: 40 };
var activeGate = null, cardT = 0, demoMiss = {};

var mctx = document.createElement('canvas').getContext('2d');
function wrapWords(t) {
  mctx.font = '700 10px Geist, system-ui, sans-serif';
  var words = t.split(' '), lines = [], cur = '';
  words.forEach(function (w) { var test = cur ? cur + ' ' + w : w; if (mctx.measureText(test).width > 66 && cur) { lines.push(cur); cur = w; } else cur = test; });
  if (cur) lines.push(cur);
  var mw = 0; lines.forEach(function (l) { mw = Math.max(mw, mctx.measureText(l).width); });
  return { lines: lines, w: Math.max(50, Math.min(84, mw + 16)) };
}

/* 2 soalan kemahiran bab ini; Tahun 4 ditambah 1 soalan ulang kaji kemahiran asas */
function pickQs(ch) {
  var C = BAB(ch), pool = shuffle(C.soal.slice()).slice(0, 2);
  if (C.ulang) { var u = pick(C.ulang.soal); u.tag = 'Ulang kaji ' + C.ulang.kod + ' · ' + C.ulang.nama; pool.push(u); }
  return pool;
}
function makeGate(x, q) {
  var opts = shuffle(q.a.map(function (t, k) { return { t: t, ok: k === 0 }; }));
  var ys = shuffle([108, 120, 132]);
  var blocks = opts.map(function (o, k) {
    var wr = wrapWords(o.t);
    return { x: x + k * 92 + (84 - wr.w) / 2, y: ys[k], w: wr.w, h: Math.max(30, wr.lines.length * 11 + 8), label: 'ABC'.charAt(k), t: o.t, lines: wr.lines, ok: o.ok, used: false, good: false, wrong: false, bump: 0, pop: 0, glow: 0, u: ri(1, 80) };
  });
  return { x: x, q: q, blocks: blocks, wallX: x + 290, solved: false, openT: 0, shown: false };
}

function buildChapter(i) {
  var d = LAYOUT[i], ng = MODE.gate, D = DUNIA[i];
  LEN = 1600 + (ng - 2) * GATE_STEP; PORTAL_X = LEN - 68;
  var gr = d.g.slice(); for (var q = 0; q < ng; q++) { var a0 = 742 + q * GATE_STEP; gr.push([a0, q === ng - 1 ? LEN : a0 + 358]); }
  world = { i: i, D: D, ground: gr.map(function (s) { return { x0: s[0], x1: s[1] }; }),
    plats: d.p.map(function (p) { return { x: p[0], y: p[1], w: p[2], u: ri(1, 90) }; }),
    enemies: d.e.map(function (e) { return { a: e[0], b: e[1], x: rf(e[0], e[1] - 30), y: GROUND - 22, w: 26, h: 22, dir: Math.random() < 0.5 ? -1 : 1, sp: 26 + i * 4 + (diff === 't4' ? 4 : 0), dead: 0, t: rf(0, 3) }; }),
    items: [], got: 0, gates: [], bg: null, bgSC: 0, lensa: null };
  world.plats.forEach(function (p) { world.items.push({ x: p.x + p.w / 2, y: p.y - 16, got: false, t: rf(0, 6) }); });
  for (var g = 0; g < world.ground.length - 1; g++) { var gx = (world.ground[g].x1 + world.ground[g + 1].x0) / 2; if (gx < 740) world.items.push({ x: gx, y: GROUND - 58, got: false, t: rf(0, 6) }); }
  for (var gk = world.ground.length - ng; gk < world.ground.length - 1; gk++) world.items.push({ x: (world.ground[gk].x1 + world.ground[gk + 1].x0) / 2, y: GROUND - 58, got: false, t: 1 });
  world.items.push({ x: LEN - 120, y: GROUND - 20, got: false, t: 2 });
  var qs = pickQs(i);
  world.items.forEach(function (it, k) { it.k = k; });
  world.gates = qs.map(function (q, k) { return makeGate(GATE0 + k * GATE_STEP, q); });
  makeAmbient(i);
  parts = []; texts = []; splats = [];
  activeGate = null; demoMiss = {};
  player.x = 40; player.y = GROUND - player.h; player.vx = 0; player.vy = 0; player.onGround = true; player.inv = 0; player.stun = 0; player.face = 1; player.lastSafe = 40;
  cam = 0;
}
function makeAmbient(i) {
  amb = [];
  var n = 14;
  for (var k = 0; k < n; k++) amb.push({ x: rf(0, W), y: rf(10, GROUND - 20), v: rf(0.5, 1), ph: rf(0, 6), s: rf(0.7, 1.2) });
}
/* ---------- latar: dilukis sekali ke kanvas simpanan, bergerak separuh laju (paralaks) ---------- */
var PAR = 0.5;
function bgWidth() { return Math.ceil(W + (LEN - W) * PAR) + 4; }
function lukisLatar(D, bw, sc) {
  var c = document.createElement('canvas'); c.width = Math.round(bw * sc); c.height = Math.round(H * sc);
  var saved = ctx, ss = seed, tt = time; ctx = c.getContext('2d'); seed = 0; time = 0;
  ctx.setTransform(sc, 0, 0, sc, 0, 0);
  D.latar(bw, rng(1234 + D.benih * 77));
  ctx.globalAlpha = 0.6; ctx.fillStyle = ctx.createPattern(grain, 'repeat'); ctx.fillRect(0, 0, bw, H); ctx.globalAlpha = 1;
  ctx = saved; seed = ss; time = tt;
  return c;
}
/* gambar kecil dunia (untuk menu, kanta portal dan galeri penutup) */
var kecil = {};
function duniaKecil(D) { if (!kecil[D.id]) kecil[D.id] = lukisLatar(D, 640, 1); return kecil[D.id]; }

/* ---------- efek ---------- */
function emit(o) { parts.push(o); }
function rings(x, y, n, col) { for (var i = 0; i < n; i++) emit({ kind: 'ring', x: x + rf(-4, 4), y: y + rf(-2, 2), r: rf(2, 4), grow: rf(18, 30), life: 0, max: rf(0.35, 0.6), col: col }); }
function rays(x, y, n, col, len, spd) { var off = Math.random() * 6; for (var i = 0; i < n; i++) emit({ kind: 'ray', x: x, y: y, ang: off + (i / n) * 6.2832 + rf(-0.1, 0.1), d: 4, len: len || 9, sp: spd || 70, col: col || CL, life: 0, max: rf(0.35, 0.55) }); }
function sparkles(x, y, n, spread, col) { if (REDUCE) n = Math.ceil(n / 3); for (var i = 0; i < n; i++) emit({ kind: 'star', x: x + rf(-spread, spread), y: y + rf(-spread, spread * 0.6), vx: rf(-30, 30), vy: rf(-70, -20), r: rf(2.5, 5), rot: rf(0, 1), col: col || (Math.random() < 0.6 ? '#ffd76a' : '#fff'), life: 0, max: rf(0.6, 1.1), g: 40 }); }
function drops(x, y, n, spd, col) { if (REDUCE) n = Math.ceil(n / 3); for (var i = 0; i < n; i++) { var a = rf(-3.2, 0.1), s = rf(0.3, 1) * (spd || 120); emit({ kind: 'drop', x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, r: rf(1, 2.8), life: 0, max: rf(0.6, 1), g: 420, col: col || INK }); } }
function confetti(x, y, n, cols) { if (REDUCE) n = Math.ceil(n / 3); for (var i = 0; i < n; i++) { var a = rf(0, 6.28), s = rf(0.3, 1) * 190; emit({ kind: 'scrap', x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 110, rot: rf(0, 6), vr: rf(-9, 9), col: pick(cols), life: 0, max: rf(0.9, 1.5), g: 330 }); } }
function sfxText(x, y, txt, col, size, rot) { texts.push({ x: x, y: y, txt: txt, col: col || CL, size: size || 20, rot: rot === undefined ? rf(-0.2, 0.15) : rot, t: 0, kind: 'sfx' }); }
function scoreText(x, y, txt, col) { texts.push({ x: x, y: y, txt: txt, col: col || INK, size: 8.5, rot: 0, t: 0, kind: 'score' }); }
function doShake(v) { shake = REDUCE ? 0 : Math.max(shake, v); }
function fgCol() { return world && world.D.gelap ? '#fff' : INK; }
/* ---------- DOM: HUD, soalan, dialog, kad, toast ---------- */
function hudUpdate() {
  $('hCh').textContent = MODE.nama + ' · Bab ' + (chapter + 1) + '/' + NB;
  var h = ''; for (var i = 0; i < 3; i++) h += '<span class="' + (i < hearts ? 'on' : 'off') + '">♥</span>';
  $('hH').innerHTML = h; $('hH').setAttribute('aria-label', 'Nyawa ' + hearts + ' daripada 3');
  $('hI').textContent = world ? (BAB().itemShort + ' ' + world.got + '/' + world.items.length) : '';
  $('hS').textContent = 'Skor ' + score;
}
function cipBina() { $('eq').innerHTML = MODE.bab.map(function (b, i) { return '<span data-k="' + i + '">' + (b.cip || b.title) + '</span>'; }).join('<em>›</em>'); }
function eqLight(n) { document.querySelectorAll('#eq span').forEach(function (s) { var k = +s.getAttribute('data-k'); s.classList.toggle('on', k < n); s.classList.toggle('kini', k === chapter && k >= n); }); }
/* jadual / carta palang kecil untuk soalan data */
function lukisFig(f) {
  if (!f) return '';
  if (f.jadual) return '<table>' + f.jadual.map(function (r) { return '<tr><th scope="row">' + r[0] + '</th>' + r.slice(1).map(function (c) { return '<td>' + c + '</td>'; }).join('') + '</tr>'; }).join('') + '</table>';
  var m = Math.max.apply(null, f.palang.map(function (p) { return p[1]; })), wn = ['#d8714f', '#6fa83c', '#4f9db3', '#e2a93b'], s = '';
  f.palang.forEach(function (p, i) { var h = p[1] / m * 46, x = 14 + i * 58; s += '<rect x="' + x + '" y="' + (62 - h) + '" width="34" height="' + h + '" fill="' + wn[i] + '" stroke="#2e2620" stroke-width="1.5"/><text x="' + (x + 17) + '" y="' + (58 - h) + '" class="n">' + p[1] + '</text><text x="' + (x + 17) + '" y="74">' + p[0] + '</text>'; });
  return '<svg viewBox="0 0 188 88" role="img" aria-label="Carta palang: ' + f.palang.map(function (p) { return p[0] + ' ' + p[1]; }).join(', ') + '"><path d="M6 4 V62 H184" fill="none" stroke="#2e2620" stroke-width="1.8" stroke-linecap="round"/>' + s + '<text x="95" y="86" class="u">' + f.unit + '</text></svg>';
}
var qShown = null;
function setQ(g) {
  if (qShown === g) return; qShown = g;
  var qt = $('qText'), qo = $('qOpts');
  $('qFig').innerHTML = g ? lukisFig(g.q.fig) : ''; $('qFig').hidden = !(g && g.q.fig);
  $('qTag').textContent = g ? (g.q.tag || (BAB().kod + ' · ' + BAB().title)) : '';
  if (g) {
    qt.className = ''; qt.innerHTML = g.q.q.replace(/[A-Za-z]+-[A-Za-z]+/g, '<span class="kata">$&</span>');
    qo.innerHTML = g.blocks.map(function (b) { return '<span class="' + (b.wrong ? 'x' : '') + '"><b>' + b.label + '</b>' + b.t + '</span>'; }).join('');
  } else {
    qt.className = 'goal'; qt.textContent = world ? (allSolved() ? 'Semua gerbang terbuka! Masuk ke kaca pembesar.' : BAB().goal) : '';
    qo.innerHTML = '';
  }
  void qt.offsetWidth; qt.classList.add('pop');
}
/* petunjuk selepas jawapan salah: kunci kemahiran yang sedang diuji */
function kunciSoalan(q) { var C = q.tag ? TAHUN3.bab.filter(function (b) { return b.kod === BAB().ulang.kod; })[0] : BAB(); return C.kunci; }
function refreshQ() { var g = qShown; qShown = 'x'; setQ(g); }
var toastT = null;
function toast(msg, kind) {
  var t = $('toast'); t.textContent = msg; t.className = 'toast ' + (kind || ''); t.hidden = false;
  t.style.animation = 'none'; void t.offsetWidth; t.style.animation = '';
  clearTimeout(toastT); toastT = setTimeout(function () { t.hidden = true; }, 5200);
}
function say(text) { if (text) { $('sayT').textContent = text; $('say').hidden = false; } else $('say').hidden = true; }

/* ---------- alur permainan ---------- */
function show(id) { ['menu', 'nota', 'game', 'end'].forEach(function (s) { $(s).hidden = s !== id; }); document.body.classList.toggle('main', id === 'game'); }
function pilihTahun(d) { diff = d === 't4' ? 't4' : 't3'; MODE = diff === 't4' ? TAHUN4 : TAHUN3; DUNIA = diff === 't4' ? DUNIA4 : DUNIA3; NB = MODE.bab.length; }
function startGame(d, mula) {
  pilihTahun(d); audioInit();
  hearts = 3; score = 0; streak = 0; firstOk = 0; wrongs = 0; itemsTotal = 0; qTotal = 0; chapter = startAt = mula || 0; world = null;
  cipBina(); eqLight(chapter); show('game'); fit();
  if (mula !== undefined && mula !== null) enterChapter(chapter, false); else startCut('intro');
  musicStart(BAB().key); window.scrollTo(0, 0);
}
/* kad nota: dipakai semasa masuk bab dan apabila butang Nota ditekan */
function isiKad(i, sambung) {
  var C = BAB(i);
  $('cTag').textContent = 'Bab ' + (i + 1) + ' · ' + C.dunia + ' · DSKP ' + C.kod;
  $('cTitle').textContent = C.title; $('cSub').textContent = C.sub || ''; $('cSub').hidden = !C.sub;
  $('cFact').textContent = C.maksud; $('cEg').textContent = C.contoh; $('cKey').textContent = C.kunci;
  $('cGoal').textContent = C.goal; $('cGoal').hidden = !!sambung;
  $('cGo').textContent = sambung ? 'Sambung main' : 'Mula jelajah';
}
function enterChapter(i, withTrans, fx, fy) {
  if (withTrans) takeSnap(fx, fy);
  chapter = i; buildChapter(i); hearts = 3; semula = false;
  chStart = { score: score, firstOk: firstOk, wrongs: wrongs, items: itemsTotal, q: qTotal };
  state = 'card'; cardT = 0; say(null); $('toast').hidden = true;
  isiKad(i, false); $('ccard').hidden = false; $('ccard').scrollTop = 0;
  eqLight(i); qShown = 'x'; setQ(null); hudUpdate();
  mus.key = BAB().key;
  if (UJI && QS.has('langsung')) { trans = null; startPlay(); }
}
function bukaNota() { if (state !== 'play') return; clearInput(); state = 'card'; semula = true; isiKad(chapter, true); $('ccard').hidden = false; $('cGo').focus(); }
function startPlay() {
  if (state !== 'card') return;
  $('ccard').hidden = true; state = 'play'; clearInput(); audioInit(); if (!mus.timer) musicStart(BAB().key);
}
function allSolved() { return world && world.gates.every(function (g) { return g.solved; }); }

function takeSnap(fx, fy) {
  snap.width = cv.width; snap.height = cv.height;
  snap.getContext('2d').drawImage(cv, 0, 0);
  trans = { t: 0, dur: 1.15, fx: fx === undefined ? W / 2 : fx, fy: fy === undefined ? H / 2 : fy };
  sfx('zoom');
}
function startCut(kind) {
  cut = { kind: kind, step: 0, t: 0, st: 0, ready: false, walkX: kind === 'intro' ? 540 : 330 };
  state = 'cut'; $('ccard').hidden = true; say(null);
  qShown = 'x'; $('qText').className = 'goal'; $('qText').textContent = kind === 'intro' ? 'Cerita bermula…' : 'Buku log hampir lengkap…'; $('qOpts').innerHTML = ''; $('qTag').textContent = ''; $('qFig').hidden = true; hudCerita();
  cut.kind = kind + (kind === 'intro' && diff === 't4' ? '4' : ''); var s = CUTS[cut.kind][0]; if (!s.walk) { cut.ready = true; say(s.text); }
}
function advanceCut() {
  if (!cut || !cut.ready) return;
  var steps = CUTS[cut.kind], s = steps[cut.step];
  sfx('pop');
  if (s.zoom) { say(null); cut = null; enterChapter(startAt, true, 220, 112); return; }
  if (cut.step >= steps.length - 1) { say(null); cut = null; endGame(true); return; }
  var nxt = steps[cut.step + 1];
  if (nxt.scene !== s.scene) takeSnap(W / 2, H / 2);
  cut.step++; cut.st = 0; cut.ready = true; say(nxt.text);
}
function advance() {
  if (trans && trans.t < trans.dur * 0.6) return;
  if (state === 'cut') advanceCut();
  else if (state === 'card') startPlay();
}

/* ---------- logika gerbang & item ---------- */
var LOG = []; function dbg(m) { if (UJI) LOG.push(chapter + ':' + m); }
function hitBlock(g, b) {
  if (state !== 'play' || b.used || g.solved) return;
  b.used = true; b.bump = 1; sfx('bump');
  var cx = b.x + b.w / 2, cy = b.y + b.h / 2;
  if (b.ok) {
    b.good = true; b.glow = 1; g.solved = true; qTotal++;
    var first = !g.blocks.some(function (o) { return o.wrong; });
    var gain = (first ? 20 : 10) + Math.min(streak, 4) * 3;
    if (first) { firstOk++; streak++; } else streak = 0;
    score += gain;
    rays(cx, cy, 14, CL, 12, 110); rays(cx, cy, 10, '#ffd76a', 7, 70);
    sparkles(cx, cy - 6, 14, 26); confetti(cx, cy, 22, [CL, LG, '#ffd76a', WATER, PAPER2]);
    sfxText(cx + 6, b.y - 14, 'TING!', CL, 28, -0.14); scoreText(cx, b.y - 36, '+' + gain, fgCol());
    if (streak >= 2) sfxText(cx, b.y - 52, 'berturut x' + streak, fgCol(), 18, 0.05);
    doShake(2.5); sfx('correct'); setTimeout(function () { sfx('open'); }, 260);
    mood = 'happy'; moodT = 1.6;
    world.enemies.forEach(function (e) { if (!e.dead && Math.abs(e.x - player.x) < W) { e.dead = 0.6; drops(e.x + 13, e.y + 8, 8, 110, world.D.musuhWarna); } });
    toast('Betul! ' + g.q.why, 'ok');
    hudUpdate();
    qShown = 'x'; setQ(null);
  } else {
    b.wrong = true; dbg('wrong'); hearts--; streak = 0; wrongs++;
    flash = 0.45; flashCol = INK; doShake(6); sfx('wrong');
    sfxText(cx + 4, b.y - 12, 'SPLAT!', fgCol(), 22, 0.1); drops(cx, cy, 14, 150, fgCol() === '#fff' ? '#c9473a' : INK);
    mood = 'hurt'; moodT = 0.9;
    toast(hearts > 0 ? 'Bukan "' + b.t + '". Ingat: ' + kunciSoalan(g.q) : 'Nyawa habis…', 'bad');
    refreshQ(); hudUpdate();
    if (hearts <= 0) { g.blocks.forEach(function (o) { if (o.ok) o.glow = 1; }); gameOverSoon(); }
  }
}
function gameOverSoon() { state = 'dying'; clearT = 1.6; player.vy = -260; player.onGround = false; }
function hurt(src) {
  if (player.inv > 0 || state !== 'play') return;
  hearts--; streak = 0; dbg('hurt ' + Math.round(player.x) + ' en ' + Math.round(src.x));
  player.inv = 1.6; player.stun = 0.3; mood = 'hurt'; moodT = 0.8;
  player.vx = (player.x + player.w / 2 < src.x + src.w / 2 ? -1 : 1) * 190; player.vy = -230; player.onGround = false;
  flash = 0.4; flashCol = INK; doShake(5); sfx('hurt');
  sfxText(player.x + 14, player.y - 10, 'AUW!', fgCol(), 20, -0.1);
  hudUpdate();
  if (hearts <= 0) gameOverSoon();
}
function collect(it) {
  it.got = true; world.got++; itemsTotal++; score += 2;
  var c = world.D.itemWarna;
  rays(it.x, it.y, 8, c, 7, 60); rings(it.x, it.y, 2, fgCol());
  emit({ kind: 'star', x: it.x, y: it.y, vx: 0, vy: -26, r: 6, rot: 0.4, col: c, life: 0, max: 0.55, g: 0 });
  sfxText(it.x, it.y - 12, 'ting!', c, 15, rf(-0.15, 0.15));
  scoreText(it.x + 12, it.y - 22, '+1 ' + BAB().itemShort, fgCol());
  sfx('ting'); hudUpdate();
  if (world.got === 1) toast(BAB().itemMsg, 'ok');
}
function chapterClear() {
  state = 'clear'; clearT = 2.2; mood = 'happy'; moodT = 2.2;
  eqLight(chapter + 1);
  sfx('clear'); sfxText(PORTAL_X - 20, GROUND - 92, 'HALAMAN SIAP!', fgCol(), 26, -0.06);
  confetti(PORTAL_X, GROUND - 44, 30, [CL, LG, '#ffd76a', WATER, PAPER2]); sparkles(PORTAL_X, GROUND - 44, 16, 30);
  toast(BAB().done, 'ok');
}

/* ---------- update ---------- */
function onGroundAt(px) { for (var i = 0; i < world.ground.length; i++) { var s = world.ground[i]; if (px + player.w - 7 > s.x0 && px + 7 < s.x1) return s; } return null; }
function update(dt) {
  time += dt;
  if (trans) { trans.t += dt; if (trans.t >= trans.dur) trans = null; }
  if (state === 'cut') {
    cut.t += dt; cut.st += dt;
    var s = CUTS[cut.kind][cut.step];
    if (s.walk && cut.walkX > 330) { cut.walkX = Math.max(330, cut.walkX - 70 * dt); if (cut.walkX <= 330 && !cut.ready) { cut.ready = true; say(s.text); sfx('land'); } }
    if (DEMO && cut.ready && cut.st > 1.2 && !trans) advanceCut();
    if (s.walk && cut.walkX > 330 && Math.floor(cut.t * 6) !== Math.floor((cut.t - dt) * 6)) tone(180 + (Math.floor(cut.t * 6) % 2) * 40, 0, 0.05, 'triangle', 0.025);
    return;
  }
  if (state === 'card') { cardT += dt; if (DEMO && cardT > 1 && !trans) startPlay(); }
  if (!world || (state === 'card' && semula)) return;
  if (moodT > 0) { moodT -= dt; if (moodT <= 0) mood = ''; }
  var p = player;
  if (state === 'play' || state === 'clear' || state === 'dying') {
    if (DEMO && state === 'play') demoThink();
    p.t += dt;
    p.blinkT -= dt; if (p.blinkT < -0.12) p.blinkT = 1.5 + Math.random() * 2.5;
    if (p.inv > 0) p.inv -= dt;
    if (p.stun > 0) p.stun -= dt;
    var ctrl = state === 'play' && p.stun <= 0;
    var dir = ctrl ? ((input.right ? 1 : 0) - (input.left ? 1 : 0)) : 0;
    if (ctrl) { p.vx = approach(p.vx, dir * 132, (p.onGround ? 1500 : 900) * dt); if (dir) p.face = dir; }
    else if (state === 'clear') { p.vx = approach(p.vx, 0, 600 * dt); if (p.onGround) { p.vy = -250; p.onGround = false; p.sq = -0.2; } }
    else if (p.stun <= 0) p.vx = approach(p.vx, 0, 600 * dt);
    if (input.jumpPressed) { p.jumpBuf = 0.12; input.jumpPressed = false; }
    p.jumpBuf -= dt;
    p.coyote = p.onGround ? 0.1 : p.coyote - dt;
    if (ctrl && p.jumpBuf > 0 && p.coyote > 0) { p.vy = -430; p.onGround = false; p.coyote = 0; p.jumpBuf = 0; p.jumping = true; p.sq = -0.28; rings(p.x + 15, p.y + p.h, 2, fgCol()); sfx('jump'); }
    if (!input.jump && p.jumping && p.vy < -150) { p.vy = -150; p.jumping = false; }
    p.vy = Math.min(p.vy + 1100 * dt, 720);
    p.sq = approach(p.sq, 0, 2.2 * dt);

    if (state !== 'dying') {
      var prevX = p.x;
      p.x += p.vx * dt;
      if (p.x < 0) { p.x = 0; p.vx = 0; }
      if (p.x > LEN - p.w) { p.x = LEN - p.w; p.vx = 0; }
      world.gates.forEach(function (g) { if (g.openT < 0.5 && p.x + p.w > g.wallX && prevX + p.w <= g.wallX + 2) { p.x = g.wallX - p.w; p.vx = 0; } });
      world.gates.forEach(function (g) { g.blocks.forEach(function (b) { if (ov(p, b)) { if (p.vx > 0 || p.x < prevX) p.x = b.x - p.w; else p.x = b.x + b.w; p.vx = 0; } }); });
      /* jatuh ke celah: tetap di antara dinding celah */
      if (p.y + p.h > GROUND + 3) { for (var gi = 0; gi < world.ground.length; gi++) { var sg = world.ground[gi]; if (p.x + p.w > sg.x0 && p.x < sg.x1) { if (prevX + p.w <= sg.x0 + 1) p.x = sg.x0 - p.w; else if (prevX >= sg.x1 - 1) p.x = sg.x1; } } }
    }
    var wasAir = !p.onGround, fall = p.vy, prevB = p.y + p.h;
    p.y += p.vy * dt;
    p.onGround = false;
    if (state !== 'dying') {
      var seg = onGroundAt(p.x);
      if (seg && p.y + p.h >= GROUND && prevB <= GROUND + 4) { p.y = GROUND - p.h; if (p.vy > 0) { p.vy = 0; p.onGround = true; } if (p.x > seg.x0 + 6 && p.x + p.w < seg.x1 - 6) p.lastSafe = p.x; }
      world.plats.forEach(function (pl) { if (p.vy >= 0 && prevB <= pl.y + 1 && p.y + p.h >= pl.y && p.x + p.w - 5 > pl.x && p.x + 5 < pl.x + pl.w) { p.y = pl.y - p.h; p.vy = 0; p.onGround = true; } });
      world.gates.forEach(function (g) { g.blocks.forEach(function (b) { if (ov(p, b)) { if (p.vy < 0) { p.y = b.y + b.h; p.vy = 40; hitBlock(g, b); } else if (p.vy > 0) { p.y = b.y - p.h; p.vy = 0; p.onGround = true; } } }); });
      if (p.onGround) { p.jumping = false; if (wasAir && fall > 220) { p.sq = 0.22; rings(p.x + 15, p.y + p.h, 3, fgCol()); sfx('land'); } }
      if (p.y > H + 30 && state === 'play') {
        hearts--; streak = 0; sfx('hurt'); dbg('fall ' + Math.round(p.x)); flash = 0.4; doShake(4); mood = 'hurt'; moodT = 0.8;
        toast(hearts > 0 ? 'Alamak, terjatuh! Lompat lebih jauh, ya.' : 'Nyawa habis…', 'bad'); hudUpdate();
        if (hearts <= 0) { gameOverSoon(); }
        else { var rs = onGroundAt(p.lastSafe); p.x = rs ? Math.max(rs.x0 + 8, p.lastSafe - 50) : p.lastSafe; p.y = GROUND - p.h - 40; p.vx = 0; p.vy = 0; p.inv = 1.6; sfxText(p.x + 15, p.y - 8, 'hup!', fgCol(), 18); }
      }
    }
    /* gerbang aktif → soal di atas arena */
    if (state === 'play') {
      var ag = null;
      world.gates.forEach(function (g) { if (!ag && !g.solved && p.x > g.x - 110 && p.x < g.wallX + 10) ag = g; });
      if (ag !== activeGate) { activeGate = ag; setQ(ag); if (ag && !ag.shown) { ag.shown = true; sfx('pop'); } }
      if (allSolved() && p.x + p.w / 2 > PORTAL_X - 8) chapterClear();
    }
  }
  if (state === 'clear') { clearT -= dt; if (clearT <= 0) { var sx = PORTAL_X - cam, sy = GROUND - 44; if (chapter < NB - 1) enterChapter(chapter + 1, true, sx, sy); else { takeSnap(sx, sy); startCut('outro'); musicStart(0); mus.key = 0; } } }
  if (state === 'dying') { clearT -= dt; if (clearT <= 0) endGame(false); }

  /* kamera */
  var tc = clamp(p.x + p.w / 2 - W * 0.4, 0, LEN - W);
  cam += (tc - cam) * Math.min(1, dt * 6);

  world.enemies.forEach(function (en) {
    en.t += dt;
    if (en.dead > 0) { en.dead -= dt; return; }
    if (en.dead < 0) return;
    en.x += en.dir * en.sp * dt;
    if (en.x < en.a) { en.x = en.a; en.dir = 1; }
    if (en.x > en.b - en.w) { en.x = en.b - en.w; en.dir = -1; }
    if (state === 'play' && ov(p, en)) {
      if (p.vy > 40 && (p.y + p.h - en.y) < 14) {
        en.dead = 0.45; p.vy = -300; p.jumping = false; p.sq = -0.2; score += 5; hitstop = 0.06; doShake(2);
        drops(en.x + 13, en.y + 8, 12, 150, world.D.musuhWarna); rays(en.x + 13, en.y + 6, 8, fgCol(), 8, 80);
        sfxText(en.x + 13, en.y - 10, 'PLOK!', CL, 20, -0.1); scoreText(en.x + 13, en.y - 28, '+5', fgCol()); sfx('stomp'); hudUpdate();
      } else hurt(en);
    }
  });
  world.enemies.forEach(function (en) { if (en.dead > 0 && en.dead - dt <= 0) en.dead = -1; });
  world.items.forEach(function (it) { it.t += dt; if (!it.got && state === 'play' && ov(p, { x: it.x - 7, y: it.y - 7, w: 14, h: 14 })) collect(it); });
  world.gates.forEach(function (g) {
    if (g.solved && g.openT < 1) g.openT = Math.min(1, g.openT + dt * 1.3);
    g.blocks.forEach(function (b) { if (b.bump > 0) b.bump = Math.max(0, b.bump - dt * 6); if (b.pop < 1) b.pop = Math.min(1, b.pop + dt * 4); });
  });
  amb.forEach(function (a) {
    a.x += world.D.angin[0] * a.v * dt + Math.cos(a.ph + time * 0.5) * 5 * dt; a.y += world.D.angin[1] * a.v * dt + Math.sin(a.ph + time * 0.6) * 5 * dt;
    if (a.x > W + 20) a.x = -20; if (a.x < -20) a.x = W + 20; if (a.y > GROUND) { a.y = -10; a.x = rf(-60, W * 0.7); } if (a.y < -12) { a.y = GROUND - 10; a.x = rf(0, W); }
  });
  if (shake > 0) shake = Math.max(0, shake - 22 * dt);
  if (flash > 0) flash -= dt * 1.8;
  for (var k = parts.length - 1; k >= 0; k--) {
    var q = parts[k]; q.life += dt;
    if (q.kind === 'ring') q.r += q.grow * dt;
    else if (q.kind === 'ray') q.d += q.sp * dt;
    else { q.vy += (q.g || 0) * dt; q.x += q.vx * dt; q.y += q.vy * dt; if (q.vr) q.rot += q.vr * dt; }
    if (q.life > q.max) parts.splice(k, 1);
  }
  for (var m = texts.length - 1; m >= 0; m--) { texts[m].t += dt; if (texts[m].t > 1.2) texts.splice(m, 1); }
}

/* ---------- AI demo: jalan ke kanan, lompati celah & musuh, sundul jawaban benar ---------- */
function demoThink() {
  var p = player, g = null, dir = 1, aim = false;
  input.left = input.right = false;
  world.gates.forEach(function (gg) { if (!g && !gg.solved && gg.wallX > p.x) g = gg; });
  if (g && p.x > g.x - 24) {
    if (demoMiss[g.x] === undefined) demoMiss[g.x] = Math.random() < 0.22;
    if (demoMiss[g.x] && g.blocks.some(function (b) { return b.wrong; })) demoMiss[g.x] = false;
    var target = null;
    g.blocks.forEach(function (b) { if (!b.used && (demoMiss[g.x] ? !b.ok : b.ok) && !target) target = b; });
    if (!target) g.blocks.forEach(function (b) { if (b.ok) target = b; });
    var dx = target.x + target.w / 2 - p.w / 2 - p.x;
    if (!p.onGround) dir = 0;
    else if (Math.abs(dx) > 3) dir = dx > 0 ? 1 : -1;
    else { dir = 0; aim = true; }
  }
  if (dir > 0) input.right = true; else if (dir < 0) input.left = true;
  var onFloor = p.onGround && p.y + p.h >= GROUND - 1;
  if (p.onGround && !onFloor && dir > 0) world.plats.forEach(function (pl) { if (Math.abs(pl.y - (p.y + p.h)) < 2 && p.x + 5 < pl.x + pl.w && pl.x + pl.w - (p.x + p.w) < 8) { input.jumpPressed = true; input.jump = true; } });
  if (onFloor) {
    var jump = aim, seg = onGroundAt(p.x);
    if (seg && dir > 0 && seg.x1 < LEN - 2 && seg.x1 - (p.x + p.w) < 20) jump = true;
    if (seg && dir < 0 && seg.x0 > 2 && p.x - seg.x0 < 14) jump = true;
    world.enemies.forEach(function (en) { if (!en.dead && Math.abs((en.x + en.w / 2) - (p.x + p.w / 2)) < 46 && (dir === 0 || (en.x - p.x) * dir > -10)) jump = true; });
    if (jump) { input.jumpPressed = true; input.jump = true; }
  }
  if (p.vy > 0) input.jump = false;
}
/* ---------- melukis dunia ---------- */
function drawWall(g) {
  var x = g.wallX, o = ease(g.openT);
  if (o >= 1) return;
  [-1, 1].forEach(function (side) {
    ctx.save(); ctx.globalAlpha = 1 - o;
    ctx.beginPath(); if (side < 0) ctx.rect(x - 34, -20, 42, GROUND + 22); else ctx.rect(x + 8, -20, 44, GROUND + 22); ctx.clip();
    ctx.translate(side * o * 30, 0);
    world.D.dinding(x, o);
    ctx.restore();
  });
  if (o < 0.2) {
    var ly = GROUND - 62 + Math.sin(time * 3) * 2;
    inkCircle(x + 8, ly, 10, 7, 0.5, 1.5, INK, PAPER2);
    ctx.fillStyle = CL; ctx.font = '700 17px Caveat, cursive'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('?', x + 8, ly + 1);
  }
}
function drawBlock(b) {
  var e = b.pop < 1 ? eOut(b.pop) : 1, off = -Math.sin(b.bump * Math.PI) * 7;
  var x = b.x, y = b.y + off, cx = x + b.w / 2, cy = y + b.h / 2, u = b.u;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(e, e); ctx.rotate(Math.sin(b.bump * 6) * 0.08); ctx.translate(-cx, -cy);
  if (b.glow > 0) { star4(cx, cy, 26 + Math.sin(time * 12) * 3, time * 1.4, '#ffd76a', 1.6); star4(cx, cy, 20, -time * 1.1, CL, 1.1); }
  ctx.save(); ctx.globalAlpha = 0.3; ctx.fillStyle = '#000'; ctx.fillRect(x + 3, y + 3, b.w, b.h); ctx.restore();
  wobRect(x, y, b.w, b.h, u, 0.5);
  ctx.fillStyle = b.good ? CL : b.wrong ? '#d8d2c6' : PAPER2; ctx.fill();
  if (b.wrong) { ctx.save(); ctx.clip(); ctx.strokeStyle = INK; ctx.globalAlpha = 0.45; ctx.lineWidth = 0.8; ctx.beginPath(); for (var d = -b.h; d < b.w; d += 4) { ctx.moveTo(x + d, y + b.h); ctx.lineTo(x + d + b.h, y); } ctx.stroke(); ctx.restore(); }
  wobRect(x, y, b.w, b.h, u, 0.5); stroke(1.8, INK);
  if (!b.good && !b.wrong) inkLine(x + 2, y - 1, x + 12, y - 1, u + 8, 0.3, 3, CL);
  ctx.fillStyle = b.good ? CL_D : INK; ctx.beginPath(); ctx.arc(x + 1, y + 1, 5.2, 0, 6.3); ctx.fill();
  ctx.fillStyle = PAPER2; ctx.font = '700 6.5px "IBM Plex Mono", monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(b.label, x + 1, y + 1.4);
  ctx.font = '700 10px Geist, system-ui, sans-serif';
  ctx.fillStyle = b.good ? '#fff' : b.wrong ? 'rgba(46,38,32,0.5)' : INK;
  var lh = 11, y0 = cy - (b.lines.length - 1) * lh / 2 + 0.5;
  b.lines.forEach(function (l, k) { ctx.fillText(l, cx, y0 + k * lh); });
  if (b.wrong) { inkLine(x + 6, y + 5, x + b.w - 6, y + b.h - 5, u + 11, 0.8, 2, INK); inkLine(x + b.w - 6, y + 5, x + 6, y + b.h - 5, u + 12, 0.8, 2, INK); }
  ctx.restore();
}
function drawEnemy(e) {
  if (e.dead < 0) return;
  var jenis = world.D.musuh, dead = e.dead > 0, cx = e.x + 13, by = e.y + 22;
  var sqY = dead ? 0.4 : 1 + Math.sin(e.t * 8) * 0.06, sqX = dead ? 1.35 : 1 - Math.sin(e.t * 8) * 0.04;
  ctx.save(); if (dead) ctx.globalAlpha = Math.max(0, e.dead / 0.5);
  ctx.translate(cx, by); ctx.scale(sqX, sqY); ctx.translate(-cx, -by);
  var col = world.D.musuhWarna, ed = e.dir > 0 ? 1.3 : -1.3, ey = by - 11;
  if (jenis === 'dakwat') {
    /* tompok dakwat: badan menitis dengan ekor titisan */
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(cx - 13, by);
    for (var q = 0; q <= 12; q++) { var qa = Math.PI + q / 12 * Math.PI, qr = 12 + Math.sin(q * 2.3 + e.t * 5) * 1.6; ctx.lineTo(cx + Math.cos(qa) * qr, by - 5 + Math.sin(qa) * qr * 1.15); }
    ctx.lineTo(cx + 13, by); ctx.closePath(); ctx.fill(); stroke(1.3, INK);
    for (q = 0; q < 3; q++) { ctx.beginPath(); ctx.arc(cx - ed * (12 + q * 5), by - 1.4, 2.2 - q * 0.5, 0, 6.3); ctx.fill(); }
    ctx.save(); ctx.globalAlpha = 0.35; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(cx - 5, by - 15, 3, 1.4, -0.5, 0, 6.3); ctx.fill(); ctx.restore();
  } else if (jenis === 'ikan') {
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(cx - ed * 9, by - 10); ctx.lineTo(cx - ed * 15, by - 17 + Math.sin(e.t * 14) * 2); ctx.lineTo(cx - ed * 15, by - 4 + Math.sin(e.t * 14) * 2); ctx.closePath(); ctx.fill(); stroke(1.2, INK);
    ctx.beginPath(); for (q = 0; q < 14; q++) { qa = q / 14 * 6.2832; ctx.moveTo(cx + Math.cos(qa) * 9.5, by - 10 + Math.sin(qa) * 9); ctx.lineTo(cx + Math.cos(qa) * 13.5, by - 10 + Math.sin(qa) * 12.5); } stroke(1.3, INK);
    ctx.beginPath(); ctx.arc(cx, by - 10, 10, 0, 6.3); ctx.fill(); stroke(1.4, INK);
    ctx.save(); ctx.clip(); ctx.fillStyle = '#fbeecb'; ctx.fillRect(cx - 12, by - 6, 24, 8); scratch(cx - 11, by - 20, 22, 12, 16, '#8a4a16', 0.5, -1, 3); ctx.restore();
  } else if (jenis === 'kutu') {
    ctx.strokeStyle = INK; ctx.lineWidth = 1; ctx.beginPath(); for (var l = 0; l < 3; l++) { var lx = cx - 7 + l * 7, sw = Math.sin(e.t * 16 + l) * 2; ctx.moveTo(lx, by - 4); ctx.lineTo(lx - 3 + sw, by); ctx.moveTo(lx + 1, by - 4); ctx.lineTo(lx + 4 - sw, by); } ctx.stroke();
    ctx.beginPath(); ctx.ellipse(cx, by - 9, 13, 8.5, 0, 0, 6.3); ctx.fillStyle = '#7c9a3a'; ctx.fill(); stroke(1.4, INK);
    ctx.save(); ctx.clip(); scratch(cx - 13, by - 18, 26, 18, 18, '#3e5a1c', 0.6, -1, 3); ctx.restore();
    ctx.strokeStyle = INK; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(cx + ed * 6, by - 16); ctx.quadraticCurveTo(cx + ed * 9, by - 22, cx + ed * 13, by - 21); ctx.stroke();
    ey = by - 11;
  } else if (jenis === 'awan') {
    ctx.fillStyle = col; ctx.beginPath(); ctx.arc(cx - 7, by - 7, 7, 0, 6.3); ctx.arc(cx + 7, by - 7, 7, 0, 6.3); ctx.arc(cx, by - 13, 9, 0, 6.3); ctx.fill();
    ctx.lineWidth = 1.3; ctx.strokeStyle = INK; ctx.beginPath(); ctx.arc(cx - 7, by - 7, 7, 1.6, 4.4); ctx.stroke(); ctx.beginPath(); ctx.arc(cx, by - 13, 9, 3.6, 5.9); ctx.stroke(); ctx.beginPath(); ctx.arc(cx + 7, by - 7, 7, 4.9, 1.6); ctx.stroke(); ctx.beginPath(); ctx.moveTo(cx - 12, by - 1); ctx.lineTo(cx + 12, by - 1); ctx.stroke();
    ctx.save(); ctx.globalAlpha = 0.4; ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx - ed * 12, by - 14); ctx.quadraticCurveTo(cx - ed * 18, by - 20, cx - ed * 15, by - 26); ctx.stroke(); ctx.restore();
  } else {
    ctx.fillStyle = col; ctx.beginPath(); var n = 12;
    for (var s = 0; s <= n * 2; s++) { var a = s / (n * 2) * 6.2832 + e.t * 2, r = s % 2 ? 12 : 8.5; if (s) ctx.lineTo(cx + Math.cos(a) * r, by - 11 + Math.sin(a) * r); else ctx.moveTo(cx + Math.cos(a) * r, by - 11 + Math.sin(a) * r); }
    ctx.closePath(); ctx.fill(); stroke(1.3, '#1a0e0b');
  }
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(cx - 4.5, ey, 3.2, 0, 6.3); ctx.arc(cx + 4.5, ey, 3.2, 0, 6.3); ctx.fill();
  ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(cx - 4.5 + ed, ey + 0.6, 1.6, 0, 6.3); ctx.arc(cx + 4.5 + ed, ey + 0.6, 1.6, 0, 6.3); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(cx - 8, ey - 5); ctx.lineTo(cx - 2, ey - 3.2); ctx.moveTo(cx + 8, ey - 5); ctx.lineTo(cx + 2, ey - 3.2); ctx.stroke();
  ctx.restore();
}

function drawPortal() {
  var x = PORTAL_X, y = GROUND - 46, open = allSolved(), nx = chapter < NB - 1 ? DUNIA[chapter + 1] : null;
  ctx.save(); ctx.strokeStyle = '#7a4a2a'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x + 18, y + 24); ctx.lineTo(x + 30, GROUND); ctx.stroke(); ctx.lineWidth = 1.2; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore();
  drawLens(x, y, 28, function () {
    if (nx) ctx.drawImage(duniaKecil(nx), 60 + Math.sin(time * 0.4) * 30, 40, 200, 200, x - 30, y - 30, 60, 60);
    else { ctx.fillStyle = PAPER2; ctx.fillRect(x - 30, y - 30, 60, 60); }
    if (open) { ctx.save(); ctx.translate(x, y); ctx.rotate(time * 1.5); ctx.strokeStyle = '#fff6d8'; ctx.lineWidth = 1.4; ctx.globalAlpha = 0.75; ctx.beginPath(); for (var k = 0; k < 40; k++) { var a = k * 0.5, r = k * 0.7; if (k) ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); else ctx.moveTo(0, 0); } ctx.stroke(); ctx.restore(); }
    else { ctx.fillStyle = 'rgba(46,38,32,0.45)'; ctx.fillRect(x - 30, y - 30, 60, 60); }
  });
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  if (open) { var bob = Math.sin(time * 4) * 2; ctx.fillStyle = fgCol() === '#fff' ? '#ffd76a' : CL_D; ctx.font = '700 15px Caveat, cursive'; ctx.fillText('masuk halaman seterusnya', x - 6, y - 42 + bob); star4(x + 26, y - 28, 3 + Math.sin(time * 6), time, '#ffd76a', 1.2); }
  else { ctx.fillStyle = fgCol(); ctx.globalAlpha = 0.7; ctx.font = '500 6.5px "IBM Plex Mono", monospace'; ctx.fillText('TERKUNCI', x, y - 40); ctx.globalAlpha = 1; }
}
function drawWorld() {
  if (!world.bg || world.bgSC !== SC) { world.bg = lukisLatar(world.D, bgWidth(), SC); world.bgSC = SC; }
  var c = shake > 0 ? (Math.random() - 0.5) * shake : 0, d = shake > 0 ? (Math.random() - 0.5) * shake : 0;
  ctx.save(); ctx.translate(c, d);
  ctx.drawImage(world.bg, cam * PAR * SC, 0, W * SC, H * SC, -4, 0, W + 8, H);
  amb.forEach(function (a) { ctx.save(); world.D.udara(a); ctx.restore(); });
  ctx.translate(-Math.round(cam * 2) / 2, 0);
  var L = cam - 40, Rr = cam + W + 40;
  world.ground.forEach(function (s) { if (s.x1 > L && s.x0 < Rr) world.D.tanah(s); });
  world.plats.forEach(function (pl) { if (pl.x + pl.w > L && pl.x < Rr) world.D.pijak(pl); });
  world.items.forEach(function (it) { if (it.x > L && it.x < Rr) if (!it.got) { ctx.save(); world.D.item(it.x, it.y + Math.sin(it.t * 3) * 2.2, it); ctx.restore(); } });
  if (PORTAL_X > L && PORTAL_X < Rr + 40) drawPortal();
  world.gates.forEach(function (g) { if (g.wallX > L - 20 && g.x < Rr) { drawWall(g); g.blocks.forEach(drawBlock); } });
  world.enemies.forEach(function (e) { if (e.x > L && e.x < Rr) drawEnemy(e); });
  var p = player;
  if (!(p.inv > 0 && Math.floor(time * 20) % 2 === 0)) {
    ctx.save();
    if (state === 'dying') { ctx.translate(p.x + 15, p.y + 14); ctx.rotate(time * 10); ctx.translate(-(p.x + 15), -(p.y + 14)); }
    drawClawd(p.x + 15, p.y + p.h, { face: p.face, run: p.onGround && Math.abs(p.vx) > 20, air: !p.onGround, blink: p.blinkT < 0, sq: p.sq, t: p.t, mood: state === 'dying' ? 'hurt' : mood, noShadow: !p.onGround });
    ctx.restore();
  }
  parts.forEach(drawPart);
  texts.forEach(drawText);
  ctx.restore();
  /* label bab kecil */
  ctx.globalAlpha = 0.8; ctx.fillStyle = world.D.gelap ? '#f3ead2' : INK; ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.font = '500 6.5px "IBM Plex Mono", monospace';
  ctx.fillText('BAB ' + (world.i + 1) + ' · ' + BAB().dunia.toUpperCase(), 9, 8);
  ctx.globalAlpha = 1;
  /* bilah kemajuan */
  var pr = clamp(player.x / (PORTAL_X), 0, 1);
  ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(W - 92, 10, 80, 4);
  ctx.fillStyle = CL; ctx.fillRect(W - 92, 10, 80 * pr, 4);
  world.gates.forEach(function (g) { ctx.fillStyle = g.solved ? LG : PAPER2; ctx.beginPath(); ctx.arc(W - 92 + 80 * (g.wallX / PORTAL_X), 12, 3, 0, 6.3); ctx.fill(); ctx.lineWidth = 1; ctx.strokeStyle = INK; ctx.stroke(); });
}
function drawPart(q) {
  var k = 1 - q.life / q.max;
  ctx.globalAlpha = Math.max(0, Math.min(1, k * 1.5));
  if (q.kind === 'ring') { ctx.beginPath(); ctx.arc(q.x, q.y, q.r, 0, 6.3); stroke(1.2, q.col || INK); }
  else if (q.kind === 'ray') { var d0 = q.d, d1 = q.d + q.len * k; ctx.beginPath(); ctx.moveTo(q.x + Math.cos(q.ang) * d0, q.y + Math.sin(q.ang) * d0); ctx.lineTo(q.x + Math.cos(q.ang) * d1, q.y + Math.sin(q.ang) * d1); stroke(1.8, q.col); }
  else if (q.kind === 'star') star4(q.x, q.y, q.r * (0.6 + 0.4 * Math.sin(q.life * 14)), q.rot + q.life, q.col, 1.4);
  else if (q.kind === 'drop') { ctx.fillStyle = q.col; ctx.beginPath(); ctx.arc(q.x, q.y, q.r * (0.5 + 0.5 * k), 0, 6.3); ctx.fill(); }
  else if (q.kind === 'scrap') { ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.rot); ctx.fillStyle = q.col; ctx.fillRect(-3, -2, 6, 4); ctx.strokeStyle = INK; ctx.lineWidth = 0.7; ctx.strokeRect(-3, -2, 6, 4); ctx.restore(); }
  ctx.globalAlpha = 1;
}
function drawText(t) {
  var pop = Math.min(1, t.t * 7), sc = t.kind === 'sfx' ? (0.6 + 0.4 * pop + Math.sin(Math.min(1, t.t * 5) * Math.PI) * 0.25) : 1;
  ctx.save(); ctx.globalAlpha = Math.max(0, Math.min(1, (1.2 - t.t) * 2));
  ctx.translate(t.x, t.y - t.t * (t.kind === 'sfx' ? 14 : 22)); ctx.rotate(t.rot); ctx.scale(sc, sc);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  if (t.kind === 'sfx') { ctx.font = 'italic 700 ' + t.size + 'px Caveat, "Segoe Print", cursive'; ctx.lineWidth = 3; ctx.strokeStyle = world && world.D.gelap ? 'rgba(8,24,15,0.75)' : 'rgba(250,248,242,0.85)'; ctx.strokeText(t.txt, 0, 0); }
  else ctx.font = '500 ' + t.size + 'px "IBM Plex Mono", monospace';
  ctx.fillStyle = t.col; ctx.fillText(t.txt, 0, 0);
  ctx.restore();
}
function drawScene() {
  if (state === 'cut' && cut) drawCut();
  else if (world) drawWorld();
}
function render() {
  seed = REDUCE ? 0 : Math.floor(time * 7);
  ctx.setTransform(SC, 0, 0, SC, 0, 0);
  drawScene();
  if (trans) {
    var k = ease(trans.t / trans.dur), r = k * 560, z = 1 + k * 5;
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.arc(trans.fx, trans.fy, Math.max(0.1, r), 0, 6.3, true); ctx.clip('evenodd');
    ctx.translate(trans.fx, trans.fy); ctx.scale(z, z); ctx.translate(-trans.fx, -trans.fy);
    ctx.drawImage(snap, 0, 0, W, H);
    ctx.restore();
    if (r > 2) { ctx.beginPath(); ctx.arc(trans.fx, trans.fy, r, 0, 6.3); ctx.lineWidth = 5 + k * 10; ctx.strokeStyle = GOLD; ctx.stroke(); ctx.lineWidth = 1.5; ctx.strokeStyle = INK; ctx.beginPath(); ctx.arc(trans.fx, trans.fy, r + 3 + k * 5, 0, 6.3); ctx.stroke(); }
  }
  if (flash > 0) { ctx.globalAlpha = Math.min(0.22, flash * 0.4); ctx.fillStyle = flashCol; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
}

/* ---------- keputusan ---------- */
function rekod(d, v) { return store('kps-rekod-' + d, v); }
function endGame(won) {
  state = 'over'; musicStop(); say(null); $('ccard').hidden = true; $('toast').hidden = true;
  var penuh = startAt === 0, prev = parseInt(rekod(diff) || '0', 10) || 0, rec = won && penuh && score > prev;
  if (rec) rekod(diff, String(score));
  var lim = MODE.gate === 3 ? [2, 5] : [1, 3], stars = won ? (wrongs <= lim[0] ? 3 : wrongs <= lim[1] ? 2 : 1) : 0, sh = '';
  for (var i = 0; i < 3; i++) sh += '<span class="' + (i < stars ? '' : 'off') + '">★</span>';
  $('eStars').innerHTML = sh; $('eStars').setAttribute('aria-label', stars + ' daripada 3 bintang');
  $('eTag').textContent = 'Kemahiran Proses Sains · ' + MODE.nama;
  $('eh').textContent = won ? 'Buku log lengkap semula!' : 'Nyawa habis di Bab ' + (chapter + 1);
  $('eMsg').textContent = won ? (stars === 3 ? 'Cemerlang! Kamu berfikir seperti saintis sebenar.' : stars === 2 ? 'Hebat! Sedikit lagi untuk menjadi saintis cemerlang.' : 'Tahniah kerana habis! Baca nota dan main lagi untuk lebih banyak bintang.') : 'Tidak mengapa. Baca nota sekejap, kemudian cuba lagi bab ini dengan nyawa penuh.';
  $('eScore').textContent = score; $('eOk').textContent = firstOk + '/' + qTotal; $('eItems').textContent = itemsTotal;
  $('eRecap').innerHTML = '<b>Kemahiran dalam buku log:</b>' + MODE.bab.map(function (b, k) { return k < startAt || k > chapter ? '' : '<span><i>' + b.kod + '</i> ' + b.title + ': ' + b.kunci + '</span>'; }).join('');
  $('eBest').textContent = won && penuh ? (rec ? 'Rekod baharu!' : 'Rekod: ' + prev) : '';
  $('bRetry').hidden = won;
  sfx(won ? 'clear' : 'over');
  show('end'); refreshBest(); window.scrollTo(0, 0);
}
function retryChapter() {
  show('game'); audioInit(); musicStart(BAB().key);
  score = chStart.score; firstOk = chStart.firstOk; wrongs = chStart.wrongs; itemsTotal = chStart.items; qTotal = chStart.q;
  enterChapter(chapter, false);
}
function refreshBest() { ['t3', 't4'].forEach(function (d) { var v = rekod(d); $('b-' + d).textContent = v ? 'rekod ' + v : ''; }); }

/* ---------- halaman nota: 12 kemahiran, teks DSKP dan butang main terus ---------- */
var notaTahun = 't3';
function bukaHalamanNota(d) {
  notaTahun = d || notaTahun; var M = notaTahun === 't4' ? TAHUN4 : TAHUN3, D = notaTahun === 't4' ? DUNIA4 : DUNIA3, el = $('nSenarai');
  $('nT3').setAttribute('aria-pressed', notaTahun === 't3'); $('nT4').setAttribute('aria-pressed', notaTahun === 't4');
  $('nInfo').textContent = notaTahun === 't4' ? 'Tahun 4 mempelajari 1.1.1 hingga 1.1.12. Enam kemahiran asas dari Tahun 3 diulang di gerbang ketiga setiap bab.' : 'Tahun 3 memberi tumpuan kepada enam kemahiran proses sains asas, 1.1.1 hingga 1.1.6.';
  el.innerHTML = '';
  M.bab.forEach(function (b, i) {
    var c = document.createElement('article'); c.className = 'nkad';
    var k = document.createElement('canvas'); k.width = 480; k.height = 200; k.setAttribute('aria-hidden', 'true');
    k.getContext('2d').drawImage(duniaKecil(D[i]), 40, 70, 480, 200, 0, 0, 480, 200);
    c.appendChild(k);
    var t = document.createElement('div');
    t.innerHTML = '<span class="tag">DSKP ' + b.kod + ' · ' + b.dunia + '</span><h3>' + b.title + '</h3><p>' + b.maksud + '</p><p><b>Contoh:</b> ' + b.contoh + '</p><p class="note">' + b.kunci + '</p><details><summary>Teks standard DSKP</summary><p>' + b.dskp + '</p></details>';
    var m = document.createElement('button'); m.type = 'button'; m.textContent = 'Main bab ini'; m.addEventListener('click', function () { startGame(notaTahun, i); });
    t.appendChild(m); c.appendChild(t); el.appendChild(c);
  });
  show('nota'); state = 'menu'; window.scrollTo(0, 0);
}

/* ---------- ukuran kanvas tajam ---------- */
function fit() {
  var w = cv.clientWidth; if (!w) return;
  var dpr = Math.min(2, window.devicePixelRatio || 1), pw = Math.round(w * dpr);
  if (cv.width !== pw) { cv.width = pw; cv.height = Math.round(pw * 9 / 16); }
  SC = cv.width / W;
}
/* ---------- loop ---------- */
var last = performance.now(), acc = 0, STEP = 1 / 120;
function frame(now) {
  var dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (state === 'menu') { time += dt; if (!$('menu').hidden) drawMenuPreview(); }
  else if (!$('game').hidden ) {
    fit();
    if (hitstop > 0) hitstop -= dt;
    else { acc += dt; while (acc >= STEP) { update(STEP); acc -= STEP; } }
    render();
  } else time += dt;
  requestAnimationFrame(frame);
}

/* ---------- input ---------- */
function setKey(e, down) {
  var c = e.code, used = true;
  if (c === 'ArrowLeft' || c === 'KeyA') input.left = down;
  else if (c === 'ArrowRight' || c === 'KeyD') input.right = down;
  else if (c === 'Space' || c === 'ArrowUp' || c === 'KeyW') { if (down && (state === 'cut' || state === 'card')) { advance(); } else { if (down && !input.jump) input.jumpPressed = true; input.jump = down; } }
  else if (c === 'Enter') { if (down && (state === 'cut' || state === 'card')) { if (state === 'card' && document.activeElement === $('cGo')) { /* klik tombol menangani */ } else advance(); } else used = false; }
  else used = false;
  if (used && !$('game').hidden) e.preventDefault();
}
window.addEventListener('keydown', function (e) { if (DEMO) return; if (!e.repeat || e.code === 'ArrowLeft' || e.code === 'ArrowRight') setKey(e, true); else if (!$('game').hidden && (e.code === 'Space' || e.code.indexOf('Arrow') === 0)) e.preventDefault(); });
window.addEventListener('keyup', function (e) { if (!DEMO) setKey(e, false); });
function clearInput() { input.left = input.right = input.jump = false; input.jumpPressed = false; ['bL', 'bR', 'bJ'].forEach(function (i) { $(i).classList.remove('on'); }); }
window.addEventListener('blur', clearInput);
document.addEventListener('visibilitychange', function () { clearInput(); if (document.hidden) musicStop(); else if (state !== 'menu' && state !== 'over') musicStart(mus.key); });
function hold(id, on, off) {
  var el = $(id);
  el.addEventListener('pointerdown', function (e) { e.preventDefault(); audioInit(); if (state === 'cut' || state === 'card') { advance(); return; } try { el.setPointerCapture(e.pointerId); } catch (x) { /* abaikan */ } el.classList.add('on'); on(); });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (ev) { el.addEventListener(ev, function () { el.classList.remove('on'); off(); }); });
  el.addEventListener('contextmenu', function (e) { e.preventDefault(); });
}
hold('bL', function () { input.left = true; }, function () { input.left = false; });
hold('bR', function () { input.right = true; }, function () { input.right = false; });
hold('bJ', function () { input.jump = true; input.jumpPressed = true; }, function () { input.jump = false; });
$('stage').addEventListener('pointerdown', function (e) { if (e.target.closest('button')) return; if (state === 'cut') { audioInit(); advance(); } });
$('cGo').addEventListener('click', function () { audioInit(); startPlay(); });
document.querySelectorAll('.lv').forEach(function (b) { b.addEventListener('click', function () { startGame(b.getAttribute('data-d')); }); });
$('bAgain').addEventListener('click', function () { startGame(diff); });
$('bNotaMain').addEventListener('click', function () { this.blur(); bukaNota(); });
$('bNota').addEventListener('click', function () { bukaHalamanNota(); });
$('bNotaTamat').addEventListener('click', function () { bukaHalamanNota(diff); });
$('nT3').addEventListener('click', function () { bukaHalamanNota('t3'); });
$('nT4').addEventListener('click', function () { bukaHalamanNota('t4'); });
$('nBalik').addEventListener('click', function () { show('menu'); refreshBest(); });
$('bRetry').addEventListener('click', retryChapter);
$('bMenu').addEventListener('click', function () { state = 'menu'; musicStop(); clearInput(); show('menu'); refreshBest(); });
$('bQuit').addEventListener('click', function () { this.blur(); state = 'menu'; musicStop(); say(null); $('ccard').hidden = true; clearInput(); show('menu'); refreshBest(); });
$('bSnd').addEventListener('click', function () { this.blur(); muted = !muted; this.textContent = 'Bunyi: ' + (muted ? 'mati' : 'hidup'); if (muted) musicStop(); else { audioInit(); musicStart(mus.key); sfx('ting'); } });
window.addEventListener('resize', fit);


try { if (document.fonts && document.fonts.load) { document.fonts.load('700 10px Geist'); document.fonts.load('italic 700 22px Caveat'); document.fonts.load('500 8px "IBM Plex Mono"'); } } catch (e) { /* abaikan */ }
refreshBest(); lukisKadTahun();
/* alat ujian dalaman, hanya aktif dengan ?uji=1 */
if (UJI) {
  window.__uji = function () { return { state: state, x: Math.round(player.x), ch: chapter, hearts: hearts, score: score, ok: firstOk, q: qTotal, wrongs: wrongs, gates: world && world.gates.map(function (g) { return g.solved; }), log: LOG }; };
  window.__langkah = function (s) { var n = Math.round(s / STEP); for (var i = 0; i < n; i++) { if (state === 'menu' || state === 'over') break; update(STEP); } render(); return window.__uji(); };
  if (QS.get('lv')) startGame(QS.get('lv'), QS.has('bab') ? QS.get('bab') - 1 : null);
}
requestAnimationFrame(frame);

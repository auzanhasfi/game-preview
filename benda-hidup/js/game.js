(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var QS = new URLSearchParams(location.search);
  var PREVIEW = QS.get('preview') === '1', DEMO = PREVIEW || QS.get('demo') === '1';
  if (PREVIEW) document.body.classList.add('pv');
  var W = 480, H = 270, GROUND = 226, LEN = 1600;
  var cv = $('cv'), ctx = cv.getContext('2d'), SC = 2;
  var REDUCE = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- palet (diambil dari frame referensi) ---------- */
  var INK = '#2e2620', PAPER = '#efebe2', PAPER2 = '#faf8f2';
  var CL = '#d8714f', CL_D = '#b4553a', CL_H = '#a94c33';
  var LG = '#6fa83c', LG_D = '#4c8128', LG_L = '#9cc95a', LG_O = '#36561c', VEIN = '#dde8a6';
  var WATER = '#8cc8d6', WATER_D = '#4f9db3';
  var EP = '#e2eac6', EP_L = '#eef3dc', EP_LINE = '#b5c68a', EP_D = '#8fa363';
  var DK = '#173826', DK3 = '#11291b', MEM = '#57b44e', MEM_L = '#a5e09b', BEAD = '#a9dba0';
  var GOLD = '#e2a93b', SUN = '#f2a93b', CO_O = '#d9663f', CO_C = '#3b3434', GLU = '#f3e6c4';

  /* ---------- util ---------- */
  function ri(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function rf(a, b) { return a + Math.random() * (b - a); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function approach(v, t, d) { return v < t ? Math.min(v + d, t) : Math.max(v - d, t); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { t = clamp(t, 0, 1); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function eOut(t) { t = clamp(t, 0, 1); return 1 - Math.pow(1 - t, 3); }
  function ov(a, b) { return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y; }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  function rng(s) { return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }

  /* ---------- suara: efek + musik latar sintesis ---------- */
  var ac = null, muted = PREVIEW;
  function audioInit() {
    if (PREVIEW) return;
    if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ac = null; } }
    if (ac && ac.state === 'suspended') ac.resume();
  }
  function toneAt(f1, f2, t, dur, type, vol) {
    var o = ac.createOscillator(), g = ac.createGain();
    o.type = type || 'square';
    o.frequency.setValueAtTime(f1, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol || 0.06, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(ac.destination);
    o.start(t); o.stop(t + dur + 0.03);
  }
  function tone(f1, f2, dur, type, vol, delay) { if (!ac || muted) return; toneAt(f1, f2, ac.currentTime + (delay || 0), dur, type, vol); }
  var SFX = {
    jump: function () { tone(320, 640, 0.13, 'triangle', 0.08); },
    land: function () { tone(130, 80, 0.07, 'triangle', 0.07); },
    ting: function () { tone(1760, 0, 0.2, 'sine', 0.07); tone(2637, 0, 0.28, 'sine', 0.045, 0.05); },
    bump: function () { tone(170, 100, 0.1, 'triangle', 0.1); },
    correct: function () { [523, 659, 784, 1047, 1319].forEach(function (f, i) { tone(f, 0, 0.22, 'triangle', 0.08, i * 0.07); tone(f * 2, 0, 0.3, 'sine', 0.03, i * 0.07); }); },
    wrong: function () { tone(220, 90, 0.35, 'sawtooth', 0.05); },
    stomp: function () { tone(440, 70, 0.14, 'triangle', 0.1); },
    hurt: function () { tone(330, 80, 0.3, 'sawtooth', 0.05); },
    open: function () { [392, 523, 659].forEach(function (f, i) { tone(f, f * 1.01, 0.3, 'sine', 0.06, i * 0.09); }); },
    zoom: function () { tone(200, 1600, 0.9, 'sine', 0.05); tone(300, 2400, 0.9, 'triangle', 0.02, 0.05); },
    clear: function () { [523, 659, 784, 1047, 784, 1047, 1319, 1568].forEach(function (f, i) { tone(f, 0, 0.16, 'triangle', 0.075, i * 0.09); }); },
    over: function () { [392, 330, 262, 196].forEach(function (f, i) { tone(f, 0, 0.2, 'triangle', 0.08, i * 0.16); }); },
    pop: function () { tone(600, 900, 0.06, 'sine', 0.05); }
  };
  function sfx(n) { try { SFX[n](); } catch (e) { /* tanpa suara */ } }

  /* musik: arpeggio pentatonik lembut, kunci berganti per bab */
  var mus = { timer: null, next: 0, step: 0, key: 0 };
  var PROG = [[0, 4, 7, 12], [9, 12, 16, 21], [5, 9, 12, 17], [7, 11, 14, 19]];
  var ARP = [0, 1, 2, 3, 2, 1, 2, 1];
  function musTick() {
    if (!ac || muted) return;
    var spb = 60 / 104 / 2;
    while (mus.next < ac.currentTime + 0.2) {
      var st = mus.step, bar = Math.floor(st / 8) % 4, ch = PROG[bar], k = st % 8, base = 261.63 * Math.pow(2, mus.key / 12);
      var n = ch[ARP[k]];
      toneAt(base * Math.pow(2, n / 12), 0, mus.next, 0.22, 'triangle', 0.018);
      if (k % 4 === 0) toneAt(base / 2 * Math.pow(2, ch[0] / 12), 0, mus.next, 0.5, 'sine', 0.045);
      if (k === 6 && bar % 2) toneAt(base * 2 * Math.pow(2, ch[2] / 12), 0, mus.next, 0.3, 'sine', 0.012);
      mus.next += spb; mus.step++;
    }
  }
  function musicStart(key) {
    mus.key = key || 0;
    if (!ac || muted || mus.timer) return;
    mus.next = ac.currentTime + 0.08; mus.timer = setInterval(musTick, 50);
  }
  function musicStop() { if (mus.timer) { clearInterval(mus.timer); mus.timer = null; } }

  /* ---------- alat gambar tinta (garis bergetar 7 kali/detik) ---------- */
  var seed = 0;
  function hsh(n) { var s = Math.sin(n * 12.9898) * 43758.5453; return s - Math.floor(s); }
  function jt(i, u) { return hsh(i * 7.13 + u * 3.71 + seed * 5.17) - 0.5; }
  function trace(pts, close) { ctx.beginPath(); for (var i = 0; i < pts.length; i++) { if (i) ctx.lineTo(pts[i][0], pts[i][1]); else ctx.moveTo(pts[i][0], pts[i][1]); } if (close) ctx.closePath(); }
  function stroke(w, col) { ctx.lineWidth = w || 1.5; ctx.strokeStyle = col || INK; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); }
  function inkLine(x1, y1, x2, y2, u, amp, w, col) {
    var len = Math.hypot(x2 - x1, y2 - y1), n = Math.max(2, Math.round(len / 9)), pts = [];
    for (var i = 0; i <= n; i++) { var t = i / n, e = (i === 0 || i === n) ? 0.4 : 1; pts.push([x1 + (x2 - x1) * t + jt(i, u) * amp * e, y1 + (y2 - y1) * t + jt(i, u + 50) * amp * e]); }
    trace(pts); stroke(w, col);
  }
  function wobRect(x, y, w, h, u, amp) {
    var pts = [], i, n;
    function edge(ax, ay, bx, by, uu) { n = Math.max(2, Math.round(Math.hypot(bx - ax, by - ay) / 8)); for (i = 0; i < n; i++) { var t = i / n; pts.push([ax + (bx - ax) * t + jt(i, uu) * amp, ay + (by - ay) * t + jt(i, uu + 40) * amp]); } }
    edge(x, y, x + w, y, u); edge(x + w, y, x + w, y + h, u + 1); edge(x + w, y + h, x, y + h, u + 2); edge(x, y + h, x, y, u + 3);
    trace(pts, true);
  }
  function inkCircle(cx, cy, r, u, amp, lw, col, fill) {
    var n = Math.max(10, Math.round(r * 1.2)), pts = [];
    for (var i = 0; i <= n; i++) { var a = (i / n) * 6.2832 + u, rr = r + jt(i % n, u) * amp; pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); }
    trace(pts, true);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (lw) stroke(lw, col);
  }
  function scratch(x, y, w, h, n, col, alpha, ang, u) {
    /* goresan pendek bertekstur seperti ilustrasi referensi */
    ctx.save(); ctx.globalAlpha = alpha; ctx.strokeStyle = col; ctx.lineWidth = 0.7; ctx.lineCap = 'round';
    ctx.beginPath();
    for (var i = 0; i < n; i++) {
      var px = x + hsh(i * 3.1 + u) * w, py = y + hsh(i * 5.7 + u + 9) * h, l = 2.5 + hsh(i + u * 2) * 4.5, a = ang + (hsh(i * 1.3 + u) - 0.5) * 0.3;
      ctx.moveTo(px, py); ctx.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l);
    }
    ctx.stroke(); ctx.restore();
  }
  function star4(x, y, r, rot, col, lw) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.strokeStyle = col; ctx.lineWidth = lw || 1.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-r, 0); ctx.lineTo(r, 0); ctx.moveTo(0, -r); ctx.lineTo(0, r); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-r * 0.45, -r * 0.45); ctx.lineTo(r * 0.45, r * 0.45); ctx.moveTo(r * 0.45, -r * 0.45); ctx.lineTo(-r * 0.45, r * 0.45); ctx.stroke();
    ctx.restore();
  }
  function hexPath(cx, cy, r, rot) { ctx.beginPath(); for (var i = 0; i < 6; i++) { var a = rot + i * Math.PI / 3; if (i) ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); else ctx.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } ctx.closePath(); }
  function rrect(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }

  var grain = null;
  (function () {
    var c = document.createElement('canvas'); c.width = 128; c.height = 128;
    var g = c.getContext('2d'), d = g.createImageData(128, 128);
    for (var i = 0; i < d.data.length; i += 4) { var v = 80 + Math.random() * 80; d.data[i] = v; d.data[i + 1] = v - 6; d.data[i + 2] = v - 14; d.data[i + 3] = Math.random() < 0.55 ? 0 : 8 + Math.random() * 16; }
    g.putImageData(d, 0, 0); grain = c;
  })();
  function paperBg(tint) {
    ctx.fillStyle = PAPER; ctx.fillRect(0, 0, W, H);
    var vg = ctx.createRadialGradient(W / 2, H * 0.45, 30, W / 2, H / 2, W * 0.65);
    vg.addColorStop(0, 'rgba(255,253,246,0.7)'); vg.addColorStop(1, tint || 'rgba(214,204,186,0.55)');
    ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
    grainOver(1);
  }
  function grainOver(a) { if (!grain) return; ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = ctx.createPattern(grain, 'repeat'); ctx.fillRect(0, 0, W, H); ctx.restore(); }

  /* ---------- Clawd: kotak oranye, dua mata, lengan pendek, empat kaki ---------- */
  /* ---------- watak: kucing, arnab, robot, dinosaur, clawd ---------- */
  var WTK = {
    kucing: { nama: 'Oren', a: '#ef9c48', b: '#c9702a', c: '#fff1dc' },
    arnab: { nama: 'Putih', a: '#f4efe8', b: '#c9bfb2', c: '#f3b9b9' },
    robot: { nama: 'Bibo', a: '#86b4d8', b: '#4d7fa8', c: '#dff0f7' },
    dinosaur: { nama: 'Dino', a: '#86bb58', b: '#52873a', c: '#eef3c9' }
  };
  var watak = WTK[QS.get('watak')] ? QS.get('watak') : (WTK[store('bh-watak')] ? store('bh-watak') : 'kucing');
  function drawClawd(cx, fy, o) {
    var s = o.s || 1, sq = o.sq || 0, face = o.face || 1, t = o.t || 0, K = WTK[watak], A = K.a, B = K.b, k, i, hy = -20;
    ctx.save(); ctx.translate(cx, fy); ctx.scale(s * (1 + sq * 0.55) * face, s * (1 - sq));
    if (!o.noShadow) { ctx.save(); ctx.globalAlpha = 0.35; ctx.strokeStyle = INK; ctx.lineWidth = 0.7; ctx.beginPath(); for (k = -18; k < 18; k += 2.4) { ctx.moveTo(k, 2.2); ctx.lineTo(k + 2, 0.6); } ctx.stroke(); ctx.restore(); }
    var ph = o.run ? Math.sin(t * 20) : 0, wag = Math.sin(t * (o.run ? 14 : 4));
    function isi(c, lw) { ctx.fillStyle = c; ctx.fill(); stroke(lw || 1.4, INK); }
    /* ekor */
    if (watak === 'kucing') { ctx.beginPath(); ctx.moveTo(-11, -7); ctx.bezierCurveTo(-21, -5, -23, -15 - wag * 2, -17 - wag * 2, -22); stroke(5.6, INK); stroke(3.2, A); }
    else if (watak === 'arnab') { ctx.beginPath(); ctx.arc(-13, -7, 4.2, 0, 6.3); isi('#fff'); }
    else if (watak === 'dinosaur') { ctx.beginPath(); ctx.moveTo(-6, -13); ctx.quadraticCurveTo(-16, -9, -24, -4 - wag * 2); ctx.quadraticCurveTo(-14, -1, -5, -3); isi(A); }
    /* kaki */
    var lx = [-9.5, -4, 3, 8.5];
    for (i = 0; i < 4; i++) { var lift = o.air ? 2.5 : (o.run ? Math.max(0, (i % 2 ? ph : -ph)) * 3 : 0); rrect(lx[i] - 2, -7, 4.2, 7 - lift, 1.8); isi(watak === 'robot' ? B : A, 1.1); }
    /* badan */
    if (watak === 'robot') { rrect(-11, -14, 22, 10.5, 2.5); isi(A); ctx.fillStyle = '#f2c14e'; ctx.beginPath(); ctx.arc(5, -9, 1.7, 0, 6.3); ctx.fill(); ctx.fillStyle = '#d9663f'; ctx.beginPath(); ctx.arc(0, -9, 1.7, 0, 6.3); ctx.fill(); }
    else { ctx.beginPath(); ctx.ellipse(-1, -9, 12.5, 7.2, 0, 0, 6.3); isi(A); ctx.save(); ctx.clip(); ctx.fillStyle = K.c; ctx.beginPath(); ctx.ellipse(3, -4, 7, 4, 0, 0, 6.3); ctx.fill(); scratch(-14, -16, 26, 12, 16, B, 0.5, -0.9, 3); ctx.restore(); }
    if (watak === 'dinosaur') { for (i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-14 + i * 4, -13.5 - i * 1.6); ctx.lineTo(-13 + i * 4, -19 - i * 2.6); ctx.lineTo(-9 + i * 4, -15 - i * 2); isi('#f2a93b', 1); } }
    /* telinga */
    var tl = o.air ? 0.35 : o.run ? 0.12 * ph : wag * 0.03;
    if (watak === 'kucing') { [[-6.5, -1], [8, 1]].forEach(function (e) { ctx.beginPath(); ctx.moveTo(e[0] - 4, hy - 6); ctx.lineTo(e[0] + e[1] * 1.5, hy - 15); ctx.lineTo(e[0] + 4.5, hy - 6.5); isi(A); ctx.beginPath(); ctx.moveTo(e[0] - 1.6, hy - 7.5); ctx.lineTo(e[0] + e[1], hy - 12); ctx.lineTo(e[0] + 2, hy - 7.5); ctx.fillStyle = '#f3b9a6'; ctx.fill(); }); }
    else if (watak === 'arnab') { [-4, 5].forEach(function (x, j) { ctx.save(); ctx.translate(x, hy - 7); ctx.rotate((j ? 0.14 : -0.16) - tl); ctx.beginPath(); ctx.ellipse(0, -8, 3.3, 9.5, 0, 0, 6.3); isi(A); ctx.beginPath(); ctx.ellipse(0, -7.5, 1.4, 6.5, 0, 0, 6.3); ctx.fillStyle = K.c; ctx.fill(); ctx.restore(); }); }
    else if (watak === 'robot') { ctx.beginPath(); ctx.moveTo(1, hy - 9); ctx.lineTo(1 + wag, hy - 15); stroke(1.6, INK); ctx.beginPath(); ctx.arc(1 + wag, hy - 16.5, 2.6, 0, 6.3); isi(Math.sin(t * 6) > 0 ? '#f2c14e' : '#d9663f', 1.1); }
    /* kepala */
    if (watak === 'robot') { rrect(-12.5, hy - 9.5, 27, 18, 4); isi(A); rrect(-9, hy - 6.5, 21, 12, 3); isi('#1f3550', 1); }
    else if (watak === 'dinosaur') { ctx.beginPath(); ctx.moveTo(-9, hy + 5); ctx.bezierCurveTo(-13, hy - 9, 0, hy - 13, 8, hy - 7); ctx.bezierCurveTo(18, hy - 6, 20, hy + 6, 11, hy + 7.5); ctx.bezierCurveTo(2, hy + 9, -5, hy + 9, -9, hy + 5); isi(A); }
    else { ctx.beginPath(); ctx.ellipse(1, hy, 13, 10, 0, 0, 6.3); isi(A); }
    if (watak === 'kucing') { ctx.strokeStyle = B; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-2, hy - 9); ctx.lineTo(-1.6, hy - 5.5); ctx.moveTo(1.4, hy - 9.6); ctx.lineTo(1.4, hy - 5.2); ctx.moveTo(4.8, hy - 9); ctx.lineTo(4.4, hy - 5.5); ctx.stroke(); ctx.fillStyle = K.c; ctx.beginPath(); ctx.ellipse(3.2, hy + 4, 6, 4, 0, 0, 6.3); ctx.fill(); }
    /* muka */
    var e1 = -3.4, e2 = 8, ey = hy - 1, em = watak === 'robot' ? '#8ff0d2' : INK;
    ctx.fillStyle = em; ctx.strokeStyle = em; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
    if (o.mood === 'happy') { ctx.beginPath(); [e1, e2].forEach(function (x) { ctx.moveTo(x - 2.3, ey + 1); ctx.quadraticCurveTo(x, ey - 3.4, x + 2.3, ey + 1); }); ctx.stroke(); }
    else if (o.mood === 'hurt') { ctx.beginPath(); [e1, e2].forEach(function (x) { ctx.moveTo(x - 2, ey - 2); ctx.lineTo(x + 2, ey + 2); ctx.moveTo(x + 2, ey - 2); ctx.lineTo(x - 2, ey + 2); }); ctx.stroke(); }
    else if (o.blink) { ctx.fillRect(e1 - 1.8, ey, 3.6, 1.3); ctx.fillRect(e2 - 1.8, ey, 3.6, 1.3); }
    else { [e1, e2].forEach(function (x) { ctx.fillStyle = em; ctx.beginPath(); ctx.ellipse(x, ey, 1.9, 2.8, 0, 0, 6.3); ctx.fill(); if (watak !== 'robot') { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x + 0.6, ey - 1, 0.75, 0, 6.3); ctx.fill(); } }); }
    ctx.strokeStyle = em; ctx.lineWidth = 1.1; ctx.beginPath();
    if (watak === 'kucing' || watak === 'arnab') { ctx.fillStyle = '#d9663f'; ctx.fillRect(1.6, hy + 2.2, 2.4, 1.6); ctx.moveTo(0.6, hy + 5); ctx.quadraticCurveTo(2, hy + 6.4, 2.8, hy + 4.6); ctx.quadraticCurveTo(3.8, hy + 6.4, 5.2, hy + 5); }
    else { ctx.moveTo(1, hy + 3.4); ctx.quadraticCurveTo(3, hy + 5.4, 6, hy + 3.4); }
    ctx.stroke();
    if (watak === 'kucing') { ctx.strokeStyle = 'rgba(46,38,32,0.7)'; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.moveTo(-6, hy + 2.5); ctx.lineTo(-14, hy + 1.5); ctx.moveTo(-6, hy + 4.3); ctx.lineTo(-13.4, hy + 5.6); ctx.moveTo(11, hy + 2.5); ctx.lineTo(18, hy + 1.5); ctx.moveTo(11, hy + 4.3); ctx.lineTo(17.4, hy + 5.6); ctx.stroke(); }
    if (o.wave) { ctx.save(); ctx.translate(11, -11); ctx.rotate(-1 + Math.sin(t * 14) * 0.25); rrect(-1.5, -2.2, 10, 4.4, 2.2); isi(watak === 'robot' ? B : A, 1.1); ctx.restore(); }
    ctx.restore();
  }
  /* ---------- dunia: kampung, kebun, rimba, senja ---------- */
  var DUNIA = [
    { langit: ['#bfe0e8', '#eaf5ec'], bukit: ['#a9cfa0', '#86ba7a'], tanah: '#8cc25a', tanahL: '#c2e58f', tepi: '#3f6b22', bumi: '#a8743f', bumiD: '#7c5128' },
    { langit: ['#f7e3b0', '#fdf5dc'], bukit: ['#d8d890', '#b9c86e'], tanah: '#a8c653', tanahL: '#dcec9c', tepi: '#56701f', bumi: '#b67f49', bumiD: '#87572c' },
    { langit: ['#a5d3bd', '#d9eed5'], bukit: ['#7bb48d', '#5b9a72'], tanah: '#5fae68', tanahL: '#a6dfa0', tepi: '#22573a', bumi: '#7d5b3a', bumiD: '#593c22' },
    { langit: ['#f2b48c', '#fbe3bd'], bukit: ['#dd9a80', '#bf7f74'], tanah: '#c2b255', tanahL: '#ece09a', tepi: '#6d5a1d', bumi: '#a5684a', bumiD: '#774431' }
  ];
  function awan(x, y, s) { ctx.beginPath(); ctx.arc(x, y, 11 * s, 0, 6.3); ctx.arc(x + 13 * s, y - 5 * s, 13 * s, 0, 6.3); ctx.arc(x + 28 * s, y, 10 * s, 0, 6.3); ctx.rect(x, y, 28 * s, 10.5 * s); ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.fill(); }
  function bukitB(bw, y, amp, w, col, R) { ctx.beginPath(); ctx.moveTo(-20, H); ctx.lineTo(-20, y); for (var x = -20; x < bw + w; x += w) { var a = amp * (0.5 + R() * 0.7); ctx.bezierCurveTo(x + w * 0.3, y - a, x + w * 0.7, y - a, x + w, y); } ctx.lineTo(bw + w, H); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); stroke(1.2, 'rgba(46,38,32,0.35)'); }
  function pokokB(x, y, s, j, R) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    if (j === 0) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(4, -40, 14, -76); stroke(7, INK); stroke(4.6, '#b98a56'); for (var a = 0; a < 7; a++) { var g = -2.9 + a * 0.45; ctx.beginPath(); ctx.moveTo(14, -76); ctx.quadraticCurveTo(14 + Math.cos(g) * 20, -76 + Math.sin(g) * 22, 14 + Math.cos(g) * 36, -70 + Math.sin(g) * 14); stroke(6, LG_O); stroke(3.8, LG); } ctx.fillStyle = '#8a5a2a'; [[11, -72], [17, -71]].forEach(function (c) { ctx.beginPath(); ctx.arc(c[0], c[1], 3.6, 0, 6.3); ctx.fill(); stroke(1, INK); }); }
    else { rrect(-4.5, -44, 9, 46, 3); ctx.fillStyle = '#8f6238'; ctx.fill(); stroke(1.4, INK); var C = j === 1 ? '#7fb24a' : j === 2 ? '#3f8a58' : '#c98a4a'; ctx.beginPath(); ctx.arc(-14, -54, 17, 0, 6.3); ctx.arc(12, -56, 18, 0, 6.3); ctx.arc(-2, -72, 20, 0, 6.3); ctx.fillStyle = INK; ctx.fill(); [[-14, -54, 15.6], [12, -56, 16.6], [-2, -72, 18.6]].forEach(function (c) { ctx.beginPath(); ctx.arc(c[0], c[1], c[2], 0, 6.3); ctx.fillStyle = C; ctx.fill(); }); scratch(-28, -90, 56, 50, 60, 'rgba(40,60,20,0.8)', 0.4, -1.1, 4); if (j === 1) for (var f = 0; f < 6; f++) { ctx.beginPath(); ctx.arc(-18 + R() * 36, -74 + R() * 26, 3.4, 0, 6.3); ctx.fillStyle = '#e8743a'; ctx.fill(); stroke(1, INK); } if (j === 3) { ctx.beginPath(); ctx.ellipse(-2, -60, 13, 6, 0, 0, Math.PI); ctx.fillStyle = '#8a5a2a'; ctx.fill(); stroke(1.2, INK); [-7, -1, 5].forEach(function (q) { ctx.beginPath(); ctx.ellipse(q, -62, 3, 4, 0, 0, 6.3); ctx.fillStyle = '#fdf6e4'; ctx.fill(); stroke(1, INK); }); } }
    ctx.restore();
  }
  function rumahB(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); [-24, -8, 8, 24].forEach(function (p) { ctx.fillStyle = '#7c5128'; ctx.fillRect(p - 1.8, -14, 3.6, 15); }); wobRect(-32, -42, 64, 28, 3, 0.4); ctx.fillStyle = '#d9a766'; ctx.fill(); stroke(1.4, INK); ctx.fillStyle = '#7f5430'; ctx.fillRect(-7, -36, 14, 22); ctx.fillStyle = '#f7eccb'; ctx.fillRect(-26, -35, 12, 11); ctx.fillRect(14, -35, 12, 11); ctx.lineWidth = 1; ctx.strokeStyle = INK; ctx.strokeRect(-7, -36, 14, 22); ctx.strokeRect(-26, -35, 12, 11); ctx.strokeRect(14, -35, 12, 11); trace([[-40, -40], [-14, -66], [14, -66], [40, -40]], true); ctx.fillStyle = '#b4553a'; ctx.fill(); stroke(1.5, INK); ctx.restore(); }
  function buildBg(i) {
    var bw = bgWidth(), c = document.createElement('canvas'), D = DUNIA[i];
    c.width = Math.round(bw * SC); c.height = Math.round(H * SC);
    var saved = ctx, savedSeed = seed; ctx = c.getContext('2d'); seed = 0; ctx.setTransform(SC, 0, 0, SC, 0, 0);
    var R = rng(1234 + i * 77), x, k, g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, D.langit[0]); g.addColorStop(0.8, D.langit[1]); ctx.fillStyle = g; ctx.fillRect(0, 0, bw, H);
    for (x = 90; x < bw; x += 420) { inkCircle(x, 46, i === 3 ? 22 : 16, 1, 0.5, 1.3, '#c9781f', i === 3 ? '#f28a4a' : '#f7c65a'); }
    for (x = 20; x < bw; x += 110 + R() * 60) awan(x, 34 + R() * 50, 0.7 + R() * 0.5);
    bukitB(bw, 176, 60, 190, D.bukit[0], R); bukitB(bw, 204, 46, 130, D.bukit[1], R);
    if (i === 0) { for (k = 0; k < 5; k++) { ctx.beginPath(); ctx.moveTo(0, 210 + k * 7); ctx.lineTo(bw, 210 + k * 7); stroke(1, 'rgba(70,110,50,0.4)'); } for (x = 70; x < bw; x += 210 + R() * 50) { pokokB(x - 52, 222, 1, 0, R); rumahB(x, 224, 0.95); if (R() < 0.6) pokokB(x + 66, 222, 0.8, 1, R); } }
    else if (i === 1) { for (x = 30; x < bw; x += 78 + R() * 34) pokokB(x, 224, 0.95 + R() * 0.3, 1, R); ctx.strokeStyle = '#8f6238'; for (x = 0; x < bw; x += 22) { wobRect(x, 200, 7, 28, x, 0.3); ctx.fillStyle = '#d9b27a'; ctx.fill(); stroke(1, INK); } inkLine(0, 208, bw, 208, 4, 0.5, 3, '#b98a56'); }
    else if (i === 2) { for (x = 10; x < bw; x += 46 + R() * 26) { ctx.globalAlpha = 0.75; rrect(x, -10, 11 + R() * 8, H, 3); ctx.fillStyle = '#6f8f63'; ctx.fill(); stroke(1.1, 'rgba(34,60,40,0.7)'); ctx.globalAlpha = 1; } for (x = 40; x < bw; x += 120 + R() * 40) pokokB(x, 226, 1.25, 2, R); for (x = 0; x < bw; x += 90) { ctx.beginPath(); ctx.moveTo(x, -4); ctx.quadraticCurveTo(x + 45, 40 + R() * 26, x + 90, -4); stroke(3, '#2f6b45'); } }
    else { for (x = 50; x < bw; x += 130 + R() * 50) pokokB(x, 226, 1.25, 3, R); }
    ctx.globalAlpha = 0.45; ctx.fillStyle = ctx.createPattern(grain, 'repeat'); ctx.fillRect(0, 0, bw, H); ctx.globalAlpha = 1; ctx.fillStyle = 'rgba(250,248,242,0.16)'; ctx.fillRect(0, 0, bw, H);
    ctx = saved; seed = savedSeed; return c;
  }
  function drawGround(s) {
    var D = DUNIA[world.i], x0 = s.x0, x1 = s.x1, w = x1 - x0, u = Math.round(x0), x;
    ctx.fillStyle = D.bumi; ctx.fillRect(x0, GROUND + 6, w, H); scratch(x0, GROUND + 12, w, 40, Math.round(w / 3), D.bumiD, 0.7, -0.5, u);
    for (x = x0 + 16; x < x1 - 8; x += 46) { ctx.beginPath(); ctx.ellipse(x + jt(1, x) * 0 + 6, GROUND + 28 + hsh(x) * 8, 6, 4, 0, 0, 6.3); ctx.fillStyle = 'rgba(255,240,210,0.35)'; ctx.fill(); }
    inkLine(x0, GROUND, x0, H, u + 4, 0.5, 1.8, D.tepi); inkLine(x1, GROUND, x1, H, u + 5, 0.5, 1.8, D.tepi);
    wobRect(x0, GROUND, w, 11, u, 0.6); ctx.fillStyle = D.tanah; ctx.fill(); stroke(1.8, D.tepi); inkLine(x0 + 5, GROUND + 3, x1 - 5, GROUND + 3, u + 2, 0.4, 1.6, D.tanahL);
    ctx.beginPath(); for (x = x0 + 8; x < x1 - 6; x += 17) { var h = 3 + hsh(x) * 4, b = Math.sin(time * 2 + x) * 0.8; ctx.moveTo(x, GROUND); ctx.lineTo(x - 2 + b, GROUND - h); ctx.moveTo(x, GROUND); ctx.lineTo(x + 2.4 + b, GROUND - h * 0.8); } stroke(1.3, D.tepi);
  }
  function drawPlat(pl) {
    var D = DUNIA[world.i], x = pl.x, y = pl.y, w = pl.w, u = pl.u;
    ctx.save(); ctx.globalAlpha = 0.22; ctx.fillStyle = '#3a2a18'; rrect(x + 3, y + 5, w, 11, 5); ctx.fill(); ctx.restore();
    rrect(x, y, w, 12, 5.5); ctx.fillStyle = '#b98a56'; ctx.fill(); ctx.save(); ctx.clip(); scratch(x, y, w, 12, 14, '#7c5128', 0.7, 0, u); ctx.fillStyle = D.tanah; ctx.fillRect(x, y - 1, w, 4.5); ctx.restore(); rrect(x, y, w, 12, 5.5); stroke(1.6, INK);
    ctx.beginPath(); ctx.ellipse(x + w - 5, y + 7, 2.6, 3.6, 0, 0, 6.3); ctx.fillStyle = '#e6c48e'; ctx.fill(); stroke(1, INK);
  }
  function drawItem(it) {
    if (it.got) return;
    var i = world.i, x = it.x, y = it.y + Math.sin(it.t * 3) * 2.2;
    ctx.save(); ctx.globalAlpha = 0.45; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, 11, 0, 6.3); ctx.fill(); ctx.restore();
    if (i === 0) { ctx.beginPath(); ctx.moveTo(x, y - 9); ctx.bezierCurveTo(x + 2, y - 4, x + 7, y - 1, x + 7, y + 2.5); ctx.arc(x, y + 2.5, 7, 0, Math.PI); ctx.bezierCurveTo(x - 7, y - 1, x - 2, y - 4, x, y - 9); ctx.fillStyle = WATER; ctx.fill(); stroke(1.3, '#2f6f86'); ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.beginPath(); ctx.ellipse(x - 2.6, y + 1, 1.3, 2.4, 0.3, 0, 6.3); ctx.fill(); }
    else if (i === 1) { ctx.save(); ctx.translate(x, y); ctx.rotate(-0.3); ctx.beginPath(); ctx.ellipse(0, 0, 8.5, 6.4, 0, 0, 6.3); ctx.fillStyle = '#f4a63a'; ctx.fill(); stroke(1.3, INK); ctx.fillStyle = 'rgba(255,245,200,0.8)'; ctx.beginPath(); ctx.ellipse(-3, -2.4, 2.6, 1.2, -0.3, 0, 6.3); ctx.fill(); ctx.beginPath(); ctx.ellipse(8, -5.5, 5, 2.2, -0.5, 0, 6.3); ctx.fillStyle = LG; ctx.fill(); stroke(1, INK); ctx.restore(); }
    else if (i === 2) { ctx.beginPath(); ctx.arc(x, y, 7.6, 0, 6.3); ctx.fillStyle = 'rgba(214,240,250,0.9)'; ctx.fill(); stroke(1.2, '#4f8fa8'); ctx.beginPath(); ctx.arc(x - 1, y, 3.6, it.t * 3, it.t * 3 + 4.4); stroke(1.3, '#4f8fa8'); }
    else { ctx.beginPath(); ctx.ellipse(x, y, 6.2, 8.2, Math.sin(it.t * 3) * 0.15, 0, 6.3); ctx.fillStyle = '#fdf6e4'; ctx.fill(); stroke(1.3, INK); ctx.fillStyle = '#e39a6a'; [[-2, -2], [2, 1], [-1, 4]].forEach(function (d) { ctx.beginPath(); ctx.arc(x + d[0], y + d[1], 1.1, 0, 6.3); ctx.fill(); }); }
  }
  function drawAmbient() {
    var i = world.i;
    amb.forEach(function (a, n) {
      ctx.save(); ctx.translate(a.x, a.y);
      if (n % 3 === 0 && i < 3) { var f = Math.abs(Math.sin(time * 9 + a.ph)); ctx.fillStyle = ['#f2c14e', '#e8743a', '#fff'][n % 9 / 3 | 0]; ctx.globalAlpha = 0.9; ctx.beginPath(); ctx.ellipse(-3 * f - 0.6, 0, 3 * f + 0.6, 4, 0.4, 0, 6.3); ctx.ellipse(3 * f + 0.6, 0, 3 * f + 0.6, 4, -0.4, 0, 6.3); ctx.fill(); stroke(0.8, INK); }
      else { ctx.globalAlpha = 0.7; ctx.rotate(a.ph + time); ctx.scale(a.s, a.s); ctx.beginPath(); ctx.ellipse(0, 0, 4, 1.9, 0, 0, 6.3); ctx.fillStyle = ['#8cc25a', '#e2a93b', '#5fae68', '#e8743a'][i]; ctx.fill(); }
      ctx.restore();
    });
  }
  function drawWall(g) {
    var x = g.wallX, o = ease(g.openT); if (o >= 1) return;
    [-1, 0, 1].forEach(function (q) { ctx.save(); ctx.globalAlpha = 1 - o; ctx.translate(x + 8 + q * (9 + o * 30), GROUND); ctx.rotate(q * o * 0.5 + (q === 0 ? o * 0.1 : 0)); rrect(-4.4, -GROUND - 10, 8.8, GROUND + 10, 3); ctx.fillStyle = q ? '#a9c65a' : '#bcd66e'; ctx.fill(); stroke(1.5, LG_O); ctx.beginPath(); for (var y = -14 - (q + 1) * 9; y > -GROUND; y -= 36) { ctx.moveTo(-4.4, y); ctx.lineTo(4.4, y); } stroke(2, LG_O); ctx.restore(); });
    if (o < 0.2) { var ly = GROUND - 62 + Math.sin(time * 3) * 2; inkCircle(x + 8, ly, 10, 7, 0.5, 1.5, INK, PAPER2); ctx.fillStyle = CL; ctx.font = '700 17px Caveat, cursive'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('?', x + 8, ly + 1); }
  }
  function drawLens(x, y, r, inner) {
    ctx.save();
    ctx.beginPath(); ctx.arc(x, y, r, 0, 6.3); ctx.fillStyle = 'rgba(240,244,236,0.92)'; ctx.fill();
    if (inner) { ctx.save(); ctx.beginPath(); ctx.arc(x, y, r - 1, 0, 6.3); ctx.clip(); inner(); ctx.restore(); }
    ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(x, y, r * 0.72, 3.6, 4.4); ctx.stroke();
    inkCircle(x, y, r + 2, 4, 0.5, 0, null, null);
    ctx.lineWidth = 4.2; ctx.strokeStyle = GOLD; ctx.stroke();
    inkCircle(x, y, r + 4.4, 5, 0.5, 1.3, INK); inkCircle(x, y, r - 0.2, 6, 0.4, 1, '#8a5a1a');
    ctx.restore();
  }

  /* ---------- tanaman pot + matahari (adegan pembuka/penutup) ---------- */
  function leafPath(len, wid) {
    ctx.beginPath(); ctx.moveTo(0, 0);
    ctx.bezierCurveTo(len * 0.18, -wid * 1.15, len * 0.7, -wid * 0.95, len, 0);
    ctx.bezierCurveTo(len * 0.7, wid * 0.95, len * 0.18, wid * 1.15, 0, 0); ctx.closePath();
  }
  function drawLeaf(x, y, len, wid, ang, u, glow) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang + Math.sin(time * 1.3 + u) * 0.025);
    leafPath(len, wid); ctx.fillStyle = LG; ctx.fill();
    ctx.save(); ctx.clip();
    ctx.fillStyle = 'rgba(160,205,95,0.45)'; ctx.beginPath(); ctx.ellipse(len * 0.45, -wid * 0.4, len * 0.42, wid * 0.5, 0, 0, 6.3); ctx.fill();
    scratch(0, -wid, len, wid * 2, Math.round(len * 1.2), LG_D, 0.6, -1.2, u);
    scratch(0, -wid, len, wid * 2, Math.round(len * 0.5), '#c7e48e', 0.5, -1.2, u + 4);
    ctx.strokeStyle = VEIN; ctx.lineWidth = 0.9; ctx.beginPath();
    for (var i = 1; i < 7; i++) { var t = i / 7.2, mx = len * t, sp = wid * (1 - Math.abs(t - 0.45) * 0.9); ctx.moveTo(mx, 0); ctx.quadraticCurveTo(mx + len * 0.07, -sp * 0.4, mx + len * 0.12, -sp * 0.95); ctx.moveTo(mx, 0); ctx.quadraticCurveTo(mx + len * 0.07, sp * 0.4, mx + len * 0.12, sp * 0.95); }
    ctx.stroke();
    ctx.restore();
    ctx.strokeStyle = VEIN; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(len * 0.5, -wid * 0.08, len * 0.97, 0); ctx.stroke();
    leafPath(len, wid); stroke(1.4, LG_O);
    if (glow) { for (var s = 0; s < 3; s++) star4(len * (0.3 + s * 0.22), -wid * (0.3 - s * 0.25), 2 + Math.sin(time * 5 + s) * 0.8, 0.3, '#fff6c8', 1); }
    ctx.restore();
  }
  function drawSun(x, y, r) {
    ctx.save();
    for (var i = 0; i < 12; i++) { var a = i / 12 * 6.2832 + time * 0.15; inkLine(x + Math.cos(a) * (r + 5), y + Math.sin(a) * (r + 5), x + Math.cos(a) * (r + 10 + (i % 2) * 3), y + Math.sin(a) * (r + 10 + (i % 2) * 3), i + 40, 0.4, 1.2, '#e08a2c'); }
    inkCircle(x, y, r, 1, 0.6, 1.3, '#c9781f', SUN);
    ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, 6.3); ctx.clip();
    ctx.fillStyle = 'rgba(255,230,140,0.8)'; for (var d = 0; d < 26; d++) { ctx.beginPath(); ctx.arc(x - r + hsh(d) * r * 2, y - r + hsh(d + 7) * r * 2, 0.8, 0, 6.3); ctx.fill(); }
    ctx.restore(); ctx.restore();
  }
  function drawPlant(px, gy, o) {
    o = o || {};
    /* sinar matahari halus ke daun */
    if (o.beam) { ctx.save(); ctx.globalAlpha = 0.18 + Math.sin(time * 2) * 0.05; ctx.strokeStyle = '#f2b04a'; ctx.lineWidth = 0.8; ctx.beginPath(); for (var b = 0; b < 6; b++) { ctx.moveTo(62 + b * 3, 58 + b * 2); ctx.lineTo(px + 26 + b * 4, gy - 102 + b * 3); } ctx.stroke(); ctx.restore(); }
    /* batang */
    ctx.save(); ctx.strokeStyle = LG_O; ctx.lineWidth = 4.2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(px, gy - 26); ctx.bezierCurveTo(px + 2, gy - 70, px + 10, gy - 110, px + 6, gy - 172); ctx.stroke();
    ctx.strokeStyle = LG; ctx.lineWidth = 2.4; ctx.stroke(); ctx.restore();
    drawLeaf(px + 3, gy - 58, 44, 13, Math.PI + 0.35, 1);
    drawLeaf(px + 6, gy - 128, 42, 13, Math.PI + 0.55, 2);
    drawLeaf(px + 6, gy - 170, 34, 11, -1.35, 3);
    drawLeaf(px + 6, gy - 100, o.bigLen || 98, 30, -0.32, 4, o.glow);
    /* pot */
    var pts = [[px - 19, gy - 26], [px + 19, gy - 26], [px + 15, gy], [px - 15, gy]];
    trace(pts, true); ctx.fillStyle = '#c4613f'; ctx.fill();
    ctx.save(); ctx.clip(); scratch(px - 19, gy - 26, 38, 26, 40, '#8f3e26', 0.6, -0.9, 11); ctx.restore();
    trace(pts, true); stroke(1.5, INK);
    wobRect(px - 21, gy - 30, 42, 6, 9, 0.3); ctx.fillStyle = '#cf6b46'; ctx.fill(); stroke(1.4, INK);
  }

  /* ---------- isi pelajaran per bab ---------- */
  var CHAPTERS = [
   {
    "id": "air",
    "title": "Kampung Hidup",
    "key": 0,
    "item": "titisan air",
    "itemShort": "Air",
    "fact": "Ada benda yang hidup, ada yang tidak. Semua benda hidup perlukan air: haiwan minum air, pokok menyerap air.",
    "goal": "Kumpul titisan air dan buka 2 pagar buluh.",
    "done": "Benda hidup perlukan air!"
   },
   {
    "id": "makan",
    "title": "Kebun Makanan",
    "key": 2,
    "item": "makanan",
    "itemShort": "Makanan",
    "fact": "Benda hidup perlukan makanan untuk mendapat tenaga. Haiwan makan tumbuhan atau haiwan lain. Tumbuhan membuat makanannya sendiri.",
    "goal": "Kumpul buah dan jawab soalan tentang makanan.",
    "done": "Makanan memberi tenaga!"
   },
   {
    "id": "udara",
    "title": "Rimba Bernafas",
    "key": -3,
    "item": "gelembung udara",
    "itemShort": "Udara",
    "fact": "Benda hidup bernafas dan bergerak. Kita bernafas dengan hidung dan peparu, ikan pula dengan insang.",
    "goal": "Kumpul gelembung udara dan teruskan bergerak!",
    "done": "Benda hidup bernafas dan bergerak!"
   },
   {
    "id": "biak",
    "title": "Sarang Keluarga",
    "key": 5,
    "item": "telur",
    "itemShort": "Telur",
    "fact": "Benda hidup membesar dan membiak. Ada haiwan yang bertelur, ada yang melahirkan anak.",
    "goal": "Kumpul telur dan bantu keluarga haiwan!",
    "done": "Benda hidup membesar dan membiak!"
   }
  ];
  var BANK = {
   "mudah": [
    [
     {
      "q": "Yang manakah benda hidup?",
      "a": [
       "pokok",
       "batu",
       "kerusi"
      ],
      "why": "Pokok bernafas, membesar dan perlukan air."
     },
     {
      "q": "Yang manakah benda bukan hidup?",
      "a": [
       "batu",
       "ayam",
       "rumput"
      ],
      "why": "Batu tidak bernafas, tidak makan dan tidak membesar."
     },
     {
      "q": "Haiwan minum … untuk hidup.",
      "a": [
       "air",
       "pasir",
       "cat"
      ],
      "why": "Semua benda hidup perlukan air."
     },
     {
      "q": "Pokok akan layu jika tiada …",
      "a": [
       "air",
       "kasut",
       "buku"
      ],
      "why": "Pokok menyerap air melalui akar."
     }
    ],
    [
     {
      "q": "Kucing suka makan …",
      "a": [
       "ikan",
       "batu",
       "kertas"
      ],
      "why": "Kucing makan ikan untuk mendapat tenaga."
     },
     {
      "q": "Arnab makan …",
      "a": [
       "lobak",
       "besi",
       "batu"
      ],
      "why": "Arnab makan tumbuhan seperti lobak dan sayur."
     },
     {
      "q": "Benda hidup makan untuk dapat …",
      "a": [
       "tenaga",
       "warna",
       "bunyi"
      ],
      "why": "Makanan memberi tenaga untuk bergerak dan membesar."
     },
     {
      "q": "Haiwan yang makan rumput ialah …",
      "a": [
       "lembu",
       "harimau",
       "helang"
      ],
      "why": "Lembu makan rumput. Harimau dan helang makan haiwan lain."
     }
    ],
    [
     {
      "q": "Manusia bernafas menggunakan …",
      "a": [
       "hidung",
       "telinga",
       "mata"
      ],
      "why": "Udara masuk melalui hidung ke peparu."
     },
     {
      "q": "Ikan bernafas menggunakan …",
      "a": [
       "insang",
       "sirip",
       "ekor"
      ],
      "why": "Insang mengambil oksigen daripada air."
     },
     {
      "q": "Burung bergerak dengan cara …",
      "a": [
       "terbang",
       "berguling",
       "menggali"
      ],
      "why": "Kebanyakan burung terbang menggunakan sayap."
     },
     {
      "q": "Apabila bernafas, kita menyedut …",
      "a": [
       "udara",
       "air",
       "makanan"
      ],
      "why": "Udara mengandungi oksigen yang kita perlukan."
     }
    ],
    [
     {
      "q": "Anak kucing akan … menjadi kucing dewasa.",
      "a": [
       "membesar",
       "mengecil",
       "mencair"
      ],
      "why": "Semua benda hidup membesar."
     },
     {
      "q": "Ayam membiak dengan cara …",
      "a": [
       "bertelur",
       "beranak",
       "bertunas"
      ],
      "why": "Ayam bertelur, lalu telur menetas menjadi anak ayam."
     },
     {
      "q": "Kucing membiak dengan cara …",
      "a": [
       "beranak",
       "bertelur",
       "bertunas"
      ],
      "why": "Kucing melahirkan anak."
     },
     {
      "q": "Biji benih akan tumbuh menjadi …",
      "a": [
       "pokok",
       "batu",
       "awan"
      ],
      "why": "Biji benih bercambah lalu membesar menjadi pokok."
     }
    ]
   ],
   "sulit": [
    [
     {
      "q": "Benda hidup yang membuat makanan sendiri ialah …",
      "a": [
       "tumbuhan",
       "haiwan",
       "manusia"
      ],
      "why": "Tumbuhan membuat makanan melalui fotosintesis."
     },
     {
      "q": "Bahagian pokok yang menyerap air ialah …",
      "a": [
       "akar",
       "bunga",
       "buah"
      ],
      "why": "Akar menyerap air dari tanah."
     },
     {
      "q": "Yang manakah BUKAN ciri benda hidup?",
      "a": [
       "berkarat",
       "membiak",
       "bernafas"
      ],
      "why": "Berkarat berlaku pada besi, benda bukan hidup."
     }
    ],
    [
     {
      "q": "Haiwan yang makan tumbuhan sahaja ialah …",
      "a": [
       "herbivor",
       "karnivor",
       "omnivor"
      ],
      "why": "Contoh herbivor: lembu, arnab dan kambing."
     },
     {
      "q": "Haiwan yang makan haiwan lain sahaja ialah …",
      "a": [
       "karnivor",
       "herbivor",
       "omnivor"
      ],
      "why": "Contoh karnivor: harimau dan helang."
     },
     {
      "q": "Ayam makan jagung dan cacing. Ayam ialah …",
      "a": [
       "omnivor",
       "karnivor",
       "herbivor"
      ],
      "why": "Omnivor makan tumbuhan dan haiwan."
     }
    ],
    [
     {
      "q": "Belalang bernafas melalui …",
      "a": [
       "spirakel",
       "peparu",
       "insang"
      ],
      "why": "Spirakel ialah liang halus pada badan serangga."
     },
     {
      "q": "Paus bernafas menggunakan …",
      "a": [
       "peparu",
       "insang",
       "spirakel"
      ],
      "why": "Paus ialah mamalia, jadi ia naik ke permukaan untuk bernafas."
     },
     {
      "q": "Pucuk pokok bergerak ke arah …",
      "a": [
       "cahaya",
       "bunyi",
       "gelap"
      ],
      "why": "Tumbuhan juga bergerak balas, contohnya ke arah cahaya."
     }
    ],
    [
     {
      "q": "Kelawar membiak dengan cara …",
      "a": [
       "beranak",
       "bertelur",
       "bertunas"
      ],
      "why": "Kelawar ialah mamalia yang melahirkan anak."
     },
     {
      "q": "Penyu membiak dengan cara …",
      "a": [
       "bertelur",
       "beranak",
       "bertunas"
      ],
      "why": "Penyu bertelur di pantai."
     },
     {
      "q": "Pokok pisang membiak melalui …",
      "a": [
       "anak pokok",
       "telur",
       "spora"
      ],
      "why": "Anak pokok pisang tumbuh di sekeliling pokok induk."
     }
    ]
   ]
  };

  /* ---------- tata letak tiap bab: tanah [x0,x1], pijakan [x,y,w], musuh [a,b] ---------- */
  var LAYOUT = [
    { g: [[0, 330], [372, 700], [742, 1100], [1142, 1600]], p: [[140, 174, 60], [250, 150, 52], [470, 168, 64], [600, 142, 56]], e: [[420, 650]] },
    { g: [[0, 300], [344, 520], [564, 700], [742, 1100], [1144, 1600]], p: [[120, 172, 62], [300, 150, 58], [420, 170, 58], [596, 148, 62]], e: [[150, 250], [380, 480]] },
    { g: [[0, 262], [304, 462], [508, 700], [742, 1100], [1144, 1600]], p: [[110, 170, 56], [220, 142, 52], [380, 162, 60], [520, 150, 60], [636, 174, 52]], e: [[320, 430], [540, 650]] },
    { g: [[0, 282], [326, 482], [528, 700], [742, 1100], [1146, 1600]], p: [[130, 164, 58], [258, 136, 52], [400, 162, 58], [560, 144, 58]], e: [[140, 240], [350, 440], [560, 660]] }
  ];
  var GATE_X = [770, 1172], PORTAL_X = 1532;

  /* ---------- state ---------- */
  var state = 'menu', diff = 'mudah', time = 0, chapter = 0;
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

  function pickQs(ch) {
    var pool;
    if (diff === 'sedang') pool = [pick(BANK.mudah[ch]), pick(BANK.sulit[ch])];
    else pool = shuffle(BANK[diff][ch].slice()).slice(0, 2);
    if (diff === 'sedang' && pool[0].q === pool[1].q) pool[1] = BANK.mudah[ch][0];
    return pool;
  }
  function makeGate(x, q) {
    var opts = shuffle(q.a.map(function (t, k) { return { t: t, ok: k === 0 }; }));
    var ys = shuffle([110, 124, 138]);
    var blocks = opts.map(function (o, k) {
      var wr = wrapWords(o.t);
      return { x: x + k * 92 + (84 - wr.w) / 2, y: ys[k], w: wr.w, h: 30, label: 'ABC'.charAt(k), t: o.t, lines: wr.lines, ok: o.ok, used: false, good: false, wrong: false, bump: 0, pop: 0, glow: 0, u: ri(1, 80) };
    });
    return { x: x, q: q, blocks: blocks, wallX: x + 290, solved: false, openT: 0, shown: false };
  }

  function buildChapter(i) {
    var d = LAYOUT[i];
    world = { i: i, ground: d.g.map(function (s) { return { x0: s[0], x1: s[1] }; }),
      plats: d.p.map(function (p) { return { x: p[0], y: p[1], w: p[2], u: ri(1, 90) }; }),
      enemies: d.e.map(function (e) { return { a: e[0], b: e[1], x: rf(e[0], e[1] - 30), y: GROUND - 22, w: 26, h: 22, dir: Math.random() < 0.5 ? -1 : 1, sp: 26 + i * 4 + (diff === 'sulit' ? 6 : 0), dead: 0, t: rf(0, 3) }; }),
      items: [], got: 0, gates: [], bg: null, bgSC: 0 };
    world.plats.forEach(function (p) { world.items.push({ x: p.x + p.w / 2, y: p.y - 16, got: false, t: rf(0, 6) }); });
    for (var g = 0; g < world.ground.length - 1; g++) { var gx = (world.ground[g].x1 + world.ground[g + 1].x0) / 2; if (gx < 740) world.items.push({ x: gx, y: GROUND - 58, got: false, t: rf(0, 6) }); }
    var gk = world.ground.length - 2; world.items.push({ x: (world.ground[gk].x1 + world.ground[gk + 1].x0) / 2, y: GROUND - 58, got: false, t: 1 });
    world.items.push({ x: 1480, y: GROUND - 20, got: false, t: 2 });
    var qs = pickQs(i);
    world.gates = [makeGate(GATE_X[0], qs[0]), makeGate(GATE_X[1], qs[1])];
    makeAmbient(i);
    parts = []; texts = []; splats = [];
    activeGate = null; demoMiss = {};
    player.x = 40; player.y = GROUND - player.h; player.vx = 0; player.vy = 0; player.onGround = true; player.inv = 0; player.stun = 0; player.face = 1; player.lastSafe = 40;
    cam = 0;
  }
  function makeAmbient(i) {
    amb = [];
    var n = i === 0 ? 10 : 14;
    for (var k = 0; k < n; k++) amb.push({ x: rf(0, W), y: rf(10, GROUND - 20), v: rf(0.5, 1), ph: rf(0, 6), s: rf(0.7, 1.2) });
  }

  /* ---------- latar per bab (digambar sekali ke kanvas cadangan, parallax 0,5) ---------- */
  var PAR = 0.5;
  function bgWidth() { return Math.ceil(W + (LEN - W) * PAR) + 4; }
  function drawStoma(x, y, rot, s, open, alpha) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.globalAlpha = alpha === undefined ? 1 : alpha;
    ctx.beginPath(); ctx.ellipse(0, 0, 34, 20, 0, 0, 6.3); ctx.fillStyle = '#f2f6e2'; ctx.fill(); ctx.lineWidth = 1.4; ctx.strokeStyle = EP_LINE; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, 0, 27, 13, 0, 0, 6.3); ctx.fillStyle = LG; ctx.fill();
    ctx.save(); ctx.clip(); scratch(-27, -13, 54, 26, 40, LG_D, 0.6, -1.1, 21); ctx.fillStyle = 'rgba(40,80,25,0.5)'; for (var d = 0; d < 9; d++) { ctx.beginPath(); ctx.ellipse(-20 + d * 5, (d % 2 ? -8 : 8), 2, 1.2, 0, 0, 6.3); ctx.fill(); } ctx.restore();
    ctx.lineWidth = 1.5; ctx.strokeStyle = INK; ctx.beginPath(); ctx.ellipse(0, 0, 27, 13, 0, 0, 6.3); ctx.stroke();
    var oh = 1 + open * 6;
    ctx.beginPath(); ctx.ellipse(0, 0, 17, oh, 0, 0, 6.3); ctx.fillStyle = '#132a1c'; ctx.fill(); ctx.stroke();
    if (open > 0.3) { ctx.fillStyle = '#3c7a46'; for (var c = 0; c < 4; c++) { ctx.beginPath(); ctx.arc(-9 + c * 6, (c % 2 ? 1 : -1) * oh * 0.3, Math.min(2.4, oh * 0.4), 0, 6.3); ctx.fill(); } }
    ctx.beginPath(); ctx.moveTo(-27, 0); ctx.lineTo(-17, 0); ctx.moveTo(17, 0); ctx.lineTo(27, 0); ctx.lineWidth = 1; ctx.stroke();
    ctx.restore();
  }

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
  function fgCol() { return INK; }

  /* ---------- DOM: hud, soal, dialog, kartu, toast ---------- */
  function hudUpdate() {
    $('hCh').textContent = 'Bab ' + (chapter + 1) + '/4';
    var h = ''; for (var i = 0; i < 3; i++) h += '<span class="' + (i < hearts ? 'on' : 'off') + '">♥</span>';
    $('hH').innerHTML = h; $('hH').setAttribute('aria-label', 'Nyawa ' + hearts + ' daripada 3');
    $('hI').textContent = world ? (CHAPTERS[chapter].itemShort + ' ' + world.got + '/' + world.items.length) : '';
    $('hS').textContent = 'Markah ' + score;
  }
  function eqLight(n) { document.querySelectorAll('#eq span').forEach(function (s) { s.classList.toggle('on', +s.getAttribute('data-k') < n); }); }
  var qShown = null;
  function setQ(g) {
    if (qShown === g) return; qShown = g;
    var qt = $('qText'), qo = $('qOpts');
    if (g) {
      qt.className = ''; qt.textContent = g.q.q;
      qo.innerHTML = g.blocks.map(function (b) { return '<span class="' + (b.wrong ? 'x' : '') + '"><b>' + b.label + '</b>' + b.t + '</span>'; }).join('');
    } else {
      qt.className = 'goal'; qt.textContent = world ? (allSolved() ? 'Gerbang terbuka! Masuk ke kanta pembesar ▸' : CHAPTERS[chapter].goal) : '';
      qo.innerHTML = '';
    }
    void qt.offsetWidth; qt.classList.add('pop');
  }
  function refreshQ() { var g = qShown; qShown = 'x'; setQ(g); }
  var toastT = null;
  function toast(msg, kind) {
    var t = $('toast'); t.textContent = msg; t.className = 'toast ' + (kind || ''); t.hidden = false;
    t.style.animation = 'none'; void t.offsetWidth; t.style.animation = '';
    clearTimeout(toastT); toastT = setTimeout(function () { t.hidden = true; }, 3400);
  }
  function say(text) { if (text) { $('sayT').textContent = text.replace('{W}', WTK[watak].nama); $('sayN').textContent = WTK[watak].nama; $('say').hidden = false; } else $('say').hidden = true; }

  /* ---------- alur permainan ---------- */
  function show(id) { ['menu', 'game', 'end'].forEach(function (s) { $(s).hidden = s !== id; }); }
  function startGame(d) {
    diff = d || 'mudah'; audioInit();
    hearts = 3; score = 0; streak = 0; firstOk = 0; wrongs = 0; itemsTotal = 0; chapter = 0;
    eqLight(0); show('game'); fit();
    var jump = parseInt(QS.get('ch') || '', 10);
    if (jump >= 1 && jump <= 4) { chapter = jump - 1; eqLight(chapter); enterChapter(chapter, false); }
    else startCut('intro');
    musicStart(0);
    var st = $('stage'); if (!PREVIEW && st.scrollIntoView) { try { st.scrollIntoView({ block: 'nearest' }); } catch (e) { /* abaikan */ } }
  }
  function enterChapter(i, withTrans, fx, fy) {
    if (withTrans) takeSnap(fx, fy);
    chapter = i; buildChapter(i); hearts = 3;
    chStart = { score: score, firstOk: firstOk, wrongs: wrongs, items: itemsTotal };
    state = 'card'; cardT = 0; say(null);
    var C = CHAPTERS[i];
    $('cTag').textContent = 'Bab ' + (i + 1) + ' daripada 4';
    $('cTitle').textContent = C.title; $('cFact').textContent = C.fact; $('cGoal').textContent = C.goal;
    $('ccard').hidden = false;
    qShown = 'x'; setQ(null); hudUpdate();
    mus.key = C.key;
  }
  function startPlay() {
    if (state !== 'card') return;
    $('ccard').hidden = true; state = 'play'; clearInput(); audioInit(); if (!mus.timer) musicStart(CHAPTERS[chapter].key);
    if (!PREVIEW) cv.focus && cv.focus();
  }
  function allSolved() { return world && world.gates.every(function (g) { return g.solved; }); }

  function takeSnap(fx, fy) {
    snap.width = cv.width; snap.height = cv.height;
    snap.getContext('2d').drawImage(cv, 0, 0);
    trans = { t: 0, dur: 1.15, fx: fx === undefined ? W / 2 : fx, fy: fy === undefined ? H / 2 : fy };
    sfx('zoom');
  }

  /* ---------- adegan cerita (pembuka & penutup) ---------- */
  var CUTS = {
    intro: [
      { scene: 'plant', walk: true, text: 'Hai, saya {W}! Pokok ini makin tinggi. Batu di sebelah pula sama saja sejak dulu. Kenapa, ya?' },
      { scene: 'plant', lens: true, text: 'Sebab pokok ialah BENDA HIDUP. Ia perlukan air, makanan dan udara, lalu membesar dan membiak!' },
      { scene: 'plant', lens: true, zoom: true, text: 'Jom cari benda hidup di seluruh kampung melalui kanta pembesar ini!' }
    ],
    outro: [
      { scene: 'rings', text: 'Pokok pun membesar. Setiap tahun batangnya bertambah satu gelang baharu.' },
      { scene: 'forest', text: 'Pokok, haiwan dan manusia hidup bersama-sama…' },
      { scene: 'earth', text: '…dan Bumi ialah rumah semua benda hidup.' },
      { scene: 'final', text: 'Sekarang saya tahu cirinya. Jom jaga semua benda hidup. Hore!' }
    ]
  };
  function startCut(kind) {
    cut = { kind: kind, step: 0, t: 0, st: 0, ready: false, walkX: kind === 'intro' ? 540 : 330 };
    state = 'cut'; $('ccard').hidden = true; say(null);
    qShown = 'x'; $('qText').className = 'goal'; $('qText').textContent = kind === 'intro' ? 'Cerita bermula…' : 'Pengembaraan hampir selesai…'; $('qOpts').innerHTML = '';
    var s = CUTS[kind][0]; if (!s.walk) { cut.ready = true; say(s.text); }
  }
  function advanceCut() {
    if (!cut || !cut.ready) return;
    var steps = CUTS[cut.kind], s = steps[cut.step];
    sfx('pop');
    if (cut.kind === 'intro' && s.zoom) { say(null); cut = null; enterChapter(0, true, 216, 140); return; }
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

  function drawCut() {
    var s = CUTS[cut.kind][cut.step], st = cut.st;
    if (s.scene === 'plant' || s.scene === 'final') drawPlantScene(s, st);
    else if (s.scene === 'rings') drawRings(st);
    else if (s.scene === 'forest') drawForest(st);
    else if (s.scene === 'earth') drawEarth(st);
  }
  function drawPlantScene(s, st) {
    paperBg();
    inkLine(30, GROUND, 450, GROUND, 2, 0.6, 1, 'rgba(46,38,32,0.45)');
    drawSun(62, 52, 16);
    inkCircle(228, GROUND - 13, 15, 5, 1.6, 1.5, INK, '#b9b2a6'); ctx.save(); ctx.globalAlpha = 1; scratch(216, GROUND - 24, 24, 20, 20, '#6d665b', 0.6, -0.8, 4); ctx.restore();
    drawPlant(150, GROUND, { beam: true, glow: s.lens || s.scene === 'final' });
    var cx = cut.walkX, walking = s.walk && cut.walkX > 330;
    var happy = s.scene === 'final';
    var lensK = s.lens ? eOut(Math.min(1, (cut.step === 1 ? st : 1) / 0.9)) : 0, S = 1.7;
    var lx = cx - 62 - lensK * 48, ly = GROUND - 44 - lensK * 70, lr = 24;
    if (s.zoom) lr = 24 + Math.sin(time * 3) * 1.2;
    if (!happy) {
      ctx.save(); ctx.strokeStyle = '#7a4a2a'; ctx.lineWidth = 4.4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(cx - 20 * S, GROUND - 17 * S); ctx.lineTo(lx + lr * 0.75, ly + lr * 0.6); ctx.stroke(); ctx.strokeStyle = INK; ctx.lineWidth = 1; ctx.stroke(); ctx.restore();
      drawLens(lx, ly, lr, function () { ctx.save(); ctx.translate(lx, ly); ctx.scale(2.2, 2.2); ctx.translate(-lx, -ly); drawPlant(150, GROUND, { glow: true }); ctx.restore(); });
    }
    drawClawd(cx, GROUND, { s: S, face: -1, run: walking, t: time, blink: Math.sin(time * 1.7) > 0.985, mood: happy ? 'happy' : '', wave: happy, sq: walking ? 0 : Math.sin(time * 3) * 0.02 });
    if (happy) {
      var bx = cx + 14, by = GROUND - 92 + Math.sin(time * 2) * 4;
      ctx.save(); ctx.beginPath(); ctx.arc(bx, by, 17, 0, 6.3); ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.fill(); stroke(1.2, '#9fb3b8');
      inkCircle(bx - 5, by + 2, 5.5, 3, 0.3, 1, INK, '#e8743a'); inkCircle(bx + 5, by + 1, 5.5, 4, 0.3, 1, INK, '#6fa83c');
      ctx.fillStyle = INK; ctx.font = '600 8px Geist, sans-serif'; ctx.textAlign = 'center'; 
      ctx.beginPath(); ctx.arc(bx - 14, by + 21, 3.2, 0, 6.3); ctx.moveTo(bx - 17, by + 30); ctx.arc(bx - 19, by + 30, 2, 0, 6.3); stroke(1, '#9fb3b8');
      ctx.restore();
      for (var k = 0; k < 4; k++) star4(cx - 44 + k * 30, GROUND - 66 - Math.abs(Math.sin(time * 2 + k)) * 8, 3.4, time + k, k % 2 ? '#e8b23a' : CL, 1.4);
    }
    grainOver(0.5);
  }
  function drawRings(st) {
    var z = 1 + 0.35 * (1 - eOut(st / 1.6));
    ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2);
    ctx.fillStyle = '#3f6b2a'; ctx.fillRect(-60, -40, W + 120, H + 80);
    var R = rng(77); for (var k = 0; k < 70; k++) { ctx.save(); ctx.translate(R() * W, R() * H); ctx.rotate(R() * 6); ctx.beginPath(); ctx.ellipse(0, 0, 6, 2.6, 0, 0, 6.3); ctx.fillStyle = R() < 0.5 ? '#5b8a37' : '#335a22'; ctx.fill(); ctx.restore(); }
    scratch(0, 0, W, H, 500, '#2b4a1c', 0.5, -1, 2);
    var cx = W / 2, cy = H / 2;
    [[-2.3, 150], [-0.6, 160], [0.9, 140], [2.4, 130]].forEach(function (r, i) { ctx.save(); ctx.translate(cx, cy); ctx.rotate(r[0]); rrect(60, -11, r[1], 22, 10); ctx.fillStyle = '#7b4a2b'; ctx.fill(); stroke(1.5, INK); scratch(60, -11, r[1], 22, 60, '#4e2d18', 0.6, 0, i); ctx.restore(); });
    inkCircle(cx, cy, 98, 1, 1, 2, INK, '#6b3f22');
    scratch(cx - 98, cy - 98, 196, 196, 160, '#3d2312', 0.55, -0.6, 4);
    inkCircle(cx, cy, 88, 2, 0.6, 1.5, INK, '#e3bf86');
    var n = Math.min(24, Math.floor(st * 9) + 4);
    for (var i = 1; i <= n; i++) { var rr = 86 * (1 - i / 26); if (rr < 3) break; inkCircle(cx + Math.sin(i) * 1.5, cy + Math.cos(i) * 1.5, rr, i + 3, 0.5, i === n ? 1.6 : 0.8, i === n ? CL_D : '#b48a52'); }
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(cx, cy, 1.4, 0, 6.3); ctx.fill();
    ctx.restore();
    grainOver(0.5);
  }
  function drawForest(st) {
    var z = 1 + 0.4 * (1 - eOut(st / 1.8));
    ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2);
    ctx.fillStyle = '#2f5a1f'; ctx.fillRect(-60, -40, W + 120, H + 80);
    var R = rng(31);
    for (var k = 0; k < 46; k++) {
      var x = R() * (W + 40) - 20, y = R() * (H + 40) - 20, r = 24 + R() * 22, col = pick2(R, ['#5c9a34', '#6faf3e', '#4e8a2c', '#7dbb47']);
      for (var b = 0; b < 7; b++) { var a = b / 7 * 6.28; inkCircle(x + Math.cos(a) * r * 0.45, y + Math.sin(a) * r * 0.45, r * 0.55, k + b, 0.8, 1, '#2d4f1a', col); }
      inkCircle(x, y, r * 0.55, k + 20, 0.8, 0, null, col);
      ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, 6.3); ctx.clip(); scratch(x - r, y - r, r * 2, r * 2, 40, '#2d5a1a', 0.5, -1, k); scratch(x - r, y - r, r * 2, r * 2, 20, '#bfe08a', 0.5, -1, k + 9); ctx.restore();
    }
    ctx.restore(); grainOver(0.5);
  }
  function pick2(R, a) { return a[Math.floor(R() * a.length)]; }
  function drawEarth(st) {
    paperBg();
    var r = 70 + 30 * (1 - eOut(st / 1.6)), cx = W / 2, cy = H / 2 - 4;
    ctx.save(); ctx.globalAlpha = 0.3; ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(cx + 4, cy + r + 8, r * 0.8, 5, 0, 0, 6.3); ctx.fill(); ctx.restore();
    inkCircle(cx, cy, r, 3, 0.6, 0, null, '#5aa6c8');
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, 6.3); ctx.clip();
    scratch(cx - r, cy - r, r * 2, r * 2, 260, '#2f78a0', 0.55, -0.4, 7);
    var off = (time * 6) % (r * 4);
    [[-0.5, -0.45, 0.42, 0.26, LG], [-0.05, 0.1, 0.32, 0.48, '#6faf3e'], [0.05, -0.05, 0.32, 0.12, '#e3c48a'], [0.55, 0.45, 0.2, 0.16, LG], [-0.7, 0.4, 0.18, 0.28, '#6faf3e'], [0.5, -0.5, 0.3, 0.14, LG]].forEach(function (c, i) {
      var x = cx + c[0] * r + off * 0.3 - r * 0.3, y = cy + c[1] * r;
      ctx.beginPath(); ctx.ellipse(x, y, c[2] * r, c[3] * r, i, 0, 6.3); ctx.fillStyle = c[4]; ctx.fill(); ctx.lineWidth = 1; ctx.strokeStyle = LG_O; ctx.stroke();
    });
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 1.4; ctx.beginPath(); for (var w = 0; w < 4; w++) { var wx = cx - r * 0.6 + w * 22, wy = cy + r * 0.55 - w * 9; ctx.moveTo(wx, wy); ctx.quadraticCurveTo(wx + 5, wy - 3, wx + 10, wy); } ctx.stroke();
    var sh = ctx.createRadialGradient(cx - r * 0.4, cy - r * 0.4, r * 0.2, cx, cy, r * 1.05); sh.addColorStop(0, 'rgba(255,255,255,0.12)'); sh.addColorStop(1, 'rgba(10,30,50,0.35)'); ctx.fillStyle = sh; ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
    ctx.restore();
    inkCircle(cx, cy, r, 3, 0.6, 1.8, INK);
    for (var k = 0; k < 6; k++) { var a = k / 6 * 6.28 + time * 0.4, d = r + 16 + Math.sin(time * 2 + k) * 4; inkCircle(cx + Math.cos(a) * d - 3, cy + Math.sin(a) * d, 3, k, 0.2, 0.9, INK, CO_O); inkCircle(cx + Math.cos(a) * d + 3, cy + Math.sin(a) * d, 3, k + 1, 0.2, 0.9, INK, CO_O); }
    grainOver(0.4);
  }

  /* ---------- logika gerbang & item ---------- */
  var DBG = []; window.__pfLog = DBG; function dbg(m) { DBG.push(chapter + ':' + m); }
  function hitBlock(g, b) {
    if (state !== 'play' || b.used || g.solved) return;
    b.used = true; b.bump = 1; sfx('bump');
    var cx = b.x + b.w / 2, cy = b.y + b.h / 2;
    if (b.ok) {
      b.good = true; b.glow = 1; g.solved = true;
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
      world.enemies.forEach(function (e) { if (!e.dead && Math.abs(e.x - player.x) < W) { e.dead = 0.6; drops(e.x + 13, e.y + 8, 8, 110, enemyCol(world.i)); } });
      toast('Betul! ' + g.q.why, 'ok');
      hudUpdate();
      qShown = 'x'; setQ(null);
    } else {
      b.wrong = true; dbg('wrong'); hearts--; streak = 0; wrongs++;
      flash = 0.45; flashCol = INK; doShake(6); sfx('wrong');
      sfxText(cx + 4, b.y - 12, 'SPLAT!', fgCol(), 22, 0.1); drops(cx, cy, 14, 150, fgCol() === '#fff' ? '#c9473a' : INK);
      mood = 'hurt'; moodT = 0.9;
      toast(hearts > 0 ? 'Hmm, bukan "' + b.t + '". Cuba blok lain!' : 'Nyawa habis…', 'bad');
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
    var c = world.i === 0 ? WATER : world.i === 1 ? '#f4a63a' : world.i === 2 ? '#7fc0d6' : '#e39a6a';
    rays(it.x, it.y, 8, c, 7, 60); rings(it.x, it.y, 2, fgCol());
    emit({ kind: 'star', x: it.x, y: it.y, vx: 0, vy: -26, r: 6, rot: 0.4, col: c, life: 0, max: 0.55, g: 0 });
    sfxText(it.x, it.y - 12, 'ting!', c, 15, rf(-0.15, 0.15));
    scoreText(it.x + 12, it.y - 22, '+1 ' + CHAPTERS[world.i].itemShort, fgCol());
    sfx('ting'); hudUpdate();
    if (world.got === 1) toast(['Titisan air! Semua benda hidup perlukan air.', 'Makanan! Sumber tenaga benda hidup.', 'Udara! Kita bernafas setiap masa.', 'Telur! Ayam membiak dengan bertelur.'][world.i], 'ok');
  }
  function chapterClear() {
    state = 'clear'; clearT = 2.2; mood = 'happy'; moodT = 2.2;
    eqLight(chapter === 3 ? 5 : chapter + 1);
    sfx('clear'); sfxText(PORTAL_X - 20, GROUND - 92, 'BAB SELESAI!', fgCol(), 26, -0.06);
    confetti(PORTAL_X, GROUND - 44, 30, [CL, LG, '#ffd76a', WATER, PAPER2]); sparkles(PORTAL_X, GROUND - 44, 16, 30);
    toast(CHAPTERS[chapter].done, 'ok');
    if (chapter === 3) for (var k = 0; k < 10; k++) emit({ kind: 'star', rot: 0, col: '#f2c14e', x: PORTAL_X + rf(-60, 30), y: GROUND - rf(0, 30), vx: rf(-10, 10), vy: rf(-60, -30), r: rf(3, 4.5), life: 0, max: rf(2, 3), g: -8 });
  }

  /* ---------- update ---------- */
  function onGroundAt(px) { for (var i = 0; i < world.ground.length; i++) { var s = world.ground[i]; if (px + player.w - 7 > s.x0 && px + 7 < s.x1) return s; } return null; }
  var qVis = null;
  function update(dt) {
    time += dt;
    if (PREVIEW) { var vis = state === 'play' ? 'visible' : 'hidden'; if (vis !== qVis) { qVis = vis; $('qbar').style.visibility = vis; } }
    if (trans) { trans.t += dt; if (trans.t >= trans.dur) trans = null; }
    if (state === 'cut') {
      cut.t += dt; cut.st += dt;
      var s = CUTS[cut.kind][cut.step];
      if (s.walk && cut.walkX > 330) { cut.walkX = Math.max(330, cut.walkX - 70 * dt); if (cut.walkX <= 330 && !cut.ready) { cut.ready = true; say(s.text); sfx('land'); } }
      if (DEMO && cut.ready && cut.st > (PREVIEW ? 2.4 : 3.2) && !trans) advanceCut();
      if (s.walk && cut.walkX > 330 && Math.floor(cut.t * 6) !== Math.floor((cut.t - dt) * 6)) tone(180 + (Math.floor(cut.t * 6) % 2) * 40, 0, 0.05, 'triangle', 0.025);
      return;
    }
    if (state === 'card') { cardT += dt; if (DEMO && cardT > (PREVIEW ? 2.6 : 3.4) && !trans) startPlay(); }
    if (!world) return;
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
    if (state === 'clear') { clearT -= dt; if (clearT <= 0) { var sx = PORTAL_X - cam, sy = GROUND - 44; if (chapter < 3) enterChapter(chapter + 1, true, sx, sy); else { takeSnap(sx, sy); startCut('outro'); musicStart(0); mus.key = 0; } } }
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
          drops(en.x + 13, en.y + 8, 12, 150, enemyCol(world.i)); rays(en.x + 13, en.y + 6, 8, fgCol(), 8, 80);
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
      if (world.i === 1) { a.x += Math.cos(a.ph + time * 0.3) * 8 * dt + 6 * dt * a.v; a.y += Math.sin(a.ph + time * 0.5) * 6 * dt; }
      else if (world.i === 2) { a.x += 26 * a.v * dt; a.y += 40 * a.v * dt; }
      else if (world.i === 3) { a.y -= 16 * a.v * dt; a.x += Math.sin(time + a.ph) * 6 * dt; }
      else { a.x -= 4 * dt; }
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

  /* ---------- gambar dunia ---------- */
  function enemyCol(i) { return ['#2e3a1f', '#6d6a66', '#8a5a3a', '#8a5a3a'][i]; }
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
    var i = world.i, dead = e.dead > 0, cx = e.x + 13, by = e.y + 22;
    var sqY = dead ? 0.4 : 1 + Math.sin(e.t * 8) * 0.06, sqX = dead ? 1.35 : 1 - Math.sin(e.t * 8) * 0.04;
    ctx.save(); if (dead) ctx.globalAlpha = Math.max(0, e.dead / 0.5);
    ctx.translate(cx, by); ctx.scale(sqX, sqY); ctx.translate(-cx, -by);
    var col = enemyCol(i), ed = e.dir > 0 ? 1.3 : -1.3, ey = by - 11;
    if (i === 0) {
      ctx.strokeStyle = INK; ctx.lineWidth = 1; ctx.beginPath(); for (var l = 0; l < 3; l++) { var lx = cx - 7 + l * 7, sw = Math.sin(e.t * 16 + l) * 2; ctx.moveTo(lx, by - 4); ctx.lineTo(lx - 3 + sw, by); ctx.moveTo(lx + 1, by - 4); ctx.lineTo(lx + 4 - sw, by); } ctx.stroke();
      ctx.beginPath(); ctx.ellipse(cx, by - 9, 13, 8.5, 0, 0, 6.3); ctx.fillStyle = '#7c9a3a'; ctx.fill(); stroke(1.4, INK);
      ctx.save(); ctx.clip(); scratch(cx - 13, by - 18, 26, 18, 18, '#3e5a1c', 0.6, -1, 3); ctx.restore();
      ctx.strokeStyle = INK; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(cx + ed * 6, by - 16); ctx.quadraticCurveTo(cx + ed * 9, by - 22, cx + ed * 13, by - 21); ctx.stroke();
      ey = by - 11;
    } else if (i === 1) {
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
    var x = PORTAL_X, y = GROUND - 46, open = allSolved(), nextCol = ['#fdf5dc', '#a5d3bd', '#f2b48c', '#e3bf86'][world.i];
    ctx.save(); ctx.strokeStyle = '#7a4a2a'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x + 18, y + 24); ctx.lineTo(x + 30, GROUND); ctx.stroke(); ctx.lineWidth = 1.2; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore();
    drawLens(x, y, 28, function () {
      ctx.fillStyle = nextCol; ctx.fillRect(x - 30, y - 30, 60, 60);
      if (open) { ctx.save(); ctx.translate(x, y); ctx.rotate(time * 1.5); ctx.strokeStyle = world.i === 0 ? EP_D : '#9fe08f'; ctx.lineWidth = 1.4; ctx.globalAlpha = 0.8; ctx.beginPath(); for (var k = 0; k < 40; k++) { var a = k * 0.5, r = k * 0.7; if (k) ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); else ctx.moveTo(0, 0); } ctx.stroke(); ctx.restore(); }
      else { ctx.fillStyle = 'rgba(46,38,32,0.25)'; ctx.fillRect(x - 30, y - 30, 60, 60); }
    });
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    if (open) { var bob = Math.sin(time * 4) * 2; ctx.fillStyle = fgCol() === '#fff' ? '#ffd76a' : CL_D; ctx.font = '700 15px Caveat, cursive'; ctx.fillText('masuk ▸', x - 6, y - 42 + bob); star4(x + 26, y - 28, 3 + Math.sin(time * 6), time, '#ffd76a', 1.2); }
    else { ctx.fillStyle = fgCol(); ctx.globalAlpha = 0.7; ctx.font = '500 6.5px "IBM Plex Mono", monospace'; ctx.fillText('BERKUNCI', x, y - 40); ctx.globalAlpha = 1; }
  }
  function drawWorld() {
    if (!world.bg || world.bgSC !== SC) { world.bg = buildBg(world.i); world.bgSC = SC; }
    var c = shake > 0 ? (Math.random() - 0.5) * shake : 0, d = shake > 0 ? (Math.random() - 0.5) * shake : 0;
    ctx.save(); ctx.translate(c, d);
    ctx.drawImage(world.bg, cam * PAR * SC, 0, W * SC, H * SC, -4, 0, W + 8, H);
    drawAmbient();
    ctx.translate(-Math.round(cam * 2) / 2, 0);
    var L = cam - 40, Rr = cam + W + 40;
    world.ground.forEach(function (s) { if (s.x1 > L && s.x0 < Rr) drawGround(s); });
    world.plats.forEach(function (pl) { if (pl.x + pl.w > L && pl.x < Rr) drawPlat(pl); });
    world.items.forEach(function (it) { if (it.x > L && it.x < Rr) drawItem(it); });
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
    ctx.globalAlpha = 0.8; ctx.fillStyle = INK; ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.font = '500 6.5px "IBM Plex Mono", monospace';
    ctx.fillText('BAB ' + (world.i + 1) + ' · ' + CHAPTERS[world.i].title.toUpperCase(), 9, 8);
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
    else if (q.kind === 'o2') { ctx.beginPath(); ctx.arc(q.x, q.y, q.r * 2, 0, 6.3); stroke(0.8, 'rgba(220,250,255,0.8)'); ctx.fillStyle = CO_O; ctx.beginPath(); ctx.arc(q.x - q.r * 0.6, q.y, q.r * 0.7, 0, 6.3); ctx.arc(q.x + q.r * 0.6, q.y, q.r * 0.7, 0, 6.3); ctx.fill(); }
    ctx.globalAlpha = 1;
  }
  function drawText(t) {
    var pop = Math.min(1, t.t * 7), sc = t.kind === 'sfx' ? (0.6 + 0.4 * pop + Math.sin(Math.min(1, t.t * 5) * Math.PI) * 0.25) : 1;
    ctx.save(); ctx.globalAlpha = Math.max(0, Math.min(1, (1.2 - t.t) * 2));
    ctx.translate(t.x, t.y - t.t * (t.kind === 'sfx' ? 14 : 22)); ctx.rotate(t.rot); ctx.scale(sc, sc);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    if (t.kind === 'sfx') { ctx.font = 'italic 700 ' + t.size + 'px Caveat, "Segoe Print", cursive'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(250,248,242,0.9)'; ctx.strokeText(t.txt, 0, 0); }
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

  /* ---------- hasil ---------- */
  function endGame(won) {
    state = 'over'; musicStop(); say(null); $('ccard').hidden = true;
    if (PREVIEW) { setTimeout(function () { startGame(diff); }, 1200); return; }
    var key = 'bh-best-' + diff, prev = parseInt(store(key) || '0', 10) || 0, rec = won && score > prev;
    if (rec) store(key, String(score));
    var stars = won ? (wrongs <= 1 ? 3 : wrongs <= 3 ? 2 : 1) : 0;
    var sh = ''; for (var i = 0; i < 3; i++) sh += '<span class="' + (i < stars ? '' : 'off') + '">★</span>';
    $('eStars').innerHTML = sh; $('eStars').setAttribute('aria-label', stars + ' daripada 3 bintang');
    $('eTag').textContent = 'Tahap ' + { mudah: 'Penjelajah Cilik', sedang: 'Penjelajah Hebat', sulit: 'Saintis Muda' }[diff];
    $('eh').textContent = won ? 'Pengembaraan selesai!' : 'Nyawa habis di Bab ' + (chapter + 1);
    $('eMsg').textContent = won ? (stars === 3 ? 'Luar biasa! Kamu dah kenal ciri benda hidup.' : stars === 2 ? 'Hebat! Sikit lagi jadi pakar benda hidup.' : 'Selesai! Main lagi untuk dapat lebih banyak bintang.') : 'Tak apa. Cuba lagi bab ini, nyawa kamu penuh semula.';
    $('eScore').textContent = score; $('eOk').textContent = firstOk + '/8'; $('eItems').textContent = itemsTotal;
    $('eBest').textContent = won ? (rec ? 'Rekod baharu!' : 'Rekod: ' + prev) : '';
    $('bRetry').hidden = won;
    sfx(won ? 'clear' : 'over');
    show('end'); refreshBest();
    if (DEMO) setTimeout(function () { if (state === 'over') startGame(diff); }, 5000);
  }
  function retryChapter() {
    show('game'); audioInit(); musicStart(CHAPTERS[chapter].key);
    score = chStart.score; firstOk = chStart.firstOk; wrongs = chStart.wrongs; itemsTotal = chStart.items;
    eqLight(chapter); enterChapter(chapter, false);
  }
  function refreshBest() { ['mudah', 'sedang', 'sulit'].forEach(function (d) { var v = store('bh-best-' + d); $('b-' + d).textContent = v ? 'rekod ' + v : ''; }); }

  /* ---------- pratinjau menu ---------- */
  var hp = $('heroPrev'), hctx = hp.getContext('2d');
  function drawMenuPreview() {
    var saved = ctx; ctx = hctx;
    seed = REDUCE ? 0 : Math.floor(time * 7);
    var k = 600 / 330;
    ctx.setTransform(k, 0, 0, k, -60 * k, -60 * k);
    paperBg();
    inkLine(40, GROUND, 400, GROUND, 2, 0.6, 1, 'rgba(46,38,32,0.45)');
    drawSun(92, 84, 13);
    drawPlant(150, GROUND, { glow: true });
    var cx = 330 + Math.sin(time * 0.8) * 6, lx = cx - 108, ly = GROUND - 112 + Math.sin(time * 1.6) * 3;
    ctx.save(); ctx.strokeStyle = '#7a4a2a'; ctx.lineWidth = 4.4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(cx - 32, GROUND - 26); ctx.lineTo(lx + 17, ly + 13); ctx.stroke(); ctx.restore();
    drawLens(lx, ly, 22, function () { ctx.save(); ctx.translate(lx, ly); ctx.scale(2.2, 2.2); ctx.translate(-lx, -ly); drawPlant(150, GROUND, {}); ctx.restore(); });
    drawClawd(cx, GROUND, { s: 1.6, face: -1, t: time, blink: Math.sin(time * 1.7) > 0.98, sq: Math.sin(time * 3) * 0.03 });
    ctx = saved;
  }

  /* ---------- ukuran kanvas tajam ---------- */
  function fit() {
    var w = cv.clientWidth; if (!w) return;
    var dpr = Math.min(2, window.devicePixelRatio || 1), pw = Math.round(w * dpr);
    if (cv.width !== pw) { cv.width = pw; cv.height = Math.round(pw * 9 / 16); }
    SC = cv.width / W;
  }

  /* ---------- loop ---------- */
  var last = performance.now(), acc = 0, STEP = 1 / 120, visible = true;
  function frame(now) {
    var dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (state === 'menu') { time += dt; drawMenuPreview(); }
    else if (!$('game').hidden && visible) {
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
  $('bRetry').addEventListener('click', retryChapter);
  $('bMenu').addEventListener('click', function () { state = 'menu'; musicStop(); clearInput(); show('menu'); refreshBest(); });
  $('bQuit').addEventListener('click', function () { this.blur(); state = 'menu'; musicStop(); say(null); $('ccard').hidden = true; clearInput(); show('menu'); refreshBest(); });
  $('bSnd').addEventListener('click', function () { this.blur(); muted = !muted; this.textContent = 'Bunyi: ' + (muted ? 'mati' : 'hidup'); if (muted) musicStop(); else { audioInit(); musicStart(mus.key); sfx('ting'); } });
  window.addEventListener('resize', fit);

  try { if (document.fonts && document.fonts.load) { document.fonts.load('700 10px Geist'); document.fonts.load('italic 700 22px Caveat'); document.fonts.load('500 8px "IBM Plex Mono"'); } } catch (e) { /* abaikan */ }
  /* pilih watak di menu */
  Object.keys(WTK).forEach(function (n) {
    var b = document.createElement('button'), c = document.createElement('canvas'), sv = ctx, w0 = watak; b.type = 'button'; b.dataset.w = n; c.width = 132; c.height = 120;
    ctx = c.getContext('2d'); ctx.setTransform(2.5, 0, 0, 2.5, 64, 106); watak = n; drawClawd(0, 0, { t: 0.4 }); watak = w0; ctx = sv;
    b.appendChild(c); b.appendChild(document.createTextNode(WTK[n].nama)); b.classList.toggle('on', n === watak);
    b.addEventListener('click', function () { watak = n; store('bh-watak', n); document.querySelectorAll('.pilih button').forEach(function (e) { e.classList.toggle('on', e === b); }); });
    document.querySelector('.pilih').appendChild(b);
  });
  refreshBest();
  if (PREVIEW && 'IntersectionObserver' in window) { new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }).observe(cv); }
  window.__pf = function () { return { state: state, p: player, cam: cam, ch: chapter, hearts: hearts, gates: world && world.gates.map(function (g) { return g.solved; }) }; };
  window.__pfStep = function (sec) { var n = Math.round(sec / STEP); for (var i = 0; i < n; i++) { if (state === 'menu' || state === 'over') break; update(STEP); } render(); return window.__pf(); };
  if (DEMO) { var lv = QS.get('lv'); startGame(lv === 'sulit' || lv === 'sedang' ? lv : 'mudah'); }
  requestAnimationFrame(frame);
})();

/* TINTA — palet, util, kuas garis bergetar, tekstur kertas, Clawd, kanta, daun & matahari.
   Kuas ini sama seperti game Petualangan Fotosintesis supaya gaya lukisannya serupa. */
'use strict';
var $ = function (id) { return document.getElementById(id); };
var QS = new URLSearchParams(location.search);
/* main automatik hanya untuk ujian dalaman (?uji=1&demo=1) */
var UJI = QS.has('uji'), DEMO = UJI && QS.get('demo') === '1';
var W = 480, H = 270, GROUND = 226;
var cv = $('cv'), ctx = cv.getContext('2d'), SC = 2, time = 0;
var REDUCE = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- palet (kertas, dakwat, oren Clawd) ---------- */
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
/* ---------- alat gambar tinta (garis bergetar 7 kali sesaat) ---------- */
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
  /* goresan pendek bertekstur */
  ctx.save(); ctx.globalAlpha = alpha; ctx.strokeStyle = col; ctx.lineWidth = 0.7; ctx.lineCap = 'round';
  var P = new Path2D();
  for (var i = 0; i < n; i++) {
    var px = x + hsh(i * 3.1 + u) * w, py = y + hsh(i * 5.7 + u + 9) * h, l = 2.5 + hsh(i + u * 2) * 4.5, a = ang + (hsh(i * 1.3 + u) - 0.5) * 0.3;
    P.moveTo(px, py); P.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l);
  }
  ctx.stroke(P); ctx.restore();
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
function drawClawd(cx, fy, o) {
  var s = o.s || 1, sq = o.sq || 0, face = o.face || 1, t = o.t || 0;
  ctx.save(); ctx.translate(cx, fy); ctx.scale(s * (1 + sq * 0.55), s * (1 - sq));
  /* bayang berarsir */
  if (!o.noShadow) { ctx.save(); ctx.globalAlpha = 0.35; ctx.strokeStyle = INK; ctx.lineWidth = 0.7; ctx.beginPath(); for (var k = -22; k < 22; k += 2.4) { ctx.moveTo(k, 2.2); ctx.lineTo(k + 2, 0.6); } ctx.stroke(); ctx.restore(); }
  var lx = [-14, -8.6, 5, 10.4], ph = o.run ? Math.sin(t * 20) : 0;
  for (var i = 0; i < 4; i++) {
    var lift = o.air ? 3 : (o.run ? Math.max(0, (i % 2 ? ph : -ph)) * 3 : 0);
    ctx.fillStyle = CL; ctx.fillRect(lx[i], -10, 3.6, 10 - lift);
    ctx.strokeStyle = INK; ctx.lineWidth = 1.1; ctx.strokeRect(lx[i], -10, 3.6, 10 - lift);
  }
  /* lengan */
  var armUp = o.wave ? Math.sin(t * 14) * 2 : 0;
  ctx.fillStyle = CL; ctx.fillRect(-21.5, -21 - armUp, 5, 6.5); ctx.strokeRect(-21.5, -21 - armUp, 5, 6.5);
  ctx.fillRect(16.5, -21 + armUp, 5, 6.5); ctx.strokeRect(16.5, -21 + armUp, 5, 6.5);
  /* badan */
  wobRect(-17, -29, 34, 20, 7, 0.45); ctx.fillStyle = CL; ctx.fill();
  ctx.save(); ctx.clip(); scratch(-17, -29, 34, 20, 34, CL_H, 0.55, -0.9, 3); ctx.restore();
  wobRect(-17, -29, 34, 20, 7, 0.45); stroke(1.5, INK);
  /* mata */
  var e1 = -6.5 + face * 1.6, e2 = 6.5 + face * 1.6;
  ctx.fillStyle = INK; ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
  if (o.mood === 'happy') {
    ctx.beginPath(); ctx.moveTo(e1 - 2.6, -19); ctx.lineTo(e1, -22.4); ctx.lineTo(e1 + 2.6, -19); ctx.moveTo(e2 - 2.6, -19); ctx.lineTo(e2, -22.4); ctx.lineTo(e2 + 2.6, -19); ctx.stroke();
  } else if (o.mood === 'hurt') {
    ctx.beginPath(); ctx.moveTo(e1 - 2, -23); ctx.lineTo(e1 + 2, -19); ctx.moveTo(e1 + 2, -23); ctx.lineTo(e1 - 2, -19); ctx.moveTo(e2 - 2, -23); ctx.lineTo(e2 + 2, -19); ctx.moveTo(e2 + 2, -23); ctx.lineTo(e2 - 2, -19); ctx.stroke();
  } else if (o.blink) {
    ctx.fillRect(e1 - 1.5, -20.5, 3, 1.3); ctx.fillRect(e2 - 1.5, -20.5, 3, 1.3);
  } else {
    ctx.fillRect(e1 - 1.4, -24, 2.9, 6.2); ctx.fillRect(e2 - 1.4, -24, 2.9, 6.2);
    ctx.fillStyle = '#fff'; ctx.fillRect(e1 - 0.6, -23.3, 1, 1.5); ctx.fillRect(e2 - 0.6, -23.3, 1, 1.5);
  }
  ctx.restore();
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
'use strict';
/* OBJEK — benda berlukis tinta yang dipakai oleh semua dunia (bunga, kelalang, jam, planet, gear…).
   Semua dilukis dengan kod: isi warna rata + goresan arsir + garis dakwat bergetar. */
function poli(pts, isi, lw, garis, ars, n, u) {
  trace(pts, true); if (isi) { ctx.fillStyle = isi; ctx.fill(); }
  if (ars) {
    var a = 1e9, b = 1e9, c = -1e9, d = -1e9; pts.forEach(function (p) { a = Math.min(a, p[0]); b = Math.min(b, p[1]); c = Math.max(c, p[0]); d = Math.max(d, p[1]); });
    ctx.save(); ctx.clip(); scratch(a, b, c - a, d - b, n || 30, ars, 0.55, -1, u || 3); ctx.restore(); trace(pts, true);
  }
  if (lw) stroke(lw, garis || INK);
}
function kotak(x, y, w, h, isi, lw, garis, ars, n, u) {
  u = u || Math.round(x + y); wobRect(x, y, w, h, u, 0.6); if (isi) { ctx.fillStyle = isi; ctx.fill(); }
  if (ars) { ctx.save(); ctx.clip(); scratch(x, y, w, h, n || Math.round(w * h / 30), ars, 0.5, -1, u + 2); ctx.restore(); }
  if (lw) { wobRect(x, y, w, h, u, 0.6); stroke(lw, garis || INK); }
}
function bulat(x, y, r, isi, lw, garis, ars, n, u) {
  u = u || Math.round(x); inkCircle(x, y, r, u, 0.5, 0, null, isi);
  if (ars) { ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, 6.3); ctx.clip(); scratch(x - r, y - r, r * 2, r * 2, n || Math.round(r * r / 6), ars, 0.5, -1, u + 2); ctx.restore(); }
  if (lw) inkCircle(x, y, r, u, 0.5, lw, garis || INK);
}
function elips(x, y, rx, ry, rot, isi, lw, garis) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot || 0, 0, 6.3); if (isi) { ctx.fillStyle = isi; ctx.fill(); } if (lw) stroke(lw, garis || INK); }
function garisan(pts, w, col) { trace(pts); stroke(w, col); }
function lengkung(x1, y1, cx, cy, x2, y2, w, col) { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo(cx, cy, x2, y2); stroke(w, col); }
function langit(bw, warna) { var g = ctx.createLinearGradient(0, 0, 0, H); warna.forEach(function (c, i) { g.addColorStop(i / (warna.length - 1), c); }); ctx.fillStyle = g; ctx.fillRect(0, 0, bw, H); }
function bukit(bw, y, tinggi, isi, garis, ars, R, langkah) {
  var pts = [[-10, H]], a = R() * 6; for (var x = -10; x <= bw + 14; x += 12) pts.push([x, y - Math.sin(x / (langkah || 90) + a) * tinggi - Math.sin(x / 37 + a) * tinggi * 0.25]);
  pts.push([bw + 14, H]); poli(pts, isi, 1.2, garis, ars, Math.round(bw * 0.7), 5);
}
function tulis(t, x, y, saiz, col, fon, al) { ctx.fillStyle = col || INK; ctx.font = (fon === 'tangan' ? '700 ' + saiz + 'px Caveat, cursive' : fon === 'serif' ? '700 ' + saiz + 'px "Source Serif 4", serif' : '500 ' + saiz + 'px "IBM Plex Mono", monospace'); ctx.textAlign = al || 'center'; ctx.textBaseline = 'middle'; ctx.fillText(t, x, y); }

/* ---- alam ---- */
function bunga(x, gy, h, r, col, u) {
  var tx = x + Math.sin(u) * 10, ty = gy - h;
  lengkung(x, gy, x - 6, gy - h * 0.5, tx, ty, r * 0.26 + 2.6, LG_O); lengkung(x, gy, x - 6, gy - h * 0.5, tx, ty, r * 0.26, LG);
  drawLeaf(x - 1, gy - h * 0.35, r * 1.5, r * 0.45, -0.6, u); drawLeaf(x - 2, gy - h * 0.5, r * 1.3, r * 0.4, Math.PI + 0.5, u + 1);
  for (var k = 0; k < 9; k++) { ctx.save(); ctx.translate(tx, ty); ctx.rotate(k / 9 * 6.283 + u); ctx.beginPath(); ctx.ellipse(r * 0.72, 0, r * 0.5, r * 0.26, 0, 0, 6.3); ctx.fillStyle = col; ctx.fill(); ctx.save(); ctx.clip(); scratch(r * 0.2, -r * 0.3, r, r * 0.6, 12, 'rgba(120,40,30,0.8)', 0.4, 0, k); ctx.restore(); stroke(1.2, INK); ctx.restore(); }
  bulat(tx, ty, r * 0.36, '#e2a93b', 1.3, INK, '#8a5a1a', 26, 4);
}
function cendawan(x, gy, s, col, u) {
  poli([[x - 6 * s, gy], [x - 4 * s, gy - 22 * s], [x + 4 * s, gy - 22 * s], [x + 6 * s, gy]], '#f4ead0', 1.3, INK, '#c9b78c', 24, u);
  ctx.beginPath(); ctx.moveTo(x - 20 * s, gy - 20 * s); ctx.bezierCurveTo(x - 18 * s, gy - 44 * s, x + 18 * s, gy - 44 * s, x + 20 * s, gy - 20 * s); ctx.quadraticCurveTo(x, gy - 15 * s, x - 20 * s, gy - 20 * s); ctx.closePath(); ctx.fillStyle = col; ctx.fill();
  ctx.save(); ctx.clip(); scratch(x - 20 * s, gy - 42 * s, 40 * s, 26 * s, 50, '#7d2a1c', 0.45, -1, u); ctx.fillStyle = '#fbf3e0'; [[-9, -28, 3.4], [2, -34, 4], [11, -26, 3], [-1, -23, 2.2]].forEach(function (d) { ctx.beginPath(); ctx.arc(x + d[0] * s, gy + d[1] * s, d[2] * s, 0, 6.3); ctx.fill(); }); ctx.restore(); stroke(1.4, INK);
}
function rumput(x, gy, h, condong, isi, garis) { ctx.beginPath(); ctx.moveTo(x - 3.4, gy); ctx.quadraticCurveTo(x - 2 + condong * 0.3, gy - h * 0.6, x + condong, gy - h); ctx.quadraticCurveTo(x + 4 + condong * 0.3, gy - h * 0.5, x + 3.6, gy); ctx.closePath(); ctx.fillStyle = isi; ctx.fill(); stroke(0.9, garis || LG_O); }
function rama(x, y, s, col, rot, kepak) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0); ctx.scale(s, s); var k = kepak === undefined ? 1 : kepak;
  [-1, 1].forEach(function (d) {
    ctx.save(); ctx.scale(d * k, 1);
    ctx.beginPath(); ctx.moveTo(0, -1); ctx.bezierCurveTo(4, -13, 17, -14, 15, -4); ctx.bezierCurveTo(14, 1, 6, 2, 0, 1); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); stroke(1.1, INK);
    ctx.beginPath(); ctx.moveTo(0, 1); ctx.bezierCurveTo(7, 1, 13, 5, 10, 10); ctx.bezierCurveTo(7, 14, 2, 8, 0, 3); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); stroke(1.1, INK);
    ctx.fillStyle = 'rgba(255,248,225,0.85)'; ctx.beginPath(); ctx.arc(10, -7, 2, 0, 6.3); ctx.arc(7, 7, 1.5, 0, 6.3); ctx.fill(); ctx.restore();
  });
  elips(0, 1, 1.5, 6.5, 0, INK); lengkung(0, -5, -2, -10, -5, -12, 0.8, INK); lengkung(0, -5, 2, -10, 5, -12, 0.8, INK);
  ctx.restore();
}
function ikan(x, y, s, col, d, u) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * d, s);
  poli([[-10, 0], [-19, -7], [-17, 0], [-19, 7]], col, 1.1, INK, '#5b2f1a', 8, u);
  ctx.beginPath(); ctx.moveTo(-12, 0); ctx.quadraticCurveTo(0, -13, 14, 0); ctx.quadraticCurveTo(0, 13, -12, 0); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.save(); ctx.clip(); ctx.fillStyle = 'rgba(255,250,230,0.7)'; ctx.fillRect(-4, -12, 3.4, 24); ctx.fillRect(3, -12, 2.6, 24); scratch(-12, -9, 26, 18, 18, INK, 0.35, -1, u); ctx.restore(); stroke(1.2, INK);
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(8.5, -2, 2, 0, 6.3); ctx.fill(); ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(9, -2, 1, 0, 6.3); ctx.fill(); ctx.restore();
}
function rumpai(x, gy, h, col, u, goyang) { var g = goyang || 0; for (var k = -1; k <= 1; k++) { var pts = [], hh = h * (1 - Math.abs(k) * 0.25); for (var i = 0; i <= 9; i++) { var t = i / 9; pts.push([x + k * 7 + Math.sin(t * 6 + u + k + g) * 5 * t, gy - hh * t]); } garisan(pts, 6.4, '#1e4a44'); garisan(pts, 4, col); } }
function pokok(x, gy, s, u, daun) {
  poli([[x - 4 * s, gy], [x - 2.4 * s, gy - 34 * s], [x + 2.4 * s, gy - 34 * s], [x + 4 * s, gy]], '#7b4a2b', 1.2, INK, '#4e2d18', 16, u);
  daun = daun || LG; [[-11, -40, 12], [11, -41, 12], [0, -52, 14], [-1, -37, 11]].forEach(function (d, i) { bulat(x + d[0] * s, gy + d[1] * s, d[2] * s, daun, 1.1, '#2d4f1a', '#2d5a1a', 22, u + i); });
  bulat(x, gy - 44 * s, 10 * s, daun, 0, null, '#cfe59a', 12, u + 9);
}
function anakBenih(x, gy, h, u) { lengkung(x, gy, x - 2, gy - h * 0.6, x + 1, gy - h, 2.6, LG_O); lengkung(x, gy, x - 2, gy - h * 0.6, x + 1, gy - h, 1.4, LG); drawLeaf(x + 1, gy - h, 7 + h * 0.2, 3 + h * 0.06, -0.5, u); drawLeaf(x + 1, gy - h, 7 + h * 0.2, 3 + h * 0.06, Math.PI + 0.5, u + 1); if (h > 22) { drawLeaf(x, gy - h * 0.55, 8 + h * 0.12, 3.4, -0.4, u + 2); drawLeaf(x, gy - h * 0.55, 8 + h * 0.12, 3.4, Math.PI + 0.4, u + 3); } }
function pasu(x, gy, s, h, u) { if (h) anakBenih(x, gy - 17 * s, h, u); poli([[x - 12 * s, gy - 18 * s], [x + 12 * s, gy - 18 * s], [x + 9 * s, gy], [x - 9 * s, gy]], '#c4613f', 1.3, INK, '#8f3e26', 26, u); kotak(x - 13.5 * s, gy - 21 * s, 27 * s, 5 * s, '#cf6b46', 1.2, INK, null, 0, u); }
function awanTinta(x, y, s, col) { ctx.beginPath(); ctx.arc(x - 14 * s, y, 9 * s, 0, 6.3); ctx.arc(x, y - 6 * s, 13 * s, 0, 6.3); ctx.arc(x + 15 * s, y, 10 * s, 0, 6.3); ctx.rect(x - 14 * s, y, 29 * s, 9 * s); ctx.fillStyle = col || '#fbf8ee'; ctx.fill(); scratch(x - 18 * s, y - 2 * s, 36 * s, 9 * s, 16, '#9aa6a6', 0.4, 0, x); garisan([[x - 24 * s, y + 9 * s], [x + 26 * s, y + 9 * s]], 1.1, INK); lengkung(x - 23 * s, y + 3 * s, x - 21 * s, y - 13 * s, x - 9 * s, y - 9 * s, 1.1, INK); lengkung(x - 11 * s, y - 13 * s, x + 2 * s, y - 27 * s, x + 12 * s, y - 9 * s, 1.1, INK); }

/* ---- alat sains ---- */
function kelalang(x, gy, s, col, u) {
  var bent = [[x - 4 * s, gy - 34 * s], [x - 4 * s, gy - 22 * s], [x - 15 * s, gy - 2 * s], [x - 13 * s, gy], [x + 13 * s, gy], [x + 15 * s, gy - 2 * s], [x + 4 * s, gy - 22 * s], [x + 4 * s, gy - 34 * s]];
  trace(bent, true); ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fill(); ctx.save(); ctx.clip(); ctx.fillStyle = col; ctx.fillRect(x - 16 * s, gy - 14 * s, 32 * s, 15 * s); scratch(x - 15 * s, gy - 13 * s, 30 * s, 13 * s, 24, INK, 0.25, -1, u); ctx.fillStyle = 'rgba(255,255,255,0.7)'; [[-5, -6, 1.8], [3, -9, 1.3], [6, -4, 1.6]].forEach(function (d) { ctx.beginPath(); ctx.arc(x + d[0] * s, gy + d[1] * s, d[2] * s, 0, 6.3); ctx.fill(); }); ctx.restore(); trace(bent, true); stroke(1.4, INK);
  kotak(x - 6 * s, gy - 37 * s, 12 * s, 3.4 * s, '#f4f1e6', 1.1, INK, null, 0, u);
}
function silinder(x, gy, w, h, aras, col, u) {
  ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.fillRect(x - w / 2, gy - h, w, h); ctx.fillStyle = col; ctx.fillRect(x - w / 2, gy - h * aras, w, h * aras); scratch(x - w / 2, gy - h * aras, w, h * aras, Math.round(w * h * aras / 40), INK, 0.2, -1.2, u);
  elips(x, gy - h * aras, w / 2, w * 0.1, 0, 'rgba(255,255,255,0.55)', 0.9, INK); kotak(x - w / 2, gy - h, w, h, null, 1.6, INK, null, 0, u);
  for (var k = 1; k < 10; k++) { var y = gy - h * k / 10; garisan([[x - w / 2, y], [x - w / 2 + (k % 5 ? w * 0.22 : w * 0.4), y]], 1, INK); if (k % 5 === 0 && w > 22) tulis(String(k * 10), x + w * 0.14, y, Math.min(9, w * 0.24)); }
  kotak(x - w * 0.72, gy - 5, w * 1.44, 6, '#e9e2cf', 1.3, INK, null, 0, u); elips(x, gy - h, w / 2 + 2, w * 0.1, 0, '#f6f3ea', 1.2, INK);
}
function termo(x, gy, h, aras, u) {
  rrect(x - 6, gy - h, 12, h, 6); ctx.fillStyle = '#fbf8ef'; ctx.fill(); stroke(1.5, INK); bulat(x, gy - 2, 9.5, '#d9543c', 1.5, INK, '#7d2214', 18, u);
  ctx.fillStyle = '#d9543c'; ctx.fillRect(x - 2, gy - h * aras, 4, h * aras - 4); for (var y = gy - 18; y > gy - h + 8; y -= 7) garisan([[x + 2.5, y], [x + 5.6, y]], 0.8, INK);
}
function jam(x, y, r, j, m, col) {
  bulat(x, y, r + 3, col || GOLD, 1.5, INK, '#8a5a1a', 30, 4); bulat(x, y, r, '#fbf8ef', 1.2, INK, null, 0, 5);
  for (var k = 0; k < 12; k++) { var a = k / 12 * 6.283; garisan([[x + Math.cos(a) * r * 0.82, y + Math.sin(a) * r * 0.82], [x + Math.cos(a) * r * 0.94, y + Math.sin(a) * r * 0.94]], k % 3 ? 0.8 : 1.6, INK); }
  var aj = j / 12 * 6.283 - 1.571, am = m / 60 * 6.283 - 1.571; garisan([[x, y], [x + Math.cos(aj) * r * 0.48, y + Math.sin(aj) * r * 0.48]], 2.2, INK); garisan([[x, y], [x + Math.cos(am) * r * 0.74, y + Math.sin(am) * r * 0.74]], 1.4, CL); ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(x, y, 1.8, 0, 6.3); ctx.fill();
}
function pembaris(x, y, w, h, rot, u) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0); kotak(0, 0, w, h, '#e8c25a', 1.4, INK, '#a8741a', Math.round(w * h / 60), u); for (var k = 0, d = 6; d < w - 3; d += 6, k++) garisan([[d, 0], [d, k % 5 ? h * 0.25 : h * 0.48]], 0.9, INK); ctx.restore(); }
function gear(x, y, r, n, isi, garis, rot, lw, ars) {
  ctx.beginPath(); for (var i = 0; i < n * 4; i++) { var a = rot + i / (n * 4) * 6.283, rr = (i % 4 < 2) ? r : r * 0.82; if (i) ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); else ctx.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } ctx.closePath();
  if (isi) { ctx.fillStyle = isi; ctx.fill(); } if (ars) { ctx.save(); ctx.clip(); scratch(x - r, y - r, r * 2, r * 2, Math.round(r * r / 8), ars, 0.5, -1, 4); ctx.restore(); } stroke(lw || 1.3, garis);
  ctx.beginPath(); ctx.arc(x, y, r * 0.34, 0, 6.3); if (isi) { ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fill(); } stroke(lw || 1.3, garis);
}
function planet(x, y, r, col, cincin, u, jalur) {
  if (cincin) { ctx.save(); ctx.translate(x, y); ctx.rotate(-0.35); ctx.beginPath(); ctx.ellipse(0, 0, r * 1.75, r * 0.42, 0, Math.PI, 6.283); stroke(3.4, '#cdb98a'); ctx.restore(); }
  bulat(x, y, r, col, 0, null, null, 0, u); ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, 6.3); ctx.clip();
  if (jalur) for (var k = -2; k < 3; k++) { ctx.fillStyle = k % 2 ? 'rgba(255,244,214,0.35)' : 'rgba(90,40,20,0.22)'; ctx.beginPath(); ctx.ellipse(x, y + k * r * 0.4, r * 1.1, r * 0.14, -0.1, 0, 6.3); ctx.fill(); }
  scratch(x - r, y - r, r * 2, r * 2, Math.round(r * r / 5), '#1a1424', 0.4, -0.8, u); scratch(x - r, y - r, r * 1.1, r, Math.round(r * r / 12), '#fff4d6', 0.45, -0.8, u + 3);
  ctx.fillStyle = 'rgba(12,10,30,0.34)'; ctx.beginPath(); ctx.arc(x + r * 0.55, y + r * 0.35, r * 1.05, 0, 6.3); ctx.arc(x - r * 0.25, y - r * 0.2, r * 1.15, 0, 6.3, true); ctx.fill('evenodd'); ctx.restore(); inkCircle(x, y, r, u, 0.5, 1.5, '#120f22');
  if (cincin) { ctx.save(); ctx.translate(x, y); ctx.rotate(-0.35); ctx.beginPath(); ctx.ellipse(0, 0, r * 1.75, r * 0.42, 0, 0, Math.PI); stroke(4.6, '#120f22'); ctx.beginPath(); ctx.ellipse(0, 0, r * 1.75, r * 0.42, 0, 0, Math.PI); stroke(3, '#e6d3a0'); ctx.restore(); }
}
function mentol(x, y, s, hidup) {
  if (hidup) { ctx.save(); ctx.globalAlpha *= 0.3; ctx.fillStyle = '#ffd76a'; ctx.beginPath(); ctx.arc(x, y, 15 * s, 0, 6.3); ctx.fill(); ctx.restore(); }
  ctx.beginPath(); ctx.arc(x, y - 1 * s, 7 * s, 2.4, 0.74); ctx.lineTo(x + 3 * s, y + 8 * s); ctx.lineTo(x - 3 * s, y + 8 * s); ctx.closePath(); ctx.fillStyle = hidup ? '#ffe08a' : '#e8e4d4'; ctx.fill(); stroke(1.3, INK);
  garisan([[x - 2.6 * s, y + 5 * s], [x - 2 * s, y], [x, y + 2.4 * s], [x + 2 * s, y], [x + 2.6 * s, y + 5 * s]], 0.9, CL_D); kotak(x - 3 * s, y + 8 * s, 6 * s, 4 * s, '#a9a493', 1, INK, null, 0, 3);
}
function pensel(x, y, p, t, rot, col, u) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); poli([[0, -t / 2], [p * 0.8, -t / 2], [p * 0.8, t / 2], [0, t / 2]], col, 1.3, INK, INK, Math.round(p * t / 60), u); garisan([[2, -t / 6], [p * 0.8, -t / 6]], 0.8, 'rgba(46,38,32,0.5)');
  poli([[p * 0.8, -t / 2], [p, 0], [p * 0.8, t / 2]], '#f0d9ae', 1.3, INK); poli([[p * 0.93, -t * 0.17], [p, 0], [p * 0.93, t * 0.17]], INK); poli([[-p * 0.07, -t / 2], [0, -t / 2], [0, t / 2], [-p * 0.07, t / 2]], '#d98a86', 1.3, INK); ctx.restore();
}
function kertas(x, y, w, h, rot, fn, isi) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.save(); ctx.globalAlpha = 0.18; ctx.fillStyle = '#000'; ctx.fillRect(3, 4, w, h); ctx.restore(); kotak(0, 0, w, h, isi || PAPER2, 1.3, INK, null, 0, Math.round(w + x)); if (fn) fn(w, h); ctx.fillStyle = CL; ctx.beginPath(); ctx.arc(w / 2, 4, 3, 0, 6.3); ctx.fill(); stroke(1, INK); ctx.restore(); }
function belon(x, y, w, h, isi, ekor) { ctx.beginPath(); ctx.ellipse(x, y, w / 2, h / 2, 0, 0, 6.3); ctx.fillStyle = isi || PAPER2; ctx.fill(); stroke(1.4, INK); poli([[x - 5 * ekor, y + h * 0.42], [x - 14 * ekor, y + h * 0.78], [x + 4 * ekor, y + h * 0.46]], isi || PAPER2, 0); garisan([[x - 5 * ekor, y + h * 0.48], [x - 14 * ekor, y + h * 0.78], [x + 4 * ekor, y + h * 0.5]], 1.4, INK); }
function palang(x, gy, w, vals, cols, h) { garisan([[x, gy - h - 4], [x, gy], [x + w + 4, gy]], 1.4, INK); var s = w / vals.length; vals.forEach(function (v, i) { kotak(x + i * s + s * 0.18, gy - h * v, s * 0.64, h * v, cols[i % cols.length], 1.1, INK, INK, Math.round(h * v * s / 50), i + 3); }); }

/* ---- lambang lima deria ---- */
function lambangDeria(k, x, y) {
  ctx.save(); ctx.translate(x, y); ctx.lineWidth = 1.3; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  bulat(0, 0, 9, PAPER2, 1.4, INK, null, 0, 4); k = k % 5; ctx.beginPath();
  if (k === 0) { ctx.moveTo(-6, 0); ctx.quadraticCurveTo(0, -6.4, 6, 0); ctx.quadraticCurveTo(0, 6.4, -6, 0); ctx.stroke(); ctx.fillStyle = WATER_D; ctx.beginPath(); ctx.arc(0, 0, 2.5, 0, 6.3); ctx.fill(); ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(0, 0, 1.2, 0, 6.3); ctx.fill(); }
  else if (k === 1) { ctx.moveTo(-3, -1); ctx.bezierCurveTo(-3.6, -7, 5, -7, 4, -1); ctx.bezierCurveTo(3.6, 1.6, 1, 2, 1, 4.4); ctx.bezierCurveTo(0.6, 6.6, -2.6, 6, -2.4, 3.6); ctx.stroke(); ctx.beginPath(); ctx.arc(0.6, -1.4, 1.7, 2.4, 6); ctx.stroke(); }
  else if (k === 2) { ctx.moveTo(0.6, -5.6); ctx.quadraticCurveTo(0, -1, -3.4, 2); ctx.quadraticCurveTo(-3.6, 4.6, 0, 4.4); ctx.quadraticCurveTo(3.4, 4.6, 3, 2.2); ctx.stroke(); }
  else if (k === 3) { ctx.moveTo(-5.4, -2); ctx.quadraticCurveTo(0, 1, 5.4, -2); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-2.8, -0.6); ctx.quadraticCurveTo(-3, 5.6, 0, 5.6); ctx.quadraticCurveTo(3, 5.6, 2.8, -0.6); ctx.fillStyle = '#e07f72'; ctx.fill(); ctx.stroke(); }
  else { for (var i = 0; i < 4; i++) { ctx.moveTo(-3.2 + i * 2, 1); ctx.lineTo(-3.6 + i * 2.3, -5 + Math.abs(i - 1.5) * 1.1); } ctx.moveTo(-3.6, 0.6); ctx.quadraticCurveTo(-3, 5.8, 0.4, 5.8); ctx.quadraticCurveTo(3.4, 5.6, 5.4, 0.4); ctx.stroke(); }
  ctx.restore();
}

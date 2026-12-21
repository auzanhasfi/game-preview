'use strict';
/* CERITA — adegan pembuka & penutup, buku log timbul (pop-up), gambar menu. */
var CUTS = {
  intro: [
    { scene: 'buku', walk: true, text: 'Hai, saya Clawd! Lihat, ini buku log seorang saintis. Tetapi halamannya penuh tompok dakwat!' },
    { scene: 'buku', lens: true, text: 'Setiap halaman menyimpan satu kemahiran proses sains. Ada enam untuk kita pulihkan!' },
    { scene: 'buku', lens: true, zoom: true, text: 'Jom kecilkan diri dan masuk ke dalam buku ini. Kita pulihkan halamannya satu demi satu!' }
  ],
  intro4: [
    { scene: 'buku', walk: true, text: 'Kita bertemu lagi! Buku log Tahun 4 ini lebih tebal. Tompok dakwat sudah menutup enam kemahiran baharu!' },
    { scene: 'buku', lens: true, text: 'Enam kemahiran baharu menunggu, daripada ruang dan masa hingga eksperimen.' },
    { scene: 'buku', lens: true, zoom: true, text: 'Kemahiran Tahun 3 juga akan diuji di gerbang ketiga. Sedia? Jom masuk!' }
  ],
  outro: [
    { scene: 'galeri', text: 'Lihat! Semua halaman sudah berwarna semula. Setiap satu ialah kemahiran yang kamu kuasai.' },
    { scene: 'bumi', text: 'Saintis di seluruh dunia menggunakan kemahiran yang sama untuk menyelesaikan masalah.' },
    { scene: 'akhir', text: 'Terima kasih, saintis muda! Teruskan memerhati, bertanya dan mencuba. Hore!' }
  ]
};
function hudCerita() { $('hCh').textContent = MODE.nama + ' · Cerita'; $('hH').innerHTML = ''; $('hI').textContent = ''; $('hS').textContent = 'Skor ' + score; }
function drawCut() {
  var s = CUTS[cut.kind][cut.step], st = cut.st;
  if (s.scene === 'galeri') drawGaleri(st); else if (s.scene === 'bumi') drawBumi(st); else drawMeja(s, st);
}
function tompok(x, y, r, u) { ctx.fillStyle = '#2e2620'; ctx.beginPath(); for (var k = 0; k <= 22; k++) { var a = k / 22 * 6.283, rr = r * (0.8 + hsh(k % 22 + u) * 0.45); ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.75); } ctx.fill(); for (k = 0; k < 5; k++) { a = hsh(k + u) * 6.283; ctx.beginPath(); ctx.arc(x + Math.cos(a) * r * 1.6, y + Math.sin(a) * r * 1.2, 1 + hsh(k * 3 + u) * 2, 0, 6.3); ctx.fill(); } }
/* buku log terbuka dengan lukisan yang timbul keluar */
function drawBuku(x, gy, o) {
  o = o || {}; var g = Math.sin(time * 1.4), k;
  ctx.save(); ctx.globalAlpha = 0.25; ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(x, gy + 2, 112, 5, 0, 0, 6.3); ctx.fill(); ctx.restore();
  poli([[x - 112, gy - 6], [x, gy + 2], [x + 112, gy - 6], [x + 98, gy - 38], [x, gy - 30], [x - 98, gy - 38]], '#8f3e26', 1.6, INK, '#4e1e10', 60, 3);
  [-1, 1].forEach(function (d) { ctx.beginPath(); ctx.moveTo(x, gy - 3); ctx.quadraticCurveTo(x + d * 50, gy - 18, x + d * 106, gy - 11); ctx.lineTo(x + d * 93, gy - 43); ctx.quadraticCurveTo(x + d * 46, gy - 50, x, gy - 35); ctx.closePath(); ctx.fillStyle = PAPER2; ctx.fill(); ctx.save(); ctx.clip(); scratch(x - 106, gy - 50, 212, 46, 60, '#cbbfa4', 0.5, 0, 7); for (k = 0; k < 4; k++) lengkung(x + d * 12, gy - 13 - k * 6, x + d * 48, gy - 25 - k * 6, x + d * 90, gy - 19 - k * 6, 0.9, '#b9ad95'); ctx.restore(); stroke(1.5, INK); });
  /* lukisan timbul */
  pembaris(x - 84, gy - 26, 74, 11, -1.35 + g * 0.01, 3);
  drawLeaf(x - 50, gy - 32, 44, 13, -2.0, 1); drawLeaf(x - 48, gy - 32, 54, 15, -1.45, 2, o.glow); drawLeaf(x - 46, gy - 32, 38, 11, -0.85, 3);
  kelalang(x + 4, gy - 30, 1.35, '#7dbccb', 4); for (k = 0; k < 3; k++) bulat(x + 2 + Math.sin(time * 2 + k * 2) * 5, gy - 82 - (time * 12 + k * 14) % 40, 2 + k * 0.7, 'rgba(255,255,255,0.7)', 0.9, WATER_D);
  planet(x + 58, gy - 88 + g * 3, 17, '#e3c88f', 1, 7, 1); garisan([[x + 56, gy - 34], [x + 58, gy - 70 + g * 3]], 0.9, '#a89a84');
  palang(x + 32, gy - 27, 44, [0.4, 0.7, 1], [CL, GOLD, LG], 24);
  rama(x - 6 + Math.sin(time * 0.9) * 16, gy - 134 + Math.cos(time * 1.3) * 7, 0.95, CL, Math.sin(time) * 0.3, 0.4 + Math.abs(Math.sin(time * 8)) * 0.6);
  jam(x - 74, gy - 122 + g * 2, 13, 10, (time * 6) % 60);
  if (o.kotor) { tompok(x - 62, gy - 30, 13, 2); tompok(x + 34, gy - 32, 12, 9); tompok(x + 78, gy - 24, 9, 15); tompok(x - 24, gy - 22, 7, 21); }
}
function drawMeja(s, st) {
  paperBg(); var akhir = s.scene === 'akhir', cx = cut.walkX, jalan = s.walk && cx > 330;
  /* tingkap & meja */
  kotak(20, 18, 74, 62, '#d6e8ea', 1.6, INK, '#a9cdd2', 40, 3); drawSun(56, 48, 13); inkLine(57, 18, 57, 80, 4, 0.4, 1.6); inkLine(20, 49, 94, 49, 5, 0.4, 1.6);
  ctx.save(); ctx.globalAlpha = 0.16; poli([[24, 80], [92, 80], [214, GROUND], [92, GROUND]], '#f2b04a'); ctx.restore();
  kotak(-6, GROUND, W + 12, 60, '#d3a673', 1.7, INK, '#8a5a34', 150, 8);
  drawBuku(158, GROUND + 2, { kotor: !akhir, glow: s.lens || akhir });
  var k = s.lens ? eOut(Math.min(1, (cut.step === 1 ? st : 1) / 0.9)) : 0, S = 1.7, lx = cx - 62 - k * 48, ly = GROUND - 44 - k * 70, lr = s.zoom ? 24 + Math.sin(time * 3) * 1.2 : 24;
  if (!akhir) {
    ctx.save(); ctx.lineCap = 'round'; garisan([[cx - 20 * S, GROUND - 17 * S], [lx + lr * 0.75, ly + lr * 0.6]], 5.6, INK); garisan([[cx - 20 * S, GROUND - 17 * S], [lx + lr * 0.75, ly + lr * 0.6]], 3.6, '#7a4a2a'); ctx.restore();
    drawLens(lx, ly, lr, function () { if (s.lens) { ctx.drawImage(duniaKecil(DUNIA[startAt]), 80 + Math.sin(time * 0.5) * 40, 50, 180, 180, lx - 26, ly - 26, 52, 52); } else { ctx.save(); ctx.translate(lx, ly); ctx.scale(2, 2); ctx.translate(-lx, -ly); drawBuku(158, GROUND + 2, { kotor: true }); ctx.restore(); } });
  }
  drawClawd(cx, GROUND, { s: S, face: -1, run: jalan, t: time, blink: Math.sin(time * 1.7) > 0.985, mood: akhir ? 'happy' : '', wave: akhir, sq: jalan ? 0 : Math.sin(time * 3) * 0.02 });
  if (akhir) { /* pingat saintis muda */
    garisan([[cx - 6, GROUND - 46], [cx, GROUND - 34], [cx + 6, GROUND - 46]], 3.4, WATER_D); bulat(cx, GROUND - 29, 8, GOLD, 1.5, INK, '#8a5a1a', 14); star4(cx, GROUND - 29, 4.4, 0.4, PAPER2, 1.4);
    for (k = 0; k < 5; k++) star4(cx - 54 + k * 27, GROUND - 74 - Math.abs(Math.sin(time * 2 + k)) * 10, 3.8, time + k, k % 2 ? '#e8b23a' : CL, 1.5);
  }
  grainOver(0.5);
}
function drawGaleri(st) { /* enam halaman berbingkai muncul satu demi satu */
  paperBg(); for (var k = 0; k < 6; k++) {
    var a = eOut(clamp((st - k * 0.28) / 0.5, 0, 1)); if (a <= 0) continue; var w = 122, h = 76, x = 32 + (k % 3) * 147, y = 84 + Math.floor(k / 3) * 90;
    ctx.save(); ctx.translate(x + w / 2, y + h / 2); ctx.rotate((k % 2 ? 1 : -1) * 0.025); ctx.scale(a, a); ctx.translate(-w / 2, -h / 2); ctx.save(); ctx.globalAlpha = 0.25; ctx.fillStyle = INK; ctx.fillRect(4, 5, w, h); ctx.restore(); kotak(0, 0, w, h, PAPER2, 1.6, INK, null, 0, k + 3); ctx.drawImage(duniaKecil(DUNIA[k]), 60, 30, 420, 198, 6, 6, w - 12, h - 24); kotak(6, 6, w - 12, h - 24, null, 1, INK, null, 0, k + 9); tulis(BAB(k).title, w / 2, h - 9, BAB(k).title.length > 20 ? 9.6 : 12, CL_D, 'tangan'); ctx.restore();
  }
  grainOver(0.4);
}
function drawBumi(st) {
  paperBg(); var r = 50 + 22 * (1 - eOut(st / 1.6)), cx = W / 2, cy = 172, k;
  bulat(cx, cy, r, '#5aa6c8', 0, null, '#2f78a0', 260, 3); ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, 6.3); ctx.clip();
  [[-0.5, -0.45, 0.42, 0.26, LG], [-0.05, 0.1, 0.32, 0.48, '#6faf3e'], [0.05, -0.05, 0.32, 0.12, '#e3c48a'], [0.55, 0.45, 0.2, 0.16, LG], [-0.7, 0.4, 0.18, 0.28, '#6faf3e'], [0.5, -0.5, 0.3, 0.14, LG]].forEach(function (c, i) { elips(cx + c[0] * r + Math.sin(time * 0.3) * 8, cy + c[1] * r, c[2] * r, c[3] * r, i, c[4], 1, LG_O); }); ctx.restore(); inkCircle(cx, cy, r, 3, 0.6, 1.8, INK);
  for (k = 0; k < 6; k++) { var a = k / 6 * 6.283 + time * 0.25, d = r + 24, x = cx + Math.cos(a) * d * 1.35, y = cy + Math.sin(a) * d * 0.86; if (k === 0) kelalang(x, y + 14, 0.8, '#8fd486', 3); else if (k === 1) mentol(x, y, 1.1, true); else if (k === 2) jam(x, y, 11, 3, (time * 6) % 60); else if (k === 3) rama(x, y, 1, CL, 0, 0.4 + Math.abs(Math.sin(time * 7)) * 0.6); else if (k === 4) palang(x - 14, y + 12, 28, [0.5, 0.8, 1], [CL, GOLD, LG], 22); else drawLens(x, y, 11); }
  grainOver(0.4);
}

/* ---------- gambar menu ---------- */
var hp = $('heroPrev'), hctx = hp.getContext('2d');
function drawMenuPreview() {
  var saved = ctx; ctx = hctx; seed = REDUCE ? 0 : Math.floor(time * 7);
  var k = 720 / 360; ctx.setTransform(k, 0, 0, k, -36 * k, -42 * k); paperBg();
  kotak(-6, GROUND, W + 12, 60, '#d3a673', 1.7, INK, '#8a5a34', 150, 8);
  drawBuku(158, GROUND + 2, { glow: true, kotor: true });
  var cx = 344 + Math.sin(time * 0.8) * 5, lx = cx - 96, ly = GROUND - 128 + Math.sin(time * 1.6) * 3;
  garisan([[cx - 32, GROUND - 26], [lx + 17, ly + 14]], 5.6, INK); garisan([[cx - 32, GROUND - 26], [lx + 17, ly + 14]], 3.6, '#7a4a2a');
  drawLens(lx, ly, 22, function () { ctx.drawImage(duniaKecil(DUNIA3[0]), 90 + Math.sin(time * 0.4) * 50, 50, 170, 170, lx - 24, ly - 24, 48, 48); });
  drawClawd(cx, GROUND, { s: 1.6, face: -1, t: time, blink: Math.sin(time * 1.7) > 0.98, sq: Math.sin(time * 3) * 0.03 });
  ctx = saved;
}
/* kad Tahun 3 / Tahun 4: jalur enam dunia, dipotong senget seperti halaman buku */
function lukisKadTahun() {
  [['kT3', DUNIA3], ['kT4', DUNIA4]].forEach(function (p) {
    var c = $(p[0]), g = c.getContext('2d'), w = c.width / 6; g.fillStyle = PAPER2; g.fillRect(0, 0, c.width, c.height);
    p[1].forEach(function (D, i) { var x = i * w, s = 12; g.save(); g.beginPath(); g.moveTo(i ? x + s : 0, 0); g.lineTo(i < 5 ? x + w + s : c.width, 0); g.lineTo(i < 5 ? x + w - s : c.width, c.height); g.lineTo(i ? x - s : 0, c.height); g.closePath(); g.clip(); g.drawImage(duniaKecil(D), 90, 20, 150, 206, x - 14, 0, w + 30, c.height); g.restore(); if (i) { g.beginPath(); g.moveTo(x + s, 0); g.lineTo(x - s, c.height); g.lineWidth = 6; g.strokeStyle = PAPER2; g.stroke(); g.lineWidth = 2; g.strokeStyle = INK; g.stroke(); } });
  });
}

'use strict';
/* DUNIA TAHUN 3 — setiap dunia ada: latar, tanah, pijak, item, dinding (gerbang), udara (zarah), musuh. */
function tanahBiasa(s, isi, garis, ars, isi2) { /* lapisan atas + badan tanah berarsir */
  var x = s.x0, w = s.x1 - s.x0, u = Math.round(x);
  ctx.fillStyle = isi2; ctx.fillRect(x, GROUND + 10, w, H); scratch(x, GROUND + 14, w, H - GROUND, Math.round(w / 2), ars, 0.55, -1.1, u + 3);
  kotak(x, GROUND, w, 13, isi, 1.8, garis, ars, Math.round(w / 5), u); inkLine(x, GROUND + 10, x, H, u + 4, 0.5, 1.6, garis); inkLine(x + w, GROUND + 10, x + w, H, u + 5, 0.5, 1.6, garis);
}
var DUNIA3 = [
  /* 1.1.1 Memerhati — taman gergasi dilihat sekecil semut */
  { id: 'taman', benih: 1, gelap: false, musuh: 'kutu', musuhWarna: '#2e3a1f', itemWarna: CL, angin: [7, -3],
    latar: function (bw, R) {
      langit(bw, ['#f6efcf', '#e6edc6', '#cfe0a0']); drawSun(120, 46, 17); awanTinta(250, 44, 0.9); awanTinta(560, 34, 1.1); awanTinta(880, 50, 0.8);
      bukit(bw, 168, 14, '#bcd48a', '#7f9c55', '#8fae5e', R, 120); bukit(bw, 196, 9, '#97bb5c', '#5c7f34', '#6d9440', R, 70);
      var k, x; for (k = 0; k < bw / 13; k++) { x = R() * bw; rumput(x, 236, 60 + R() * 80, (R() - 0.5) * 40, R() < 0.5 ? '#86b04c' : '#a5c767', '#5b8233'); }
      var c = ['#e58a6c', '#f1c4b2', '#d8714f', '#c9a4cf', '#f0b64a'];
      for (x = 50, k = 0; x < bw; x += 118 + R() * 40, k++) { bunga(x, 236, 96 + R() * 62, 20 + R() * 9, c[k % 5], k + 1); if (k % 2) cendawan(x + 56, 234, 1.1 + R() * 0.5, k % 4 === 1 ? '#cf5a3c' : '#d99a3e', k); }
      for (k = 0; k < bw / 170; k++) rama(90 + k * 170 + R() * 60, 50 + R() * 70, 0.9 + R() * 0.4, c[(k + 2) % 5], R() - 0.5);
      for (k = 0; k < bw / 16; k++) { x = R() * bw; rumput(x, 240, 26 + R() * 34, (R() - 0.5) * 22, R() < 0.5 ? LG : '#5b9434', LG_O); }
      for (k = 0; k < bw / 60; k++) { x = R() * bw; var y = 120 + R() * 80; bulat(x, y, 2.6, 'rgba(225,245,250,0.9)', 0.8, WATER_D); }
    },
    tanah: function (s) { tanahBiasa(s, LG, LG_O, '#3f2a18', '#8a5e3b'); for (var x = s.x0 + 5; x < s.x1 - 4; x += 11) { var c = jt(x, 2) * 5; garisan([[x, GROUND + 1], [x + c, GROUND - 5 - hsh(x) * 3]], 1.5, LG_O); } for (x = s.x0 + 26; x < s.x1 - 12; x += 58) elips(x, GROUND + 27 + hsh(x) * 8, 6, 3.6, hsh(x), '#c9a77c', 1, INK); },
    pijak: function (p) { ctx.save(); ctx.globalAlpha = 0.25; ctx.fillStyle = '#1d3a10'; ctx.beginPath(); ctx.ellipse(p.x + p.w / 2 + 3, p.y + 10, p.w / 2, 5, 0, 0, 6.3); ctx.fill(); ctx.restore(); ctx.beginPath(); ctx.moveTo(p.x - 3, p.y + 3); ctx.quadraticCurveTo(p.x + p.w / 2, p.y - 5, p.x + p.w + 6, p.y + 1); ctx.quadraticCurveTo(p.x + p.w / 2, p.y + 19, p.x - 3, p.y + 3); ctx.closePath(); ctx.fillStyle = LG_L; ctx.fill(); ctx.save(); ctx.clip(); scratch(p.x, p.y, p.w, 12, 26, LG_D, 0.6, -1.1, p.u); ctx.restore(); stroke(1.6, LG_O); inkLine(p.x + 2, p.y + 4, p.x + p.w, p.y + 3, p.u, 0.3, 1.3, VEIN); },
    item: function (x, y, it) { lambangDeria(it.k, x, y); },
    dinding: function (x) { kotak(x, -10, 16, GROUND + 10, '#7fae45', 1.8, LG_O, LG_D, 90, 11); for (var y = 14; y < GROUND - 8; y += 32) { poli([[x, y], [x - 9, y + 4], [x, y + 9]], LG_D, 1.3, LG_O); poli([[x + 16, y + 15], [x + 25, y + 19], [x + 16, y + 24]], LG_D, 1.3, LG_O); } },
    udara: function (a) { ctx.globalAlpha = 0.75; ctx.translate(a.x, a.y); ctx.rotate(a.ph + Math.sin(time + a.ph) * 0.4); garisan([[0, 0], [0, 6]], 0.7, '#7c7462'); for (var k = -2; k <= 2; k++) garisan([[0, 0], [k * 1.9, -4 + Math.abs(k) * 0.7]], 0.7, '#fffdf2'); } },

  /* 1.1.2 Mengelas — muzium spesimen */
  { id: 'muzium', benih: 2, gelap: false, musuh: 'dakwat', musuhWarna: '#3a3550', itemWarna: '#d8714f', angin: [3, 4],
    latar: function (bw, R) {
      ctx.fillStyle = '#ead8b4'; ctx.fillRect(0, 0, bw, H); var k, x, y; for (x = 0; x < bw; x += 22) { ctx.fillStyle = 'rgba(196,150,90,0.16)'; ctx.fillRect(x, 0, 11, H); } scratch(0, 0, bw, H, Math.round(bw * 1.2), '#b98f55', 0.35, -1.4, 3);
      var c = ['#d8714f', '#4f9db3', '#e2a93b', '#7a9f4a', '#a8749c'];
      for (x = 14, k = 0; x < bw; k++) {
        if (k % 3 === 0) { /* bingkai rama-rama tersusun ikut warna */
          kotak(x, 26, 128, 100, '#8a5a34', 1.6, INK, '#4e2d18', 120); kotak(x + 7, 33, 114, 86, '#fbf4e0', 1.2, INK);
          for (var r = 0; r < 3; r++) for (var q = 0; q < 4; q++) { rama(x + 22 + q * 28, 49 + r * 27, 0.72, c[(r + k) % 5], 0); garisan([[x + 14 + q * 28, 62 + r * 27], [x + 30 + q * 28, 62 + r * 27]], 0.7, '#a08a62'); }
          x += 146;
        } else if (k % 3 === 1) { /* rak balang */
          for (r = 0; r < 2; r++) { y = 84 + r * 62; kotak(x, y, 138, 7, '#a06a3c', 1.4, INK, '#5c371b', 40); for (q = 0; q < 4; q++) { var jx = x + 20 + q * 33; kotak(jx - 11, y - 34, 22, 34, 'rgba(236,244,236,0.85)', 1.3, INK); kotak(jx - 9, y - 39, 18, 6, c[(q + r) % 5], 1.2, INK); if ((q + r) % 3 === 0) drawLeaf(jx - 3, y - 6, 20, 5, -1.3, q); else if ((q + r) % 3 === 1) { bulat(jx, y - 9, 6, '#f0cda8', 1.1, INK, '#a8693f', 12); lengkung(jx - 5, y - 9, jx, y - 17, jx + 5, y - 9, 0.9, INK); } else { bulat(jx - 4, y - 6, 4, '#8d8577', 1, INK); bulat(jx + 4, y - 7, 5, '#b5ab98', 1, INK); } } }
          x += 154;
        } else { /* laci kabinet berlabel */
          kotak(x, 44, 104, 190, '#b27a47', 1.6, INK, '#6b3f1f', 260); for (r = 0; r < 5; r++) for (q = 0; q < 2; q++) { kotak(x + 6 + q * 48, 52 + r * 35, 44, 30, '#c89058', 1.2, INK, '#7d4c26', 30); kotak(x + 17 + q * 48, 58 + r * 35, 22, 9, '#fbf4e0', 0.9, INK); bulat(x + 28 + q * 48, 75 + r * 35, 2.4, GOLD, 1, INK); }
          bulat(x + 30, 30, 13, '#f1dcc0', 1.4, INK, '#b08a5a', 30); ctx.beginPath(); for (var a = 0; a < 26; a++) { var rr = 12 - a * 0.45; ctx.lineTo(x + 30 + Math.cos(a * 0.6) * rr, 30 + Math.sin(a * 0.6) * rr); } stroke(1, INK); drawLeaf(x + 66, 43, 30, 9, -1.1, k); drawLeaf(x + 74, 43, 26, 8, -1.9, k + 2);
          x += 120;
        }
      }
      kotak(-4, 206, bw + 8, 10, '#8a5a34', 1.4, INK, '#4e2d18', bw / 3);
    },
    tanah: function (s) { tanahBiasa(s, '#c98d54', '#4e2d18', '#7a4a26', '#9a6538'); for (var x = s.x0 + 34; x < s.x1 - 4; x += 44) { inkLine(x, GROUND + 13, x + 1, H, x, 0.5, 1.2, '#5c371b'); ctx.fillStyle = '#5c371b'; ctx.beginPath(); ctx.arc(x + 5, GROUND + 19, 1.3, 0, 6.3); ctx.fill(); } },
    pijak: function (p) { kotak(p.x, p.y, p.w, 7, '#a06a3c', 1.5, INK, '#5c371b', 20, p.u); poli([[p.x + 7, p.y + 7], [p.x + 7, p.y + 17], [p.x + 18, p.y + 7]], '#8a5a34', 1.2, INK); poli([[p.x + p.w - 7, p.y + 7], [p.x + p.w - 7, p.y + 17], [p.x + p.w - 18, p.y + 7]], '#8a5a34', 1.2, INK); },
    item: function (x, y, it) { rama(x, y, 0.72, ['#d8714f', '#4f9db3', '#e2a93b'][it.k % 3], Math.sin(it.t) * 0.2, 0.45 + Math.abs(Math.sin(it.t * 7)) * 0.55); },
    dinding: function (x) { kotak(x - 8, -10, 32, GROUND + 10, '#a5683a', 1.8, INK, '#5c371b', 200, 11); for (var y = 10; y < GROUND - 30; y += 50) kotak(x - 4, y, 24, 40, '#c08a52', 1.1, INK, '#7d4c26', 30, y); inkLine(x + 8, -10, x + 8, GROUND, 12, 0.3, 1.8, INK); bulat(x + 3, 128, 2.6, GOLD, 1, INK); bulat(x + 13, 128, 2.6, GOLD, 1, INK); },
    udara: function (a) { ctx.globalAlpha = 0.45; ctx.fillStyle = '#fffaf0'; ctx.beginPath(); ctx.arc(a.x, a.y, 1.3 * a.s, 0, 6.3); ctx.fill(); } },

  /* 1.1.3 Mengukur — kota silinder, pembaris dan jam */
  { id: 'ukur', benih: 3, gelap: false, musuh: 'dakwat', musuhWarna: '#44586a', itemWarna: '#e2a93b', angin: [-6, 1],
    latar: function (bw, R) {
      langit(bw, ['#cfe3e8', '#e3eee8', '#f3ecd6']); var k, x; scratch(0, 0, bw, 150, Math.round(bw * 0.8), '#9cc0ca', 0.35, -0.3, 3); awanTinta(170, 40, 1); awanTinta(470, 30, 0.8); awanTinta(760, 46, 1.1); awanTinta(1060, 34, 0.9);
      ctx.globalAlpha = 0.4; for (x = -10; x < bw; x += 40 + R() * 26) { var h = 70 + R() * 70; kotak(x, 230 - h, 26 + R() * 14, h, '#a9c9cf', 1, '#6d939c', '#86adb6', 60); for (k = 0; k < h / 10; k++) garisan([[x, 230 - h + 8 + k * 10], [x + 9, 230 - h + 8 + k * 10]], 0.8, '#6d939c'); } ctx.globalAlpha = 1;
      var c = ['#e58a6c', '#7dbccb', '#a9c96a', '#e9b94f'];
      for (x = 46, k = 0; x < bw; k++) {
        if (k % 4 === 0) { silinder(x + 10, 234, 46, 150, 0.45 + R() * 0.4, c[k / 4 % 4 | 0], k + 2); x += 78; }
        else if (k % 4 === 1) { ctx.save(); pembaris(x + 24, 234, 176, 26, -1.571, k); ctx.restore(); jam(x + 74, 74, 23, 10, 10); kotak(x + 70, 100, 8, 134, '#8a6a4a', 1.4, INK, '#4e2d18', 40); x += 126; }
        else if (k % 4 === 2) { termo(x + 4, 214, 140, 0.4 + R() * 0.4, k); silinder(x + 42, 234, 28, 96, 0.6, c[(k + 1) % 4], k); x += 88; }
        else { /* neraca */ kotak(x + 38, 110, 7, 124, '#b98a3c', 1.4, INK, '#6b4a14', 30); inkLine(x, 122, x + 84, 106, k, 0.4, 3.4, INK); [[x, 122, 34], [x + 84, 106, 34]].forEach(function (p, i) { garisan([[p[0], p[1]], [p[0] - 16, p[1] + p[2]]], 0.9, INK); garisan([[p[0], p[1]], [p[0] + 16, p[1] + p[2]]], 0.9, INK); ctx.beginPath(); ctx.arc(p[0], p[1] + p[2], 17, 0, Math.PI); ctx.closePath(); ctx.fillStyle = GOLD; ctx.fill(); stroke(1.3, INK); if (i) bulat(p[0], p[1] + p[2] - 6, 6, '#d9543c', 1.1, INK); else kotak(p[0] - 7, p[1] + p[2] - 13, 14, 13, '#8d8577', 1.2, INK, INK, 10); }); bulat(x + 41, 108, 5, GOLD, 1.2, INK); x += 122; }
      }
    },
    tanah: function (s) { /* tanah ialah pembaris gergasi */ var w = s.x1 - s.x0; tanahBiasa(s, '#efc95e', '#6b4a14', '#a8741a', '#d9a93f'); for (var x = s.x0 + 8, k = 0; x < s.x1 - 4; x += 8, k++) { var b = k % 5 === 0; garisan([[x, GROUND + 1], [x, GROUND + (b ? 12 : 7)]], b ? 1.5 : 0.9, INK); if (k % 10 === 0) tulis(String(k / 10), x + 0.5, GROUND + 22, 9, '#5a3d10', 'serif'); } },
    pijak: function (p) { kotak(p.x, p.y, p.w, 11, '#f4efe0', 1.5, INK, null, 0, p.u); for (var x = p.x + 5, k = 0; x < p.x + p.w - 2; x += 5, k++) garisan([[x, p.y], [x, p.y + (k % 5 ? 3.5 : 6.5)]], 0.8, CL_D); bulat(p.x + p.w, p.y + 5.5, 6.5, '#4f9db3', 1.4, INK, '#2d6478', 10, p.u); },
    item: function (x, y) { poli([[x - 7, y + 7], [x - 5, y - 3], [x + 5, y - 3], [x + 7, y + 7]], GOLD, 1.3, INK, '#8a5a1a', 8); bulat(x, y - 6, 2.8, GOLD, 1.2, INK); tulis('g', x, y + 2.2, 7.5, INK, 'serif'); },
    dinding: function (x, o) { rrect(x - 4, -16, 24, GROUND + 14, 11); ctx.fillStyle = '#fbf8ef'; ctx.fill(); stroke(1.8, INK); ctx.fillStyle = '#d9543c'; ctx.fillRect(x + 4, 40 - o * 40, 8, GROUND - 60 + o * 40); for (var y = 12; y < GROUND - 34; y += 9) garisan([[x + 13, y], [x + 19, y]], 0.9, INK); bulat(x + 8, GROUND - 14, 14, '#d9543c', 1.8, INK, '#7d2214', 24, 5); },
    udara: function (a) { ctx.globalAlpha = 0.5; tulis(String(Math.floor(a.ph * 1.6)), a.x, a.y, 9 * a.s, '#5f8792', 'tangan'); } },

  /* 1.1.4 Membuat inferens — dasar tasik: yang timbul di atas, yang tenggelam di bawah */
  { id: 'tasik', benih: 4, gelap: false, musuh: 'ikan', musuhWarna: '#e58a4a', itemWarna: '#ffe9a0', angin: [0, -16],
    latar: function (bw, R) {
      langit(bw, ['#7fc3c4', '#4f9ea6', '#2f7480', '#24596a']); ctx.fillStyle = '#f3ead0'; ctx.fillRect(0, 0, bw, 34); awanTinta(120, 18, 0.7); awanTinta(520, 14, 0.8); awanTinta(980, 18, 0.7); var k, x, y;
      scratch(0, 40, bw, 190, Math.round(bw * 2), '#1d4c5a', 0.4, -0.15, 3); scratch(0, 40, bw, 120, Math.round(bw * 0.8), '#b9e2dc', 0.4, -0.15, 8);
      ctx.save(); ctx.globalAlpha = 0.13; ctx.fillStyle = '#fff8d8'; for (x = 20; x < bw; x += 150) { ctx.beginPath(); ctx.moveTo(x, 36); ctx.lineTo(x + 30, 36); ctx.lineTo(x + 110, 236); ctx.lineTo(x + 34, 236); ctx.fill(); } ctx.restore();
      var om = []; for (x = -4; x < bw + 6; x += 8) om.push([x, 36 + Math.sin(x / 13) * 2.4]); garisan(om, 4, '#e8f6f2'); garisan(om, 1.5, INK);
      for (x = 70, k = 0; x < bw; x += 128, k++) { /* benda timbul */
        if (k % 4 === 0) { poli([[x - 30, 26], [x + 30, 26], [x + 20, 42], [x - 20, 42]], '#b27a47', 1.5, INK, '#5c371b', 36); garisan([[x, 26], [x, -8]], 2, '#6b3f1f'); poli([[x + 2, -8], [x + 24, 20], [x + 2, 20]], '#f7f1df', 1.3, INK); }
        else if (k % 4 === 1) { kotak(x - 9, 25, 18, 21, '#cf9f68', 1.4, INK, '#7d4c26', 26); tulis('gabus', x, 56, 10, '#eafaf6', 'tangan'); }
        else if (k % 4 === 2) { elips(x, 34, 15, 9, 0, '#f1c84f', 1.4, INK); bulat(x + 11, 23, 7, '#f1c84f', 1.3, INK); poli([[x + 17, 21], [x + 24, 24], [x + 17, 26]], '#e07a3c', 1.1, INK); ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(x + 12, 21, 1.2, 0, 6.3); ctx.fill(); }
        else { drawLeaf(x - 18, 36, 38, 8, 0, k); }
      }
      bukit(bw, 206, 10, '#2c6470', '#17404c', '#1a4a56', R, 80);
      for (x = 30, k = 0; x < bw; x += 54 + R() * 40, k++) rumpai(x, 238, 50 + R() * 70, k % 2 ? '#5fa06a' : '#3f8a72', k);
      var c = ['#e58a4a', '#e9c15a', '#d9604a', '#f0e2c0']; for (k = 0; k < bw / 62; k++) ikan(R() * bw, 66 + R() * 110, 0.6 + R() * 0.6, c[k % 4], R() < 0.5 ? 1 : -1, k + 3);
      for (x = 60, k = 0; x < bw; x += 140, k++) { /* benda tenggelam */ if (k % 3 === 0) { bulat(x, 214, 13, '#8d8577', 1.5, INK, '#4b453b', 40); bulat(x + 18, 219, 8, '#a59c8a', 1.3, INK, '#4b453b', 20); } else if (k % 3 === 1) { ctx.beginPath(); ctx.arc(x, 208, 8, 0, 6.3); stroke(5, INK); stroke(3, GOLD); garisan([[x + 8, 210], [x + 32, 216]], 5, INK); garisan([[x + 8, 210], [x + 32, 216]], 3, GOLD); garisan([[x + 27, 215], [x + 25, 223]], 3.4, INK); } else { poli([[x - 18, 222], [x - 18, 204], [x + 18, 204], [x + 18, 222]], '#a5683a', 1.5, INK, '#4e2d18', 40); ctx.beginPath(); ctx.ellipse(x, 204, 18, 9, 0, Math.PI, 0); ctx.closePath(); ctx.fillStyle = '#b97a46'; ctx.fill(); stroke(1.5, INK); kotak(x - 3, 201, 6, 8, GOLD, 1.1, INK); } }
    },
    tanah: function (s) { tanahBiasa(s, '#ecd49a', '#7a5a2a', '#b08a4a', '#c9a565'); for (var x = s.x0 + 14; x < s.x1 - 10; x += 38) { var h = hsh(x); if (h < 0.4) { ctx.beginPath(); ctx.arc(x, GROUND + 26, 5, Math.PI, 0); ctx.closePath(); ctx.fillStyle = '#f0b9a0'; ctx.fill(); stroke(1.1, INK); garisan([[x, GROUND + 26], [x, GROUND + 21.5]], 0.7, INK); } else elips(x, GROUND + 26 + h * 6, 4.6, 2.8, h, '#a59c8a', 1, INK); } },
    pijak: function (p) { kotak(p.x, p.y, p.w, 11, '#c58f56', 1.6, INK, '#6b3f1f', 26, p.u); inkLine(p.x + 5, p.y + 5, p.x + p.w - 8, p.y + 5.5, p.u, 0.5, 0.9, '#6b3f1f'); for (var k = 0; k < 3; k++) { var by = (time * 14 + k * 11 + p.u) % 30; ctx.globalAlpha = 1 - by / 30; bulat(p.x + p.w * (0.25 + k * 0.25), p.y + 24 - by * 0.4, 2, 'rgba(255,255,255,0.4)', 0.8, '#e8f6f2'); ctx.globalAlpha = 1; } },
    item: function (x, y, it) { ctx.translate(x, y); ctx.rotate(Math.sin(it.t * 2) * 0.2); garisan([[3, 4], [8, 9]], 4.2, INK); garisan([[3, 4], [8, 9]], 2.4, '#b27a47'); bulat(-1, -1, 6.4, 'rgba(232,248,246,0.95)', 0, null); inkCircle(-1, -1, 6.4, 3, 0.2, 3.2, INK); inkCircle(-1, -1, 6.4, 3, 0.2, 1.7, GOLD); tulis('?', -1, -0.4, 9, CL_D, 'tangan'); },
    dinding: function (x) { for (var k = 0; k < 3; k++) { var pts = []; for (var y = GROUND; y > -14; y -= 10) pts.push([x - 4 + k * 12 + Math.sin(y / 17 + k * 2 + time * 1.4) * 3.4, y]); garisan(pts, 12, '#173f3c'); garisan(pts, 9, k % 2 ? '#4e9a6c' : '#3a8266'); for (y = 6; y < GROUND; y += 17) garisan([[x - 4 + k * 12 - 3, y], [x - 4 + k * 12 + 3, y - 5]], 0.9, '#bfe3b0'); } },
    udara: function (a) { ctx.globalAlpha = 0.7; ctx.beginPath(); ctx.arc(a.x, a.y, 3.4 * a.s, 0, 6.3); ctx.fillStyle = 'rgba(255,255,255,0.14)'; ctx.fill(); ctx.lineWidth = 0.9; ctx.strokeStyle = '#e4f6f3'; ctx.stroke(); } },

  /* 1.1.5 Meramal — langit malam dan orbit planet */
  { id: 'suria', benih: 5, gelap: true, musuh: 'duri', musuhWarna: '#c9583a', itemWarna: '#ffd76a', angin: [-22, 14],
    latar: function (bw, R) {
      langit(bw, ['#141a36', '#1f2850', '#33366a', '#4a3f6e']); var k, x, y; scratch(0, 0, bw, H, Math.round(bw * 2), '#4a5490', 0.35, -0.5, 3);
      for (x = 60; x < bw; x += 260) { var g = ctx.createRadialGradient(x, 90, 5, x, 90, 130); g.addColorStop(0, 'rgba(190,130,170,0.32)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(x - 140, 0, 280, H); }
      for (k = 0; k < bw / 3.4; k++) { ctx.fillStyle = R() < 0.3 ? '#ffd76a' : '#f6f0dc'; ctx.globalAlpha = 0.4 + R() * 0.6; ctx.beginPath(); ctx.arc(R() * bw, R() * 215, 0.5 + R() * 0.9, 0, 6.3); ctx.fill(); } ctx.globalAlpha = 1;
      for (k = 0; k < bw / 70; k++) star4(R() * bw, R() * 180, 2.5 + R() * 2.5, R(), '#fff0bd', 1);
      ctx.setLineDash([5, 5]); for (k = 1; k < 9; k++) { ctx.beginPath(); ctx.ellipse(-20, 120, 60 + k * 118, 70 + k * 34, 0, 0, 6.3); ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(232,220,180,0.4)'; ctx.stroke(); } ctx.setLineDash([]);
      bulat(-6, 118, 66, '#f2a93b', 2, '#8a4a16', '#c9601f', 420); for (k = 0; k < 16; k++) { var a = -1.5 + k / 15 * 3; inkLine(-6 + Math.cos(a) * 73, 118 + Math.sin(a) * 73, -6 + Math.cos(a) * (84 + k % 2 * 8), 118 + Math.sin(a) * (84 + k % 2 * 8), k, 0.5, 2, '#f2c14e'); }
      planet(122, 78, 9, '#b7a58c', 0, 2); planet(196, 140, 14, '#e6bd7a', 0, 3); planet(288, 70, 17, '#5aa6c8', 0, 4); ctx.save(); ctx.beginPath(); ctx.arc(288, 70, 17, 0, 6.3); ctx.clip(); elips(283, 66, 8, 6, 0.4, LG, 1, LG_O); elips(296, 78, 6, 4, 0, LG, 1, LG_O); ctx.restore(); bulat(316, 54, 5, '#d9d3c4', 1.1, '#120f22', '#8d8577', 8);
      planet(388, 132, 13, '#c9583a', 0, 5); planet(530, 84, 42, '#d9a26a', 0, 6, 1); elips(546, 100, 9, 5, -0.1, '#b5492e', 1.1, '#120f22'); planet(706, 118, 30, '#e3c88f', 1, 7, 1); planet(858, 70, 22, '#8fcfd0', 0, 8); planet(974, 132, 21, '#4a6fc0', 0, 9);
      if (bw > 1000) { planet(1130, 80, 15, '#a8749c', 1, 10); }
      ctx.save(); for (k = 0; k < bw / 300; k++) { x = 210 + k * 300; y = 28 + R() * 20; for (a = 0; a < 7; a++) lengkung(x, y, x + 30, y - 10 + a * 2, x + 58 + a * 3, y - 16 + a * 3, 1, 'rgba(255,240,190,0.55)'); bulat(x, y, 4, '#fff0bd', 1.1, '#120f22'); } ctx.restore();
      bukit(bw, 214, 9, '#5a5478', '#26213f', '#38335a', R, 60);
    },
    tanah: function (s) { tanahBiasa(s, '#c4bcae', '#26213f', '#7d7566', '#8d8577'); for (var x = s.x0 + 24; x < s.x1 - 16; x += 52) { var r = 7 + hsh(x) * 6; elips(x, GROUND + 6, r, 3, 0, '#9a9182', 1.1, '#4b453b'); elips(x + 14, GROUND + 28, r * 0.7, 4, 0, '#6d6659', 1.1, '#3a352c'); } },
    pijak: function (p) { ctx.beginPath(); ctx.moveTo(p.x - 2, p.y + 3); ctx.quadraticCurveTo(p.x + 5, p.y - 1, p.x + p.w / 2, p.y); ctx.quadraticCurveTo(p.x + p.w - 4, p.y - 1, p.x + p.w + 2, p.y + 4); ctx.quadraticCurveTo(p.x + p.w * 0.7, p.y + 19, p.x + p.w * 0.4, p.y + 16); ctx.quadraticCurveTo(p.x + 5, p.y + 15, p.x - 2, p.y + 3); ctx.closePath(); ctx.fillStyle = '#a39a8a'; ctx.fill(); ctx.save(); ctx.clip(); scratch(p.x, p.y, p.w, 18, 34, '#4b453b', 0.6, -1, p.u); ctx.restore(); stroke(1.6, '#1b1730'); elips(p.x + p.w * 0.35, p.y + 7, 5, 2.6, 0, '#847b6c', 1, '#3a352c'); },
    item: function (x, y, it) { ctx.save(); ctx.globalAlpha = 0.3 + Math.sin(it.t * 6) * 0.12; ctx.fillStyle = '#ffd76a'; ctx.beginPath(); ctx.arc(x, y, 11, 0, 6.3); ctx.fill(); ctx.restore(); var pts = []; for (var k = 0; k < 10; k++) { var a = k / 10 * 6.283 - 1.571 + Math.sin(it.t) * 0.2, r = k % 2 ? 3.6 : 8; pts.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); } poli(pts, '#ffd76a', 1.3, '#7a4a10'); },
    dinding: function (x) { for (var y = 4, k = 0; y < GROUND; y += 27, k++) { bulat(x + 8 + (k % 2 ? 3 : -3), y, 15, k % 2 ? '#8a6f62' : '#a08474', 1.7, '#1b1730', '#4b352c', 40, k + 3); elips(x + 5 + (k % 2 ? 4 : -2), y - 3, 4, 2.6, 0.3, '#6d5549', 0.9, '#1b1730'); } },
    udara: function (a) { ctx.globalAlpha = 0.65; ctx.fillStyle = '#fff0bd'; ctx.beginPath(); ctx.arc(a.x, a.y, 1.4 * a.s, 0, 6.3); ctx.fill(); ctx.globalAlpha = 0.3; garisan([[a.x, a.y], [a.x + 12, a.y - 8]], 1, '#fff0bd'); } },

  /* 1.1.6 Berkomunikasi — studio poster, carta dan pensel */
  { id: 'studio', benih: 6, gelap: false, musuh: 'dakwat', musuhWarna: '#2e2620', itemWarna: '#4f9db3', angin: [6, 9],
    latar: function (bw, R) {
      ctx.fillStyle = '#f1e3cf'; ctx.fillRect(0, 0, bw, H); scratch(0, 0, bw, H, Math.round(bw * 1.4), '#d8b993', 0.4, -0.7, 3); var k, x, c = ['#d8714f', '#6fa83c', '#4f9db3', '#e2a93b', '#a8749c'];
      for (x = 0; x < bw; x += 9) { ctx.fillStyle = 'rgba(180,130,90,0.13)'; ctx.fillRect(x, 0, 1, H); }
      for (x = 18, k = 0; x < bw; k++) {
        var j = k % 5;
        if (j === 0) { kertas(x, 34, 104, 132, -0.04, function (w) { tulis('Struktur gigi', w / 2, 16, 13, CL_D, 'tangan'); ctx.beginPath(); ctx.moveTo(24, 56); ctx.bezierCurveTo(24, 26, 50, 36, 52, 38); ctx.bezierCurveTo(56, 34, 82, 28, 80, 56); ctx.bezierCurveTo(78, 78, 72, 84, 68, 116); ctx.bezierCurveTo(62, 118, 60, 88, 52, 88); ctx.bezierCurveTo(44, 88, 42, 118, 36, 116); ctx.bezierCurveTo(32, 84, 26, 76, 24, 56); ctx.closePath(); ctx.fillStyle = '#fffdf4'; ctx.fill(); stroke(1.6, INK); ctx.beginPath(); ctx.moveTo(36, 56); ctx.quadraticCurveTo(52, 44, 68, 56); ctx.quadraticCurveTo(66, 78, 52, 78); ctx.quadraticCurveTo(38, 78, 36, 56); ctx.closePath(); ctx.fillStyle = '#f0c9a4'; ctx.fill(); stroke(1.1, INK); elips(52, 64, 6, 8, 0, '#d9604a', 1, INK); inkLine(80, 50, 96, 40, 3, 0.2, 0.9); inkLine(58, 64, 97, 70, 4, 0.2, 0.9); }); x += 124; }
        else if (j === 1) { kertas(x, 52, 118, 92, 0.03, function (w) { tulis('Buah kegemaran', w / 2, 15, 13, LG_O, 'tangan'); palang(18, 80, 84, [0.55, 0.95, 0.7, 0.35], c, 48); }); x += 136; }
        else if (j === 2) { kertas(x, 30, 112, 118, -0.02, function (w) { tulis('Piramid makanan', w / 2, 15, 13, CL_D, 'tangan'); for (var r = 0; r < 4; r++) { var a = r * 11, y = 28 + r * 21; poli([[w / 2 - a - 1, y], [w / 2 + a + 1, y], [w / 2 + a + 11, y + 20], [w / 2 - a - 11, y + 20]], ['#d9604a', '#e9b94f', '#8fb85a', '#e8d3a2'][r], 1.2, INK, INK, 14 + r * 8, r + 2); } }); x += 130; }
        else if (j === 3) { kertas(x, 58, 132, 80, 0.02, function (w) { tulis('Carta alir', w / 2, 14, 13, WATER_D, 'tangan'); for (var r = 0; r < 3; r++) { rrect(8 + r * 42, 32, 32, 22, 5); ctx.fillStyle = c[r]; ctx.fill(); stroke(1.2, INK); if (r < 2) { garisan([[41 + r * 42, 43], [48 + r * 42, 43]], 1.4, INK); garisan([[45 + r * 42, 40], [49 + r * 42, 43], [45 + r * 42, 46]], 1.4, INK); } garisan([[12 + r * 42, 64], [36 + r * 42, 64]], 1, '#a89a84'); } }); x += 150; }
        else { belon(x + 44, 70, 92, 56, ['#fbf8ef', '#dff0f2', '#fbe6d6'][k % 3], k % 2 ? 1 : -1); for (var r = 0; r < 3; r++) inkLine(x + 16, 58 + r * 11, x + 72 - r * 9, 58 + r * 11, r + k, 0.8, 1.6, '#8d8577'); mentol(x + 70, 126, 1.2, true); x += 112; }
      }
      for (x = 26, k = 0; x < bw; x += 84 + R() * 40, k++) pensel(x, 244, 74 + R() * 34, 15, -1.571 + (R() - 0.5) * 0.35, c[k % 5], k + 2);
      kotak(-4, 214, bw + 8, 30, '#c9a06c', 1.5, INK, '#7d4c26', bw / 2);
    },
    tanah: function (s) { /* buku nota bergaris */ var w = s.x1 - s.x0, u = Math.round(s.x0); ctx.fillStyle = PAPER2; ctx.fillRect(s.x0, GROUND, w, H); for (var y = GROUND + 12; y < H; y += 10) inkLine(s.x0, y, s.x1, y, y, 0.3, 0.8, '#a9c6d6'); inkLine(s.x0 + 26, GROUND, s.x0 + 26, H, u, 0.3, 1, '#e0a08c'); kotak(s.x0, GROUND, w, 5, '#4f9db3', 1.6, INK, '#2d6478', w / 8, u); inkLine(s.x0, GROUND, s.x0, H, u + 4, 0.5, 1.7, INK); inkLine(s.x1, GROUND, s.x1, H, u + 5, 0.5, 1.7, INK); for (var x = s.x0 + 12; x < s.x1 - 6; x += 18) { ctx.beginPath(); ctx.arc(x, GROUND + 3, 4, 2.6, 6.8); stroke(1.8, '#6d6659'); } },
    pijak: function (p) { pensel(p.x + 3, p.y + 5.5, p.w + 6, 11, 0, ['#d8714f', '#6fa83c', '#e2a93b', '#a8749c'][p.u % 4], p.u); },
    item: function (x, y, it) { belon(x, y - 1, 18, 13, ['#dff0f2', '#fbe6d6', '#e6f0cc'][it.k % 3], 0.5); garisan([[x - 4.5, y - 3], [x + 4.5, y - 3]], 1.2, INK); garisan([[x - 4.5, y + 0.6], [x + 1.5, y + 0.6]], 1.2, INK); },
    dinding: function (x) { pensel(x + 1, GROUND + 2, GROUND + 6, 15, -1.571, '#d8714f', 4); pensel(x + 16, GROUND + 2, GROUND - 8, 15, -1.571, '#4f9db3', 5); },
    udara: function (a) { ctx.globalAlpha = 0.6; ctx.translate(a.x, a.y); ctx.rotate(a.ph + time * 0.6 * a.v); ctx.fillStyle = ['#d8714f', '#6fa83c', '#4f9db3', '#e2a93b'][Math.floor(a.ph) % 4]; ctx.fillRect(-2.6, -1.4, 5.2, 2.8); } }
];

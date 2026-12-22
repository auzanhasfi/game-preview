/* Bulat Terbang — flappy 3D + gerbang soal matematika.
   Keadaan: menu → soal(mulai) → siap → main ⇄ soal(gerbang/hidup) → hasil.  Jeda bisa dari main.
   Fisika langkah tetap 1/120 s; window.__game dipakai uji otomatis. */
(function () {
  'use strict';
  var T = window.THREE;
  var $ = function (s) { return document.querySelector(s); };
  function baca(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }
  function simpan(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function jepit(v, a, b) { return Math.max(a, Math.min(b, v)); }

  // ---------------- aturan dunia ----------------
  var W = {
    lantai: -4.6, atap: 7.2, k: 0.95, gerbangTiap: 5, nyawa: 3
  };
  // Tingkat terbang (terpisah dari kelas: kelas hanya mengatur soal).
  // Mudah: celah lebar, jatuh pelan, menara jarang & tingginya tidak melompat jauh. Sulit: kebalikannya.
  var TINGKAT = {
    mudah: { celah: 4.7, laju: 2.5, jarak: 6.6, gravitasi: -21, kepak: 7.8, jatuhMaks: -9.5, r: 0.32, geser: 1.8, tepi: 1.6 },
    sulit: { celah: 3.1, laju: 4.3, jarak: 4.7, gravitasi: -33, kepak: 9.9, jatuhMaks: -15, r: 0.42, geser: 3.8, tepi: 0.7 }
  };
  function terapkanTingkat() { var t = TINGKAT[G.tingkat] || TINGKAT.mudah; for (var k in t) W[k] = t[k]; }
  var WARNA = { or: 0xF05323, mango: 0xF8A81B, hijau: 0x12946A, ungu: 0x8B7BE8, krem: 0xF9F3E5, ink: 0x191512, pasir: 0xEDD6A8, rumput: 0x2BC48A };
  var PALET_KOLOM = [WARNA.or, WARNA.hijau, WARNA.ungu, WARNA.mango];
  var SIMBOL = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '+', '−', '×', ':', '='];

  var G = {
    keadaan: 'menu', kelas: baca('bt_kelas', 1), tingkat: baca('bt_tingkat', 'mudah'), skor: 0, nyawa: W.nyawa, benar: 0, total: 0,
    terbaik: baca('bt_terbaik2', {}), soal: null, jenisSoal: null, terkunci: false,
    b: { x: -3, y: 0.9, vy: 0 }, pipa: [], waktu: 0, kebal: 0, siapY: 0.9, autopilot: false, nomorPipa: 0, terbaikBaru: false
  };
  Bunyi.nyala = baca('bt_suara', true);

  // ---------------- three.js ----------------
  var kanvas = $('#dunia');
  var renderer = new T.WebGLRenderer({ canvas: kanvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = T.SRGBColorSpace;
  var scene = new T.Scene();
  var cam = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 100);
  var PUSAT_Y = 0.9;
  cam.position.set(-2.2, PUSAT_Y + 3.2, 20); cam.lookAt(0, PUSAT_Y, 0);

  scene.add(new T.HemisphereLight(0xFFF4E2, 0xC98B6B, 1.6));
  var matahari = new T.DirectionalLight(0xFFFFFF, 1.9); matahari.position.set(-4, 8, 10); scene.add(matahari);

  function teksturKanvas(w, h, gambar) {
    var c = document.createElement('canvas'); c.width = w; c.height = h; gambar(c.getContext('2d'), w, h);
    var t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
  }
  // langit
  scene.background = teksturKanvas(4, 256, function (g, w, h) {
    var l = g.createLinearGradient(0, 0, 0, h); l.addColorStop(0, '#FFB98E'); l.addColorStop(.55, '#FFDDB8'); l.addColorStop(1, '#FFF4E0');
    g.fillStyle = l; g.fillRect(0, 0, w, h);
  });
  var gradien = new T.DataTexture(new Uint8Array([110, 190, 255]), 3, 1, T.RedFormat);
  gradien.minFilter = gradien.magFilter = T.NearestFilter; gradien.needsUpdate = true;
  function toon(warna, map) { return new T.MeshToonMaterial({ color: warna, gradientMap: gradien, map: map || null }); }
  var matGaris = new T.MeshBasicMaterial({ color: WARNA.ink, side: T.BackSide });

  // ---------- Si Bulat ----------
  var MUKA_INK = '#5E1B08';
  function gambarMuka(g, w, h, ekspresi) {
    g.fillStyle = '#F05323'; g.fillRect(0, 0, w, h);
    var lg = g.createLinearGradient(0, 0, 0, h); lg.addColorStop(0, 'rgba(255,255,255,.18)'); lg.addColorStop(.5, 'rgba(255,255,255,0)'); g.fillStyle = lg; g.fillRect(0, 0, w, h);
    var cx = 0.31 * w, cy = 0.52 * h, s = w / 512 * 2.4;
    g.save(); g.translate(cx, cy); g.scale(s, s);
    g.fillStyle = 'rgba(94,27,8,.18)';
    g.beginPath(); g.ellipse(-36, 14, 10, 6, 0, 0, 7); g.ellipse(36, 14, 10, 6, 0, 0, 7); g.fill();
    g.strokeStyle = MUKA_INK; g.fillStyle = MUKA_INK; g.lineWidth = 5.5; g.lineCap = 'round'; g.lineJoin = 'round';
    function busur(x, y, lebar, tinggi) { g.beginPath(); g.moveTo(x - lebar, y); g.quadraticCurveTo(x, y - tinggi, x + lebar, y); g.stroke(); }
    if (ekspresi === 'oops') {
      g.beginPath(); g.moveTo(-28, -16); g.lineTo(-16, -8); g.lineTo(-28, 0); g.moveTo(28, -16); g.lineTo(16, -8); g.lineTo(28, 0); g.stroke();
      g.beginPath(); g.moveTo(-12, 16); g.quadraticCurveTo(-6, 9, 0, 16); g.quadraticCurveTo(6, 23, 12, 16); g.stroke();
    } else if (ekspresi === 'wow') {
      g.beginPath(); g.arc(-20, -8, 6, 0, 7); g.arc(20, -8, 6, 0, 7); g.fill();
      g.beginPath(); g.ellipse(0, 15, 6, 8, 0, 0, 7); g.fill();
    } else if (ekspresi === 'happy') {
      busur(-20, -6, 12, 18); busur(20, -6, 12, 18);
      g.beginPath(); g.moveTo(-18, 8); g.quadraticCurveTo(0, 32, 18, 8); g.closePath(); g.fill();
    } else {
      g.beginPath(); g.arc(-20, -8, 5.5, 0, 7); g.arc(20, -8, 5.5, 0, 7); g.fill();
      g.beginPath(); g.moveTo(-15, 9); g.quadraticCurveTo(0, 24, 15, 9); g.stroke();
    }
    g.restore();
  }
  var kanvasMuka = document.createElement('canvas'); kanvasMuka.width = 512; kanvasMuka.height = 256;
  var texMuka = new T.CanvasTexture(kanvasMuka); texMuka.colorSpace = T.SRGBColorSpace; texMuka.anisotropy = 4;
  var ekspresiKini = '';
  function ekspresi(e) { if (e === ekspresiKini) return; ekspresiKini = e; gambarMuka(kanvasMuka.getContext('2d'), 512, 256, e); texMuka.needsUpdate = true; }
  ekspresi('calm');

  var burung = new T.Group(); scene.add(burung);
  var badanGeo = new T.SphereGeometry(0.5, 40, 24);
  var badan = new T.Mesh(badanGeo, toon(0xFFFFFF, texMuka)); burung.add(badan);
  var garisBadan = new T.Mesh(badanGeo, matGaris); garisBadan.scale.setScalar(1.09); burung.add(garisBadan);
  // ikat kepala mango + dua ekor pita
  var ikat = new T.Mesh(new T.TorusGeometry(0.435, 0.075, 10, 40), toon(WARNA.mango));
  ikat.rotation.x = Math.PI / 2; ikat.rotation.y = -0.18; ikat.position.y = 0.25; burung.add(ikat);
  [[0.28, 0.12], [-0.28, -0.1]].forEach(function (p) {
    var pita = new T.Mesh(new T.BoxGeometry(0.34, 0.1, 0.05), toon(WARNA.mango));
    pita.position.set(-0.62, 0.2 + p[1] * 0.4, p[0] * 0.3); pita.rotation.z = p[0] > 0 ? 0.35 : -0.25; burung.add(pita);
    var gp = new T.Mesh(pita.geometry, matGaris); gp.scale.set(1.25, 1.6, 1.8); pita.add(gp);
  });
  // sayap (depan & belakang) berporos di bahu
  var sayap = [];
  [1, -1].forEach(function (sisi) {
    var poros = new T.Group(); poros.position.set(-0.32, 0.12, 0.3 * sisi);
    var bentuk = new T.SphereGeometry(0.5, 20, 12);
    var s = new T.Mesh(bentuk, toon(WARNA.krem)); s.scale.set(0.42, 0.1, 0.26); s.position.set(-0.2, 0.02, 0.12 * sisi);
    var gs = new T.Mesh(bentuk, matGaris); gs.scale.set(0.48, 0.16, 0.31); gs.position.copy(s.position);
    poros.add(s); poros.add(gs); poros.userData.sisi = sisi; burung.add(poros); sayap.push(poros);
  });
  // bayangan bulat di tanah
  var bayang = new T.Mesh(new T.CircleGeometry(0.45, 24), new T.MeshBasicMaterial({ color: 0x8A4A2A, transparent: true, opacity: 0.22 }));
  bayang.rotation.x = -Math.PI / 2; bayang.position.y = W.lantai + 0.01; scene.add(bayang);

  // ---------- tanah ----------
  var texTanah = teksturKanvas(256, 64, function (g, w, h) {
    g.fillStyle = '#2BC48A'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#21A877'; for (var i = 0; i < 8; i++) { g.beginPath(); g.moveTo(i * 32, h); g.lineTo(i * 32 + 16, 0); g.lineTo(i * 32 + 32, 0); g.lineTo(i * 32 + 16, h); g.fill(); }
  });
  texTanah.wrapS = texTanah.wrapT = T.RepeatWrapping; texTanah.repeat.set(60, 1);
  var rumput = new T.Mesh(new T.BoxGeometry(240, 0.42, 7), [toon(0xFFFFFF, texTanah), toon(0xFFFFFF, texTanah), toon(WARNA.rumput), toon(WARNA.rumput), toon(0xFFFFFF, texTanah), toon(0xFFFFFF, texTanah)]);
  rumput.position.set(0, W.lantai - 0.21, 0); scene.add(rumput);
  var garisRumput = new T.Mesh(new T.BoxGeometry(240, 0.12, 7.02), new T.MeshBasicMaterial({ color: WARNA.ink })); garisRumput.position.set(0, W.lantai - 0.42, 0); scene.add(garisRumput);
  var tanah = new T.Mesh(new T.BoxGeometry(240, 12, 7), toon(WARNA.pasir)); tanah.position.set(0, W.lantai - 6.45, 0); scene.add(tanah);
  // kerikil yang ikut bergerak — memberi rasa laju
  var kerikil = [];
  for (var i = 0; i < 26; i++) {
    var kr = new T.Mesh(new T.DodecahedronGeometry(0.12 + Math.random() * 0.12), toon(i % 3 ? 0xD9B98A : 0xC79A66));
    kr.position.set(-30 + i * 2.4 + Math.random(), W.lantai - 0.9 - Math.random() * 2.2, 3.6); scene.add(kr); kerikil.push(kr);
  }

  // ---------- awan & simbol jauh ----------
  var awan = [], bentukAwan = new T.SphereGeometry(1, 16, 10), matAwan = toon(0xFFFFFF);
  for (i = 0; i < 7; i++) {
    var a = new T.Group();
    [[0, 0, 1], [0.9, -0.15, 0.75], [-0.9, -0.2, 0.7], [0.35, 0.45, 0.65]].forEach(function (p) { var m = new T.Mesh(bentukAwan, matAwan); m.position.set(p[0], p[1], 0); m.scale.set(p[2], p[2] * 0.8, p[2] * 0.6); a.add(m); });
    a.position.set(-26 + i * 8 + Math.random() * 3, 1 + Math.random() * 7, -6 - Math.random() * 3); a.scale.setScalar(0.6 + Math.random() * 0.5);
    scene.add(a); awan.push(a);
  }
  var simbolJauh = [];
  ['+', '×', '=', ':', '−', '%', '½', '7', '3'].forEach(function (s, i) {
    var tx = teksturKanvas(128, 128, function (g) { g.font = '700 100px "Lilita One", Arial Rounded MT Bold, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = 'rgba(240,83,35,.20)'; g.fillText(s, 64, 70); });
    var sp = new T.Sprite(new T.SpriteMaterial({ map: tx, depthWrite: false })); sp.scale.setScalar(2.2 + Math.random() * 1.6);
    sp.position.set(-24 + i * 6, -1 + Math.random() * 9, -12); scene.add(sp); simbolJauh.push(sp);
  });

  // ---------- menara angka ----------
  var geoKubus = new T.BoxGeometry(W.k * 0.97, W.k * 0.97, W.k * 0.97);
  var cacheMat = {};
  function matKubus(warna, simbol) {
    var kunci = warna + simbol; if (cacheMat[kunci]) return cacheMat[kunci];
    var hex = '#' + warna.toString(16).padStart(6, '0');
    var depan = teksturKanvas(128, 128, function (g) {
      g.fillStyle = hex; g.fillRect(0, 0, 128, 128);
      g.fillStyle = '#F9F3E5'; g.beginPath(); g.roundRect ? g.roundRect(18, 18, 92, 92, 18) : g.rect(18, 18, 92, 92); g.fill();
      g.font = '400 72px "Lilita One", Arial Rounded MT Bold, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#191512'; g.fillText(simbol, 64, 70);
    });
    var sisi = toon(warna);
    return (cacheMat[kunci] = [sisi, sisi, sisi, sisi, toon(0xFFFFFF, depan), sisi]);
  }
  var geoTutup = new T.BoxGeometry(1.3, 0.34, 1.3), matTutup = toon(WARNA.krem);
  var geoTutupGaris = new T.BoxGeometry(1.42, 0.46, 1.42);
  var matGerbang = toon(0xFFD43B);
  var texTanya = teksturKanvas(128, 128, function (g) { g.font = '400 104px "Lilita One", Arial Rounded MT Bold, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 12; g.strokeStyle = '#191512'; g.strokeText('?', 64, 70); g.fillStyle = '#FFD43B'; g.fillText('?', 64, 70); });

  function kolom(grp, dari, ke, arah, warna) {
    // tumpuk kubus dari tepi celah (dari) menjauh sampai melewati ke
    var n = Math.ceil(Math.abs(ke - dari) / W.k) + 1;
    for (var i = 0; i < n; i++) {
      var m = new T.Mesh(geoKubus, matKubus(warna, SIMBOL[(Math.random() * SIMBOL.length) | 0]));
      m.position.y = dari + arah * (W.k / 2 + i * W.k); grp.add(m);
    }
    var tinggi = n * W.k, garis = new T.Mesh(new T.BoxGeometry(W.k + 0.1, tinggi + 0.1, W.k + 0.1), matGaris);
    garis.position.y = dari + arah * tinggi / 2; grp.add(garis);
    var tutup = new T.Mesh(geoTutup, matTutup); tutup.position.y = dari + arah * 0.17; grp.add(tutup);
    var tg = new T.Mesh(geoTutupGaris, matGaris); tg.position.y = tutup.position.y; grp.add(tg);
  }
  function buatPipa(x) {
    G.nomorPipa++;
    var celah = W.celah, min = W.lantai + celah / 2 + 0.2 + W.tepi, maks = W.atap - celah / 2 - 0.4 - W.tepi;
    var akhir = G.pipa[G.pipa.length - 1], cy = min + Math.random() * (maks - min);
    if (akhir) cy = jepit(cy, akhir.cy - W.geser, akhir.cy + W.geser); // jangan melompat terlalu jauh
    var grp = new T.Group(), warna = PALET_KOLOM[G.nomorPipa % PALET_KOLOM.length];
    kolom(grp, cy - celah / 2, W.lantai - 1.5, -1, warna);
    kolom(grp, cy + celah / 2, W.atap + 7, 1, warna);
    var gerbang = G.nomorPipa % W.gerbangTiap === 0, cincin = null;
    if (gerbang) {
      cincin = new T.Group();
      var tor = new T.Mesh(new T.TorusGeometry(celah / 2 - 0.35, 0.11, 10, 40), matGerbang);
      var tanya = new T.Sprite(new T.SpriteMaterial({ map: texTanya, depthWrite: false })); tanya.scale.setScalar(1.25);
      cincin.add(tor); cincin.add(tanya); cincin.position.y = cy; grp.add(cincin);
    }
    grp.position.x = x; scene.add(grp);
    var p = { x: x, cy: cy, celah: celah, grp: grp, gerbang: gerbang, cincin: cincin, lewat: false };
    G.pipa.push(p); return p;
  }
  function buangPipa(p) { scene.remove(p.grp); p.grp.traverse(function (o) { if (o.geometry && o.geometry !== geoKubus && o.geometry !== geoTutup && o.geometry !== geoTutupGaris) o.geometry.dispose(); }); }
  function kosongkanPipa() { G.pipa.forEach(buangPipa); G.pipa = []; }

  // ---------- ukuran layar ----------
  var kiri = -10, kanan = 10;
  function ukur() {
    var w = window.innerWidth, h = window.innerHeight, a = w / h, vh = Math.max(13, 8.4 / a);
    cam.top = vh / 2; cam.bottom = -vh / 2; cam.left = -vh * a / 2; cam.right = vh * a / 2; cam.updateProjectionMatrix();
    renderer.setSize(w, h, false);
    kiri = cam.left; kanan = cam.right;
    G.b.x = Math.max(kiri + 2.1, -4.2);
  }
  window.addEventListener('resize', ukur); ukur();

  function isiPipa() {
    var akhir = G.pipa[G.pipa.length - 1];
    if (!akhir) buatPipa(Math.max(kanan + 1.5, G.b.x + 7.5));
    while (G.pipa[G.pipa.length - 1].x < kanan + 2) buatPipa(G.pipa[G.pipa.length - 1].x + W.jarak);
    while (G.pipa.length && G.pipa[0].x < kiri - 3) buangPipa(G.pipa.shift());
  }

  // ---------- tabrakan: lingkaran vs kotak ----------
  function kenaKotak(cx, cy, r, x0, x1, y0, y1) { var dx = cx - jepit(cx, x0, x1), dy = cy - jepit(cy, y0, y1); return dx * dx + dy * dy < r * r; }
  function kena(p) {
    var b = G.b, r = W.r, bawah = p.cy - p.celah / 2, atas = p.cy + p.celah / 2, hk = W.k / 2;
    if (Math.abs(b.x - p.x) > 1.4) return false;
    return kenaKotak(b.x, b.y, r, p.x - hk, p.x + hk, -99, bawah) || kenaKotak(b.x, b.y, r, p.x - hk, p.x + hk, atas, 99) ||
      kenaKotak(b.x, b.y, r, p.x - 0.65, p.x + 0.65, bawah - 0.34, bawah) || kenaKotak(b.x, b.y, r, p.x - 0.65, p.x + 0.65, atas, atas + 0.34);
  }

  // ---------- fisika ----------
  var gerakDunia = 0, guncang = 0, kepakAnim = 0;
  function langkah(dt) {
    G.waktu += dt;
    var b = G.b;
    if (G.keadaan === 'siap' || G.keadaan === 'menu') { b.vy = 0; b.y = G.siapY + Math.sin(G.waktu * 3.2) * 0.22; return; }
    if (G.keadaan === 'jatuh') { b.vy = Math.max(b.vy + W.gravitasi * dt, W.jatuhMaks); b.y = Math.max(W.lantai + W.r, b.y + b.vy * dt); return; }
    if (G.keadaan !== 'main') return;
    if (G.autopilot) autopilot();
    b.vy = Math.max(b.vy + W.gravitasi * dt, W.jatuhMaks); b.y += b.vy * dt;
    if (b.y > W.atap) { b.y = W.atap; b.vy = Math.min(b.vy, 0); }
    var v = W.laju * dt; gerakDunia += v;
    for (var i = 0; i < G.pipa.length; i++) { var p = G.pipa[i]; p.x -= v; p.grp.position.x = p.x; }
    isiPipa();
    G.kebal = Math.max(0, G.kebal - dt);
    for (i = 0; i < G.pipa.length; i++) {
      p = G.pipa[i];
      if (!p.lewat && p.x + 0.65 < b.x - W.r) {
        p.lewat = true; G.skor++; Bunyi.poin(); hudSkor(); lompatTeks('+1');
        if (p.gerbang) { if (p.cincin) p.grp.remove(p.cincin); Bunyi.gerbang(); bukaSoal('gerbang'); return; }
      }
    }
    if (G.kebal > 0) return;
    if (b.y - W.r < W.lantai) { tabrak(); return; }
    for (i = 0; i < G.pipa.length; i++) if (kena(G.pipa[i])) { tabrak(); return; }
  }
  function autopilot() { // hanya untuk uji otomatis
    var b = G.b, target = null;
    for (var i = 0; i < G.pipa.length; i++) if (G.pipa[i].x + 0.7 > b.x - W.r) { target = G.pipa[i]; break; }
    var ty = target ? target.cy - 0.35 : PUSAT_Y;
    if (b.y < ty && b.vy < 1.5) kepak();
  }
  function kepak() {
    if (G.keadaan === 'siap') { G.keadaan = 'main'; $('#petunjuk').hidden = true; }
    if (G.keadaan !== 'main') return;
    G.b.vy = W.kepak; kepakAnim = 1; Bunyi.kepak();
  }

  // ---------- render ----------
  function render() {
    var b = G.b, t = G.waktu;
    burung.position.set(b.x + (guncang ? (Math.random() - .5) * guncang : 0), b.y, 0);
    var rot = G.keadaan === 'main' || G.keadaan === 'jatuh' ? jepit(b.vy * 0.065, -1.1, 0.5) : Math.sin(t * 2) * 0.08;
    burung.rotation.z += (rot - burung.rotation.z) * 0.25;
    burung.rotation.y = -0.25;
    kepakAnim = Math.max(0, kepakAnim - 0.06);
    var sudut = G.keadaan === 'jatuh' ? 0.3 : Math.sin(t * (G.keadaan === 'main' ? 16 : 9)) * 0.55 + kepakAnim * 0.9;
    sayap.forEach(function (s) { s.rotation.x = sudut * s.userData.sisi; s.rotation.z = 0.2; });
    var tinggi = b.y - W.lantai; bayang.position.x = b.x; bayang.scale.setScalar(jepit(1.2 - tinggi * 0.07, 0.35, 1.1));
    // parallax
    texTanah.offset.x = (gerakDunia / 4) % 1;
    kerikil.forEach(function (k, i) { k.position.x = (((-30 + i * 2.4 - gerakDunia) % 62.4) + 62.4) % 62.4 - 30; });
    awan.forEach(function (a, i) { a.position.x = (((-26 + i * 8 - gerakDunia * 0.25 + t * 0.15) % 56) + 56) % 56 - 28; });
    simbolJauh.forEach(function (s, i) { s.position.x = (((-24 + i * 6 - gerakDunia * 0.1) % 54) + 54) % 54 - 27; s.position.y += Math.sin(t + i) * 0.002; });
    G.pipa.forEach(function (p) { if (p.cincin) { p.cincin.children[0].rotation.y = t * 2; p.cincin.children[1].position.y = Math.sin(t * 3) * 0.1; } });
    guncang = Math.max(0, guncang - 0.02);
    renderer.render(scene, cam);
  }

  var DT = 1 / 120, sisaWaktu = 0, waktuLalu = performance.now();
  function putaran(kini) {
    var dt = Math.min(0.1, (kini - waktuLalu) / 1000); waktuLalu = kini; sisaWaktu += dt;
    while (sisaWaktu >= DT) { langkah(DT); sisaWaktu -= DT; }
    render(); requestAnimationFrame(putaran);
  }

  // ---------------- UI ----------------
  var LAYAR = ['menu', 'soal', 'jeda', 'hasil'];
  function tampil(nama) { LAYAR.forEach(function (n) { $('#layar-' + n).classList.toggle('aktif', n === nama); }); }
  function hudNyawa() {
    var h = ''; for (var i = 0; i < W.nyawa; i++) h += '<span class="' + (i < G.nyawa ? '' : 'mati') + '">❤️</span>';
    $('#nyawa').innerHTML = h; $('#soal-nyawa').innerHTML = 'Nyawa ' + h;
  }
  function hudSkor() {
    var el = $('#skor'); el.textContent = G.skor; el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop');
    var sisa = W.gerbangTiap - (G.skor % W.gerbangTiap), pil = $('#menuju-gerbang');
    pil.textContent = sisa === W.gerbangTiap && G.skor > 0 ? 'Gerbang soalan dilepasi!' : 'Gerbang soalan ' + (G.skor % W.gerbangTiap) + '/' + W.gerbangTiap;
    pil.classList.toggle('dekat', sisa === 1);
  }
  function lompatTeks(t) {
    var v = new T.Vector3(G.b.x, G.b.y + 0.8, 0).project(cam), el = document.createElement('div');
    el.className = 'lompat'; el.textContent = t; el.style.left = ((v.x + 1) / 2 * innerWidth - 14) + 'px'; el.style.top = ((1 - v.y) / 2 * innerHeight - 20) + 'px';
    $('#lompat').appendChild(el); setTimeout(function () { el.remove(); }, 820);
  }
  function hudSuara() { $('#btn-suara').textContent = Bunyi.nyala ? '🔊' : '🔈'; $('#btn-suara').setAttribute('aria-pressed', Bunyi.nyala); }

  // maskot SVG kecil untuk kartu (bentuk sama dengan Si Bulat app Claude No Code)
  var MUKA_SVG = {
    thinking: '<path d="M76 82 L76 82" stroke-width="17"/><path d="M124 82 L124 82" stroke-width="17"/><path d="M86 116 Q99 125 113 119"/>',
    happy: '<path d="M58 84 Q74 66 90 84"/><path d="M110 84 Q126 66 142 84"/><path d="M52 100 Q100 154 148 100"/>',
    cheer: '<path d="M56 82 Q74 62 92 82"/><path d="M108 82 Q126 62 144 82"/><path d="M62 102 Q100 152 138 102 Z" fill="#5E1B08" stroke="none"/>',
    oops: '<path d="M64 74 L82 86 L64 98"/><path d="M136 74 L118 86 L136 98"/><path d="M78 124 Q88 112 100 124 Q112 136 122 124" stroke-width="6"/>',
    sad: '<path d="M62 92 Q76 82 90 92"/><path d="M110 92 Q124 82 138 92"/><path d="M70 130 Q100 108 130 130"/>'
  };
  function maskot(el, pose, anim) {
    el.innerHTML = '<svg viewBox="-10 -10 220 220" aria-hidden="true">' +
      '<path d="M104 12 C156 6 192 50 186 100 C180 152 146 190 96 188 C46 186 10 148 12 96 C14 46 52 18 104 12 Z" fill="#F05323" stroke="#191512" stroke-width="7"/>' +
      '<path d="M22 64 Q100 30 182 62 L186 80 Q100 48 18 82 Z" fill="#F8A81B" stroke="#191512" stroke-width="6" stroke-linejoin="round"/>' +
      '<path d="M60 40 C80 26 110 22 132 28" stroke="#fff" stroke-opacity=".35" stroke-width="10" fill="none" stroke-linecap="round"/>' +
      '<g fill="#5E1B08" opacity=".16"><ellipse cx="46" cy="114" rx="13" ry="8"/><ellipse cx="154" cy="114" rx="13" ry="8"/></g>' +
      '<g stroke="#5E1B08" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="none">' + MUKA_SVG[pose] + '</g></svg>';
    el.classList.remove('goyang', 'lompat-m'); void el.offsetWidth; if (anim) el.classList.add(anim);
  }

  var JUDUL_SOAL = {
    mulai: ['Soalan pemanas badan', 'Jawab betul untuk berlepas!'],
    gerbang: ['Gerbang Soalan!', 'Jawab betul dahulu, baru boleh terus terbang.'],
    hidup: ['Aduh, terlanggar!', 'Jawab betul supaya Si Bulat boleh terbang lagi.']
  };
  function bukaSoal(jenis) {
    G.keadaan = 'soal'; G.jenisSoal = jenis; G.terkunci = false; G.soal = Soal.buat(G.kelas);
    $('#soal-jenis').textContent = JUDUL_SOAL[jenis][0]; $('#soal-ajak').textContent = JUDUL_SOAL[jenis][1];
    $('#soal-teks').textContent = G.soal.teks + ' = ?';
    if (/\?/.test(G.soal.teks)) $('#soal-teks').textContent = G.soal.teks;
    var h = '';
    G.soal.pilihan.forEach(function (n, i) { h += '<button class="opsi" data-i="' + i + '" data-uji="opsi' + i + '"><small>' + (i + 1) + '</small>' + n + '</button>'; });
    $('#pilihan').innerHTML = h; $('#umpan').hidden = true; hudNyawa();
    maskot($('#maskot-soal'), jenis === 'hidup' ? 'oops' : 'thinking', 'goyang');
    ekspresi(jenis === 'hidup' ? 'oops' : 'wow');
    tampil('soal');
    setTimeout(function () { var o = $('.opsi'); if (o && G.keadaan === 'soal') o.focus({ preventScroll: true }); }, 60);
  }
  function jawab(i) {
    if (G.keadaan !== 'soal' || G.terkunci) return;
    G.terkunci = true; G.total++;
    var s = G.soal, betul = s.pilihan[i] === s.jawab, tombol = document.querySelectorAll('.opsi');
    tombol.forEach(function (b) { b.disabled = true; if (s.pilihan[+b.dataset.i] === s.jawab) b.classList.add('benar'); });
    if (betul) {
      G.benar++; Bunyi.benar(); maskot($('#maskot-soal'), 'cheer', 'lompat-m'); ekspresi('happy');
      setTimeout(function () { if (G.keadaan === 'soal') lanjutTerbang(); }, 750);
    } else {
      tombol[i].classList.add('salah'); Bunyi.salah(); maskot($('#maskot-soal'), 'sad', 'goyang'); ekspresi('oops');
      var kena = G.jenisSoal !== 'mulai';
      if (kena) { G.nyawa--; hudNyawa(); }
      var habis = G.nyawa <= 0;
      $('#umpan-teks').innerHTML = '<b>Jawapan: ' + s.jawab + '.</b> ' + s.jelas + (kena ? (habis ? ' Nyawa habis!' : ' Nyawa −1, cuba soalan lain.') : ' Cuba soalan lain, ya!');
      $('#btn-soal-lagi').textContent = habis ? 'Lihat keputusan' : 'Soalan seterusnya';
      $('#umpan').hidden = false; setTimeout(function () { $('#btn-soal-lagi').focus({ preventScroll: true }); }, 50);
    }
  }
  function soalLagi() { if (G.nyawa <= 0) selesai(); else bukaSoal(G.jenisSoal); }
  function lanjutTerbang() {
    var b = G.b;
    if (G.jenisSoal === 'hidup') {
      // singkirkan menara di dekat Si Bulat, lalu terbang dari tengah
      G.pipa = G.pipa.filter(function (p) { if (p.x < b.x + 4.5 && !p.lewat) { buangPipa(p); return false; } return true; });
      if (!G.pipa.some(function (p) { return !p.lewat; })) { var akhir = G.pipa[G.pipa.length - 1]; buatPipa(Math.max(b.x + 6, akhir ? akhir.x + W.jarak : 0)); }
      b.y = PUSAT_Y + 0.5; G.kebal = 1.2;
    }
    G.siapY = jepit(b.y, W.lantai + 1.2, W.atap - 1); b.vy = 0;
    G.keadaan = 'siap'; ekspresi('calm'); tampil(null); $('#hud').hidden = false; $('#petunjuk').hidden = false;
  }
  function tabrak() {
    G.keadaan = 'jatuh'; G.nyawa--; hudNyawa(); Bunyi.tabrak(); guncang = 0.25; ekspresi('oops'); G.b.vy = Math.min(G.b.vy, 2);
    setTimeout(function () { if (G.keadaan !== 'jatuh') return; if (G.nyawa <= 0) selesai(); else bukaSoal('hidup'); }, 850);
  }
  function selesai() {
    G.keadaan = 'hasil'; $('#hud').hidden = true; $('#petunjuk').hidden = true;
    var kunci = G.kelas + '-' + G.tingkat, lama = G.terbaik[kunci] || 0; G.terbaikBaru = G.skor > lama;
    if (G.terbaikBaru) { G.terbaik[kunci] = G.skor; simpan('bt_terbaik2', G.terbaik); }
    $('#hasil-skor').textContent = G.skor;
    $('#hasil-terbaik').innerHTML = G.terbaik[kunci] + (G.terbaikBaru ? '<span class="baru">BAHARU</span>' : '');
    $('#hasil-benar').textContent = G.benar + '/' + G.total;
    var persen = G.total ? G.benar / G.total : 0;
    $('#hasil-kicker').textContent = (G.terbaikBaru ? 'Rekod baharu!' : 'Penerbangan tamat') + ' · ' + (G.tingkat === 'sulit' ? 'Sukar' : 'Mudah');
    $('#hasil-pesan').textContent = persen >= 0.8 ? 'Hebat awak mengira! Si Bulat bangga.' : persen >= 0.5 ? 'Bagus! Berlatih lagi supaya makin pantas.' : 'Tidak mengapa — baca penerangannya, kemudian cuba lagi.';
    maskot($('#maskot-hasil'), G.terbaikBaru || persen >= 0.8 ? 'cheer' : 'happy', 'lompat-m');
    ekspresi('calm'); tampil('hasil'); isiTerbaikMenu();
  }
  function mulai() {
    Bunyi.siap(); terapkanTingkat(); kosongkanPipa(); G.nomorPipa = 0; gerakDunia = 0;
    G.skor = 0; G.nyawa = W.nyawa; G.benar = 0; G.total = 0; G.kebal = 0;
    G.b.y = PUSAT_Y; G.b.vy = 0; G.siapY = PUSAT_Y; ukur(); isiPipa();
    $('#skor').textContent = '0'; hudSkor(); $('#skor').classList.remove('pop'); hudNyawa();
    bukaSoal('mulai');
  }
  function keMenu() {
    G.keadaan = 'menu'; kosongkanPipa(); $('#hud').hidden = true; $('#petunjuk').hidden = true; G.siapY = PUSAT_Y; ekspresi('calm'); tampil('menu'); isiTerbaikMenu();
  }
  function jeda() { if (G.keadaan !== 'main' && G.keadaan !== 'siap') return; G.keadaanSebelum = G.keadaan; G.keadaan = 'jeda'; tampil('jeda'); }
  function lanjut() { if (G.keadaan !== 'jeda') return; G.siapY = G.b.y; G.keadaan = 'siap'; tampil(null); $('#petunjuk').hidden = false; }
  function pilihKelas(k) {
    G.kelas = k; simpan('bt_kelas', k);
    document.querySelectorAll('[data-kelas]').forEach(function (b) { b.setAttribute('aria-checked', String(+b.dataset.kelas === k)); });
  }
  function pilihTingkat(t) {
    G.tingkat = TINGKAT[t] ? t : 'mudah'; simpan('bt_tingkat', G.tingkat); terapkanTingkat();
    document.querySelectorAll('.tkt').forEach(function (b) { b.setAttribute('aria-checked', String(b.dataset.tingkat === G.tingkat)); });
    isiTerbaikMenu();
  }
  function isiTerbaikMenu() { document.querySelectorAll('[data-terbaik]').forEach(function (el) { var v = G.terbaik[el.dataset.terbaik + '-' + G.tingkat] || 0; el.textContent = v ? 'Terbaik ' + v : ''; }); }

  // ---------- input ----------
  document.querySelectorAll('.tkt').forEach(function (b) { b.addEventListener('click', function () { Bunyi.klik(); pilihTingkat(b.dataset.tingkat); }); });
  document.querySelectorAll('[data-kelas]').forEach(function (b) { b.addEventListener('click', function () { Bunyi.klik(); pilihKelas(+b.dataset.kelas); }); });
  $('#btn-mula').addEventListener('click', mulai);
  $('#pilihan').addEventListener('click', function (e) { var b = e.target.closest('.opsi'); if (b) jawab(+b.dataset.i); });
  $('#btn-soal-lagi').addEventListener('click', soalLagi);
  $('#btn-jeda').addEventListener('click', function (e) { e.stopPropagation(); jeda(); });
  $('#btn-suara').addEventListener('click', function (e) { e.stopPropagation(); Bunyi.nyala = !Bunyi.nyala; simpan('bt_suara', Bunyi.nyala); hudSuara(); });
  $('#btn-lanjut').addEventListener('click', lanjut);
  $('#btn-ke-menu').addEventListener('click', keMenu);
  $('#btn-lagi').addEventListener('click', mulai);
  $('#btn-ganti').addEventListener('click', keMenu);
  kanvas.addEventListener('pointerdown', function (e) { e.preventDefault(); kepak(); });
  window.addEventListener('keydown', function (e) {
    if (G.keadaan === 'soal' && /^[1-4]$/.test(e.key)) { jawab(+e.key - 1); return; }
    if (e.code === 'Space' || e.code === 'ArrowUp' || e.key === 'w') {
      if (G.keadaan === 'main' || G.keadaan === 'siap') { e.preventDefault(); kepak(); }
    } else if (e.key === 'p' || e.key === 'Escape') { if (G.keadaan === 'jeda') lanjut(); else jeda(); }
  });
  document.addEventListener('visibilitychange', function () { if (document.hidden) jeda(); });

  // ---------- mulai ----------
  pilihKelas(G.kelas); pilihTingkat(G.tingkat); hudSuara(); hudNyawa();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { cacheMat = {}; });
  requestAnimationFrame(putaran);

  // ---------- kait uji otomatis ----------
  window.__game = {
    get keadaan() { return G.keadaan; }, get skor() { return G.skor; }, get nyawa() { return G.nyawa; },
    get benar() { return G.benar; }, get tingkat() { return G.tingkat; }, get W() { return W; }, get total() { return G.total; }, get soal() { return G.soal; }, get jenisSoal() { return G.jenisSoal; },
    get burung() { return { x: G.b.x, y: G.b.y }; },
    set autopilot(v) { G.autopilot = !!v; },
    jawabUji: function (betul) { if (G.keadaan !== 'soal') return; var i = G.soal.pilihan.indexOf(G.soal.jawab); if (!betul) i = (i + 1) % 4; jawab(i); },
    ketuk: kepak,
    simulasi: function (detik, sampai) { // jalankan fisika tanpa rAF; berhenti bila keadaan berubah dari 'main'
      for (var n = 0; n < detik * 120; n++) { langkah(DT); if (sampai && G.keadaan !== 'main') break; } render(); return G.keadaan;
    }
  };
})();

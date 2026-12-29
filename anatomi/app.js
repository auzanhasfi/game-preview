import { Mesin, muat, THREE } from './mesin.js';
import { TEKS, KELOMPOK, siapkan, bersih, sisi } from './isi.js';
import { Film, LAMA } from './film.js';
import { GERAK, terapkanGerak, dudukTegak } from './gerak.js';
import { sfx, bangun, setBunyi, bunyiNyala } from './bunyi.js';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], Q = new URLSearchParams(location.search), kl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const simpan = (k, v) => { try { if (v === undefined) return localStorage.getItem('anatomi-' + k); localStorage.setItem('anatomi-' + k, v); } catch { return null; } };
const rekam = Q.has('rekam'); if (rekam) document.body.classList.add('rekam');
let bhs = Q.get('bhs') || simpan('bhs') || (/^ms|MY|BN|SG/.test(navigator.language || '') ? 'ms' : 'id'); if (!TEKS[bhs]) bhs = 'id'; const T = k => TEKS[bhs][k];
let mode = 'film', m, film, J;

// ---------- bahasa ----------
function tulis() { document.documentElement.lang = bhs; document.title = T('judul') + ' · Anatomi 3D'; $$('[data-t]').forEach(e => e.textContent = T(e.dataset.t)); $$('[data-bhs]').forEach(b => b.setAttribute('aria-pressed', b.dataset.bhs === bhs)); $('#cari').placeholder = T('cari'); $('#cari').setAttribute('aria-label', T('cari')); $('#bunyi').setAttribute('aria-label', T('suara')); $('#k-tutup').setAttribute('aria-label', T('tutup')); if ($('#muat-teks')) $('#muat-teks').textContent = T('memuat'); $('#waktu').setAttribute('aria-label', T('film')); if (m) { tombol(); if (pilih >= 0) kartu(); kuisGambar(); terakhirTakarir = ''; } $('#main').setAttribute('aria-label', T(jalan ? 'jeda' : 'putar')); }
const isiRel = e => e.style.setProperty('--p', (e.value - e.min) / (e.max - e.min) * 100 + '%');

// ---------- film ----------
let t = 0, jalan = false, terakhirTakarir = '', lepasLalu = 0, tikLalu = 0, acara = -1;
const ACARA = [[10.2, () => sfx.lepas(1)], [14.2, () => sfx.lepas(.9)], [17.2, () => sfx.lepas(.8)], ...[0, 1, 2, 3, 4, 5].map(k => [19.4 + k * .5, () => sfx.lepas(.45)]), [37.6, () => sfx.lepas(1)], [44.6, () => sfx.pasang(1)], [53.2, () => sfx.pasang(1)]];
function gambarFilm() {
  const s = film.set(t), c = s.takarir, el = $('#takarir'); const teks = c ? c[bhs] : ''; if (teks !== terakhirTakarir) { terakhirTakarir = teks; el.firstElementChild.textContent = teks; el.classList.toggle('besar', !!(c && c.besar)); } el.style.opacity = c ? c.k : 0;
  $('#hitung').style.opacity = s.hitung; $('#hitung b').textContent = s.lepas; if (Math.abs(s.lepas - lepasLalu) > 5 && performance.now() - tikLalu > 70) { sfx.titik(s.lepas / film.jumlah); tikLalu = performance.now(); lepasLalu = s.lepas; }
  const e = $('#tutup'); e.style.opacity = s.tutup; e.classList.toggle('ada', s.tutup > .3); label(s.label); const w = $('#waktu'); w.value = t; isiRel(w); $('#jam').textContent = Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
}
function putar(v) { jalan = v; $('#main').classList.toggle('jalan', v); $('#main').setAttribute('aria-label', T(v ? 'jeda' : 'putar')); if (v && t >= LAMA - .05) t = 0; acara = ACARA.filter(a => a[0] <= t).length - 1; }

// ---------- label dengan garis penunjuk ----------
function label(L) {
  const g = $('#garis'), d = $('#label'); while (d.children.length < L.length) d.append(document.createElement('div')); while (d.children.length > L.length) d.lastChild.remove(); let svg = ''; const v = new THREE.Vector3(), tepi = Math.min(170, m.w * .17), dipakai = [];
  L.forEach((l, k) => { const p = m.layar(m.pusat(l.i, v)), ka = p.x < m.w / 2, x = kl(p.x + (ka ? -tepi : tepi), 16, m.w - 16); let y = kl(p.y - 34, 70, m.h - 190); while (dipakai.some(q => q.ka === ka && Math.abs(q.y - y) < 27)) y += 27; dipakai.push({ ka, y }); const e = d.children[k]; e.textContent = l.t; e.className = ka ? 'ka' : ''; e.style.cssText = `left:${x + (ka ? -8 : 8)}px;top:${y}px;opacity:${l.k}`; if (ka && x - 8 - e.offsetWidth < 8) e.style.left = 8 + e.offsetWidth + 'px'; if (!ka && x + 8 + e.offsetWidth > m.w - 8) e.style.left = m.w - 8 - e.offsetWidth + 'px'; svg += `<g opacity="${l.k}"><path d="M${x} ${y}L${x + (ka ? 1 : -1) * tepi * .45} ${y}L${p.x} ${p.y}"/><circle cx="${p.x}" cy="${p.y}" r="3.5"/></g>`; });
  g.innerHTML = svg;
}

// ---------- jelajah ----------
const SIS = { otot: ['#c4402f', b => ['otot', 'mata', 'iris'].includes(b.w)], tulang: ['#e4d5b8', b => ['tulang', 'rawan', 'gigi'].includes(b.w)], organ: ['#c98775'], pembuluh: ['#d63a30'], saraf: ['#e8c45a'] }; const TAMBAHAN = { organ: b => !SIS.otot[1](b) && !SIS.tulang[1](b) && !SIS.pembuluh[1](b) && !SIS.saraf[1](b), pembuluh: b => b.w === 'arteri' || b.w === 'vena', saraf: b => ['saraf', 'otak', 'otakkecil'].includes(b.w) }; for (const k in TAMBAHAN) SIS[k][1] = TAMBAHAN[k];
const st = { otot: true, tulang: true, organ: false, pembuluh: false, saraf: false, urai: 0, kupas: 0 }; let pilih = -1, sendiri = false, arahkan = -1; const hilang = new Set(); let sis, kini, tujuKam = null;
function tombol() {
  $('#sistem').innerHTML = ''; for (const k in SIS) { const b = document.createElement('button'); b.innerHTML = `<i style="--c:${SIS[k][0]}"></i>${T(k)}`; b.setAttribute('aria-pressed', st[k]); b.onclick = () => ubahSistem(k); $('#sistem').append(b); }
  $('#pandang').innerHTML = ''; for (const [k, a] of [['depan', 0], ['samping', 90], ['belakang', 180]]) { const b = document.createElement('button'); b.textContent = T(k); b.onclick = () => lihatDari(a); $('#pandang').append(b); }
  $('#gerakan').innerHTML = ''; for (const k in GERAK) { const b = document.createElement('button'); b.textContent = T(k); b.setAttribute('aria-pressed', k === gerakKini); b.onclick = () => { gerakKini = k; gt = 0; sfx.pilih(); tombol(); kamGerak(); }; $('#gerakan').append(b); }
}
async function ubahSistem(k) { st[k] = !st[k]; sfx.pilih(); if (['organ', 'pembuluh', 'saraf'].includes(k) && st[k]) { st.otot = false; tombol(); await m.kelompok(k); } if (!Object.keys(SIS).some(q => st[q])) st.tulang = true; $('#l-kupas').style.opacity = st.otot ? 1 : .4; tombol(); bangunkan(); }
const jarakDasar = () => (1.98 + st.urai * .45) / .536 / (m.w <= 760 ? .6 : .84);
function lihatDari(a, d, y) { const r = a * Math.PI / 180, f = film.jauh(1.0 + st.urai * 1.0); d = Math.max(d || jarakDasar(), f); y = y ?? .9; tujuKam = { p: new THREE.Vector3(Math.sin(r) * d, y + .25, Math.cos(r) * d), t: new THREE.Vector3(0, y, 0) }; bangunkan(); }
function fokus(i) { const c = m.pusat(i), b = m.B[i], d = Math.max(.75, b.b * 5.2) * Math.max(1, .9 / (m.w / m.h)), arah = new THREE.Vector3(...b.e).setY(0); if (arah.length() < .02) arah.set(c.x, 0, c.z); if (arah.length() < .01) arah.set(0, 0, 1); arah.normalize(); arah.x += Math.sign(arah.x || 1) * .15; arah.y = .12; arah.normalize(); tujuKam = { p: c.clone().addScaledVector(arah, d), t: c }; bangunkan(); }
function sorotPilih(i, dekat) { pilih = i; sendiri = false; if (i < 0) { $('#kartu').hidden = true; bangunkan(); return; } sfx.pilih(); kartu(); if (dekat) fokus(i); bangunkan(); }
function kartu() { const b = m.B[pilih], e = $('#kartu'); e.hidden = false; const s = sisi(b.n); e.querySelector('h2').textContent = b.nama[bhs]; e.querySelector('.latin').textContent = bersih(b.n) + (s ? ' · ' + T(s === 'l' ? 'kiri' : 'kanan') : ''); e.querySelector('.fungsi').textContent = b.fungsi[bhs] || ''; $('#k-pisah').textContent = T(sendiri ? 'gabung' : 'pisah'); $('#k-sembunyi').textContent = T('sembunyi'); $('#tampil').hidden = !hilang.size; }
function targetJelajah(dt) {
  const k = 1 - Math.exp(-dt * 7), U = st.urai, bagi = (a, i, v) => { const d = v - a[i]; if (Math.abs(d) > .0008) { a[i] += d * k; gerakTersisa = true; } else a[i] = v; }; let batas = 1 - st.kupas * 1.02;
  for (let i = 0; i < m.N; i++) {
    const b = m.B[i], s = sis[i]; let l = st[s] && !hilang.has(i) ? 1 : 0, x = 0, r = 0; const o = i * 3;
    if (s === 'otot' && b.w === 'otot') { x = kl(U * 1.35 - (1 - b.r) * .35); if (st.kupas > 0 && b.r > batas) { l = 0; x += .5; } } else if (s === 'otot') { if (st.kupas > .97) l = l; } else x = st.otot ? 0 : (s === 'tulang' ? U * (st.organ || st.saraf || st.pembuluh ? 0 : 1) : U * .8);
    if (sendiri) { if (i !== pilih) { if (s === 'tulang' && st.tulang && !hilang.has(i)) r = 1; else l = 0; } else { l = 1; x *= .4; } }
    bagi(m.off, o, (b.e[0] + b.p[0]) * x); bagi(m.off, o + 1, (b.e[1] + b.p[1]) * x); bagi(m.off, o + 2, (b.e[2] + b.p[2]) * x); bagi(m.lihat, i, l); bagi(m.redup, i, r); bagi(m.urai, i, Math.max(kl(x * 1.6), s === 'tulang' ? kl(Math.max(st.kupas * 1.2, U, st.otot ? 0 : 1, sendiri ? 1 : 0)) : s === 'otot' ? kl(st.kupas > .01 && b.r > batas - .22 ? 1 : 0) * .8 : 0)); bagi(m.sorot, i, i === pilih ? .85 : i === arahkan ? .4 : 0); bagi(m.aktif, i, 0);
  }
}
// ---------- gerak ----------
let gerakKini = 'squat', gt = 0, aktifLalu = 0;
function kamGerak() { const g = GERAK[gerakKini], f = g.fokus || [0, .8, 0], p = new THREE.Vector3(...g.kam), c = new THREE.Vector3(...f), d = p.distanceTo(c), q = Math.max(d * (m.w <= 760 ? 1.45 : 1), film.jauh(.95)); tujuKam = { t: c, p: c.clone().add(p.sub(c).multiplyScalar(q / d)) }; bangunkan(); }
function daftarAktif(A) { const now = performance.now(); if (now - aktifLalu < 90) return; aktifLalu = now; const L = {}; for (const s of ['l', 'r']) for (const k in A[s]) L[k] = Math.max(L[k] || 0, A[s][k]); const ada = Object.keys(L), ul = $('#aktif'); if (ul.dataset.g !== gerakKini + bhs) { ul.dataset.g = gerakKini + bhs; const puncak = {}; const x = GERAK[gerakKini]; for (let q = 0; q < 40; q++) { const u = q / 40 < .45 ? 1 : .6; for (const s of ['l', 'r']) { const a = x.aktif(q / 40, s, { u, naik: 1, n: 1 }); for (const k in a) puncak[k] = Math.max(puncak[k] || 0, a[k]); } } ul.innerHTML = ada.sort((a, b) => puncak[b] - puncak[a]).slice(0, 6).map(k => `<li data-k="${k}">${KELOMPOK[k].nama[bhs]}<i></i></li>`).join(''); } for (const li of ul.children) { const v = kl(L[li.dataset.k] || 0), i = li.querySelector('i'); i.style.setProperty('--v', v.toFixed(3)); i.style.setProperty('--w', v > .6 ? '#ffb431' : v > .3 ? '#ff5a14' : '#a8382d'); } }
// ---------- kuis ----------
const SOAL = [['Gluteus maximus', 0, 180], ['biceps brachii', 33, 15], ['gastrocnemius', 10, 180], ['deltoid', 30, 60], ['trapezius', 17, 180], ['Rectus abdominis', 27, 0], ['pectoralis major', 22, 0], ['Latissimus', 18, 180], ['quad', 5, 0], ['ham', 6, 180], ['triceps', 35, 160], ['Tibialis anterior', 11, 20], ['Sternocleido', 40, 40], ['Masseter', 44, 70], ['oblique', 28, 40], ['Sartorius', 8, 10], ['Frontalis', 47, 0]]; let ks = null;
function mulaiKuis() { const a = SOAL.map(s => [Math.random(), s]).sort((x, y) => x[0] - y[0]).slice(0, 8).map(x => x[1]); ks = { a, n: 0, hasil: [], salah: 0, dapat: -1, pesan: '' }; lihatDari(20); kuisGambar(); }
function kuisGambar() {
  const p = $('#p-kuis'); if (!p || !m) return; const tombolnya = (k, f, c = 'utama') => { const b = document.createElement('button'); b.className = c; b.textContent = T(k); b.onclick = f; return b; };
  p.innerHTML = ''; if (!ks) { p.insertAdjacentHTML('beforeend', `<h2>${T('introKuis')}</h2>`); p.append(tombolnya('mulai', mulaiKuis)); return; }
  p.insertAdjacentHTML('beforeend', `<div class="titik">${ks.a.map((_, i) => `<i class="${ks.hasil[i] === 1 ? 'b' : ks.hasil[i] === 0 ? 'k' : ''}"></i>`).join('')}</div>`);
  if (ks.n >= ks.a.length) { p.insertAdjacentHTML('beforeend', `<h2>${T('selesai')} ${T('skor').replace('{a}', ks.hasil.filter(x => x).length).replace('{b}', ks.a.length)}</h2>`); p.append(tombolnya('lagi', mulaiKuis)); return; }
  const g = KELOMPOK[ks.a[ks.n][1]]; p.insertAdjacentHTML('beforeend', `<div><p class="petunjuk" style="display:block">${T('tanya')}</p><h2>${g.nama[bhs]}</h2></div><p class="pesan ${ks.dapat >= 0 ? 'ya' : ''}" aria-live="polite">${ks.dapat >= 0 ? `${T('benar')} ${g.fungsi[bhs]}` : ks.pesan ? T('salah').replace('{x}', ks.pesan[bhs].toLowerCase()) : ''}</p>`);
  p.append(ks.dapat >= 0 ? tombolnya('lanjut', () => { ks.n++; ks.dapat = -1; ks.pesan = ''; ks.salah = 0; ks.bantu = false; sfx.pilih(); kuisGambar(); bangunkan(); }) : tombolnya('petunjuk', () => { ks.bantu = true; ks.salah++; lihatDari(ks.a[ks.n][2]); }, 'sepi'));
}
function jawab(i) { if (!ks || ks.n >= ks.a.length || ks.dapat >= 0 || i < 0) return; const b = m.B[i]; if (b.g === ks.a[ks.n][1]) { ks.dapat = b.g; ks.hasil[ks.n] = ks.salah ? 0 : 1; sfx.benar(); } else { ks.salah++; ks.pesan = b.nama; sfx.salah(); } kuisGambar(); bangunkan(); }
function targetKuis(dt) { const k = 1 - Math.exp(-dt * 7), s = performance.now() / 1000; const g = ks && ks.n < ks.a.length ? ks.a[ks.n][1] : -1; for (let i = 0; i < m.N; i++) { const b = m.B[i], ya = ks && ks.dapat >= 0 && b.g === ks.dapat, x = ya ? .3 : 0; for (let j = 0; j < 3; j++) m.off[i * 3 + j] += ((b.e[j] + b.p[j] * .4) * x - m.off[i * 3 + j]) * k; const l = sis[i] === 'otot' || sis[i] === 'tulang' ? 1 : 0; m.lihat[i] += (l - m.lihat[i]) * k; if (Math.abs(l - m.lihat[i]) < .003) m.lihat[i] = l; m.redup[i] += ((ks && ks.dapat >= 0 && !ya ? .7 : 0) - m.redup[i]) * k; m.sorot[i] += ((ya ? .9 : ks && ks.bantu && b.g === g ? .28 + .28 * Math.sin(s * 5) : 0) - m.sorot[i]) * k; m.urai[i] += (x * 3 - m.urai[i]) * k; m.aktif[i] = 0; } gerakTersisa = true; }

// ---------- mode ----------
let gerakTersisa = true, sibuk = 0; const bangunkan = () => { gerakTersisa = true; sibuk = performance.now(); };
function setMode(k) {
  if (!['film', 'jelajah', 'gerak', 'kuis'].includes(k)) k = 'film'; mode = k; document.body.dataset.mode = k; $$('#mode button').forEach(b => b.setAttribute('aria-selected', b.dataset.m === k)); history.replaceState(null, '', location.search + '#' + k);
  m.ko.enabled = k !== 'film'; label([]); $('#kartu').hidden = true; pilih = -1; sendiri = false; $('#tampil').hidden = k !== 'jelajah' || !hilang.size; if (k !== 'film') putar(false); if (k !== 'gerak') dudukTegak(m); tujuKam = null;
  if (k === 'film') { m.sorot.fill(0); terakhirTakarir = ' '; } if (k === 'jelajah') lihatDari(20); if (k === 'gerak') { kamGerak(); gt = 0; } if (k === 'kuis') { lihatDari(20); kuisGambar(); } geserGambar(); bangunkan();
}
function geserGambar() { if (!m) return; const kecil = m.w <= 760; if (mode === 'film') m.setGeser(0, rekam ? 0 : kecil ? m.h * .085 : m.h * .035); else m.setGeser(kecil ? 0 : -Math.min(110, m.w * .07), kecil ? m.h * .13 : m.h * .02); }

// ---------- putaran utama ----------
let lalu = 0, lambatHitung = 0, cepatHitung = 0; const rata = [];
function putaran(now) {
  requestAnimationFrame(putaran); const dt = Math.min(.05, (now - lalu) / 1000 || .016), asli = now - lalu; lalu = now; if (document.hidden || window.__henti) return;
  if (mode === 'film') { if (jalan) { t += dt; while (acara + 1 < ACARA.length && ACARA[acara + 1][0] <= t) ACARA[++acara][1](); if (t >= LAMA) { t = LAMA; putar(false); } m.kotor = true; } if (!m.kotor) return; gambarFilm(); m.gambar(); m.kotor = false; }
  else {
    const aw = m.kam.position.clone(); if (tujuKam) { const k = 1 - Math.exp(-dt * 4.2), tg = m.ko.target; const a = m.kam.position.clone().sub(tg), b = tujuKam.p.clone().sub(tujuKam.t); const sa = new THREE.Spherical().setFromVector3(a), sb = new THREE.Spherical().setFromVector3(b); let dq = sb.theta - sa.theta; dq = Math.atan2(Math.sin(dq), Math.cos(dq)); sa.theta += dq * k; sa.phi += (sb.phi - sa.phi) * k; sa.radius += (sb.radius - sa.radius) * k; tg.lerp(tujuKam.t, k); m.kam.position.copy(tg).add(new THREE.Vector3().setFromSpherical(sa)); if (Math.abs(dq) < .002 && tg.distanceTo(tujuKam.t) < .002 && Math.abs(sb.radius - sa.radius) < .004) tujuKam = null; }
    m.ko.update(); const kamGerakkan = aw.distanceToSquared(m.kam.position) > 1e-9; if (kamGerakkan) sibuk = now;
    const perlu = gerakTersisa || kamGerakkan || tujuKam || m.kotor || mode === 'gerak' || (mode === 'kuis' && ks) || now - sibuk < 250; if (!perlu) return; gerakTersisa = false;
    if (mode === 'kuis') targetKuis(dt); else if (mode === 'jelajah') targetJelajah(dt);
    if (mode === 'gerak') { const s = { ...st }; Object.assign(st, { otot: true, tulang: true, organ: false, pembuluh: false, saraf: false, urai: 0, kupas: 0 }); pilih = -1; targetJelajah(dt); Object.assign(st, s); gt = (gt + dt / GERAK[gerakKini].lama * ($('#lambat').checked ? .35 : 1)) % 1; daftarAktif(terapkanGerak(m, gerakKini, gt)); }
    m.gambar(); m.kotor = false; if (mode === 'jelajah' && pilih >= 0 && m.lihat[pilih] > .5) label([{ i: pilih, k: 1, t: bersih(m.B[pilih].n) }]); else label([]);
  }
  if (!rekam && asli < 400) { rata.push(asli); if (rata.length >= 40) { const r = rata.reduce((a, b) => a + b) / rata.length; rata.length = 0; const d = m.r.getPixelRatio(); if (r > 36 && d > .7) { m.r.setPixelRatio(Math.max(.7, d * .8)); m.ukur(); } else if (r > 45 && m.r.shadowMap.enabled) { m.key.castShadow = false; m.r.shadowMap.enabled = false; m.sc.traverse(o => o.material && (o.material.needsUpdate = true)); } } }
}

// ---------- mulai ----------
tulis();
(async () => {
  if (!document.createElement('canvas').getContext('webgl2')) { $('#muat-teks').textContent = T('webgl'); $('.rel').hidden = true; return; }
  const ringan = matchMedia('(pointer:coarse)').matches || (navigator.deviceMemory || 8) <= 4;
  try { const r = await muat('./data/'); J = r.J; siapkan(J.bagian); J.bagian.forEach(b => b.sisi = sisi(b.n)); m = new Mesin($('#panggung'), J, r.url, { ringan, rekam, dpr: +Q.get('dpr') || undefined }); await m.kelompok('inti', p => $('#muat-bar').style.width = p * 92 + '%'); } catch (e) { console.error(e); $('#muat-teks').textContent = T('gagal'); $('.rel').hidden = true; return; }
  sis = m.B.map(b => Object.keys(SIS).find(k => SIS[k][1](b))); film = new Film(m); m.pose(null); tulis();
  $$('[data-bhs]').forEach(b => b.onclick = () => { bhs = b.dataset.bhs; simpan('bhs', bhs); tulis(); m.kotor = true; bangunkan(); }); $$('#mode button').forEach(b => b.onclick = () => { bangun(); sfx.pilih(); setMode(b.dataset.m); if (b.dataset.m === 'film') putar(true); });
  $('#main').onclick = () => { bangun(); putar(!jalan); m.kotor = true; }; $('#waktu').oninput = e => { t = +e.target.value; acara = ACARA.filter(a => a[0] <= t).length - 1; m.kotor = true; isiRel(e.target); }; $('#ulang').onclick = () => { t = 0; putar(true); }; $('#ke-jelajah').onclick = () => { bangun(); setMode('jelajah'); };
  $('#bunyi').onclick = e => { bangun(); setBunyi(!bunyiNyala()); $('#bunyi').setAttribute('aria-pressed', bunyiNyala()); };
  for (const k of ['urai', 'kupas']) $('#' + k).oninput = e => { st[k] = +e.target.value; isiRel(e.target); if (k === 'urai') { const g = film.jauh(1 + st.urai), d = m.kam.position.distanceTo(m.ko.target); if (d < Math.max(jarakDasar(), g) - .1 && !sendiri && pilih < 0) { const v = m.kam.position.clone().sub(m.ko.target).setLength(Math.max(jarakDasar(), g)); tujuKam = { t: new THREE.Vector3(0, .9, 0), p: new THREE.Vector3(0, .9, 0).add(v) }; } } bangunkan(); };
  $('#k-tutup').onclick = () => sorotPilih(-1); $('#k-pisah').onclick = () => { sendiri = !sendiri; sendiri ? fokus(pilih) : lihatDari(m.B[pilih].c[2] < 0 ? 180 : 0); kartu(); bangunkan(); }; $('#k-sembunyi').onclick = () => { hilang.add(pilih); sfx.lepas(.5); $('#tampil').hidden = false; sorotPilih(-1); }; $('#tampil').onclick = () => { hilang.clear(); $('#tampil').hidden = true; sfx.pasang(.6); bangunkan(); };
  const inp = $('#cari'), ul = $('#hasil'); const cari = () => { const q = inp.value.trim().toLowerCase(); ul.hidden = !q; if (!q) return; const L = [], ada = new Set(); m.B.forEach((b, i) => { const n = bersih(b.n), k = n; if (b.sisi === 'r' && ada.has(k)) return; const s = n.toLowerCase().startsWith(q) ? 0 : b.nama[bhs].toLowerCase().includes(q) ? 1 : n.toLowerCase().includes(q) ? 2 : 9; if (s < 9 && !ada.has(k)) { ada.add(k); L.push([s, i]); } }); L.sort((a, b) => a[0] - b[0]); ul.innerHTML = L.length ? '' : `<li class="kosong">${T('tak')}</li>`; L.slice(0, 30).forEach(([, i]) => { const li = document.createElement('li'), b = document.createElement('button'); b.append(m.B[i].nama[bhs]); const s = document.createElement('small'); s.textContent = bersih(m.B[i].n); b.append(s); b.onclick = async () => { ul.hidden = true; inp.value = ''; inp.blur(); const k = sis[i]; if (!st[k]) await ubahSistem(k); hilang.delete(i); sorotPilih(i, true); if (m.B[i].r < .62 || k !== 'otot') { sendiri = k === 'otot' || k === 'tulang'; kartu(); } }; li.append(b); ul.append(li); }); }; inp.oninput = cari; inp.onfocus = cari; document.addEventListener('pointerdown', e => { if (!e.target.closest('.cari')) ul.hidden = true; });
  // sentuh dan arahkan
  const cv = m.r.domElement; let dn = null, hv = 0; cv.addEventListener('pointerdown', e => { bangun(); dn = [e.clientX, e.clientY, performance.now()]; tujuKam = null; if (mode === 'film') putar(false); }); cv.addEventListener('pointerup', async e => { if (!dn || Math.hypot(e.clientX - dn[0], e.clientY - dn[1]) > 7 || performance.now() - dn[2] > 600) return; if (mode === 'film') { putar(true); return; } const i = await m.sentuh(e.clientX, e.clientY); m.kotor = true; if (mode === 'jelajah') { if (i !== pilih || i < 0) sorotPilih(i); } else if (mode === 'kuis') jawab(i); });
  if (!ringan) cv.addEventListener('pointermove', async e => { if (mode !== 'jelajah' || e.buttons || performance.now() - hv < 90) return; hv = performance.now(); const i = await m.sentuh(e.clientX, e.clientY); if (i !== arahkan) { arahkan = i; bangunkan(); } });
  addEventListener('keydown', e => { if (e.target.matches('input,button')) return; if (e.code === 'Space' && mode === 'film') { e.preventDefault(); bangun(); putar(!jalan); } if (e.key === 'Escape') sorotPilih(-1); });
  new ResizeObserver(() => { geserGambar(); if (mode !== 'film') bangunkan(); m.kotor = true; }).observe($('#panggung'));
  window.__a = { m, film, set: x => { t = x; gambarFilm(); m.gambar(); }, st, setMode, sorotPilih, mulaiKuis, jawab, get ks() { return ks; }, langkah: (n = 60) => { for (let i = 0; i < n; i++) { if (mode === 'jelajah') targetJelajah(.05); if (mode === 'kuis') targetKuis(.05); } if (tujuKam) { m.kam.position.copy(tujuKam.p); m.ko.target.copy(tujuKam.t); tujuKam = null; m.kam.lookAt(m.ko.target); } }, gerak: (k, x) => { gerakKini = k; mode = 'gerak'; kamGerak(); gt = x; }, pose: (k, x) => { daftarAktif(terapkanGerak(m, k, x)); m.gambar(); } };
  const awal = location.hash.slice(1); setMode(awal || 'film'); m.ko.update(); if (mode === 'film') { gambarFilm(); m.gambar(); } $('#muat-bar').style.width = '100%'; $('#muat').classList.add('usai'); setTimeout(() => $('#muat').remove(), 700);
  if (rekam) { window.siap = 1; return; } if (mode === 'film' && !matchMedia('(prefers-reduced-motion:reduce)').matches) putar(true); requestAnimationFrame(putaran); window.siap = 1;
})();

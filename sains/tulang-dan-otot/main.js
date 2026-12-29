import { buat, jepit, lembut } from './enjin.js';
import { PELAJARAN } from './pelajaran.js';
import { SOALAN } from './soalan.js';
const $ = q => document.querySelector(q), simpan = (k, v) => { try { localStorage.setItem('tdo-' + k, JSON.stringify(v)); } catch { } }, ambil = (k, d) => { try { return JSON.parse(localStorage.getItem('tdo-' + k)) ?? d; } catch { return d; } };
// bahagian siap untuk halaman koleksi (sains/halaman.js)
const kongsi = () => { try { const s = JSON.parse(localStorage.getItem('sains-3d') || '{}'); s['tulang-dan-otot'] = maju.size / PELAJARAN.reduce((n, p) => n + p.langkah.length, 0); localStorage.setItem('sains-3d', JSON.stringify(s)); } catch { } };
let E, aras = ambil('aras', 's'), maju = new Set(ambil('maju', [])), pel = 0, lkh = 0, aktif = null, alat = 'kapur', siap = false;

/* ---------- bunyi ---------- */
let ac, gesek, bisu = ambil('bisu', false), keluar;
function hidupBunyi() { if (ac) return; try { ac = new AudioContext(); } catch { return; } keluar = ac.createGain(); keluar.gain.value = bisu ? 0 : .8; keluar.connect(ac.destination); const b = ac.createBuffer(1, ac.sampleRate, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const s = ac.createBufferSource(); s.buffer = b; s.loop = true; const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 3100; f.Q.value = .8; gesek = ac.createGain(); gesek.gain.value = 0; s.connect(f).connect(gesek).connect(keluar); s.start(); }
const nada = (f, t = .3, v = .12, mula = 0, jenis = 'triangle') => { if (!ac || bisu) return; const o = ac.createOscillator(), g = ac.createGain(), a = ac.currentTime + mula; o.type = jenis; o.frequency.value = f; g.gain.setValueAtTime(0, a); g.gain.linearRampToValueAtTime(v, a + .008); g.gain.exponentialRampToValueAtTime(.0008, a + t); o.connect(g).connect(keluar); o.start(a); o.stop(a + t); };
export const bunyi = { betul: () => [392, 494, 587].forEach((f, i) => nada(f, .5, .09, i * .07)), salah: () => nada(150, .25, .1), klik: (i = 0) => nada(620 + (i * 137) % 500, .06, .1, 0, 'square'), hentam: () => { nada(90, .3, .35, 0, 'sine'); nada(240, .09, .16); }, tarik: () => { nada(170, .5, .1, 0, 'sine'); nada(255, .5, .05, .05, 'sine'); }, gesek: v => { if (gesek) gesek.gain.setTargetAtTime(jepit(v) * .16, ac.currentTime, .03); } };

/* ---------- tugas ---------- */
const jarak = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), R0 = () => matchMedia('(pointer:coarse)').matches ? 50 : 38;
const petua = t => { const p = $('#petua'); p.hidden = !t; p.textContent = t || ''; if (t) bunyi.salah(); };
const janji = f => new Promise((ya, tidak) => { const tk = E.token, cek = () => tk === E.token; f(v => { if (cek()) { aktif = null; petua(''); ya(v); } }, cek); batalTugas = () => tidak(new E.Batal()); });
let batalTugas = null;
const lengkung = (a, b, k = 0, n = 26) => { const mx = (a[0] + b[0]) / 2 - (b[1] - a[1]) * k * 2, my = (a[1] + b[1]) / 2 + (b[0] - a[0]) * k * 2; return Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [u * u * a[0] + 2 * u * t * mx + t * t * b[0], u * u * a[1] + 2 * u * t * my + t * t * b[1]]; }); };
export const tugas = {
  garis: ({ dari, ke, k = 0, arahWajib, petua: pt, panduan = true }) => janji((ya, cek) => {
    let s = null; const uj = () => [E.kePx(E.titik(dari)), E.kePx(E.titik(ke))];
    E.pandu = g => { const [a, b] = uj(); if (panduan) { E.titik2(lengkung(a, b, k)); E.cincin(...a); E.cincin(...b); } };
    const habis = async () => { const c = s; E.pandu = null; aktif = null; bunyi.betul(); ya(c); E.gerak(700, x => c.a = 1 - x).then(() => E.buangCoretan(c)).catch(() => { }); };
    aktif = { turun: p => { petua(''); E.buangCoretan(); s = E.tambahCoretan({ p: [p] }); }, gerak: p => { if (s && jarak(p, s.p.at(-1)) > 3) { bunyi.gesek(jarak(p, s.p.at(-1)) / 18); s.p.push(p); E.kotor(); } },
      lepas: () => { if (!s) return; bunyi.gesek(0); const [a, b] = uj(), p = s.p, r = R0() * (panduan ? 1.15 : 1.5), maju_ = jarak(p[0], a) < r && jarak(p.at(-1), b) < r, undur = jarak(p[0], b) < r && jarak(p.at(-1), a) < r; const jl = lengkung(a, b, k), ps = p.every(q => jl.some(z => jarak(q, z) < Math.max(r * 1.3, jarak(a, b) * .33))); if ((maju_ || undur && !arahWajib) && ps) habis(); else { const c = s; s = null; petua(pt || (p.length < 4 ? 'Tekan, kemudian tarik garis dari satu bulatan merah ke bulatan yang satu lagi.' : panduan ? 'Hampir. Mula dan akhiri garis pada bulatan merah.' : 'Belum tepat. Fikirkan di mana otot itu melekat pada tulang.')); E.gerak(400, x => c.a = 1 - x).then(() => E.buangCoretan(c)).catch(() => { }); } },
      auto: async () => { const [a, b] = uj(), l = lengkung(a, b, k, 40); E.buangCoretan(); s = E.tambahCoretan({ p: [l[0]] }); bunyi.gesek(.5); await E.gerak(800, x => { const n = Math.max(2, Math.round(x * l.length)); s.p = l.slice(0, n); }); bunyi.gesek(0); if (cek()) habis(); } };
  }),
  bulat: ({ pusat, r }) => janji((ya, cek) => {
    let s = null; const ps = () => [E.kePx(E.titik(pusat)), Math.max(24, r * E.ppm)], gel = () => { const [c, q] = ps(); return Array.from({ length: 49 }, (_, i) => [c[0] + Math.cos(i / 48 * 6.283 - 1.57) * q, c[1] + Math.sin(i / 48 * 6.283 - 1.57) * q]); };
    E.pandu = () => E.titik2(gel()); const habis = () => { const c = s; E.pandu = null; aktif = null; bunyi.betul(); ya(c); };
    aktif = { turun: p => { petua(''); E.buangCoretan(); s = E.tambahCoretan({ p: [p] }); }, gerak: p => { if (s && jarak(p, s.p.at(-1)) > 3) { bunyi.gesek(jarak(p, s.p.at(-1)) / 18); s.p.push(p); E.kotor(); } }, lepas: () => { if (!s) return; bunyi.gesek(0); const [c, q] = ps(); let sudut = 0, j = 0; s.p.forEach((p, i) => { j += jarak(p, c); if (i) { let d = Math.atan2(p[1] - c[1], p[0] - c[0]) - Math.atan2(s.p[i - 1][1] - c[1], s.p[i - 1][0] - c[0]); d = (d + 9.4248) % 6.2832 - 3.1416; sudut += d; } }); j /= s.p.length; if (Math.abs(sudut) > 4.4 && j > q * .35 && j < q * 2 + 14) habis(); else { E.buangCoretan(s); s = null; petua('Lukis satu bulatan penuh mengikut titik merah.'); } },
      auto: async () => { const l = gel(); E.buangCoretan(); s = E.tambahCoretan({ p: [l[0]] }); bunyi.gesek(.5); await E.gerak(800, x => s.p = l.slice(0, Math.max(2, Math.round(x * l.length)))); bunyi.gesek(0); if (cek()) habis(); } };
  }),
  // seret satu pemegang di sepanjang laluan yang dikira daripada pose
  seret: ({ f, titik, sasaran, mula = 0, sedar }) => janji((ya, cek) => {
    const Ms = Array.from({ length: 17 }, () => new E.T.Matrix4()), n = 32, kena = new Set(); let v = mula, pegang = false; senarai(sasaran.map(s => s.n), kena);
    const pd = i => { const t = titik; return E.titik(t, E.fk({ ...E.pose, ...f(i / n) }, Ms)); }; let lp3 = Array.from({ length: n + 1 }, (_, i) => pd(i)); const lp = () => lp3.map(p => E.kePx(p));
    const guna = x => { v = x; Object.assign(E.pose, f(v)); sedar?.(v); sasaran.forEach((s, i) => { if (!kena.has(i) && Math.abs(v - s.v) < .07) { kena.add(i); bunyi.klik(i * 2); senarai(sasaran.map(q => q.n), kena); } }); E.kotor(); if (kena.size === sasaran.length && cek()) { E.pandu = null; aktif = null; pegang = false; bunyi.betul(); ya(); } };
    E.pandu = () => { const l = lp(); E.titik2(l, 10); E.cincin(...l[0], 6); E.cincin(...l[n], 6); E.cincin(...E.kePx(E.titik(titik)), 15, 'rgba(255,246,230,.85)'); }; Object.assign(E.pose, f(v)); E.kotor();
    const dekat = p => { const l = lp(); let b = 0, bd = 1e9; l.forEach((q, i) => { const d = jarak(p, q); if (d < bd) { bd = d; b = i; } }); return [b / n, bd]; };
    aktif = { turun: p => { const h = E.kePx(E.titik(titik)); if (jarak(p, h) < 80 || dekat(p)[1] < 60) { pegang = true; petua(''); } else petua('Pegang bulatan merah besar, kemudian seret mengikut titik.'); }, gerak: p => { if (pegang) { const t = dekat(p)[0], d = t - v; guna(v + Math.sign(d) * Math.min(Math.abs(d), .09)); } }, lepas: () => pegang = false,
      auto: async () => { const tj = [...sasaran].map(s => s.v); for (const t of tj) { const a = v; if (!cek()) return; await E.gerak(900, x => { if (aktif) guna(a + (t - a) * x); }); } } };
  }),
  arsir: ({ kumpulan, nama, kena }) => janji((ya, cek) => {
    const dapat = new Set(); senarai(kumpulan.map(nama), dapat); let s = null, akhir = 0; const jumpa = k => { const i = kumpulan.indexOf(k); if (i < 0 || dapat.has(i)) return; dapat.add(i); bunyi.klik(i); kena(k); senarai(kumpulan.map(nama), dapat); if (dapat.size === kumpulan.length && cek()) { aktif = null; bunyi.gesek(0); bunyi.betul(); setTimeout(() => cek() && E.buangCoretan(), 500); ya(); } };
    const sentuh = p => { const t = performance.now(); if (t - akhir < 45) return; akhir = t; const b = E.pilih(...p); if (b) jumpa(b.g); };
    aktif = { turun: p => { s = E.tambahCoretan({ p: [p], a: .5 }); sentuh(p); if (E.coretan().length > 14) E.buangCoretan(E.coretan()[0]); }, gerak: p => { if (s && jarak(p, s.p.at(-1)) > 4) { bunyi.gesek(jarak(p, s.p.at(-1)) / 20); s.p.push(p); sentuh(p); E.kotor(); } }, lepas: () => { bunyi.gesek(0); s = null; }, auto: async () => { for (const k of kumpulan) { if (!cek()) return; jumpa(k); await E.tunggu(330); } } };
  }),
  cari: ({ g, salah }) => janji((ya, cek) => { const betul = () => { aktif = null; bunyi.betul(); ya(); }; aktif = { turun: p => { const b = E.pilih(...p); if (!b) return; if (b.g === g) betul(); else petua(salah(b.g)); }, gerak() { }, lepas() { }, auto: async () => cek() && betul() }; }),
  butang: ({ pilihan, semua = true, tekan }) => janji((ya, cek) => {
    const w = $('#alatan'), kena = new Set(); let sibuk = false; const b = pilihan.map((t, i) => { const e = document.createElement('button'); e.type = 'button'; e.className = 'p'; e.textContent = t; e.setAttribute('aria-pressed', 'false'); e.onclick = () => jalan(i).catch(() => { }); w.append(e); return e; });
    const jalan = async i => { if (sibuk || !cek()) return; sibuk = true; b.forEach((e, j) => e.setAttribute('aria-pressed', String(i === j))); bunyi.tarik(); try { await tekan(i); } finally { sibuk = false; } kena.add(i); if ((!semua || kena.size === pilihan.length) && aktif && cek()) { aktif = null; bunyi.betul(); ya(i); } };
    aktif = { auto: async () => { for (let i = 0; i < pilihan.length; i++) if (!kena.has(i) && cek()) { await jalan(i); await E.tunggu(300); } } };
  }),
  luncur: ({ label, min = 0, maks = 1, mula, ubah, siap: sp, sasar }) => janji((ya, cek) => {
    const l = document.createElement('label'), i = document.createElement('input'), t = document.createElement('span'); i.type = 'range'; i.min = min; i.max = maks; i.step = (maks - min) / 200; i.value = mula; l.append(t, i); $('#alatan').append(l); let sdh = false; const f = () => { if (!cek()) return; t.innerHTML = label(+i.value); ubah(+i.value); E.kotor(); if (!sdh && sp(+i.value)) { sdh = true; aktif = null; bunyi.betul(); ya(); } }; i.oninput = f; f();
    aktif = { auto: async () => { for (const s of [].concat(sasar)) { const a = +i.value; await E.gerak(1500, x => { i.value = a + (s - a) * x; f(); }); } } };
  })
};
let senaraiEl; function senarai(n, kena) { if (!senaraiEl?.isConnected) { senaraiEl = document.createElement('ul'); $('#alatan').append(senaraiEl); } senaraiEl.innerHTML = n.map((t, i) => `<li class="${kena.has(i) ? 'y' : ''}">${t}</li>`).join(''); }
export const angka = senaraiN => { const d = document.createElement('dl'); d.innerHTML = senaraiN.map(([n, u]) => `<div><dt>${n}</dt><dd><b>0</b> ${u}</dd></div>`).join(''); $('#alatan').append(d); const b = d.querySelectorAll('b'); return (...v) => v.forEach((x, i) => b[i].textContent = x); };
export const arah = t => { $('#buat').className = ''; $('#buat').innerHTML = t; };
export const nm = (s, u) => aras === 's' ? `${s}<small>${u}</small>` : `${u}<small>${s}</small>`;
export const kosongAlat = () => { $('#alatan').innerHTML = ''; };

/* ---------- aliran pelajaran ---------- */
const kunci = (p, l) => PELAJARAN[p].id + '-' + l;
function tulis() {
  const p = PELAJARAN[pel], s = p.langkah[lkh]; $('#pel span').textContent = `Pelajaran ${pel + 1}`; $('#tajuk').textContent = p.n; $('#teks').innerHTML = s[aras] || s.s; $('#kod').innerHTML = aras === 's' ? `<b>DSKP</b> ${p.dskp}` : `<b>Universiti</b> ${p.uni}`;
  document.querySelectorAll('#aras button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.a === aras)));
  $('#titik').innerHTML = p.langkah.map((_, i) => `<button type="button" aria-label="Langkah ${i + 1}" class="${maju.has(kunci(pel, i)) ? 'y' : ''}"${i === lkh ? ' aria-current="step"' : ''}></button>`).join(''); [...$('#titik').children].forEach((b, i) => b.onclick = () => buka(pel, i));
  $('#balik').disabled = !pel && !lkh; $('#balik').style.opacity = !pel && !lkh ? .4 : 1;
}
async function buka(p, l = 0) {
  tutupKuiz(); pel = p; lkh = l; siap = false; aktif = null; const bt = batalTugas; batalTugas = null; bt?.(); E.batal(); E.cepat = false; E.buangTanda(); E.kosongkan(); petua(''); kosongAlat(); $('#kata').classList.remove('buka'); $('#lagi').textContent = 'Baca penuh'; $('#terus').classList.remove('nyala'); $('#tunjuk').hidden = false; $('#terus span').textContent = 'Seterusnya'; tulis();
  const P = PELAJARAN[p], s = P.langkah[l]; try { history.replaceState(null, '', `#${P.id}-${l + 1}`); } catch { }
  E.rangka.visible = !s.kecil; E.otot.sorok(...Object.keys(E.info)); for (const k in E.info) { E.otot.warna(k, 0, 0); E.otot.kini(k, 0); E.otot.dakwat(k, 1, 0); } E.tul.nampak(E.tul.semua, true); E.tul.warna(E.tul.semua, 0, 0); E.tul.susun(E.tul.semua, 1); if (!s.simpanDakwat) E.tul.dakwat(E.tul.semua, 1, 0);
  const tk = E.token; arah(s.b); pilihAlat('kapur');
  try {
    E.kertas(P.kertas).catch(() => { }); s.dahulu?.(E); if (s.lihat) { const v = typeof s.lihat === 'function' ? s.lihat(E) : s.lihat; E.keLihat(v, 1000).catch(() => { }); } const ps = E.kePose(s.pose || {}, 800); await ps;
    await s.main(E); if (tk !== E.token) return; siap = true; maju.add(kunci(p, l)); simpan('maju', [...maju]); kongsi(); tulis(); const b = $('#buat'); b.className = 'siap'; b.innerHTML = s.siap || 'Selesai. Anda boleh putar rangka ini, kemudian teruskan.'; $('#terus').classList.add('nyala'); $('#tunjuk').hidden = true; if (l === P.langkah.length - 1 && p === PELAJARAN.length - 1) $('#terus span').textContent = 'Latihan';
  } catch (e) { if (!(e instanceof E.Batal)) { console.error(e); throw e; } }
}
const terus = () => { const P = PELAJARAN[pel]; if (lkh < P.langkah.length - 1) buka(pel, lkh + 1); else if (pel < PELAJARAN.length - 1) buka(pel + 1); else kuiz(); };
const balik = () => { if (!$('#kuiz').hidden) return buka(pel, lkh); if (lkh) buka(pel, lkh - 1); else if (pel) buka(pel - 1, PELAJARAN[pel - 1].langkah.length - 1); };
const auto = async () => { if (!aktif?.auto || aktif.jalan) return; aktif.jalan = true; pilihAlat('kapur'); try { await aktif.auto(); } catch (e) { if (!(e instanceof E.Batal)) throw e; } };

/* ---------- latihan ---------- */
let qz = null;
function tutupKuiz() { $('#kuiz').hidden = true; document.body.classList.remove('kz'); for (const q of ['#badan', '#tajuk', '#titik', '#tunjuk', '#dulang', '#terus']) $(q).hidden = false; $('#lagi').style.display = ''; }
const letakKuiz = () => { if (!$('#kuiz').hidden) $('#kuiz').style.top = Math.ceil($('#kata').getBoundingClientRect().bottom) + 'px'; };
addEventListener('resize', letakKuiz);
function kuiz() {
  const bt = batalTugas; batalTugas = null; aktif = null; bt?.(); E.batal(); E.buangTanda(); E.kosongkan(); kosongAlat(); E.rangka.visible = true; E.tul.nampak(E.tul.semua, true); E.tul.susun(E.tul.semua, 1); E.tul.dakwat(E.tul.semua, 1, 0); E.otot.sorok(...Object.keys(E.info)); for (const k in E.info) { E.otot.kini(k, 0); E.otot.dakwat(k, 1, 0); }
  for (const q of ['#badan', '#titik', '#tunjuk', '#dulang', '#terus']) $(q).hidden = true; $('#lagi').style.display = 'none'; $('#tajuk').hidden = false; $('#tajuk').textContent = 'Latihan'; $('#pel span').textContent = 'Semua pelajaran'; $('#kuiz').hidden = false; document.body.classList.add('kz'); letakKuiz(); $('#balik').style.opacity = 1; $('#balik').disabled = false; try { history.replaceState(null, '', '#latihan'); } catch { }
  E.kertas('#e6e0cc').catch(() => { }); E.kePose({}, 700).catch(() => { }); const c = SOALAN.filter(s => s.a === aras).map(s => ({ s, r: Math.random() })).sort((a, b) => a.r - b.r).slice(0, 10).map(x => x.s); qz = { c, i: 0, m: 0 }; soal();
}
function soal() {
  const k = $('#kuiz'); if (qz.i >= qz.c.length) { k.innerHTML = `<div><h2>${qz.m} daripada ${qz.c.length} betul</h2><p>${qz.m >= 8 ? 'Hebat. Anda sudah faham bagaimana tulang dan otot bekerja bersama.' : 'Ulang pelajaran yang masih kabur, kemudian cuba set yang lain.'}</p><div class="at"><button class="pil nyala" id="kl">Set baharu</button><button class="pil" id="kp">Kembali ke pelajaran</button></div></div>`; $('#kl').onclick = kuiz; $('#kp').onclick = () => buka(0); return; }
  const s = qz.c[qz.i], ur = s.p.map((t, i) => ({ t, i, r: Math.random() })).sort((a, b) => a.r - b.r); E.tul.warna(E.tul.semua, 0, 0); E.otot.sorok(...Object.keys(E.info)); E.keLihat({ x: 0, y: .8, z: 0, h: 1.8, w: .75, ...(s.lihat || {}) }, 900).catch(() => { }); if (s.g) E.tul.warna(E.kum(...s.g), .85).catch(() => { }); if (s.o) E.otot.tunjuk(...s.o);
  k.innerHTML = `<div><p class="ct">Soalan ${qz.i + 1} daripada ${qz.c.length} · ${s.k}</p><h2>${s.q}</h2><div class="pl">${ur.map(u => `<button type="button" data-i="${u.i}">${u.t}</button>`).join('')}</div><p class="hr" role="status"></p><div class="at"></div></div>`; k.scrollTop = 0;
  k.querySelectorAll('.pl button').forEach(b => b.onclick = () => { const y = b.dataset.i === '0'; k.querySelectorAll('.pl button').forEach(x => { x.disabled = true; if (x.dataset.i === '0') x.classList.add('b'); }); if (y) { qz.m++; bunyi.betul(); } else { b.classList.add('s'); bunyi.salah(); } k.querySelector('.hr').textContent = (y ? 'Betul. ' : 'Belum tepat. ') + s.h; k.querySelector('.at').innerHTML = `<button class="pil nyala" type="button">${qz.i + 1 < qz.c.length ? 'Soalan seterusnya' : 'Lihat markah'}</button>`; const n = k.querySelector('.at button'); n.onclick = () => { qz.i++; soal(); }; n.focus({ preventScroll: true }); n.scrollIntoView({ block: 'nearest' }); });
}

/* ---------- kawalan ---------- */
function pilihAlat(a) { alat = a; document.querySelectorAll('[data-alat]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.alat === a))); $('#c').style.cursor = a === 'putar' ? 'grab' : 'crosshair'; }
function kawal() {
  const c = $('#c'), jari = new Map(); let mod = null, l = null, dua = null;
  c.addEventListener('pointerdown', e => { hidupBunyi(); $('#senarai').hidden = true; c.setPointerCapture(e.pointerId); jari.set(e.pointerId, [e.clientX, e.clientY]); l = [e.clientX, e.clientY]; if (jari.size === 2) { if (mod === 'k') { aktif?.lepas?.(); petua(''); } mod = 'd'; const [a, b] = [...jari.values()]; dua = { j: jarak(a, b), t: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], z: E.bebas.z }; return; } mod = alat === 'putar' || e.button === 2 || !aktif?.turun ? 'p' : 'k'; if (mod === 'k') aktif.turun(l); });
  c.addEventListener('pointermove', e => { if (!jari.has(e.pointerId)) return; const p = [e.clientX, e.clientY]; jari.set(e.pointerId, p); const pusing = (dx, dy) => { E.bebas.p -= dx * .0085; E.bebas.t = jepit(E.bebas.t + dy * .006, -1.2, 1.2); E.kotor(); }; if (mod === 'd' && jari.size === 2) { const [a, b] = [...jari.values()], t = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; E.bebas.z = jepit(dua.z * jarak(a, b) / dua.j, .6, 4); pusing(t[0] - dua.t[0], t[1] - dua.t[1]); dua.t = t; } else if (mod === 'p') pusing(p[0] - l[0], p[1] - l[1]); else if (mod === 'k') for (const q of (e.getCoalescedEvents?.() || []).slice(-6).concat(e)) aktif?.gerak?.([q.clientX, q.clientY]); l = p; });
  const lepas = e => { if (!jari.delete(e.pointerId)) return; if (mod === 'k') aktif?.lepas?.(); if (!jari.size) mod = null; bunyi.gesek(0); }; c.addEventListener('pointerup', lepas); c.addEventListener('pointercancel', lepas); c.addEventListener('contextmenu', e => e.preventDefault());
  c.addEventListener('wheel', e => { e.preventDefault(); E.bebas.z = jepit(E.bebas.z * Math.exp(-e.deltaY * .0012), .6, 4); E.kotor(); }, { passive: false });
  document.querySelectorAll('[data-alat]').forEach(b => b.onclick = () => pilihAlat(b.dataset.alat)); $('#terus').onclick = terus; $('#balik').onclick = balik; $('#tunjuk').onclick = auto; $('#ulang').onclick = () => buka(pel, lkh); $('#lagi').onclick = () => { const o = $('#kata').classList.toggle('buka'); $('#lagi').textContent = o ? 'Tutup' : 'Baca penuh'; $('#lagi').setAttribute('aria-expanded', String(o)); E.kotor(); };
  const sb = () => document.body.classList.toggle('senyap', bisu); sb(); $('#bunyi').onclick = () => { bisu = !bisu; simpan('bisu', bisu); hidupBunyi(); if (keluar) keluar.gain.value = bisu ? 0 : .8; sb(); };
  document.querySelectorAll('#aras button').forEach(b => b.onclick = () => { if (aras === b.dataset.a) return; aras = b.dataset.a; simpan('aras', aras); if (!$('#kuiz').hidden) { tulis(); kuiz(); } else buka(pel, lkh); });
  const s = $('#senarai'), bukaS = o => { s.hidden = !o; $('#pel').setAttribute('aria-expanded', String(o)); if (!o) return; s.innerHTML = PELAJARAN.map((p, i) => `<button type="button" role="menuitem"${i === pel ? ' aria-current="true"' : ''}><em>${i + 1}</em><span>${p.n}<small>${aras === 's' ? p.dskp : p.uni}</small></span><b>${p.langkah.every((_, j) => maju.has(kunci(i, j))) ? '✓' : ''}</b></button>`).join('') + `<button type="button" role="menuitem"><em>★</em><span>Latihan<small>${SOALAN.length} soalan dengan penerangan</small></span></button><a href="../">Semua topik Makmal Sains 3D</a>`; [...s.querySelectorAll('button')].forEach((b, i) => b.onclick = () => { bukaS(false); i < PELAJARAN.length ? buka(i) : kuiz(); }); };
  $('#pel').onclick = () => bukaS(s.hidden); addEventListener('keydown', e => { if (e.target.matches('input')) return; const k = e.key; if (k === 'Escape') bukaS(false); else if (k === 'ArrowRight') { E.bebas.p += .16; E.kotor(); } else if (k === 'ArrowLeft') { E.bebas.p -= .16; E.kotor(); } else if (k === 'ArrowUp' || k === 'ArrowDown') { E.bebas.t = jepit(E.bebas.t + (k === 'ArrowUp' ? .1 : -.1), -1.2, 1.2); E.kotor(); } });
}
const dariHash = () => { const m = location.hash.match(/^#([a-z-]+?)(?:-(\d+))?$/); if (!m) return null; const i = PELAJARAN.findIndex(p => p.id === m[1]); return i < 0 ? null : [i, jepit((+m[2] || 1) - 1, 0, PELAJARAN[i].langkah.length - 1)]; };
(async () => {
  try {
    E = await buat(x => $('#muat .br i').style.transform = `scaleX(${.04 + x * .96})`); const h = dariHash(); PELAJARAN[0].langkah[0].dahulu(E); E.am.uKertas.value.set(PELAJARAN[0].kertas).convertLinearToSRGB(); kawal(); E.mula(); await document.fonts?.ready; $('#muat .br').hidden = true; $('#muat .ms').hidden = false; $('#masuk').focus({ preventScroll: true });
    const masuk = d => { if (d) { bisu = true; document.body.classList.add('senyap'); } else { bisu = false; document.body.classList.remove('senyap'); hidupBunyi(); } simpan('bisu', bisu); $('#muat').classList.add('x'); $('#kata').hidden = $('#bawah').hidden = false; location.hash === '#latihan' ? kuiz() : buka(...(h || [0, 0])); }; $('#masuk').onclick = () => masuk(false); $('#senyap').onclick = () => masuk(true);
    addEventListener('hashchange', () => { const q = dariHash(); if (q && (q[0] !== pel || q[1] !== lkh)) buka(...q); }); window.__to = { E, buka, auto, kuiz, PELAJARAN, siap: () => siap, aktif: () => aktif, masuk, SOALAN };
  } catch (e) { console.error(e); $('#ralat').hidden = false; $('#ralat').textContent = 'Model 3D tidak dapat dimuatkan. Pelayar ini perlu menyokong WebGL 2. Cuba kemas kini pelayar atau muat semula halaman.'; $('#muat .br').hidden = true; }
})();

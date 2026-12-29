import { buat, T, V, jepit, der } from './enjin.js';
import { PELAJARAN } from './pelajaran.js';
import { SOALAN } from './soalan.js';
const $ = q => document.querySelector(q), simpan = (k, v) => { try { localStorage.setItem('tro-' + k, JSON.stringify(v)); } catch { } }, ambil = (k, d) => { try { return JSON.parse(localStorage.getItem('tro-' + k)) ?? d; } catch { return d; } };
let E, aras = ambil('aras', 's'), maju = new Set(ambil('maju', [])), bisu = ambil('bisu', false), pel = 0, lkh = 0, siap = false, langkah = null, dalamKuiz = false;
const kunci = (p, l) => PELAJARAN[p].id + '-' + (l + 1), hp = () => innerWidth < 760;
const kongsi = () => { try { const s = JSON.parse(localStorage.getItem('sains-3d') || '{}'); s['tangan-robot'] = maju.size / PELAJARAN.reduce((n, p) => n + p.langkah.length, 0); localStorage.setItem('sains-3d', JSON.stringify(s)); } catch { } };

/* ---------- bunyi sintesis ---------- */
let ac; const nota = (f, d = .1, v = .07, j = 'triangle', ke = f, t0 = 0) => { if (bisu) return; try { ac ||= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + t0; o.type = j; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(ke, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d + .02); } catch { } };
const bunyi = { klik: () => nota(900, .05, .05, 'triangle', 600), betul: () => [523, 659, 880].forEach((f, i) => nota(f, .18, .07, 'triangle', f, i * .08)), salah: () => nota(210, .2, .09, 'sine', 140), detik: () => nota(1500, .025, .05, 'square', 700) };

/* ---------- alat bantu setiap langkah ---------- */
const buatEl = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h !== undefined) e.innerHTML = h; return e; };
function alat(tk) {
  const kaw = $('#kaw'), K = { ketuk: null, seret: null, auto: null, aras, bunyi };
  K.hidup = () => tk === token; K.pasang = e => { kaw.append(e); return e; };
  K.luncur = o => { const d = buatEl('div', 'lc ' + (o.k || '')), id = 'l' + kaw.children.length, f = o.f || (() => { }), fmt = o.fmt || (v => (Math.round(v * 100) / 100).toLocaleString('ms-MY') + (o.unit || '')); d.innerHTML = `<label for="${id}"><span>${o.n}</span><output>${''}</output></label><input id="${id}" type="range" min="${o.min}" max="${o.max}" step="${o.langkah || 1}" value="${o.nilai}">`; const i = d.lastChild, u = d.querySelector('output'), s = () => { i.style.setProperty('--n', (i.value - o.min) / (o.max - o.min) * 100 + '%'); u.textContent = fmt(+i.value); }; i.oninput = () => { s(); f(+i.value); }; i.onchange = () => o.lepas?.(+i.value); s(); K.pasang(d); return { el: d, get v() { return +i.value; }, set v(x) { i.value = x; s(); }, ke: (x, ms = 800) => { const a = +i.value; return E.anim(ms, t => { i.value = a + (x - a) * t; s(); f(+i.value); }); }, mati: b => { i.disabled = b; } }; };
  K.butang = (L, k = '') => { const d = buatEl('div', 'bt'); const B = L.map(([t, f, c]) => { const b = buatEl('button', 'p ' + (c || k), t); b.type = 'button'; b.onclick = () => { bunyi.klik(); f(b); }; d.append(b); return b; }); K.pasang(d); return B; };
  K.pilihan = (L, v, f) => { const B = K.butang(L.map(([x, t]) => [t, () => { kini(x); f(x); }])); const kini = x => B.forEach((b, i) => b.setAttribute('aria-pressed', String(L[i][0] === x))); kini(v); return { kini, B }; };
  K.nilai = L => { const d = buatEl('dl', 'nl', L.map(([n]) => `<div><dt>${n}</dt><dd>0</dd></div>`).join('')), D = [...d.querySelectorAll('dd')]; K.pasang(d); return (...v) => v.forEach((x, i) => { const [t, c] = Array.isArray(x) ? x : [x, '']; if (D[i].textContent !== t) D[i].textContent = t; D[i].className = c; }); };
  K.papan = (h = '', c = '') => { const d = K.pasang(buatEl('div', 'pp ' + c, h)); return h => { if (d.innerHTML !== h) d.innerHTML = h; }; };
  K.graf = (t, lukis, kap) => { const d = buatEl('figure', 'gf'), c = document.createElement('canvas'), x = c.getContext('2d'); d.append(c); if (kap) d.append(buatEl('figcaption', '', kap)); K.pasang(d); const L = () => { const w = c.clientWidth || 340, r = Math.min(devicePixelRatio || 1, 2); if (c.width !== Math.round(w * r)) { c.style.height = t + 'px'; c.width = Math.round(w * r); c.height = Math.round(t * r); } x.setTransform(r, 0, 0, r, 0, 0); x.clearRect(0, 0, w, t); x.font = '13px Barlow, sans-serif'; x.lineJoin = 'round'; lukis(x, w, t); }; L(); return { lukis: L, el: c }; };
  K.tik = f => E.tik.add(f); K.petua = t => { const p = $('#petua'); if (!p) return; p.hidden = !t; p.innerHTML = t || ''; }; K.buat = t => { $('#buat').innerHTML = t; };
  K.siap = t => { if (tk !== token || siap) return; siap = true; maju.add(kunci(pel, lkh)); simpan('maju', [...maju]); kongsi(); bunyi.betul(); K.petua(''); const b = $('#buat'); b.className = 'siap'; b.innerHTML = t || langkah.siap; tulis(); };
  return K;
}
/* ---------- pelajaran ---------- */
let token = 0, K = null;
function susun() { const w = innerWidth, h = innerHeight; if (hp()) { const t = Math.round(h * (h < 640 ? .56 : .52)); document.documentElement.style.setProperty('--tinggi', t + 'px'); E.saiz({ x: 0, y: 56, w, h: h - t - 60 }); } else { const l = w <= 1100 ? 370 : 430; E.saiz({ x: l, y: 14, w: w - l, h: h - 50 }); } }
function tulis() {
  const P = PELAJARAN[pel]; $('#pel span').textContent = dalamKuiz ? 'Latihan' : `Pelajaran ${pel + 1}`; document.querySelectorAll('#aras button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.a === aras)));
  $('#titik').innerHTML = dalamKuiz ? '' : P.langkah.map((_, i) => `<button type="button" aria-label="Langkah ${i + 1}" class="${maju.has(kunci(pel, i)) ? 'y' : ''}"${i === lkh ? ' aria-current="step"' : ''}></button>`).join(''); [...$('#titik').children].forEach((b, i) => b.onclick = () => buka(pel, i));
  $('#terus').classList.toggle('nyala', siap); $('#terus').hidden = dalamKuiz; $('#tunjuk').hidden = dalamKuiz || siap; $('#balik').disabled = !dalamKuiz && !pel && !lkh;
}
const kosong = () => { token++; E.batal(); E.kosong(); K = null; $('#c').classList.remove('sr'); };
function buka(p, l = 0) {
  kosong(); dalamKuiz = false; pel = p; lkh = l; siap = false; const P = PELAJARAN[p]; langkah = P.langkah[l];
  $('#isi').className = ''; $('#isi').innerHTML = `<h1>${langkah.t || P.n}</h1><p id="teks">${langkah[aras] || langkah.s}</p><button id="lagi" type="button" aria-expanded="false">Baca lagi</button><p id="buat" aria-live="polite">${langkah.buat}</p><p id="petua" role="status" hidden></p><div id="kaw"></div><p id="kod"><b>${aras === 's' ? 'KSSM' : 'Universiti'}</b> ${aras === 's' ? P.dskp : P.uni}</p>`; $('#isi').scrollTop = 0;
  $('#lagi').onclick = e => { const o = $('#teks').classList.toggle('penuh'); e.target.textContent = o ? 'Ringkaskan' : 'Baca lagi'; e.target.setAttribute('aria-expanded', String(o)); }; K = alat(token); langkah.mula(E, K); $('#c').classList.toggle('sr', !!K.seret); tulis(); try { history.replaceState(null, '', '#' + kunci(p, l)); } catch { }
}
const terus = () => { const P = PELAJARAN[pel]; if (lkh < P.langkah.length - 1) buka(pel, lkh + 1); else if (pel < PELAJARAN.length - 1) buka(pel + 1); else kuiz(); };
const balik = () => { if (dalamKuiz) return buka(pel, lkh); if (lkh) buka(pel, lkh - 1); else if (pel) buka(pel - 1, PELAJARAN[pel - 1].langkah.length - 1); };
async function auto() { if (siap || !K?.auto) return; const k = K; $('#tunjuk').disabled = true; try { await k.auto(); } finally { $('#tunjuk').disabled = false; } }

/* ---------- latihan ---------- */
let qz;
function kuiz() { kosong(); dalamKuiz = true; siap = false; try { history.replaceState(null, '', '#latihan'); } catch { } qz = { i: 0, m: 0, c: SOALAN.filter(s => s.a === aras).map(s => [Math.random(), s]).sort((a, b) => a[0] - b[0]).slice(0, 10).map(x => x[1]) }; E.ke({ ...Object.fromEntries(Object.keys(E.q).map(n => [n, 0])), thumb_abd: .5 }, 700); E.lihat({ x: 0, y: 17, z: 0, a: .35, d: .12, h: 42 }); let t = 0; E.tik.add(dt => { t += dt; ['index', 'middle', 'ring', 'pinky'].forEach((f, i) => { const s = Math.max(0, Math.sin(t * .9 - i * .45)) ** 2; E.set(f + '_mcp', s * .9); E.set(f + '_pip', s * 1.1); }); }); tulis(); soal(); }
function soal() {
  const I = $('#isi'); I.className = 'kz'; I.scrollTop = 0; if (qz.i >= qz.c.length) { I.innerHTML = `<h1>${qz.m} daripada ${qz.c.length} betul</h1><p class="hr">${qz.m >= 8 ? 'Hebat. Anda sudah faham cara tangan robot dibina dan dikawal.' : 'Ulang pelajaran yang masih kabur, kemudian cuba set yang lain.'}</p><div class="bt"><button type="button" class="p ut" id="kl">Set baharu</button><button type="button" class="p" id="kp">Kembali ke pelajaran</button></div>`; $('#kl').onclick = kuiz; $('#kp').onclick = () => buka(0); return; }
  const s = qz.c[qz.i], J = s.p.map((t, i) => ({ t, i, r: Math.random() })).sort((a, b) => a.r - b.r); I.innerHTML = `<p class="sk">Soalan ${qz.i + 1} daripada ${qz.c.length}</p><h2>${s.q}</h2><div class="pl">${J.map(u => `<button type="button" class="p" data-i="${u.i}">${u.t}</button>`).join('')}</div><p class="hr" role="status"></p><div class="bt at"></div>`;
  I.querySelectorAll('.pl button').forEach(b => b.onclick = () => { const y = b.dataset.i === '0'; I.querySelectorAll('.pl button').forEach(x => { x.disabled = true; if (x.dataset.i === '0') x.classList.add('ya'); }); if (y) { qz.m++; bunyi.betul(); } else { b.classList.add('tk'); bunyi.salah(); } I.querySelector('.hr').textContent = (y ? 'Betul. ' : 'Belum tepat. ') + s.h; const n = buatEl('button', 'p ut', qz.i + 1 < qz.c.length ? 'Soalan seterusnya' : 'Lihat markah'); n.type = 'button'; n.onclick = () => { qz.i++; soal(); }; I.querySelector('.at').append(n); n.focus({ preventScroll: true }); n.scrollIntoView({ block: 'nearest' }); });
}

/* ---------- kawalan ---------- */
function kawal() {
  const c = $('#c'), J = new Map(); let mod = null, l, mula, dua;
  c.addEventListener('pointerdown', e => { $('#senarai').hidden = true; $('#pel').setAttribute('aria-expanded', 'false'); c.setPointerCapture(e.pointerId); J.set(e.pointerId, [e.clientX, e.clientY]); l = mula = [e.clientX, e.clientY]; if (J.size === 2) { if (mod === 's') K?.seret?.lepas?.(); mod = 'd'; const [a, b] = [...J.values()]; dua = { j: Math.hypot(a[0] - b[0], a[1] - b[1]), z: E.bebas.z }; return; } mod = K?.seret && e.button !== 2 && K.seret.mula(...l) ? 's' : 'p'; });
  c.addEventListener('pointermove', e => { if (!J.has(e.pointerId)) return; const p = [e.clientX, e.clientY]; J.set(e.pointerId, p); if (mod === 'd' && J.size === 2) { const [a, b] = [...J.values()]; E.bebas.z = jepit(dua.z * Math.hypot(a[0] - b[0], a[1] - b[1]) / dua.j, .6, 4); } else if (mod === 's') K?.seret?.gerak(...p); else if (mod === 'p') { E.bebas.a -= (p[0] - l[0]) * .008; E.bebas.d = jepit(E.bebas.d + (p[1] - l[1]) * .006, -1, 1.3); } l = p; });
  const lepas = e => { if (!J.delete(e.pointerId)) return; if (mod === 's') K?.seret?.lepas?.(); else if (mod === 'p' && e.type === 'pointerup' && Math.hypot(e.clientX - mula[0], e.clientY - mula[1]) < 7) K?.ketuk?.(e.clientX, e.clientY); if (!J.size) mod = null; };
  c.addEventListener('pointerup', lepas); c.addEventListener('pointercancel', lepas); c.addEventListener('contextmenu', e => e.preventDefault()); c.addEventListener('wheel', e => { e.preventDefault(); E.bebas.z = jepit(E.bebas.z * Math.exp(-e.deltaY * .0012), .6, 4); }, { passive: false });
  $('#terus').onclick = () => { bunyi.klik(); terus(); }; $('#balik').onclick = () => { bunyi.klik(); balik(); }; $('#tunjuk').onclick = auto; const B = () => { document.body.classList.toggle('senyap', bisu); $('#bunyi').setAttribute('aria-pressed', String(!bisu)); }; B(); $('#bunyi').onclick = () => { bisu = !bisu; simpan('bisu', bisu); B(); bunyi.klik(); };
  document.querySelectorAll('#aras button').forEach(b => b.onclick = () => { if (aras === b.dataset.a) return; aras = b.dataset.a; simpan('aras', aras); dalamKuiz ? kuiz() : buka(pel, lkh); });
  const s = $('#senarai'), bukaS = o => { s.hidden = !o; $('#pel').setAttribute('aria-expanded', String(o)); if (!o) return; s.innerHTML = PELAJARAN.map((p, i) => `<button type="button" role="menuitem"${i === pel && !dalamKuiz ? ' aria-current="true"' : ''}><em>${i + 1}</em><span>${p.n}<small>${aras === 's' ? p.dskp : p.uni}</small></span><b>${p.langkah.every((_, j) => maju.has(kunci(i, j))) ? '✓' : ''}</b></button>`).join('') + `<button type="button" role="menuitem"><em></em><span>Latihan<small>10 soalan aras ${aras === 's' ? 'sekolah' : 'universiti'}</small></span></button><a href="lesen.html">Model: ORCA Hand by ORCA Dexterity, Inc., CC BY 4.0. Sumber dan lesen</a><a href="../">Semua topik Makmal Sains 3D</a>`; [...s.querySelectorAll('button')].forEach((b, i) => b.onclick = () => { bukaS(false); i < PELAJARAN.length ? buka(i) : kuiz(); }); s.querySelector('[aria-current]')?.scrollIntoView({ block: 'nearest' }); };
  $('#pel').onclick = () => bukaS(s.hidden); addEventListener('keydown', e => { if (e.key === 'Escape') bukaS(false); }); document.addEventListener('pointerdown', e => { if (!s.hidden && !s.contains(e.target) && !$('#pel').contains(e.target)) bukaS(false); });
}
const dariHash = () => { const m = location.hash.match(/^#(.+)-(\d+)$/), i = m ? PELAJARAN.findIndex(p => p.id === m[1]) : -1; return i >= 0 ? [i, jepit(m[2] - 1, 0, PELAJARAN[i].langkah.length - 1)] : null; };
(async () => {
  try { E = await buat({ c: $('#c'), label: $('#label') }, x => { $('#muat .br i').style.transform = `scaleX(${x})`; }); } catch (e) { $('#ralat').hidden = false; $('#ralat').textContent = e.message === 'webgl' ? 'Pelayar ini belum menyokong 3D (WebGL). Cuba Chrome atau Safari versi baharu.' : 'Model tidak dapat dimuatkan. Semak sambungan internet, kemudian muat semula halaman.'; console.error(e); return; }
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) E.cepat = true; susun(); addEventListener('resize', susun); kawal(); E.pasang({ thumb_abd: .5 }); E.mula(); $('#muat .br').hidden = true; $('#muat .ms').hidden = false; $('#masuk').focus({ preventScroll: true });
  $('#masuk').onclick = () => { bunyi.klik(); $('#muat').classList.add('x'); $('#panel').hidden = false; susun(); location.hash === '#latihan' ? kuiz() : buka(...(dariHash() || [0, 0])); };
  addEventListener('hashchange', () => { const h = dariHash(); if (h && (dalamKuiz || h[0] !== pel || h[1] !== lkh)) buka(...h); }); window.__tr = { E, T, V, buka, auto, kuiz, PELAJARAN, SOALAN, siap: () => siap, K: () => K };
})();

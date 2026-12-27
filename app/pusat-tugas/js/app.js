(() => {
const P = {
  check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  grid:'<rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6L19 19M5 19l1.4-1.4M17.6 6.4L19 5"/>',
  moon:'<path d="M20 14.5A8 8 0 119.5 4 6.5 6.5 0 0020 14.5z"/>',
  pin:'<path d="M9 4h6l-1 6 4 4H6l4-4-1-6zM12 14v7"/>',
  done:'<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.7 2.7L16 10"/>',
  note:'<path d="M5 4h14v11l-5 5H5zM19 15h-5v5M9 9h6M9 13h3"/>',
  sliders:'<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',
  search:'<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4-4"/>',
  menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',
  edit:'<path d="M4 20h4L19 9l-4-4L4 16zM13.5 6.500l4 4"/>',
  x:'<path d="M6 6l12 12M18 6L6 18"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  date:'<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M9 3v4M15 3v4"/>',
  list:'<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>',
  bolt:'<path d="M13 3L5 14h6l-1 7 9-12h-6z"/>',
  flag:'<path d="M6 21V4h11l-2 4 2 4H6"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'
};
const ic = n => `<svg class="i" viewBox="0 0 24 24">${P[n]}</svg>`;
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid = () => Math.random().toString(36).slice(2, 10);
const day = (off = 0) => { const d = new Date(); d.setDate(d.getDate() + off); return new Date(d - d.getTimezoneOffset()*6e4).toISOString().slice(0,10); };

const KEY = 'pusat-tugas-contoh';
const ORDER = ['cepat','prio','sedang'];
const PIC = {cepat:'bolt', prio:'flag', sedang:'clock'};
const task = (text, p, due = '') => ({id:uid(), text, p, due, note:'', subs:[], pin:false, done:false});
const seed = () => ({
  tasks:[
    task('Kirim kisi-kisi ke grup kelas','cepat',day()), task('Cetak lembar kerja pecahan','cepat',day()), task('Isi daftar hadir minggu ini','cepat',day()),
    task('Balas pesan orang tua Rani','cepat',day(1)), task('Pesan ruang komputer','cepat',day(1)),
    task('Susun 10 soal kuis IPA','prio',day()), task('Buat game perkalian 7','prio'), task('Periksa tugas menulis','prio'),
    task('Siapkan bahan praktik tumbuhan','prio',day(1)), task('Rapat guru hari Kamis','prio'),
    task('Rapikan folder materi','sedang'), task('Cari buku cerita baru','sedang'), task('Desain poster kelas','sedang',day(1)), task('Rencana kunjungan museum','sedang')
  ],
  notes:[],
  cfg:{accent:'#1E5BFF', dark:false, compact:false, round:false, sound:true, confetti:true, layout:'board',
       p:{cepat:{name:'Perlu cepat',color:'#E0475B'}, prio:{name:'Prioritas',color:'#1E5BFF'}, sedang:{name:'Sedang',color:'#E59A12'}}}
});

let S;
try { S = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
if (!S || !Array.isArray(S.tasks)) S = seed();
S.cfg = {...seed().cfg, ...S.cfg};
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast('Gagal menyimpan di browser ini'); } };

let view = 'semua', q = '', fp = null, animate = true, open = null;

function applyCfg() {
  const c = S.cfg, r = document.documentElement;
  r.style.setProperty('--blue', c.accent);
  r.style.setProperty('--blue-600', `color-mix(in srgb, ${c.accent} 82%, black)`);
  r.style.setProperty('--navy', `color-mix(in srgb, ${c.accent} 22%, #030818)`);
  r.style.setProperty('--navy-2', `color-mix(in srgb, ${c.accent} 42%, #040c28)`);
  ['dark','compact','round'].forEach(k => r.classList.toggle(k, !!c[k]));
}

/* suara & konfeti */
let ac;
function ding() {
  if (!S.cfg.sound) return;
  try {
    ac ||= new (window.AudioContext || window.webkitAudioContext)();
    ac.resume();
    [660, 990].forEach((f, i) => {
      const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i*.09;
      o.frequency.value = f;
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.08, t+.02); g.gain.exponentialRampToValueAtTime(.0001, t+.35);
      o.connect(g).connect(ac.destination); o.start(t); o.stop(t+.4);
    });
  } catch (e) {}
}
const cv = $('#fx'), cx = cv.getContext('2d'); let bits = [], raf = 0;
function burst(x, y, n) {
  if (!S.cfg.confetti || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  cv.width = innerWidth; cv.height = innerHeight;
  const cs = [S.cfg.accent, '#5BD6FF', '#12A57A', '#E59A12', '#E0475B'];
  for (let i = 0; i < n; i++) { const a = Math.random()*6.28, v = 3 + Math.random()*7;
    bits.push({x, y, vx:Math.cos(a)*v, vy:Math.sin(a)*v - 4, r:Math.random()*6.28, s:4+Math.random()*5, c:cs[i%5], l:1}); }
  if (!raf) raf = requestAnimationFrame(step);
}
function step() {
  cx.clearRect(0, 0, cv.width, cv.height);
  bits = bits.filter(b => b.l > 0);
  for (const b of bits) {
    b.x += b.vx; b.y += b.vy; b.vy += .35; b.vx *= .985; b.r += .2; b.l -= .016;
    cx.save(); cx.translate(b.x, b.y); cx.rotate(b.r); cx.globalAlpha = Math.max(b.l, 0); cx.fillStyle = b.c;
    cx.fillRect(-b.s/2, -b.s/4, b.s, b.s/2); cx.restore();
  }
  raf = bits.length ? requestAnimationFrame(step) : 0;
}

let tt;
function toast(msg, undo) {
  const el = $('#toast');
  el.innerHTML = `<span>${esc(msg)}</span>` + (undo ? '<button>Urungkan</button>' : '');
  if (undo) el.querySelector('button').onclick = () => { undo(); el.classList.remove('show'); };
  el.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => el.classList.remove('show'), undo ? 5000 : 2500);
}

function dueChip(t) {
  if (!t.due) return '';
  const l = t.due === day() ? 'Hari ini' : t.due === day(1) ? 'Besok' : new Date(t.due+'T12:00').toLocaleDateString('id-ID', {day:'numeric', month:'short'});
  return `<span class="chip ${!t.done && t.due < day() ? 'late' : ''}">${ic('date')}${l}</span>`;
}
function row(t, i) {
  const n = t.subs.filter(s => s.done).length;
  return `<div class="t ${t.done?'done':''} ${animate?'in':''}" draggable="true" data-id="${t.id}" style="--c:${S.cfg.p[t.p].color};--d:${Math.min(i,12)}">
    <button class="ck" data-a="check" aria-label="Centang"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></button>
    <div class="tb"><span class="tt">${esc(t.text)}</span>
      <div class="meta">${dueChip(t)}${t.subs.length?`<span class="chip">${ic('list')}${n}/${t.subs.length}</span>`:''}${t.note?`<span class="chip">${ic('note')}catatan</span>`:''}</div></div>
    <div class="acts"><button data-a="pin" class="${t.pin?'on':''}" aria-label="Sematkan">${ic('pin')}</button><button data-a="edit" aria-label="Edit">${ic('edit')}</button></div>
  </div>`;
}

function counts() {
  const a = S.tasks.filter(t => !t.done);
  const c = {semua:a.length, hariini:a.filter(t => t.due && t.due <= day()).length, pin:a.filter(t => t.pin).length, selesai:S.tasks.length - a.length, catatan:S.notes.length};
  document.querySelectorAll('[data-count]').forEach(e => e.textContent = c[e.dataset.count]);
  $('#prios').innerHTML = ORDER.map(p => `<button data-p="${p}" class="${fp===p?'on':''}" style="--c:${S.cfg.p[p].color}"><i></i>${esc(S.cfg.p[p].name)}<span class="badge num">${a.filter(t => t.p===p).length}</span></button>`).join('');
}

function render() {
  counts();
  document.querySelectorAll('#nav button').forEach(b => b.classList.toggle('on', b.dataset.view === view));
  const V = $('#view');
  if (view === 'catatan') return renderNotes(V);
  if (view === 'atur') return renderSet(V);
  const total = S.tasks.length, done = S.tasks.filter(t => t.done).length, pct = total ? Math.round(done/total*100) : 0;
  let L = S.tasks.filter(t => view === 'selesai' ? t.done : !t.done || t.leaving);
  if (view === 'hariini') L = L.filter(t => t.due && t.due <= day());
  if (view === 'pin') L = L.filter(t => t.pin);
  if (fp) L = L.filter(t => t.p === fp);
  if (q) L = L.filter(t => (t.text + t.note + t.subs.map(s => s.text).join(' ')).toLowerCase().includes(q));
  L = [...L].sort((a, b) => b.pin - a.pin);
  const h = new Date().getHours(), sapa = h < 11 ? 'pagi' : h < 15 ? 'siang' : h < 18 ? 'sore' : 'malam';
  const ps = fp ? [fp] : ORDER, board = S.cfg.layout === 'board';
  V.innerHTML = `
  <div class="hero"><div class="txt">
    <div class="eyebrow">${new Date().toLocaleDateString('id-ID', {weekday:'long', day:'numeric', month:'long'})}</div>
    <h1>Selamat ${sapa}, Bu Sari</h1>
    <p>${total - done ? `Masih ada ${total - done} tugas. Mulai dari yang perlu cepat dulu.` : 'Semua beres. Waktunya istirahat.'}</p>
    <div class="stats">${ORDER.map(p => `<div><b>${S.tasks.filter(t => !t.done && t.p===p).length}</b>${esc(S.cfg.p[p].name)}</div>`).join('')}</div>
  </div>
  <div class="ring"><svg viewBox="0 0 136 136"><circle class="bg" cx="68" cy="68" r="55"/><circle class="fg" cx="68" cy="68" r="55" style="stroke-dashoffset:${345.6*(1 - (render.pct ?? 0)/100)};${pct||render.pct?'':'opacity:0'}"/></svg>
    <div><b>${pct}%</b><small>${done} dari ${total}</small></div></div>
  </div>
  ${view !== 'selesai' ? `<form class="add" id="add">
    <input id="new" placeholder="Tambah tugas baru, tekan Enter…" autocomplete="off">
    <select id="newp">${ORDER.map(p => `<option value="${p}" ${p===(fp||render.lastP||'prio')?'selected':''}>${esc(S.cfg.p[p].name)}</option>`).join('')}</select>
    <button class="btn pri">${ic('plus')}Tambah</button></form>` : ''}
  <div class="bar"><div class="seg"><button data-l="board" class="${board?'on':''}">Papan</button><button data-l="list" class="${board?'':'on'}">Daftar</button></div>
    ${view === 'selesai' && done ? '<button class="btn bad" data-a="clear">Hapus semua yang selesai</button>' : '<span class="hint">Geser kartu untuk ganti prioritas</span>'}</div>
  <div class="cols ${board ? (ps.length === 1 ? 'one' : '') : 'list'}">${ps.map(p => {
    const it = L.filter(t => t.p === p);
    return `<div class="col" data-p="${p}" style="--c:${S.cfg.p[p].color}"><header><i>${ic(PIC[p])}</i>${esc(S.cfg.p[p].name)}<span class="n">${it.length}</span></header>
      <div class="items">${it.length ? it.map(row).join('') : `<div class="empty">${q ? 'Tidak ketemu' : 'Kosong'}</div>`}</div></div>`;
  }).join('')}</div>`;
  requestAnimationFrame(() => requestAnimationFrame(() => {
    const c = V.querySelector('.ring .fg'); if (c) { c.style.opacity = pct ? 1 : 0; c.style.strokeDashoffset = 345.6*(1 - pct/100); }
  }));
  render.pct = pct;
  animate = false;
}

const NC = ['#1E5BFF','#E59A12','#E0475B','#12A57A','#8B5CF6'];
function renderNotes(V) {
  V.innerHTML = `<div class="notes"><button class="nt new" data-a="newnote">${ic('plus')}Catatan baru</button>${S.notes.map(n => `
    <div class="nt" data-n="${n.id}" style="--c:${n.c}"><textarea placeholder="Tulis di sini…">${esc(n.text)}</textarea>
    <footer>${NC.map(k => `<button class="dot" data-k="${k}" style="--k:${k}" aria-label="Warna"></button>`).join('')}<button class="del" data-a="delnote" aria-label="Hapus">${ic('x')}</button></footer></div>`).join('')}</div>`;
}
function renderSet(V) {
  const c = S.cfg, A = ['#1E5BFF','#0EA5A4','#12A57A','#8B5CF6','#DB2777','#EA580C','#334155'];
  const tg = (k, l) => `<div class="opt"><span>${l}</span><button class="tg ${c[k]?'on':''}" data-t="${k}" role="switch" aria-checked="${!!c[k]}" aria-label="${l}"></button></div>`;
  V.innerHTML = `<div class="set">
    <div class="card"><h3>Warna tema</h3><div class="sw">${A.map(a => `<button data-acc="${a}" style="--k:${a}" class="${a===c.accent?'on':''}" aria-label="${a}"></button>`).join('')}</div></div>
    <div class="card"><h3>Tampilan & efek</h3>${tg('dark','Mode gelap')}${tg('compact','Baris rapat')}${tg('round','Centang bulat')}${tg('sound','Suara saat centang')}${tg('confetti','Konfeti')}</div>
    <div class="card"><h3>Nama & warna prioritas</h3>${ORDER.map(p => `<div class="lab"><input type="color" data-pc="${p}" value="${c.p[p].color}"><input type="text" data-pn="${p}" value="${esc(c.p[p].name)}"></div>`).join('')}</div>
    <div class="card"><h3>Cadangan data</h3><div class="row"><button class="btn" data-a="export">Unduh cadangan</button><label class="btn">Pulihkan<input type="file" id="imp" accept=".json,application/json" hidden></label></div>
      <p class="muted">Centang dan catatan tersimpan di browser perangkat ini. Untuk pindah ke HP atau laptop lain: unduh cadangan di sini, lalu pulihkan di sana.</p></div>
  </div>`;
}

function drawer() {
  const D = $('#drawer'), t = S.tasks.find(x => x.id === open);
  if (!t) { open = null; D.classList.remove('open'); return; }
  D.innerHTML = `<div class="dh"><b>Detail tugas</b><button class="icon-btn" data-a="close" aria-label="Tutup">${ic('x')}</button></div>
    <label class="f"><span>Tugas</span><input type="text" data-e="text" value="${esc(t.text)}"></label>
    <div class="f"><span>Prioritas</span><div class="pick">${ORDER.map(p => `<button data-dp="${p}" class="${t.p===p?'on':''}" style="--c:${S.cfg.p[p].color}">${esc(S.cfg.p[p].name)}</button>`).join('')}</div></div>
    <label class="f"><span>Tanggal</span><input type="date" data-e="due" value="${t.due}"></label>
    <div class="f"><div class="pick"><button data-dd="${day()}">Hari ini</button><button data-dd="${day(1)}">Besok</button><button data-dd="">Tanpa tanggal</button></div></div>
    <div class="f"><span>Langkah kecil</span>${t.subs.map((s, i) => `<label class="sub"><input type="checkbox" data-s="${i}" ${s.done?'checked':''}><span>${esc(s.text)}</span><button data-sx="${i}" aria-label="Hapus langkah">${ic('x')}</button></label>`).join('')}
      <form id="subform"><input type="text" id="newsub" placeholder="Tambah langkah, Enter"></form></div>
    <label class="f"><span>Catatan</span><textarea data-e="note" placeholder="Detail, nomor, link…">${esc(t.note)}</textarea></label>
    <div class="row"><button class="btn pri" data-a="close">Selesai edit</button><button class="btn bad" data-a="del">Hapus tugas</button></div>`;
  D.classList.add('open');
}

function check(t, el) {
  t.done = !t.done; save();
  el.classList.toggle('done', t.done);
  if (t.done) {
    const b = el.querySelector('.ck').getBoundingClientRect(), all = S.tasks.every(x => x.done);
    burst(b.left + 13, b.top + 13, all ? 220 : 42); ding();
    if (all) toast('Semua tugas beres!');
    else toast('Satu beres: ' + t.text, () => { t.done = false; save(); render(); });
  }
  counts();
  if (view !== 'selesai') el.classList.toggle('out', t.done); else if (!t.done) el.classList.add('out');
  clearTimeout(check.tm); check.tm = setTimeout(render, 850);
}

document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const d = b.dataset, el = b.closest('.t'), t = el && S.tasks.find(x => x.id === el.dataset.id);
  const closeSide = () => { $('#side').classList.remove('open'); $('#scrim').classList.remove('open'); };
  if (d.view) { view = d.view; fp = null; animate = true; render(); closeSide(); }
  else if (d.p && b.closest('#prios')) { fp = fp === d.p ? null : d.p; if (view === 'catatan' || view === 'atur') view = 'semua'; animate = true; render(); closeSide(); }
  else if (d.l) { S.cfg.layout = d.l; save(); animate = true; render(); }
  else if (b.id === 'menu') { $('#side').classList.add('open'); $('#scrim').classList.add('open'); }
  else if (b.id === 'dark') { S.cfg.dark = !S.cfg.dark; save(); applyCfg(); if (view === 'atur') render(); }
  else if (d.a === 'check') check(t, el);
  else if (d.a === 'pin') { t.pin = !t.pin; save(); render(); }
  else if (d.a === 'edit') { open = t.id; drawer(); }
  else if (d.a === 'close') { open = null; drawer(); render(); }
  else if (d.a === 'del') {
    const i = S.tasks.findIndex(x => x.id === open), [x] = S.tasks.splice(i, 1);
    open = null; save(); drawer(); render();
    toast('Tugas dihapus', () => { S.tasks.splice(i, 0, x); save(); render(); });
  }
  else if (d.a === 'clear') {
    const old = S.tasks; S.tasks = old.filter(x => !x.done); save(); render();
    toast('Tugas selesai dihapus', () => { S.tasks = old; save(); render(); });
  }
  else if (d.dp) { S.tasks.find(x => x.id === open).p = d.dp; save(); drawer(); render(); }
  else if (d.dd !== undefined) { S.tasks.find(x => x.id === open).due = d.dd; save(); drawer(); render(); }
  else if (d.sx !== undefined) { e.preventDefault(); S.tasks.find(x => x.id === open).subs.splice(+d.sx, 1); save(); drawer(); render(); }
  else if (d.a === 'newnote') { S.notes.unshift({id:uid(), text:'', c:NC[S.notes.length % 5]}); save(); render(); $('.nt textarea').focus(); }
  else if (d.a === 'delnote') {
    const id = b.closest('.nt').dataset.n, i = S.notes.findIndex(n => n.id === id), [x] = S.notes.splice(i, 1);
    save(); render(); toast('Catatan dihapus', () => { S.notes.splice(i, 0, x); save(); render(); });
  }
  else if (d.k) { const w = b.closest('.nt'); S.notes.find(n => n.id === w.dataset.n).c = d.k; w.style.setProperty('--c', d.k); save(); }
  else if (d.acc) { S.cfg.accent = d.acc; save(); applyCfg(); render(); }
  else if (d.t) { S.cfg[d.t] = !S.cfg[d.t]; save(); applyCfg(); b.classList.toggle('on', S.cfg[d.t]); b.setAttribute('aria-checked', S.cfg[d.t]); }
  else if (d.a === 'export') {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(S, null, 2)], {type:'application/json'}));
    a.download = 'checklist-' + day() + '.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
});

document.addEventListener('submit', e => {
  e.preventDefault();
  if (e.target.id === 'add') {
    const v = $('#new').value.trim(); if (!v) return;
    render.lastP = $('#newp').value;
    const t = task(v, render.lastP, view === 'hariini' ? day() : '');
    if (view === 'pin') t.pin = true;
    S.tasks.unshift(t); save(); q = $('#q').value = ''; render();
    const el = document.querySelector(`.t[data-id="${t.id}"]`); if (el) el.classList.add('in');
    $('#new').focus();
  }
  if (e.target.id === 'subform') {
    const v = $('#newsub').value.trim(); if (!v) return;
    S.tasks.find(x => x.id === open).subs.push({text:v, done:false}); save(); drawer(); render(); $('#newsub').focus();
  }
});

document.addEventListener('input', e => {
  const x = e.target, d = x.dataset;
  if (x.id === 'q') { q = x.value.trim().toLowerCase(); if (view === 'catatan' || view === 'atur') view = 'semua'; render(); }
  else if (d.e) { const t = S.tasks.find(y => y.id === open); if (d.e !== 'text' || x.value.trim()) { t[d.e] = x.value; save(); render(); } }
  else if (x.closest('.nt') && x.tagName === 'TEXTAREA') { S.notes.find(n => n.id === x.closest('.nt').dataset.n).text = x.value; save(); }
  else if (d.pn) { S.cfg.p[d.pn].name = x.value || d.pn; save(); counts(); }
  else if (d.pc) { S.cfg.p[d.pc].color = x.value; save(); counts(); }
});

document.addEventListener('change', async e => {
  const x = e.target;
  if (x.dataset.s !== undefined) { S.tasks.find(y => y.id === open).subs[+x.dataset.s].done = x.checked; save(); render(); }
  if (x.id === 'imp' && x.files[0]) {
    try {
      const n = JSON.parse(await x.files[0].text());
      if (!Array.isArray(n.tasks) || !Array.isArray(n.notes)) throw 0;
      const ok = t => ({...task(String(t.text || ''), ORDER.includes(t.p) ? t.p : 'prio'), due:/^\d{4}-\d\d-\d\d$/.test(t.due) ? t.due : '', note:String(t.note || ''), pin:!!t.pin, done:!!t.done,
        subs:(Array.isArray(t.subs) ? t.subs : []).map(s => ({text:String(s.text || ''), done:!!s.done}))});
      const old = S, hex = /^#[0-9a-f]{6}$/i, cfg = {...seed().cfg};
      if (hex.test(n.cfg?.accent)) cfg.accent = n.cfg.accent;
      for (const k of ['dark','compact','round','sound','confetti']) if (typeof n.cfg?.[k] === 'boolean') cfg[k] = n.cfg[k];
      for (const p of ORDER) { const s = n.cfg?.p?.[p]; if (s && hex.test(s.color)) cfg.p[p] = {name:String(s.name || p), color:s.color}; }
      S = {tasks:n.tasks.map(ok), notes:n.notes.map(m => ({id:uid(), text:String(m.text || ''), c:hex.test(m.c) ? m.c : NC[0]})), cfg};
      save(); applyCfg(); render(); toast('Data dipulihkan', () => { S = old; save(); applyCfg(); render(); });
    } catch (err) { toast('File cadangan tidak valid'); }
  }
});

/* seret antar prioritas */
let dragId = null;
document.addEventListener('dragstart', e => { const t = e.target.closest?.('.t'); if (!t) return; dragId = t.dataset.id; t.classList.remove('in'); t.classList.add('drag'); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', ''); });
document.addEventListener('dragend', () => { dragId = null; document.querySelectorAll('.drag,.over').forEach(x => x.classList.remove('drag','over')); });
document.addEventListener('dragover', e => {
  const c = e.target.closest?.('.col'); if (!c || !dragId) return;
  e.preventDefault();
  document.querySelectorAll('.col.over').forEach(x => x !== c && x.classList.remove('over'));
  c.classList.add('over');
});
document.addEventListener('drop', e => {
  const c = e.target.closest?.('.col'); if (!c || !dragId) return;
  e.preventDefault();
  const i = S.tasks.findIndex(t => t.id === dragId), [t] = S.tasks.splice(i, 1);
  t.p = c.dataset.p;
  const over = e.target.closest('.t'), j = over ? S.tasks.findIndex(x => x.id === over.dataset.id) : -1;
  if (j >= 0) S.tasks.splice(j, 0, t); else if (over) S.tasks.splice(i, 0, t); else S.tasks.push(t);
  dragId = null; save(); render();
});

document.addEventListener('keydown', e => {
  if (e.key === '/' && !e.target.closest('input,textarea,select')) { e.preventDefault(); $('#q').focus(); }
  if (e.key === 'Escape' && open) { open = null; drawer(); }
});
$('#scrim').onclick = () => { $('#side').classList.remove('open'); $('#scrim').classList.remove('open'); };

/* timer fokus */
let mins = 25, left = 1500, end = 0, iv = 0;
const show = () => $('#time').textContent = String(Math.floor(left/60)).padStart(2,'0') + ':' + String(left%60).padStart(2,'0');
function stop() { clearInterval(iv); iv = 0; $('#f-play').textContent = 'Mulai'; }
$('#f-play').onclick = () => {
  if (iv) return stop();
  if (!left) left = mins*60;
  end = Date.now() + left*1000; $('#f-play').textContent = 'Jeda';
  iv = setInterval(() => {
    left = Math.max(0, Math.round((end - Date.now())/1000)); show();
    if (!left) { stop(); ding(); burst(innerWidth/2, innerHeight/3, 160); toast('Waktu fokus selesai'); }
  }, 250);
};
$('#f-reset').onclick = () => { stop(); left = mins*60; show(); };
$('#f-pre').onclick = e => { const b = e.target.closest('button'); if (!b) return; mins = +b.dataset.m; stop(); left = mins*60; show();
  document.querySelectorAll('#f-pre button').forEach(x => x.classList.toggle('on', x === b)); };

document.querySelectorAll('[data-ic]').forEach(e => e.innerHTML = ic(e.dataset.ic));
const clock = () => $('#clock').textContent = new Date().toLocaleTimeString('id-ID', {hour:'2-digit', minute:'2-digit'});
clock(); setInterval(clock, 10000);
applyCfg(); save(); render();
})();

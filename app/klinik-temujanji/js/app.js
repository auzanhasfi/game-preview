const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const HARI = ['Ahad', 'Isnin', 'Selasa', 'Rabu', 'Khamis', 'Jumaat', 'Sabtu'], BULAN = ['Januari', 'Februari', 'Mac', 'April', 'Mei', 'Jun', 'Julai', 'Ogos', 'September', 'Oktober', 'November', 'Disember'];
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const tgl = s => new Date(s + 'T12:00'), minit = m => { const [h, n] = m.split(':').map(Number); return h * 60 + n; };
const dariMinit = t => `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`;
const tarikh = s => { const d = tgl(s); return `${HARI[d.getDay()]}, ${d.getDate()} ${BULAN[d.getMonth()]} ${d.getFullYear()}`; };
const jam = m => { const [h, n] = m.split(':').map(Number); return `${h % 12 || 12}.${String(n).padStart(2, '0')} ${h < 12 ? 'pagi' : h < 14 ? 'tengah hari' : h < 19 ? 'petang' : 'malam'}`; };
const S = id => KLINIK.perkhidmatan.find(x => x.id === id), D = id => KLINIK.doktor.find(x => x.id === id);
const wa = t => `https://wa.me/${KLINIK.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(t)}`;

/* ---------- simpanan dalam peranti ---------- */
const KUNCI = 'template-klinik-tempahan-v1';
let TEMPAHAN = []; try { const a = JSON.parse(localStorage.getItem(KUNCI)); if (Array.isArray(a)) TEMPAHAN = a.filter(t => S(t.servis)); } catch (e) {}
const simpan = () => { try { localStorage.setItem(KUNCI, JSON.stringify(TEMPAHAN)); } catch (e) {} };

/* ---------- jadual ---------- */
const kiniMinit = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };
function statusKlinik() {
  const d = new Date(), w = KLINIK.waktu[d.getDay()], k = kiniMinit();
  if (w && k >= minit(w[0]) && k < minit(w[1])) return [true, `Buka sehingga ${jam(w[1])}`];
  for (let i = w && k < minit(w[0]) ? 0 : 1; i < 8; i++) { const h = (d.getDay() + i) % 7; if (KLINIK.waktu[h]) return [false, `Buka semula ${i === 0 ? 'hari ini' : i === 1 ? 'esok' : 'hari ' + HARI[h]}, ${jam(KLINIK.waktu[h][0])}`]; }
  return [false, 'Tutup'];
}
const doktorUntuk = s => KLINIK.doktor.filter(d => d.servis.includes(s));
const bertugas = (t, p) => (p.doktor && p.doktor !== 'mana' ? [D(p.doktor)] : doktorUntuk(p.servis)).filter(d => d.hari.includes(tgl(t).getDay()));
function slot(t, p) {
  const w = KLINIK.waktu[tgl(t).getDay()], doc = bertugas(t, p); if (!w || !doc.length || !p.servis) return [];
  const lama = S(p.servis).minit, [r1, r2] = KLINIK.rehat.map(minit), a = [];
  for (let m = minit(w[0]); m + lama <= minit(w[1]); m += KLINIK.selangMinit) {
    if (m < r2 && m + lama > r1) continue;
    if (t === iso(new Date()) && m < kiniMinit() + 30) continue;
    /* tempahan lain dalam peranti ini */
    if (TEMPAHAN.some(x => x.id !== p.id && x.tarikh === t && m < minit(x.masa) + S(x.servis).minit && m + lama > minit(x.masa))) continue;
    a.push(dariMinit(m));
  }
  return a;
}
const had = () => { const d = new Date(); d.setDate(d.getDate() + KLINIK.hariKeHadapan); return iso(d); };
const bolehPilih = (t, p) => t >= iso(new Date()) && t <= had() && slot(t, p).length > 0;

/* ---------- kandungan laman ---------- */
let KAT = 'semua';
function laman() {
  const [buka, teks] = statusKlinik();
  document.title = KLINIK.nama + ' · Tempahan temujanji';
  $$('[data-nama]').forEach(e => e.textContent = KLINIK.nama);
  $$('[data-ik]').forEach(e => e.innerHTML = ik(e.dataset.ik));
  $('#bangunan').innerHTML = bangunan(buka);
  $('#status').className = 'status ' + (buka ? 'buka' : ''); $('#status').textContent = teks;
  $('#cepat').innerHTML = '<option value="">Pilih perkhidmatan</option>' + KLINIK.perkhidmatan.map(s => `<option value="${s.id}">${esc(s.nama)}</option>`).join('');
  $('#doktor-senarai').innerHTML = KLINIK.doktor.map(d => `<article class="doktor">${potret(d.rupa)}<div><h3>${esc(d.nama)}</h3><p>${esc(d.bidang)}</p>
    <ul class="tugas" aria-label="Hari bertugas">${[1, 2, 3, 4, 5, 6, 0].map(h => `<li class="${d.hari.includes(h) ? 'ada' : ''}" aria-label="${HARI[h]} ${d.hari.includes(h) ? 'bertugas' : 'tidak bertugas'}">${HARI[h].slice(0, 1)}</li>`).join('')}</ul>
    <small>Bahasa: ${esc(d.bahasa)}</small><button class="btn garis" data-tempah-doktor="${d.id}">Tempah doktor ini</button></div></article>`).join('');
  $('#waktu').innerHTML = [1, 2, 3, 4, 5, 6, 0].map(h => `<div class="${h === new Date().getDay() ? 'kini' : ''}"><dt>${HARI[h]}</dt><dd>${KLINIK.waktu[h] ? KLINIK.waktu[h].map(jam).join(' – ') : 'Tutup'}</dd></div>`).join('');
  $('#rehat').textContent = `Rehat: ${KLINIK.rehat.map(jam).join(' – ')}`;
  $('#alamat').textContent = KLINIK.alamat; $('#telefon').textContent = KLINIK.telefon; $('#telefon').href = 'tel:' + KLINIK.telefon.replace(/[^\d+]/g, '');
  $('#arah').href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(KLINIK.alamat);
  $$('[data-wa]').forEach(a => a.href = wa(`Salam ${KLINIK.nama}, saya ingin bertanya.`));
  $('#soalan-senarai').innerHTML = KLINIK.soalan.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('');
  servisLaman(); tempahanSaya();
}
function servisLaman() {
  $('#tapis').innerHTML = [['semua', 'Semua'], ...Object.entries(KLINIK.kategori)].map(([k, n]) => `<button aria-pressed="${KAT === k}" data-kat="${k}">${esc(n)}</button>`).join('');
  $('#servis-senarai').innerHTML = KLINIK.perkhidmatan.filter(s => KAT === 'semua' || s.kat === KAT).map(s => `<button class="kadservis" data-butiran="${s.id}">${ik(s.ikon)}<b>${esc(s.nama)}</b><span>${esc(s.ringkas)}</span><small>${s.minit} minit · Lihat butiran</small></button>`).join('');
}
function dialog(html) { const d = $('#dialog'); d.innerHTML = `<button class="bulat tutup" data-tutup aria-label="Tutup">${ik('silang')}</button>${html}`; if (!d.open) d.showModal(); }
const senaraiSemak = a => `<ul class="semakan">${a.map(x => `<li>${ik('semak')}${esc(x)}</li>`).join('')}</ul>`;
function butiranServis(id) { const s = S(id);
  dialog(`<span class="ikonbesar">${ik(s.ikon)}</span><h2>${esc(s.nama)}</h2><p>${esc(s.ringkas)} Ambil masa lebih kurang ${s.minit} minit.</p><div class="duakol"><div><h3>Apa yang dilakukan</h3>${senaraiSemak(s.buat)}</div><div><h3>Apa yang perlu dibawa</h3>${senaraiSemak(s.bawa)}</div></div><p class="nota">Doktor: ${doktorUntuk(id).map(d => esc(d.nama)).join(', ')}</p><button class="btn utama" data-tempah="${id}">Tempah perkhidmatan ini</button>`); }

/* ---------- tempahan 5 langkah ---------- */
const KOSONG = () => ({ id: null, servis: '', doktor: '', tarikh: '', masa: '', nama: '', telefon: '', jenis: 'Pertama kali', catatan: '' });
const LANGKAH = ['Perkhidmatan', 'Doktor', 'Masa', 'Maklumat', 'Semak'];
let P = KOSONG(), L = 0, BLN = iso(new Date()).slice(0, 7), SIAP = null;
const telOK = () => /^\+?[\d\s-]{9,16}$/.test(P.telefon.trim()) && P.telefon.replace(/\D/g, '').length >= 9;
const lengkap = i => [!!P.servis, !!P.doktor, !!(P.tarikh && P.masa), !!P.nama.trim() && telOK(), true][i];
const setakat = () => { let i = 0; while (i < 4 && lengkap(i)) i++; return i; };
const namaDoktor = p => p.doktor === 'mana' ? 'Mana-mana doktor bertugas' : p.doktor ? D(p.doktor)?.nama : '';
const butir = p => [['Perkhidmatan', p.servis && `${S(p.servis).nama} (${S(p.servis).minit} minit)`], ['Doktor', namaDoktor(p)], ['Tarikh', p.tarikh && tarikh(p.tarikh)], ['Masa', p.masa && jam(p.masa)], ['Pesakit', p.nama.trim()], ['Telefon', p.telefon.trim()], ['Lawatan', p.nama.trim() && p.jenis], ['Catatan', p.catatan.trim()]];
const dl = (p, semua) => butir(p).filter(([, v], i) => v || (semua && i < 5)).map(([l, v]) => `<div><dt>${l}</dt><dd class="${v ? '' : 'tiada'}">${esc(v || (l === 'Pesakit' ? 'Belum diisi' : 'Belum dipilih'))}</dd></div>`).join('');
function semakPilihan() {
  if (P.doktor && P.doktor !== 'mana' && !D(P.doktor).servis.includes(P.servis)) P.doktor = '';
  if (P.tarikh && !bolehPilih(P.tarikh, P)) P.tarikh = '';
  if (!P.tarikh || !slot(P.tarikh, P).includes(P.masa)) P.masa = '';
}
const radio = (n, v, isi, k = '') => `<label class="pilihan ${k}"><input type="radio" name="${n}" value="${v}" ${P[n] === v ? 'checked' : ''}><span>${isi}</span></label>`;
function kalendar() {
  const [y, m] = BLN.split('-').map(Number), mula = (new Date(y, m - 1, 1).getDay() + 6) % 7, akhir = new Date(y, m, 0).getDate(), kini = iso(new Date()).slice(0, 7);
  let h = ['Isn', 'Sel', 'Rab', 'Kha', 'Jum', 'Sab', 'Ahd'].map(x => `<span>${x}</span>`).join('') + '<i></i>'.repeat(mula);
  for (let d = 1; d <= akhir; d++) { const t = `${BLN}-${String(d).padStart(2, '0')}`; h += `<button type="button" data-tarikh="${t}" aria-label="${tarikh(t)}" aria-pressed="${P.tarikh === t}" ${bolehPilih(t, P) ? '' : 'disabled'} class="${t === iso(new Date()) ? 'kini' : ''}">${d}</button>`; }
  return `<div class="kalendar"><div class="bulan"><button type="button" class="bulat" data-bulan="-1" aria-label="Bulan sebelumnya" ${BLN <= kini ? 'disabled' : ''}>${ik('kiri')}</button><b>${BULAN[m - 1]} ${y}</b><button type="button" class="bulat" data-bulan="1" aria-label="Bulan seterusnya" ${BLN >= had().slice(0, 7) ? 'disabled' : ''}>${ik('kanan')}</button></div><div class="hari">${h}</div></div>`;
}
function slotHTML() {
  if (!P.tarikh) return `<div class="tungguan">${ik('kalendar')}<p>Pilih tarikh untuk melihat masa yang ada.</p></div>`;
  const a = slot(P.tarikh, P), g = [['Pagi', m => m < '12:00'], ['Petang', m => m >= '12:00' && m < '19:00'], ['Malam', m => m >= '19:00']];
  return `<h4>${tarikh(P.tarikh)}</h4>` + g.map(([n, f]) => { const x = a.filter(f); return x.length ? `<p class="bahagi">${n}</p><div class="slot">${x.map(m => radio('masa', m, jam(m).replace(/ (pagi|petang|malam|tengah hari)/, ''), 'kecil')).join('')}</div>` : ''; }).join('');
}
const PAPAR = [
  () => `<h3>Apa yang anda perlukan?</h3><div class="grid2">${KLINIK.perkhidmatan.map(s => radio('servis', s.id, `${ik(s.ikon)}<b>${esc(s.nama)}</b><small>${esc(s.ringkas)}</small>`)).join('')}</div>`,
  () => `<h3>Mahu berjumpa siapa?</h3><div class="grid1">${radio('doktor', 'mana', `<i class="muka">${ik('orang')}</i><b>Mana-mana doktor bertugas</b><small>Lebih banyak pilihan tarikh</small>`, 'orang')}${doktorUntuk(P.servis).map(d => radio('doktor', d.id, `<i class="muka">${potret(d.rupa)}</i><b>${esc(d.nama)}</b><small>${esc(d.bidang)} · ${d.hari.map(h => HARI[h]).join(', ')}</small>`, 'orang')).join('')}</div>`,
  () => `<h3>Bila anda boleh datang?</h3><div class="masa">${kalendar()}<div id="slot">${slotHTML()}</div></div>`,
  () => `<h3>Siapa yang akan datang?</h3><div class="medan"><label>Nama pesakit<input name="nama" autocomplete="name" value="${esc(P.nama)}"></label><label>No. telefon<input name="telefon" type="tel" autocomplete="tel" placeholder="012 345 6789" value="${esc(P.telefon)}"></label>
    <fieldset class="penuh"><legend>Pernah ke klinik ini?</legend><div class="slot">${radio('jenis', 'Pertama kali', 'Pertama kali', 'kecil')}${radio('jenis', 'Pernah datang', 'Pernah datang', 'kecil')}</div></fieldset><label class="penuh">Catatan untuk doktor (jika ada)<textarea name="catatan" placeholder="Contoh: demam sejak semalam">${esc(P.catatan)}</textarea></label></div>`,
  () => `<h3>Semak sebelum simpan</h3><dl class="semakdl">${dl(P)}</dl><div class="bawa"><h4>Jangan lupa bawa</h4>${senaraiSemak(S(P.servis).bawa)}</div>`
];
const RALAT = ['Pilih satu perkhidmatan untuk teruskan.', 'Pilih doktor untuk teruskan.', 'Pilih tarikh dan masa untuk teruskan.', 'Isi nama dan nombor telefon yang lengkap.'];
function wizard(fokus) {
  semakPilihan(); L = Math.min(L, setakat());
  const w = $('#wizard');
  if (SIAP) { w.innerHTML = siapHTML(SIAP); if (fokus) $('h3', w).focus({ preventScroll: true }); return; }
  w.innerHTML = `<ol class="kemajuan">${LANGKAH.map((n, i) => `<li><button type="button" data-langkah="${i}" ${i <= setakat() ? '' : 'disabled'} ${i === L ? 'aria-current="step"' : ''} class="${i < L ? 'lepas' : ''}"><i>${i < L ? ik('semak') : i + 1}</i>${n}</button></li>`).join('')}</ol>
  <div class="ruang"><form id="borang" novalidate><div id="isi">${PAPAR[L]()}</div><p class="ralat" role="alert"></p><div class="kawalan">${L ? '<button type="button" class="btn garis" data-undur>Kembali</button>' : ''}<button class="btn utama">${L === 4 ? (P.id ? 'Simpan perubahan' : 'Simpan tempahan') : 'Seterusnya'}</button></div></form>
  <aside class="ringkasan"><h3>${P.id ? 'Tukar temujanji' : 'Temujanji anda'}</h3><dl id="ringkasan">${dl(P, true)}</dl></aside></div>`;
  $('h3', w).tabIndex = -1; if (fokus) $('h3', w).focus({ preventScroll: true });
}
const kemas = () => { $('#ringkasan').innerHTML = dl(P, true); $$('.kemajuan button').forEach((b, i) => b.disabled = i > setakat()); $('.ralat').textContent = ''; };
function keWizard(ubah) { SIAP = null; Object.assign(P, ubah); semakPilihan(); L = setakat(); if (P.tarikh) BLN = P.tarikh.slice(0, 7); $('#dialog').open && $('#dialog').close(); wizard(true); $('#tempah').scrollIntoView(); }
const mesej = (p, tajuk) => `Salam ${KLINIK.nama}, ${tajuk}\n\nNo. rujukan: ${p.id}\n${butir(p).filter(x => x[1]).map(([l, v]) => `${l}: ${v}`).join('\n')}\n\nMohon sahkan. Terima kasih.`;
function siapHTML(p) { return `<div class="siap"><span class="ikonbesar">${ik('semak')}</span><h3 tabindex="-1">Satu langkah lagi: hantar kepada klinik</h3><p>Temujanji sah selepas klinik membalas WhatsApp anda. No. rujukan <b class="ruj">${p.id}</b>.</p><dl class="semakdl">${dl(p)}</dl>
  <a class="btn wa" target="_blank" rel="noopener" href="${esc(wa(mesej(p, p.ditukar ? 'saya ingin menukar masa temujanji.' : 'saya ingin membuat temujanji.')))}">${ik('sembang')}Hantar melalui WhatsApp</a><div class="kawalan"><button class="btn garis" data-ics="${p.id}">${ik('kalendar')}Simpan ke kalendar</button><button class="btn garis" data-baharu>Buat tempahan lain</button></div></div>`; }

/* ---------- tempahan saya ---------- */
function tempahanSaya() {
  const kini = iso(new Date()), a = TEMPAHAN.filter(t => t.tarikh >= kini).sort((x, y) => (x.tarikh + x.masa).localeCompare(y.tarikh + y.masa));
  $$('[data-kira]').forEach(e => { e.textContent = a.length; e.hidden = !a.length; });
  $('#saya-senarai').innerHTML = a.length ? a.map(t => `<article class="tiket"><div class="tkh"><b>${tgl(t.tarikh).getDate()}</b>${BULAN[tgl(t.tarikh).getMonth()].slice(0, 3)}</div><div><h3>${esc(S(t.servis).nama)}</h3><p>${HARI[tgl(t.tarikh).getDay()]}, ${jam(t.masa)} · ${esc(t.nama)}</p><small>${esc(namaDoktor(t))} · ${t.id}</small></div><div class="tindakan"><button class="btn garis" data-tukar="${t.id}">Tukar masa</button><button class="btn garis merah" data-batal="${t.id}">Batalkan</button></div></article>`).join('')
    : `<div class="tungguan">${ik('kalendar')}<p>Belum ada tempahan dalam peranti ini. <a href="#tempah">Buat tempahan pertama</a></p></div>`;
}
function ics(p) {
  const f = m => `${p.tarikh.replace(/-/g, '')}T${dariMinit(m).replace(':', '')}00`, m = minit(p.masa), t = s => String(s).replace(/([\\,;])/g, '\\$1').replace(/\n/g, '\\n');
  const isi = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Klinik//Tempahan//MS', 'BEGIN:VEVENT', `UID:${p.id}@klinik`, `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, '')}`, `DTSTART:${f(m)}`, `DTEND:${f(m + S(p.servis).minit)}`, `SUMMARY:${t(S(p.servis).nama + ' - ' + KLINIK.nama)}`, `LOCATION:${t(KLINIK.alamat)}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([isi], { type: 'text/calendar' })); a.download = `temujanji-${p.id}.ics`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

/* ---------- interaksi ---------- */
document.addEventListener('click', e => {
  const b = e.target.closest('button,a'); if (!b) { if (e.target.id === 'dialog') e.target.close(); return; } const d = b.dataset;
  if ('tutup' in d) $('#dialog').close();
  else if (d.kat) { KAT = d.kat; servisLaman(); $(`[data-kat="${KAT}"]`).focus(); }
  else if (d.butiran) butiranServis(d.butiran);
  else if (d.tempah) keWizard({ ...KOSONG(), servis: d.tempah });
  else if (d.tempahDoktor) { const x = P.servis && !P.id && D(d.tempahDoktor).servis.includes(P.servis) ? P.servis : ''; keWizard({ ...KOSONG(), servis: x, doktor: d.tempahDoktor }); }
  else if (d.langkah) { L = +d.langkah; wizard(true); }
  else if ('undur' in d) { L--; wizard(true); }
  else if (d.bulan) { const [y, m] = BLN.split('-').map(Number); BLN = iso(new Date(y, m - 1 + +d.bulan, 1)).slice(0, 7); $('.kalendar').outerHTML = kalendar(); ($(`[data-bulan="${d.bulan}"]:not(:disabled)`) || $('[data-bulan]:not(:disabled)'))?.focus(); }
  else if (d.tarikh) { P.tarikh = d.tarikh; semakPilihan(); $$('[data-tarikh]').forEach(x => x.setAttribute('aria-pressed', x.dataset.tarikh === P.tarikh)); $('#slot').innerHTML = slotHTML(); kemas(); if (innerWidth < 760) $('#slot').scrollIntoView({ block: 'center' }); }
  else if ('baharu' in d) { P = KOSONG(); L = 0; SIAP = null; wizard(true); $('#tempah').scrollIntoView(); }
  else if (d.ics) ics(TEMPAHAN.find(t => t.id === d.ics));
  else if (d.tukar) { P = KOSONG(); SIAP = null; Object.assign(P, TEMPAHAN.find(t => t.id === d.tukar)); BLN = P.tarikh.slice(0, 7); semakPilihan(); L = 2; wizard(true); $('#tempah').scrollIntoView(); }
  else if (d.batal) { const t = TEMPAHAN.find(x => x.id === d.batal); dialog(`<h2>Batalkan temujanji?</h2><p>${esc(S(t.servis).nama)}, ${tarikh(t.tarikh)}, ${jam(t.masa)}. Klinik perlu dimaklumkan melalui WhatsApp.</p><a class="btn wa" data-sah-batal="${t.id}" target="_blank" rel="noopener" href="${esc(wa(mesej(t, 'saya ingin membatalkan temujanji ini.')))}">Batalkan dan maklumkan klinik</a><button class="btn garis" data-tutup>Kekalkan temujanji</button>`); }
  else if (d.sahBatal) { TEMPAHAN = TEMPAHAN.filter(t => t.id !== d.sahBatal); if (P.id === d.sahBatal || SIAP?.id === d.sahBatal) { P = KOSONG(); L = 0; SIAP = null; } simpan(); $('#dialog').close(); tempahanSaya(); wizard(); }
});
document.addEventListener('input', e => { const { name, value } = e.target; if (!e.target.closest('#borang') || !(name in P)) return; P[name] = value; if (name === 'servis' || name === 'doktor') semakPilihan(); kemas(); });
document.addEventListener('submit', e => {
  e.preventDefault();
  if (e.target.id === 'borang-cepat') { const v = $('#cepat').value; keWizard({ ...KOSONG(), servis: v }); return; }
  semakPilihan();
  const salah = [0, 1, 2, 3].find(i => i <= L && !lengkap(i));
  if (salah !== undefined) { if (salah !== L) { L = salah; wizard(); } $('.ralat').textContent = RALAT[salah]; (salah === 3 ? $(P.nama.trim() ? '[name=telefon]' : '[name=nama]') : $('#isi input, #isi [data-tarikh]:not(:disabled)'))?.focus(); return; }
  if (L < 4) { L++; wizard(true); $('#tempah').scrollIntoView(); return; }
  if (P.id) { const i = TEMPAHAN.findIndex(t => t.id === P.id); P.ditukar = true; TEMPAHAN[i] = { ...P }; } else { P.id = 'KL-' + Date.now().toString(36).slice(-5).toUpperCase(); TEMPAHAN.push({ ...P }); }
  SIAP = { ...P }; P = KOSONG(); simpan(); tempahanSaya(); wizard(true); $('#tempah').scrollIntoView();
});
laman(); wizard();

/* Titik mula: sambungkan semua modul, skrin mula, gelung permainan, dan panduan Nira */
import { T, lokal, tukarBahasa } from './00-bahasa.js'
import { pandang, kemasKamera, lukis, ubahSaiz, setMalam, setKualiti, kualiti, U, keSkrin, papar } from './05-render.js'
import { S, simpan, pop, bila, siar, keadaan, D, sudah, kemasTenaga, lepas } from './09-simpan.js'
import { kemasPengangkutan, STESEN, DERMAGA } from './08-peta.js'
import { muat, kemasKota, adaJalan, pusat, tinggiB, sisiJalan, K, cari, isi } from './10-kota.js'
import { isiHidup, kemasHidup, setDron } from './11-hidup.js'
import { ubahLapis, lukisLapis, penanda, sasaran, paparIkon, rai } from './12-lapis.js'
import { $, esc, dialogBuka } from './13-dialog.js'
import * as A from './14-aksi.js'
import { dilawat, lawat, pulang } from './15-jiran.js'
import { binaHud, hud, kemasBonus, ikatUI, NIRA, pilihTahap, ikatTahap, pilihBahasa, laciBuka, panelDagang, misi } from './16-ui.js'
import { rakam } from './17-gambar.js'
import { TINDAKAN, kemasInput, sedangLetak, mulaLetak, dekat } from './18-input.js'
import { setBunyi, bunyi } from './03-bunyi.js'
import { garis } from './04-ikon.js'
document.title = 'Rectify • ' + T('Kota Masa Depan', 'Kota Masa Depan', 'Future City')

/* ---------- mula ---------- */
for (const b of S.b) if (!S.mula) { const s = sisiJalan0(b); if (s >= 0) b.r = s }
function sisiJalan0(b) { const f = D(b).fp, j = new Set(S.jalan); for (let i = 0; i < f; i++) { if (j.has(b.x + i + (b.z + f) * 48)) return 0; if (j.has(b.x + f + (b.z + i) * 48)) return 1; if (j.has(b.x + i + (b.z - 1) * 48)) return 2; if (j.has(b.x - 1 + (b.z + i) * 48)) return 3 } return -1 }
setKualiti(S.set.kualiti ?? !/Android|iPhone|iPad/i.test(navigator.userAgent)); setBunyi(S.set.bunyi, S.set.muzik)
muat(S); isiHidup(pop() + 20); ubahLapis(); binaHud(); ikatUI(TINDAKAN)
addEventListener('resize', () => { ubahSaiz(); ubahLapis() })
Object.assign(pandang, { x: -14.5, z: -15.5, jauh: innerWidth < innerHeight ? 46 : 40, _x: -14, _z: -14, _jauh: 58 })

const mula = $('#mula'); let siapMuat = false
function skrinMula() {
  const lama = !!S.mula
  mula.innerHTML = `<div class="kandung"><span class="siri">Rectify</span><h1>${T('Kota Masa Depan', 'Kota Masa Depan', 'Future City')}</h1>
  <p>${T('Bina kotamu, layan penduduknya, dan jawab soalan matematik untuk naik daripada Ketua Kampung hingga Perdana Menteri.', 'Bangun kotamu, layani warganya, dan jawab soal matematika untuk naik dari Kepala Desa sampai Presiden.', 'Build your city, look after its people, and answer maths questions to rise from Village Head to President.')}</p>
  ${lama ? '' : `<label class="medan">${T('Nama kota', 'Nama kota', 'City name')}<input id="nama" maxlength="16" autocomplete="off" placeholder="${T('Contoh: Bandar Ceria', 'Contoh: Kota Ceria', 'Example: Sunny Bay')}"></label>`}
  ${pilihTahap()}<div class="baris"><button class="utama" id="main">${lama ? T('Sambung', 'Lanjutkan', 'Continue') + ' ' + esc(S.nama) : T('Mula membina', 'Mulai membangun', 'Start building')}</button>${pilihBahasa()}</div></div>`
  ikatTahap(mula); $('#bhs', mula).onchange = e => tukarBahasa(e.target.value)
  $('#main').onclick = () => {
    if (!S.mula) { S.nama = $('#nama').value.trim() || T('Bandar Ceria', 'Kota Ceria', 'Sunny Bay'); S.mula = Date.now(); S.tT = Date.now() }
    document.activeElement?.blur(); mula.classList.add('pergi'); document.body.classList.remove('buka'); bunyi('naik'); setTimeout(() => mula.remove(), 700); simpan(true); hud(); misi(); isiHidup(pop()); A.papanTanah(); pengangkutan(); A.semakMisi()
  }
  $('#nama')?.addEventListener('keydown', e => e.key === 'Enter' && $('#main').click())
}
mula.innerHTML = `<div class="kandung"><span class="siri">Rectify</span><h1>${T('Kota Masa Depan', 'Kota Masa Depan', 'Future City')}</h1><div class="muat"><i></i></div></div>`

/* stesen & kapal boleh diketuk */
function pengangkutan() {
  if (K !== S || !S.mula) return
  const p = (id, jenis, t, ikon, x, y, z) => { const c = S[jenis], ada = A.tiba(c); penanda.set(id, { x, y, z, ikon: ada ? (jenis === 'kereta' ? 'duit' : 'barang') : ikon, malap: !ada, saiz: ada ? 1.15 : .85, teks: c && !ada ? () => Math.ceil(A.hal(c).tinggal) + 's' : '', ketuk: () => ada ? A.terima(jenis, { x, z }) : panelDagang(jenis) }) }
  p('stesen', 'kereta', 0, 'duit', STESEN.x, 3.6, STESEN.z + 1.6); p('dermaga', 'kapal', 0, 'barang', DERMAGA.x + 2.4, 1.4, DERMAGA.z + .4)
}
setInterval(pengangkutan, 1000); setInterval(() => A.kemasAcara(), 2000)
bila('lawat', j => { if (!j) pengangkutan() })

/* ---------- panduan Nira: langkah ditentukan oleh keadaan kota, bukan skrip tetap ---------- */
let tunjukB = null, tunjukId = null
function panduan() {
  const e = $('#nira'); let teks = '', id = null, b = null
  if (S.mula && !dilawat && !dialogBuka() && $('#maklumat').hidden && !A.dagangan.benih && !S.misi.includes('niaga1')) {
    const l = sedangLetak(), bina = S.b.find(q => !sudah(q)), k = q => keadaan(q, adaJalan)
    if (!S.misi.includes('rumah1')) {
      if (bina) { b = bina; teks = T('Ketuk tapak ini sampai rumah siap dicetak. Setiap ketukan guna 1 tenaga.', 'Ketuk lahan ini sampai rumahnya selesai dicetak. Tiap ketukan memakai 1 energi.', 'Tap the site until the home is printed. Each tap uses 1 energy.') }
      else if (l) teks = l.sentuh ? T('Ketuk tapak di tepi jalan, kemudian tekan tanda betul.', 'Ketuk tempat di tepi jalan, lalu tekan centang.', 'Tap a spot beside the road, then press the tick.') : T('Letakkan rumah di atas rumput, di tepi jalan.', 'Taruh rumah di atas rumput, di tepi jalan.', 'Place the home on grass, beside the road.')
      else if (laciBuka()) { id = '[data-bina=kapsul]'; teks = T('Pilih Rumah Kapsul.', 'Pilih Rumah Kapsul.', 'Choose the Capsule Home.') }
      else { id = '#bBina'; teks = T('Saya Nira, robot pembantu kota. Mari bina rumah pertama!', 'Aku Nira, robot asisten kota. Yuk bangun rumah pertama!', 'I am Nira, your city robot. Let us build your first home!') }
    } else if (!l && !laciBuka()) {
      if (!S.misi.includes('sewa1') && (b = S.b.find(q => k(q) === 'sewa'))) teks = T('Sewa sudah sedia. Ketuk rumah untuk mengutipnya.', 'Sewa sudah siap. Ketuk rumah untuk mengambilnya.', 'Rent is ready. Tap the home to collect it.')
      else if (!S.misi.includes('tuai1') && (b = S.b.find(q => k(q) === 'masak'))) teks = T('Strawberi sudah masak. Tuai untuk dapat barang.', 'Stroberinya sudah matang. Panen untuk dapat barang.', 'The strawberries are ripe. Harvest them for goods.')
      else if (b = S.b.find(q => k(q) === 'untung')) teks = T('Kedai sudah untung. Kutip duitnya!', 'Tokonya sudah untung. Ambil koinnya!', 'The shop made a profit. Collect it!')
      else if ((b = S.b.find(q => k(q) === 'perluBarang')) && S.barang >= D(b).barang) teks = T('Hantar barang ke kedai supaya ia boleh berniaga.', 'Kirim barang ke toko supaya bisa berjualan.', 'Send goods to the shop so it can open.')
      else if (!S.misi.includes('tuai1') && (b = S.b.find(q => k(q) === 'kosong'))) teks = T('Petak ini kosong. Ketuk untuk menanam.', 'Petak ini kosong. Ketuk untuk menanam.', 'This plot is empty. Tap to plant.')
      else b = null
    }
  }
  if (id !== tunjukId) { document.querySelectorAll('.tunjuk').forEach(q => q.classList.remove('tunjuk')); tunjukId = id } if (id) $(id)?.classList.add('tunjuk')
  tunjukB = b?.i || null; if (e.hidden !== !teks) e.hidden = !teks; const h = teks && NIRA + `<span>${teks}</span>`; if (teks && e.dataset.t !== teks) { e.dataset.t = teks; e.innerHTML = h }
}
setInterval(panduan, 350)
const anak = document.createElement('div'); anak.innerHTML = '<svg viewBox="0 0 40 46" width="46"><path d="M14 2h12v20h11L20 44 3 22h11z" fill="#2BE0C8" stroke="#10243A" stroke-width="3" stroke-linejoin="round"/></svg>'; anak.style.cssText = 'position:fixed;left:0;top:0;z-index:4;pointer-events:none;display:none'; document.body.append(anak)
function anakPanah(t) { const b = tunjukB && !dialogBuka() && !dilawat && cari(tunjukB); if (!b) { anak.style.display = 'none'; return } const [x, z] = pusat(b), h = sudah(b) ? Math.min(6, tinggiB(b.j)) : .8, [a, c] = keSkrin(x, h + .3, z); anak.style.display = 'block'; anak.style.transform = `translate(${a - 23}px,${c - 122 - Math.abs(Math.sin(t * 4)) * 14}px)` }

/* ---------- gelung ---------- */
let lama = performance.now(), t = 0, m = 0, perlahan = 0, bingkai = 0, purata = 0
function kitar(kini) {
  requestAnimationFrame(kitar); const dt = Math.max(0, Math.min(.05, (kini - lama) / 1000)), asal = kini - lama; lama = kini; t += dt; U.uMasa.value = t
  const f = S.mula ? ((Date.now() - S.mula) / 1000 / 300) % 1 : 0, a = { siang: 0, malam: 1, auto: Math.min(1, Math.max(0, Math.min((f - .55) / .1, (1 - f) / .08))) }[S.set.cahaya]
  if (Math.abs(m - a) > .001) { m += Math.sign(a - m) * Math.min(Math.abs(a - m), dt * .6); setMalam(m) }
  if (document.body.classList.contains('buka')) pandang.pusing = Math.PI / 4 + Math.sin(t * .09) * .35
  kemasInput(dt); kemasKamera(dt); kemasKota(t, dt); kemasHidup(t, dt); kemasPengangkutan(t, dilawat ? null : A.hal(S.kereta), dilawat ? null : A.hal(S.kapal)); lukis(); lukisLapis(t, dt); kemasBonus(); anakPanah(t)
  /* turunkan grafik jika peranti perlahan (hanya bila pemain belum memilih sendiri) */
  if (siapMuat && !document.hidden && S.set.kualiti === null && kualiti() && asal < 400) { purata = purata * .97 + asal * .03; if (++bingkai > 150 && purata > 34) { if (++perlahan > 90) setKualiti(false) } else perlahan = 0 }
}
setMalam(0); requestAnimationFrame(kitar)
bila('hud', () => window.__kota && (window.__kota.S = S))
document.addEventListener('visibilitychange', () => { lama = performance.now() })
pandang.pusing = Math.PI / 4
rakam(u => { const i = $('.muat i', mula); if (i) i.style.width = u * 100 + '%' }).catch(e => console.warn('gambar kecil', e)).then(() => { siapMuat = true; skrinMula() })
$('#mula').addEventListener('transitionend', () => { pandang.pusing = Math.PI / 4 })
/* untuk ujian automatik */
window.__kota = { S, A, pandang, papar, keSkrin, pusat, cari, mulaLetak, dekat, lawat, pulang, siar, setMalam, isi, get K() { return K }, ketuk: b => A.ketukB(b), get sedia() { return siapMuat } }

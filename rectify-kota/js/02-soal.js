/* Penjana soalan matematik berkonteks kota.
   Tahap 1 = Tahun/Kelas 1-2, 2 = 3-4, 3 = 5-6.
   Setiap soalan: { topik, teks, jawab, opsi:[4], cara } — opsi ialah teks siap papar */
import { T, angka, desimal } from './00-bahasa.js'

const r = (a, b) => a + Math.floor(Math.random() * (b - a + 1))
const pilih = a => a[r(0, a.length - 1)]
const kocok = a => { for (let i = a.length - 1; i > 0; i--) { const j = r(0, i);[a[i], a[j]] = [a[j], a[i]] } return a }
const RM = T('RM', 'Rp', '$')
/* wang dalam soalan: RM8 / Rp8.000 / $8 */

const iaRp = RM === 'Rp'
export const wang = n => iaRp ? 'Rp' + angka(n * 1000) : RM + angka(n)

export const TOPIK = {
  tambah: T('Tambah', 'Penjumlahan', 'Addition'), tolak: T('Tolak', 'Pengurangan', 'Subtraction'),
  darab: T('Darab', 'Perkalian', 'Multiplication'), bahagi: T('Bahagi', 'Pembagian', 'Division'),
  wang: T('Wang', 'Uang', 'Money'), masa: T('Masa & kelajuan', 'Waktu & kecepatan', 'Time & speed'),
  bentuk: T('Luas, perimeter & isi padu', 'Luas, keliling & volume', 'Area, perimeter & volume'),
  pecahan: T('Pecahan', 'Pecahan', 'Fractions'), peratus: T('Peratus', 'Persen', 'Percentages'),
  purata: T('Purata & nisbah', 'Rata-rata & rasio', 'Average & ratio')
}

/* bina 4 pilihan unik di sekitar jawapan; salah = jebakan khusus (kesilapan biasa murid) */
function siap(topik, teks, jawab, cara, salah = [], fmt = angka) {
  const set = [jawab]
  const tambah = v => { v = Math.round(v * 100) / 100; if (v >= 0 && set.length < 4 && !set.some(s => fmt(s) === fmt(v))) set.push(v) }
  kocok(salah.filter(v => Number.isFinite(v) && v > 0)).slice(0, 2).forEach(tambah)
  const lgkh = Number.isInteger(jawab) ? (jawab >= 100 && jawab % 10 === 0 ? 10 : 1) : 0.1
  for (const d of kocok([1, -1, 2, -2, 3, -3, 10, -10])) tambah(jawab + d * lgkh)
  for (let i = 4; set.length < 4; i++) tambah(jawab + i * lgkh)
  return { topik, teks, jawab: fmt(jawab), opsi: kocok(set.map(fmt)), cara }
}
const s = (n, unit) => angka(n) + ' ' + unit

/* ---------- TAHAP 1 ---------- */
const T1 = {
  penduduk() {
    const a = r(4, 30), b = r(3, 20)
    return siap('tambah', T(`Rumah kapsul ada ${a} penduduk. Rumah kubah ada ${b} penduduk. Berapa penduduk semuanya?`, `Rumah kapsul dihuni ${a} orang. Rumah kubah dihuni ${b} orang. Berapa penduduk semuanya?`, `A capsule home has ${a} residents. A dome home has ${b} residents. How many residents altogether?`), a + b, `${a} + ${b} = ${a + b}`, [Math.abs(a - b), a + b + 10])
  },
  barang() {
    const a = r(12, 40), b = r(3, a - 4)
    return siap('tolak', T(`Gudang menyimpan ${a} kotak barang. ${b} kotak dihantar ke kedai. Berapa kotak tinggal?`, `Gudang menyimpan ${a} kotak barang. ${b} kotak dikirim ke toko. Berapa kotak yang tersisa?`, `The warehouse holds ${a} crates. ${b} crates go to the shop. How many crates are left?`), a - b, `${a} − ${b} = ${a - b}`, [a + b, a - b + 10])
  },
  petak() {
    const a = r(2, 5), b = r(2, 6)
    return siap('darab', T(`Ada ${a} petak kebun. Setiap petak menghasilkan ${b} kotak buah. Berapa kotak semuanya?`, `Ada ${a} petak kebun. Setiap petak menghasilkan ${b} kotak buah. Berapa kotak semuanya?`, `There are ${a} garden plots. Each plot gives ${b} crates of fruit. How many crates in total?`), a * b, `${a} × ${b} = ${Array(a).fill(b).join(' + ')} = ${a * b}`, [a + b, a * b + b])
  },
  beli() {
    const h = r(2, 9), w = pilih([10, 20])
    return siap('wang', T(`Harga pokok kecil ${wang(h)}. Kamu bayar dengan ${wang(w)}. Berapa bakinya?`, `Harga pohon kecil ${wang(h)}. Kamu membayar dengan ${wang(w)}. Berapa kembaliannya?`, `A small tree costs ${wang(h)}. You pay with ${wang(w)}. How much change do you get?`), w - h, `${wang(w)} − ${wang(h)} = ${wang(w - h)}`, [w + h, w - h + 1], wang)
  },
  kereta() {
    const a = r(8, 25), b = r(2, 9), c = r(1, Math.min(7, a))
    return siap('tambah', T(`${a} orang berada dalam maglev. ${c} orang turun dan ${b} orang naik. Berapa orang dalam maglev sekarang?`, `${a} orang ada di dalam maglev. ${c} orang turun dan ${b} orang naik. Berapa orang di maglev sekarang?`, `${a} people are on the maglev. ${c} get off and ${b} get on. How many people are on it now?`), a - c + b, `${a} − ${c} + ${b} = ${a - c + b}`, [a + c + b, a - c])
  },
  jam() {
    const a = r(1, 8), b = r(1, 4)
    return siap('masa', T(`Kedai roti dibuka pukul ${a}:00. Roti siap ${b} jam kemudian. Pukul berapa roti siap?`, `Toko roti buka pukul ${a}.00. Roti matang ${b} jam kemudian. Pukul berapa roti matang?`, `The bakery opens at ${a} o'clock. The bread is ready ${b} hours later. What time is the bread ready?`), a + b, `${a} + ${b} = ${a + b}`, [a + b + 1, Math.abs(a - b)], n => T(n + ':00', n + '.00', n + ':00'))
  },
  sisi() {
    const [n, k] = pilih([[T('segi tiga', 'segitiga', 'triangle'), 3], [T('segi empat', 'segi empat', 'quadrilateral'), 4], [T('pentagon', 'segi lima', 'pentagon'), 5], [T('heksagon', 'segi enam', 'hexagon'), 6]]), b = r(2, 3)
    return siap('bentuk', T(`Arkitek melukis ${b} tingkap berbentuk ${n}. Berapa sisi semuanya?`, `Arsitek menggambar ${b} jendela berbentuk ${n}. Berapa sisi semuanya?`, `The architect draws ${b} windows shaped like a ${n}. How many sides are there in total?`), b * k, T(`Satu ${n} ada ${k} sisi. ${b} × ${k} = ${b * k}`, `Satu ${n} punya ${k} sisi. ${b} × ${k} = ${b * k}`, `One ${n} has ${k} sides. ${b} × ${k} = ${b * k}`), [k + b, k])
  },
  separuh() {
    const a = r(2, 12) * 2
    return siap('pecahan', T(`Separuh daripada ${a} lampu jalan sudah menyala. Berapa lampu yang menyala?`, `Setengah dari ${a} lampu jalan sudah menyala. Berapa lampu yang menyala?`, `Half of the ${a} street lamps are on. How many lamps are on?`), a / 2, `${a} ÷ 2 = ${a / 2}`, [a, a / 2 + 2])
  }
}

/* ---------- TAHAP 2 ---------- */
const T2 = {
  penduduk() {
    const a = r(3, 9), b = r(12, 35)
    return siap('darab', T(`Ada ${a} menara hutan. Setiap menara didiami ${b} orang. Berapa jumlah penduduk?`, `Ada ${a} menara hutan. Setiap menara dihuni ${b} orang. Berapa jumlah penduduknya?`, `There are ${a} forest towers. Each tower houses ${b} people. How many residents in total?`), a * b, `${a} × ${b} = ${a} × ${Math.floor(b / 10) * 10} + ${a} × ${b % 10} = ${a * Math.floor(b / 10) * 10} + ${a * (b % 10)} = ${a * b}`, [a * b + a, a * b - 10, a + b])
  },
  barang() {
    const b = r(3, 9), h = r(4, 12), a = b * h
    return siap('bahagi', T(`${a} kotak barang dibahagi sama rata kepada ${b} kedai. Berapa kotak untuk setiap kedai?`, `${a} kotak barang dibagi rata ke ${b} toko. Berapa kotak untuk setiap toko?`, `${a} crates are shared equally between ${b} shops. How many crates does each shop get?`), h, `${a} ÷ ${b} = ${h}` + T(` kerana ${b} × ${h} = ${a}`, ` karena ${b} × ${h} = ${a}`, ` because ${b} × ${h} = ${a}`), [h + 1, h - 1, a - b])
  },
  luas() {
    const a = r(3, 12), b = r(3, 9)
    return siap('bentuk', T(`Tapak bangunan berukuran ${a} m × ${b} m. Berapa luas tapak itu?`, `Lahan bangunan berukuran ${a} m × ${b} m. Berapa luas lahan itu?`, `A building site measures ${a} m × ${b} m. What is its area?`), a * b, T('Luas', 'Luas', 'Area') + ` = ${a} × ${b} = ${a * b} m²`, [2 * (a + b), a + b], n => angka(n) + ' m²')
  },
  keliling() {
    const a = r(4, 15), b = r(3, 9)
    return siap('bentuk', T(`Pagar laser dipasang mengelilingi taman ${a} m × ${b} m. Berapa meter pagar diperlukan?`, `Pagar laser dipasang mengelilingi taman ${a} m × ${b} m. Berapa meter pagar yang dibutuhkan?`, `A laser fence goes all the way around a ${a} m × ${b} m park. How many metres of fence are needed?`), 2 * (a + b), `2 × (${a} + ${b}) = 2 × ${a + b} = ${2 * (a + b)} m`, [a * b, a + b], n => angka(n) + ' m')
  },
  jualan() {
    const a = r(6, 25), h = r(3, 9)
    return siap('wang', T(`Kedai aiskrim menjual ${a} aiskrim dengan harga ${wang(h)} setiap satu. Berapa jumlah jualan?`, `Kedai es krim menjual ${a} es krim dengan harga ${wang(h)} per buah. Berapa total penjualannya?`, `The parlour sells ${a} ice creams at ${wang(h)} each. What are the total sales?`), a * h, `${a} × ${wang(h)} = ${wang(a * h)}`, [a * h + h, a * h - h, a + h], wang)
  },
  masa() {
    const a = r(2, 5), b = pilih([10, 15, 20, 30, 45])
    return siap('masa', T(`Maglev mengambil masa ${a} jam ${b} minit untuk sampai. Berapa minit semuanya?`, `Maglev butuh waktu ${a} jam ${b} menit untuk sampai. Berapa menit semuanya?`, `The maglev takes ${a} hours ${b} minutes to arrive. How many minutes is that?`), a * 60 + b, `${a} × 60 + ${b} = ${a * 60} + ${b} = ${a * 60 + b}`, [a * 100 + b, a * 60 - b])
  },
  pecahan() {
    const [p, q] = pilih([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [3, 5]]), a = q * r(3, 12)
    return siap('pecahan', T(`${p}/${q} daripada ${a} panel suria perlu dibersihkan. Berapa panel?`, `${p}/${q} dari ${a} panel surya perlu dibersihkan. Berapa panel?`, `${p}/${q} of the ${a} solar panels need cleaning. How many panels is that?`), a / q * p, `${a} ÷ ${q} × ${p} = ${a / q} × ${p} = ${a / q * p}`, [a / q, a - a / q * p, a / q * (p + 1)])
  },
  baki() {
    const a = r(240, 900), b = r(110, a - 90)
    return siap('tolak', T(`Kota ada ${angka(a)} syiling. Jalan baharu berharga ${angka(b)} syiling. Berapa syiling tinggal?`, `Kas kota ${angka(a)} koin. Jalan baru seharga ${angka(b)} koin. Berapa koin tersisa?`, `The city has ${angka(a)} coins. A new road costs ${angka(b)} coins. How many coins are left?`), a - b, `${angka(a)} − ${angka(b)} = ${angka(a - b)}`, [a - b + 10, a - b - 10, a - b + 100])
  }
}

/* ---------- TAHAP 3 ---------- */
const T3 = {
  cukai() {
    const p = pilih([5, 10, 15, 20, 25]), a = r(4, 30) * 20
    return siap('peratus', T(`Untung kedai ialah ${wang(a)}. Cukai bandar ${p}%. Berapa cukai yang dibayar?`, `Untung toko ${wang(a)}. Pajak kota ${p}%. Berapa pajak yang dibayar?`, `A shop earns ${wang(a)}. City tax is ${p}%. How much tax is paid?`), a * p / 100, `${p}/100 × ${angka(a)} = ${angka(a * p / 100)}`, [a - a * p / 100, a * p / 100 + 10, a / p], wang)
  },
  diskaun() {
    const p = pilih([10, 20, 25, 30, 50]), a = r(3, 20) * 20
    return siap('peratus', T(`Harga robot pembersih ${wang(a)}. Diskaun ${p}%. Berapa harga selepas diskaun?`, `Harga robot pembersih ${wang(a)}. Diskon ${p}%. Berapa harga setelah diskon?`, `A cleaning robot costs ${wang(a)}. There is a ${p}% discount. What is the price after the discount?`), a - a * p / 100, T('Diskaun', 'Diskon', 'Discount') + ` = ${p}% × ${angka(a)} = ${angka(a * p / 100)}. ${angka(a)} − ${angka(a * p / 100)} = ${angka(a - a * p / 100)}`, [a * p / 100, a - p, a + a * p / 100], wang)
  },
  laju() {
    const v = r(3, 12) * 40, t = r(2, 5)
    return siap('masa', T(`Maglev bergerak ${v} km/j selama ${t} jam. Berapa jauh perjalanannya?`, `Maglev melaju ${v} km/jam selama ${t} jam. Berapa jauh perjalanannya?`, `A maglev travels at ${v} km/h for ${t} hours. How far does it go?`), v * t, T('Jarak = laju × masa', 'Jarak = kecepatan × waktu', 'Distance = speed × time') + ` = ${v} × ${t} = ${angka(v * t)} km`, [v + t, v * (t + 1), v * t - 40], n => angka(n) + ' km')
  },
  purata() {
    const n = pilih([3, 4, 5]), m = r(12, 40), a = []
    let j = 0
    for (let i = 0; i < n - 1; i++) { const d = r(-6, 6); a.push(m + d); j += d }
    a.push(m - j)
    if (a[n - 1] < 1) return T3.purata()
    return siap('purata', T(`Bilangan pelawat ${n} hari: ${a.join(', ')}. Berapa purata sehari?`, `Jumlah pengunjung ${n} hari: ${a.join(', ')}. Berapa rata-rata per hari?`, `Visitors over ${n} days: ${a.join(', ')}. What is the average per day?`), m, `(${a.join(' + ')}) ÷ ${n} = ${m * n} ÷ ${n} = ${m}`, [m * n, m + 2, m - 1])
  },
  nisbah() {
    const p = r(2, 5), q = p + r(1, 3), k = r(4, 15)
    return siap('purata', T(`Nisbah pokok kepada rumah ialah ${p} : ${q}. Jika ada ${p * k} pokok, berapa rumah?`, `Rasio pohon dan rumah adalah ${p} : ${q}. Jika ada ${p * k} pohon, berapa rumahnya?`, `The ratio of trees to homes is ${p} : ${q}. If there are ${p * k} trees, how many homes are there?`), q * k, `${p * k} ÷ ${p} = ${k}. ${k} × ${q} = ${q * k}`, [p * k + q, (p + q) * k, q * k + q])
  },
  isipadu() {
    const a = r(3, 9), b = r(2, 8), c = r(2, 6)
    return siap('bentuk', T(`Tangki air berukuran ${a} m × ${b} m × ${c} m. Berapa isi padunya?`, `Tangki air berukuran ${a} m × ${b} m × ${c} m. Berapa volumenya?`, `A water tank measures ${a} m × ${b} m × ${c} m. What is its volume?`), a * b * c, `${a} × ${b} × ${c} = ${a * b} × ${c} = ${a * b * c} m³`, [a * b + c, a + b + c, 2 * (a * b + b * c + a * c)], n => angka(n) + ' m³')
  },
  perpuluhan() {
    const a = r(12, 48) / 10, b = r(3, 9)
    return siap('darab', T(`Satu dron memakai ${desimal(a)} kWj tenaga sehari. Berapa kWj untuk ${b} dron?`, `Satu drone memakai ${desimal(a)} kWh energi per hari. Berapa kWh untuk ${b} drone?`, `One drone uses ${desimal(a)} kWh a day. How many kWh do ${b} drones use?`), Math.round(a * b * 10) / 10, `${desimal(a)} × ${b} = ${desimal(a * b)}`, [a * b * 10, a + b, a * b + 1], n => desimal(n))
  },
  tertib() {
    const a = r(10, 60), b = r(3, 9), c = r(4, 12)
    return siap('darab', T(`Balai bandar ada ${a} kerusi dan menambah ${b} baris dengan ${c} kerusi sebaris. Berapa kerusi sekarang?`, `Balai kota punya ${a} kursi dan menambah ${b} baris berisi ${c} kursi. Berapa kursi sekarang?`, `City Hall has ${a} chairs and adds ${b} rows of ${c} chairs. How many chairs are there now?`), a + b * c, `${a} + ${b} × ${c} = ${a} + ${b * c} = ${a + b * c}`, [(a + b) * c, a + b + c, a + b * c - c])
  },
  pecahan() {
    const [p, q, u, v] = pilih([[1, 2, 1, 4], [1, 3, 1, 6], [1, 2, 1, 3], [3, 4, 1, 8], [2, 5, 3, 10], [1, 4, 3, 8]])
    let a = p * v + u * q, b = q * v
    const f = (x, y) => y ? f(y, x % y) : x, g = f(a, b); a /= g; b /= g
    const w = (x, y) => `${x}/${y}`
    const set = [w(a, b)]
    for (const o of kocok([w(p + u, q + v), w(a + 1, b), w(a, b + 1), w(p * u, q * v), w(a + 2, b)])) if (set.length < 4 && !set.includes(o)) set.push(o)
    return { topik: 'pecahan', teks: T(`${p}/${q} taman ditanam bunga dan ${u}/${v} ditanam pokok. Berapa bahagian taman sudah ditanam?`, `${p}/${q} taman ditanami bunga dan ${u}/${v} ditanami pohon. Berapa bagian taman yang sudah ditanami?`, `${p}/${q} of the park is planted with flowers and ${u}/${v} with trees. What fraction of the park is planted?`), jawab: w(a, b), opsi: kocok(set), cara: T('Samakan penyebut', 'Samakan penyebut', 'Use a common denominator') + `: ${p}/${q} + ${u}/${v} = ${a}/${b}` }
  }
}
const KOLAM = [T1, T2, T3]

/* konteks: utamakan jenis soalan yang sepadan dengan perbuatan pemain */
const SESUAI = {
  rumah: ['penduduk', 'luas', 'keliling', 'sisi', 'isipadu', 'separuh', 'nisbah'],
  niaga: ['jualan', 'beli', 'barang', 'cukai', 'diskaun', 'baki', 'jam'],
  awam: ['luas', 'keliling', 'sisi', 'purata', 'tertib', 'penduduk', 'isipadu'],
  dagang: ['kereta', 'masa', 'laju', 'barang', 'nisbah', 'jam', 'petak'],
  tenaga: ['pecahan', 'separuh', 'perpuluhan', 'petak', 'barang', 'penduduk'],
  tanah: ['luas', 'keliling', 'petak', 'pecahan', 'isipadu', 'sisi'],
  acara: null
}
let akhir = []
/* lemah = topik yang kerap salah; 30% soalan mengulang topik itu */
export function soalan(tahap, konteks, lemah) {
  const k = KOLAM[Math.min(2, Math.max(0, tahap - 1))], semua = Object.keys(k)
  const c = SESUAI[konteks]?.filter(x => k[x])
  let q
  for (let i = 0; i < 24; i++) {
    const senarai = c?.length && Math.random() < .75 ? c : semua
    q = k[pilih(senarai)]()
    if (akhir.includes(q.teks)) continue
    if (lemah && i < 12 && Math.random() < .3 && q.topik !== lemah) continue
    break
  }
  akhir = [q.teks, ...akhir].slice(0, 12)
  return q
}
export const _semua = KOLAM

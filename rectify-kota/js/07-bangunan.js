/* Rupa 3D setiap bangunan. Pusat (0,0), hadapan menghadap +z.
   Pulangkan { diam: Bentuk, gerak?: { b, y, paksi, laju, apung } } */
import { Bentuk, P, W } from './06-bentuk.js'
const { padat: D, kaca: K, nyala: N, jernih: J } = P, PI = Math.PI
const B = () => new Bentuk()
function pintu(b, z, w = .3, h = .42, c = W.nHangat, x = 0) { b.kotak(D, W.gelap, x, .05, z, w + .08, h + .05, .05, 0, .02); return b.tajam(N, c, x, .06, z + .027, w * .8, h * .86, .01) }
function papan(b, x, y, z, w, c, h = .16) { b.kotak(D, W.gelap, x, y, z, w, h, .07, 0, .03); return b.tajam(N, c, x, y + h * .28, z + .04, w * .78, h * .42, .01) }
function suria(b, x, y, z, w, d, rx = -.35) { b.tajam(K, 0x274a8f, x, y, z, w, .03, d, 0, rx); return b.tajam(D, W.batu, x, y - .1, z, .05, .12, .05) }
const kelopak = (b, x, y, z, c) => { for (let i = 0; i < 5; i++) b.bola(D, c, x + Math.cos(i * 1.257) * .045, y, z + Math.sin(i * 1.257) * .045, .035, .6, 8); return b.bola(D, W.kuning, x, y + .015, z, .03, .8, 8) }

export const MODEL = {
  kapsul() {
    const b = B().tapak(2, 0xbfe08a)
    b.kotak(D, W.batu, 0, .03, .72, .34, .05, .5, 0, .02)
    b.kotak(D, W.putih, 0, .12, -.12, 1.42, .74, .98, 0, .34); b.kotak(D, W.jingga, 0, .1, -.12, 1.3, .14, .9, 0, .06)
    b.kotak(K, W.kaca, 0, .32, -.1, 1.2, .32, 1.02, 0, .13)
    b.kotak(D, W.putih, -.2, .7, -.2, .74, .42, .66, 0, .2); b.kotak(K, W.kaca, -.2, .8, -.17, .58, .2, .68, 0, .09)
    b.kotak(D, W.jingga, -.2, 1.09, -.2, .5, .06, .44, 0, .03)
    pintu(b, .39, .24, .4); b.cincin(N, W.nCyan, 0, .115, -.12, .02, .02)
    suria(b, .42, .92, -.2, .42, .5); b.sil(D, W.gelap, -.42, 1.1, -.3, .012, .012, .34, 6); b.bola(N, W.nCyan, -.42, 1.46, -.3, .035, 1, 8)
    b.pokok(.68, .62, .85); b.semak(-.62, .62, 1.1); b.semak(-.35, .74, .8, 0, W.daunMuda)
    return { diam: b }
  },
  kubah() {
    const b = B().tapak(2, 0xbfe08a)
    b.sil(D, W.putih, 0, .03, -.08, .8, .84, .24, 32); b.cincin(N, W.nCyan, 0, .28, -.08, .81, .018)
    b.kubah(D, W.putih, 0, .27, -.08, .78, .92, 32); b.kubah(K, W.kaca, 0, .29, -.04, .785, .78, 32)
    for (let i = 0; i < 4; i++) b.cincin(D, W.putih, 0, .27, -.06, .79, .026, 0, i * PI / 4, PI, 24)
    b.sil(D, W.teal, 0, .92, -.08, .16, .24, .1, 20); b.bola(N, W.nHangat, 0, 1.07, -.08, .07, 1, 12)
    b.kotak(D, W.putih, 0, .05, .62, .5, .52, .46, 0, .14); pintu(b, .85, .26, .38)
    b.pokok(-.72, .62, .8); b.semak(.66, .7, 1.1); b.semak(.74, -.72, 1.2, 0, W.daunTua); b.kotak(D, W.batu, 0, .03, .88, .34, .045, .2, 0, .02)
    return { diam: b }
  },
  teres() {
    const b = B().tapak(2, 0xbfe08a)
    b.kotak(D, W.krim, -.05, .04, -.1, 1.6, .56, 1.3, 0, .07); b.kotak(K, W.kaca, -.05, .14, -.08, 1.44, .36, 1.31, 0, .03)
    b.kotak(D, W.putih, -.05, .58, -.1, 1.74, .08, 1.44, 0, .035)
    b.kotak(D, W.kayuMuda, .16, .66, -.22, 1.08, .52, .98, 0, .06); b.kotak(K, W.kaca, .2, .75, -.18, .92, .34, .98, 0, .03); b.kotak(D, W.putih, .16, 1.16, -.22, 1.24, .08, 1.12, 0, .035)
    b.kotak(D, W.daun, .16, 1.23, -.22, 1.1, .05, .98, 0, .02); b.pokok(.44, -.42, .62, 1.26); b.semak(-.12, -.02, 1.1, 1.26); b.semak(.12, -.5, 1, 1.26, W.daunTua)
    b.kotak(D, W.daun, -.64, .65, -.1, .38, .05, 1.2, 0, .02); b.semak(-.64, .26, 1.2, .68); b.semak(-.64, -.1, 1, .68, W.daunMuda); b.semak(-.64, -.48, 1.2, .68, W.daunTua)
    b.tajam(N, W.nHangat, -.05, .575, .625, 1.6, .02, .012); pintu(b, .56, .28, .42, W.nHangat, .3)
    b.kotak(D, W.air, -.42, .05, .74, .72, .03, .26, 0, .012); b.pokok(.74, .72, .72)
    return { diam: b }
  },
  menegak() {
    const b = B().tapak(2, 0xbfe08a); b.sil(D, W.batu, 0, .05, 0, .76, .8, .12, 28)
    let y = .14
    for (let i = 0; i < 6; i++) {
      const s = .98 - i * .035, r = i * .32
      b.kotak(K, W.kaca, 0, y, 0, s, .42, s, r, .14); y += .38
      b.kotak(D, W.putih, 0, y, 0, s + .32, .07, s + .32, r + .16, .034)
      for (let k = 0; k < 4; k++) { const a = r + .16 + PI / 4 + k * PI / 2, q = (s + .2) * .64; b.daunan(k % 2 ? W.daun : W.daunTua, Math.sin(a) * q, y + .14, Math.cos(a) * q, .15); b.daunan(W.daunMuda, Math.sin(a + .3) * q * .95, y + .1, Math.cos(a + .3) * q * .95, .1); b.daunan(W.daunTua, Math.sin(a) * q * 1.05, y - .05, Math.cos(a) * q * 1.05, .08, 1.3) }
      y += .07
    }
    b.pokok(0, 0, 1.15, y); b.semak(.25, .2, 1.3, y); b.cincin(N, W.nCyan, 0, .28, 0, .72, .018)
    pintu(b, .72, .3, .4); b.pokok(-.76, .74, .7); b.semak(.74, .74, 1)
    return { diam: b }
  },
  heliks() {
    const b = B().tapak(3, W.krim); b.sil(D, W.batu, 0, .05, 0, 1.2, 1.26, .14, 36); b.sil(K, W.kacaTua, 0, .16, 0, .98, 1.02, .6, 30)
    let y = .74
    for (let i = 0; i < 17; i++) { const a = i * .19, s = 1.34 - i * .022; b.kotak(D, W.putih, 0, y, 0, s + .14, .055, s * .78 + .14, a, .026); b.kotak(K, i % 5 === 4 ? W.kacaUngu : W.kaca, 0, y + .05, 0, s, .2, s * .78, a, .05); y += .245 }
    b.kotak(D, W.putih, 0, y, 0, 1.12, .08, .9, 17 * .19, .035); b.sil(D, W.gelap, 0, y + .08, 0, .02, .05, .8, 8); b.bola(N, W.nJambu, 0, y + .9, 0, .055, 1, 10)
    for (let i = 0; i < 4; i++) { const a = i * PI / 2 + .78; b.pokok(Math.sin(a) * 1.62 * .78, Math.cos(a) * 1.62 * .78, 1) }
    b.cincin(N, W.nCyan, 0, .74, 0, 1.0, .022); pintu(b, 1.0, .5, .46)
    return { diam: b }
  },
  awan() {
    const b = B().tapak(3, W.krim); b.kotak(D, W.batu, 0, .05, 0, 2.5, .14, 2.5, 0, .06); b.kotak(K, W.kacaTua, 0, .18, 0, 2.1, .56, 2.1, 0, .3); b.kotak(D, W.putih, 0, .72, 0, 2.24, .08, 2.24, 0, .04)
    const m = [[-.5, -.42, 5.2, .5], [.46, -.28, 6.6, .56], [-.02, .5, 4.0, .46]]
    m.forEach(([x, z, h, r], i) => {
      b.sil(K, [W.kaca, 0x7fd0e6, W.kacaUngu][i], x, .78, z, r * .86, r, h, 28)
      for (let y = 1.5; y < h + .6; y += 1.1) b.sil(D, W.putih, x, y, z, r * 1.02, r * 1.02, .07, 28)
      b.sil(D, W.putih, x, h + .78, z, r * .7, r * .9, .12, 28); b.kubah(J, 0xbff3ff, x, h + .9, z, r * .74, .9); b.pokok(x, z, .8, h + .88); b.cincin(N, i === 1 ? W.nJambu : W.nCyan, x, h + .86, z, r * .88, .02)
    })
    b.kotak(D, W.putih, -.02, 3.1, -.35, 1.0, .16, .3, .14, .07); b.kotak(K, W.kaca, .2, 3.9, .12, .3, .16, .8, -.5, .06); b.sil(D, W.gelap, .46, 7.5, -.28, .015, .04, 1, 8); b.bola(N, W.nMerah, .46, 8.5, -.28, .05, 1, 8)
    pintu(b, 1.06, .6, .44); b.pokok(-1.2, 1.2, .9); b.pokok(1.2, 1.2, .9); b.pokok(1.2, -1.2, .9)
    return { diam: b }
  },
  roti() {
    const b = B().tapak(2, W.krim)
    b.kotak(D, 0xffe3b8, 0, .04, -.14, 1.56, .8, 1.2, 0, .12); b.kotak(K, W.kaca, 0, .18, -.1, 1.36, .4, 1.21, 0, .05)
    b.kotak(D, W.kayu, 0, .8, -.14, 1.7, .1, 1.34, 0, .05)
    for (let i = 0; i < 7; i++) b.tajam(D, i % 2 ? W.putih : W.jingga, -.66 + i * .22, .62, .56, .21, .03, .34, 0, .42)
    /* roti gergasi */
    b.bola(D, 0xd98a3d, 0, 1.14, -.14, .56, .56, 22); for (let i = -1; i <= 1; i++) b.kotak(D, 0xffe0a6, i * .27, 1.34 - Math.abs(i) * .05, -.14, .08, .06, .52, .5, .025); b.bola(D, 0xe9a653, 0, 1.2, -.14, .48, .56, 22)
    pintu(b, .47, .28, .44); b.sil(D, W.kayuMuda, .72, .05, .74, .16, .13, .26, 12); for (let i = 0; i < 3; i++) b.baring(D, 0xe0a04e, .68 + i * .04, .36, .72 + i * .03, .035, .32, 'x', 8)
    b.semak(-.74, .76, 1.1); b.tajam(N, W.nHangat, 0, .79, .54, 1.5, .02, .012)
    return { diam: b }
  },
  aiskrim() {
    const b = B().tapak(2, 0xffe6ec)
    b.sil(D, W.putih, 0, .04, -.1, .78, .82, .74, 32); b.sil(K, 0x9be3e0, 0, .18, -.1, .8, .83, .38, 32); b.sil(D, W.jambu, 0, .76, -.1, .92, .92, .09, 32); b.cincin(N, W.nJambu, 0, .77, -.1, .93, .02)
    b.tambah(D, 0xe2a256, new_kon(), 0, 1.2, -.1, .34, .8, .34, PI)
    for (let i = 0; i < 3; i++) b.cincin(D, 0xb87a35, 0, 1.12 + i * .16, -.1, .15 + i * .07, .012)
    b.bola(D, 0xffb3c7, -.17, 1.68, -.02, .27, .95, 18); b.bola(D, 0xfff2d0, .18, 1.68, -.06, .27, .95, 18); b.bola(D, 0x9fe3c8, 0, 1.95, -.12, .27, .95, 18); b.bola(D, W.merah, 0, 2.24, -.12, .08, 1, 12)
    pintu(b, .7, .28, .42, W.nJambu)
    for (const x of [-.68, .7]) { b.sil(D, W.gelap, x, .05, .74, .015, .015, .5, 6); b.kon(D, x < 0 ? W.teal : W.kuning, x, .5, .74, .24, .16, 10); b.sil(D, W.putih, x, .24, .74, .12, .12, .03, 14) }
    return { diam: b }
  },
  buku() {
    const b = B().tapak(2, W.krim), c = [W.ungu, W.teal, W.kuning, W.jingga]
    c.forEach((k, i) => { const r = [0, .12, -.08, .1][i], y = .05 + i * .32; b.kotak(D, k, 0, y, -.12, 1.5 - i * .06, .3, 1.12, r, .05); b.kotak(D, W.putih, .05, y + .045, -.09, 1.46 - i * .06, .21, 1.1, r, .02) })
    b.kotak(K, W.kaca, 0, .1, .44, .9, .5, .1, 0, .03); pintu(b, .5, .26, .42)
    papan(b, 0, .72, .52, .8, W.nCyan); b.sil(D, W.gelap, 0, 1.33, -.12, .2, .26, .06, 20); b.semak(.74, .76, 1.1); b.semak(-.74, .76, 1.1, 0, W.daunTua)
    const s = B(); s.tambah(N, 0x8ffcff, kotakSatu(), -.24, 0, 0, .5, .03, .64, 0, 0, .32); s.tambah(N, 0xd9feff, kotakSatu(), .24, 0, 0, .5, .03, .64, 0, 0, -.32)
    for (let i = 0; i < 3; i++) { s.tambah(D, W.tealTua, kotakSatu(), -.24, .025, -.16 + i * .16, .34, .02, .03, 0, 0, .32); s.tambah(D, W.tealTua, kotakSatu(), .24, .025, -.16 + i * .16, .34, .02, .03, 0, 0, -.32) }
    return { diam: b, gerak: { b: s, y: 1.72, z: -.12, paksi: 'y', laju: .6, apung: .06 } }
  },
  robot() {
    const b = B().tapak(2, W.krim)
    b.kotak(D, W.kelabu, 0, .04, -.1, 1.5, .5, 1.2, 0, .1); b.kotak(D, W.putih, 0, .5, -.1, 1.34, 1.02, 1.06, 0, .24); b.kotak(D, W.gelap, 0, .72, .4, 1.06, .52, .1, 0, .05)
    for (const x of [-.26, .26]) { b.sil(N, W.nCyan, x, .97, .455, .001, .001, .001, 6); b.tambah(N, W.nCyan, kotakSatu(), x, 1.0, .455, .2, .26, .01) }
    b.tambah(N, W.nCyan, kotakSatu(), 0, .8, .455, .34, .04, .01)
    for (const x of [-.74, .74]) { b.baring(D, W.jingga, x, 1, -.1, .2, .16, 'x'); b.baring(D, W.gelap, x * 1.1, 1, -.1, .11, .1, 'x') }
    b.sil(D, W.gelap, 0, 1.5, -.1, .03, .05, .3, 8); b.bola(N, W.nJambu, 0, 1.86, -.1, .09, 1, 12); pintu(b, .51, .3, .4)
    b.kotak(D, W.jingga, .72, .05, .74, .24, .26, .2, 0, .06); b.kotak(D, W.putih, .72, .33, .74, .2, .16, .18, 0, .05); b.tajam(N, W.nCyan, .72, .39, .835, .12, .04, .01); b.semak(-.72, .76, 1.1)
    return { diam: b }
  },
  restoran() {
    const b = B().tapak(2, W.krim); b.sil(D, W.batu, 0, .05, 0, .6, .7, .1, 28); b.sil(K, W.kacaTua, 0, .12, 0, .3, .52, .5, 24); b.sil(D, W.putih, 0, .3, 0, .13, .2, 1.4, 20)
    for (let i = 0; i < 3; i++) { const a = i * 2.094 + .5; b.tambah(D, W.putih, kotakSatu(), Math.sin(a) * .3, .95, Math.cos(a) * .3, .07, 1.5, .07, -.24, a) }
    b.cincin(N, W.nCyan, 0, .62, 0, .33, .015); pintu(b, .56, .26, .38); b.pokok(-.72, .7, .72); b.pokok(.74, -.7, .72)
    const s = B(); s.sil(D, W.putih, 0, -.18, 0, .92, .4, .2, 40); s.sil(K, W.kaca, 0, .02, 0, .84, .92, .22, 40); s.sil(D, W.jingga, 0, .24, 0, .66, .9, .1, 40); s.kubah(J, 0xc8f6ff, 0, .33, 0, .5, .7); s.sil(D, W.krim, 0, .33, 0, .3, .3, .03, 20)
    for (let i = 0; i < 12; i++) s.bola(N, i % 2 ? W.nHangat : W.nJambu, Math.sin(i * PI / 6) * .88, -.02, Math.cos(i * PI / 6) * .88, .035, 1, 6)
    s.bola(D, W.kuning, 0, .42, 0, .1, 1, 10)
    return { diam: b, gerak: { b: s, y: 1.92, paksi: 'y', laju: .35, apung: 0 } }
  },
  panggung() {
    const b = B().tapak(3, 0xdcd6ee)
    b.kotak(D, W.gelap, 0, .05, -.3, 2.5, .9, 1.8, 0, .16); b.kotak(K, W.kacaUngu, 0, .18, -.24, 2.3, .5, 1.82, 0, .06); b.kubah(D, W.putih, 0, .92, -.3, 1.2, .8, 32, .78); b.kubah(D, W.ungu, 0, .94, -.34, 1.215, .72, 32, .6)
    b.kotak(D, W.gelap, 0, 1.0, .74, 2.1, 1.1, .12, 0, .05)
    const c = [W.nJambu, W.nCyan, W.nHangat]; for (let i = 0; i < 3; i++) b.tajam(N, c[i], -.62 + i * .62, 1.1, .805, .56, .9, .01)
    b.tempa(D, W.gelap, [[0, 0], [.3, .18], [0, .36]], .02, -.12, 1.37, .81)
    for (let i = 0; i < 9; i++) b.bola(N, W.nHangat, -1.02 + i * .255, 2.14, .76, .035, 1, 6)
    b.kotak(D, W.merah, 0, .05, 1.1, .8, .03, .7, 0, .01); pintu(b, .62, .7, .5); b.pokok(-1.2, 1.15, .85); b.pokok(1.2, 1.15, .85)
    for (const x of [-.5, .5]) { b.sil(D, W.kuning, x, .05, 1.28, .025, .025, .3, 6); b.bola(D, W.kuning, x, .37, 1.28, .04, 1, 8) }
    return { diam: b }
  },
  mall() {
    const b = B().tapak(3, W.krim); b.kotak(D, W.putih, 0, .05, 0, 2.6, .3, 2.6, 0, .1); b.kotak(K, W.kacaTua, 0, .3, 0, 2.3, .6, 2.3, 0, .1); b.kotak(D, W.putih, 0, .88, 0, 2.5, .1, 2.5, 0, .05)
    const c = [[0, 0, .72, 2.3, W.kaca], [-.72, .5, .46, 1.3, W.kacaUngu], [.72, .42, .5, 1.5, 0x7fe0d6], [.62, -.68, .44, 1.1, 0xff9fb6], [-.66, -.62, .5, 1.6, W.kaca]]
    c.forEach(([x, z, r, h, w], i) => { b.sil(K, w, x, .96, z, r, r * .8, h * .6, 6, i); b.sil(K, w, x, .96 + h * .6, z, .02, r, h * .4, 6, i) })
    b.cincin(N, W.nCyan, 0, .9, 0, 1.26 * 1.0, .001); for (const [x, z, a, l] of [[0, 1.262, 0, 2.3], [0, -1.262, 0, 2.3], [1.262, 0, PI / 2, 2.3], [-1.262, 0, PI / 2, 2.3]]) b.tajam(N, W.nJambu, x, .92, z, l, .03, .012, a)
    b.kotak(D, W.jingga, 0, .05, 1.26, .9, .62, .2, 0, .08); pintu(b, 1.37, .6, .46); b.pokok(-1.22, 1.24, .75); b.pokok(1.22, 1.24, .75)
    return { diam: b }
  },
  balai() {
    const b = B().tapak(3, 0xbfe08a); b.kotak(D, W.batu, 0, .03, 1.05, 1.1, .05, .8, 0, .02)
    b.kotak(D, W.batu, 0, .05, -.2, 2.5, .16, 1.9, 0, .05); b.kotak(D, W.batu, 0, .05, .84, 1.3, .1, .4, 0, .03)
    for (const x of [-.86, .86]) { b.kotak(D, W.putih, x, .2, -.22, .74, .86, 1.5, 0, .1); b.kotak(K, W.kaca, x, .34, -.2, .62, .52, 1.52, 0, .03); b.kotak(D, W.teal, x, 1.05, -.22, .82, .08, 1.58, 0, .035); b.kotak(D, W.daun, x, 1.12, -.22, .7, .05, 1.4, 0, .02) }
    b.kotak(D, W.putih, 0, .2, -.2, 1.24, 1.16, 1.5, 0, .08); b.kotak(K, W.kacaTua, 0, .3, .54, .96, .8, .06, 0, .02)
    for (let i = 0; i < 5; i++) b.sil(D, W.putih, -.52 + i * .26, .2, .7, .05, .06, .92, 12)
    b.kotak(D, W.putih, 0, 1.1, .62, 1.3, .12, .36, 0, .04); b.tempa(D, W.teal, [[-.68, 0], [.68, 0], [0, .32]], .3, 0, 1.22, .47)
    b.sil(D, W.putih, 0, 1.34, -.24, .52, .56, .3, 32); b.cincin(N, W.nHangat, 0, 1.64, -.24, .53, .022); b.kubah(D, W.teal, 0, 1.64, -.24, .52, 1.05, 32); for (let i = 0; i < 6; i++) b.cincin(D, W.putih, 0, 1.64, -.24, .525, .014, 0, i * PI / 6, PI, 20)
    b.sil(D, W.putih, 0, 2.16, -.24, .1, .12, .16, 14); b.sil(D, W.kuning, 0, 2.32, -.24, .004, .05, .5, 8)
    for (const x of [-1.2, 1.2]) { b.sil(D, W.putih, x, .05, 1.2, .018, .022, 1.2, 8); b.tajam(D, x < 0 ? W.jingga : W.teal, x + .2, 1.0, 1.2, .38, .22, .015) }
    b.semak(-.8, 1.1, 1.3); b.semak(.8, 1.1, 1.3); b.pokok(-1.22, -1.2, .8); b.pokok(1.22, -1.2, .8)
    return { diam: b }
  },
  sekolah() {
    const b = B().tapak(3, 0xbfe08a)
    b.kotak(D, 0xffe2a8, 0, .04, -.72, 2.5, 1.06, .82, 0, .08); b.kotak(K, W.kaca, 0, .2, -.7, 2.34, .3, .84, 0, .03); b.kotak(K, W.kaca, 0, .66, -.7, 2.34, .28, .84, 0, .03); b.kotak(D, W.jingga, 0, 1.08, -.72, 2.62, .09, .94, 0, .04)
    for (const x of [-.98, .98]) { b.kotak(D, 0xffe2a8, x, .04, .1, .56, .62, 1, 0, .07); b.kotak(K, W.kaca, x, .18, .12, .57, .3, .86, 0, .03); b.kotak(D, W.jingga, x, .64, .1, .66, .07, 1.1, 0, .03); b.kotak(D, W.daun, x, .7, .1, .5, .04, .92, 0, .015) }
    b.kotak(D, W.putih, 0, .04, -.5, .74, 1.62, .74, 0, .09); b.sil(D, W.jingga, 0, 1.64, -.5, .02, .6, .42, 4, PI / 4); b.tambah(D, W.gelap, silSatu(), 0, 1.32, -.12, .25, .03, .25, PI / 2); b.tambah(N, W.nPutih, silSatu(), 0, 1.32, -.1, .21, .03, .21, PI / 2); b.tajam(D, W.gelap, 0, 1.32, -.08, .025, .15, .01); b.tajam(D, W.gelap, .05, 1.31, -.08, .1, .025, .01)
    pintu(b, -.12, .36, .46); b.kotak(D, 0xe08a5a, 0, .045, .72, 1.2, .025, 1.1, 0, .01); b.cincin(D, W.putih, 0, .075, .72, .26, .012); suria(b, -.8, 1.24, -.72, .6, .5); suria(b, .8, 1.24, -.72, .6, .5)
    b.sil(D, W.putih, .5, .05, 1.2, .016, .02, 1.1, 8); b.tajam(D, W.teal, .67, .9, 1.2, .32, .2, .012); b.pokok(-1.2, 1.18, .85); b.pokok(1.2, 1.18, .85)
    return { diam: b }
  },
  klinik() {
    const b = B().tapak(2, 0xd9efe8); b.kotak(D, W.putih, 0, .04, -.12, 1.6, .7, 1.3, 0, .2); b.kotak(K, 0x7fe0d6, 0, .2, -.1, 1.44, .34, 1.31, 0, .1); b.kotak(D, W.putih, -.2, .72, -.2, 1.0, .62, .9, 0, .2); b.kotak(K, 0x7fe0d6, -.2, .86, -.18, .86, .28, .91, 0, .08); b.sil(D, W.teal, -.2, 1.33, -.2, .4, .4, .06, 24); b.cincin(N, W.nHijau, -.2, 1.4, -.2, .34, .018)
    for (const [w, h] of [[.12, .4], [.4, .12]]) b.tambah(N, W.nMerah, kotakSatu(), .5, .98, -.05, w, h, .1); b.sil(D, W.gelap, .5, .72, -.05, .02, .02, .1, 6); pintu(b, .54, .36, .42, W.nHijau); b.semak(-.74, .76, 1.1); b.semak(.74, .76, 1.1, 0, W.daunMuda)
    return { diam: b }
  },
  polis() {
    const b = B().tapak(2, W.batu); b.kotak(D, 0x3d6fd1, 0, .04, -.14, 1.56, .5, 1.24, 0, .1); b.kotak(D, W.putih, 0, .5, -.14, 1.44, .36, 1.12, 0, .1); b.kotak(K, W.kacaTua, 0, .16, -.1, 1.42, .28, 1.25, 0, .04)
    b.sil(D, W.gelap, -.3, .86, -.2, .56, .6, .07, 32); b.cincin(N, W.nBiru, -.3, .94, -.2, .5, .018); for (const [x, w, d] of [[-.42, .05, .32], [-.18, .05, .32], [-.3, .2, .05]]) b.tajam(N, W.nPutih, x, .935, -.2, w, .008, d)
    b.sil(D, W.putih, .5, .8, -.3, .16, .2, .9, 18); b.sil(K, W.kaca, .5, 1.6, -.3, .32, .24, .26, 18); b.sil(D, 0x3d6fd1, .5, 1.86, -.3, .1, .34, .1, 18); b.bola(N, W.nMerah, .5, 2.02, -.3, .07, 1, 10); papan(b, 0, .58, .44, .7, W.nBiru); pintu(b, .49, .3, .4, W.nPutih)
    const s = B(); s.kotak(D, W.putih, 0, -.05, 0, .26, .1, .2, 0, .04); s.bola(N, W.nBiru, 0, 0, .1, .04, 1, 8); for (const x of [-1, 1]) for (const z of [-1, 1]) { s.tajam(D, W.gelap, x * .12, .02, z * .1, .16, .02, .03, x * z * .7); s.sil(D, W.kelabu, x * .2, .04, z * .17, .1, .1, .012, 12) }
    return { diam: b, gerak: { b: s, x: -.3, y: 1.4, z: -.2, paksi: 'y', laju: .8, apung: .1 } }
  },
  pustaka() {
    const b = B().tapak(2, 0xbfe08a); b.sil(D, W.batu, 0, .05, 0, .84, .88, .1, 32)
    const c = [W.kaca, W.kayuMuda, W.kaca, W.kayuMuda, W.kaca]; let y = .14
    c.forEach((k, i) => { const r = .74 + Math.sin(i * 1.3) * .1, ox = Math.sin(i * 2.1) * .07; b.sil(i % 2 ? D : K, k, ox, y, 0, r, r, .3, 32); if (i % 2) for (let j = 0; j < 22; j++) { const a = j / 22 * PI * 2; b.tajam(D, [W.jingga, W.teal, W.kuning, W.ungu, W.putih][j % 5], ox + Math.sin(a) * r, y + .04, Math.cos(a) * r, .13, .21, .03, a) } y += .3; b.sil(D, W.putih, ox, y, 0, r + .1, r + .1, .05, 32); y += .05 })
    b.kubah(J, 0xc8f6ff, 0, y, 0, .6, .7); b.pokok(0, 0, .75, y); b.cincin(N, W.nCyan, 0, y + .01, 0, .64, .018); pintu(b, .8, .28, .3); b.semak(.76, .76, 1); b.semak(-.76, .76, 1)
    return { diam: b }
  },
  planet() {
    const b = B().tapak(3, 0xd5d9ee); b.sil(D, W.batu, 0, .05, 0, 1.24, 1.3, .16, 40); b.sil(D, W.gelap, 0, .2, 0, 1.0, 1.1, .4, 40); b.sil(K, W.kacaTua, 0, .28, 0, 1.06, 1.1, .24, 40); b.cincin(N, W.nBiru, 0, .6, 0, 1.03, .02)
    b.bola(D, 0x3b4f9e, 0, 1.36, 0, .92, 1, 36); for (let i = 0; i < 40; i++) { const a = i * 2.4, h = -.3 + 1.25 * ((i * 37) % 40) / 40, q = Math.sqrt(Math.max(0, 1 - h * h)); b.bola(N, i % 3 ? W.nPutih : W.nHangat, Math.sin(a) * q * .925, 1.36 + h * .925, Math.cos(a) * q * .925, .02 + (i % 4) * .006, 1, 5) }
    pintu(b, 1.08, .5, .4, W.nBiru); b.pokok(-1.2, 1.2, .8); b.pokok(1.2, 1.2, .8); b.pokok(1.2, -1.2, .8)
    const s = B(); s.cincin(D, W.kuning, 0, 0, 0, 1.3, .045, PI / 2 - .4); s.cincin(N, W.nCyan, 0, 0, 0, 1.16, .012, PI / 2 - .4); s.bola(D, W.jingga, 1.3, 0, 0, .13, 1, 14); s.bola(D, W.teal, -1.3, 0, 0, .09, 1, 14)
    return { diam: b, gerak: { b: s, y: 1.36, paksi: 'y', laju: .4, apung: 0 } }
  },
  stadium() {
    const b = B().tapak(4, W.krim); const e = (mat, c, y, ra, rb, h) => b.tambah(mat, c, tiub(ra, rb), 0, y + h / 2, 0, 1, h, .82)
    e(D, W.putih, .05, 1.84, 1.6, .5); e(K, W.kaca, .16, 1.85, 1.66, .26); e(D, W.jingga, .55, 1.88, 1.84, .1)
    for (let i = 0; i < 5; i++) b.tambah(D, i % 2 ? W.teal : 0x3fc9c1, tiubDalam(1.12 + i * .15), 0, .16 + i * .11, 0, 1, 1, .82)
    b.tambah(D, 0x6cc65a, silSatu(), 0, .1, 0, 1.12, .06, 1.12 * .82); b.tambah(D, 0x7ed56a, kotakSatu(), 0, .135, 0, .3, .01, 1.4); for (const x of [-.7, .7]) b.tambah(D, 0x7ed56a, kotakSatu(), x, .135, 0, .3, .01, 1.0); b.cincin(D, W.putih, 0, .145, 0, .22, .012); b.tajam(D, W.putih, 0, .14, 0, .02, .01, 1.5)
    for (let i = 0; i < 24; i++) { const a = i / 24 * PI * 2; b.tambah(D, W.putih, kotakSatu(), Math.sin(a) * 1.72, .95, Math.cos(a) * 1.72 * .82, .04, .7, .05, .32, Math.atan2(Math.sin(a), Math.cos(a) * .82)) }
    b.tambah(K, 0x274a8f, cincinRata(1.32, 1.72), 0, 1.24, 0, 1, 1, .82); b.tambah(N, W.nPutih, cincinRata(1.28, 1.32), 0, 1.23, 0, 1, 1, .82); b.tambah(N, W.nJambu, cincinRata(1.72, 1.75), 0, 1.245, 0, 1, 1, .82)
    pintu(b, 1.5, .6, .4); for (const [x, z] of [[-1.72, 1.72], [1.72, 1.72], [-1.72, -1.72], [1.72, -1.72]]) b.pokok(x, z, .9)
    return { diam: b }
  },
  lif() {
    const b = B().tapak(3, W.krim); b.sil(D, W.gelap, 0, .05, 0, 1.24, 1.32, .16, 6); b.sil(D, W.putih, 0, .2, 0, .8, 1.1, .5, 6); b.sil(K, W.kacaTua, 0, .3, 0, .9, 1.06, .24, 6)
    for (let i = 0; i < 3; i++) { const a = i * 2.094; b.tambah(D, W.putih, kotakSatu(), Math.sin(a) * .66, 2.0, Math.cos(a) * .66, .16, 3.6, .26, -.26, a) }
    b.sil(K, W.kaca, 0, .7, 0, .22, .34, 5.4, 18); b.sil(D, W.putih, 0, 3.6, 0, .5, .3, .22, 30); b.cincin(N, W.nCyan, 0, 3.84, 0, .5, .025); b.sil(D, W.putih, 0, 5.6, 0, .4, .24, .18, 30); b.cincin(N, W.nJambu, 0, 5.8, 0, .4, .022)
    b.sil(N, W.nCyan, 0, 6, 0, .018, .03, 26, 8); for (let i = 0; i < 6; i++) b.cincin(D, W.putih, 0, 8 + i * 3.2, 0, .26, .04); pintu(b, 1.0, .5, .5, W.nCyan)
    for (const [x, z] of [[-1.2, 1.2], [1.2, 1.2], [1.2, -1.2], [-1.2, -1.2]]) { b.sil(D, W.gelap, x, .05, z, .07, .1, .3, 10); b.bola(N, W.nCyan, x, .42, z, .07, 1, 10) }
    const s = B(); s.sil(D, W.jingga, 0, -.2, 0, .3, .2, .4, 16); s.sil(D, W.putih, 0, -.05, 0, .32, .32, .1, 16)
    return { diam: b, gerak: { b: s, y: 9, paksi: 'y', laju: 1, apung: 0, lif: 1 } }
  },
  ladang() {
    const b = B(); b.kotak(D, W.putih, 0, 0, 0, 1.9, .16, 1.9, 0, .06); b.kotak(D, W.tanah, 0, .06, 0, 1.72, .12, 1.72, 0, .02)
    for (let i = 0; i < 4; i++) { b.kotak(D, 0x95683f, 0, .13, -.63 + i * .42, 1.62, .09, .26, 0, .04); if (i < 3) b.tajam(D, W.air, 0, .175, -.42 + i * .42, 1.6, .012, .09) }
    for (const [x, z] of [[-.9, -.9], [.9, -.9], [-.9, .9], [.9, .9]]) { b.sil(D, W.gelap, x, .1, z, .02, .03, .26, 8); b.bola(N, W.nHijau, x, .39, z, .035, 1, 8) }
    return { diam: b }
  },
  gudang() {
    const b = B().tapak(2, W.batu)
    for (const [x, z, h, c] of [[-.42, -.36, 1.3, W.putih], [.42, -.36, 1.1, W.putih]]) { b.sil(D, c, x, .05, z, .36, .36, h, 26); b.kubah(D, W.jingga, x, .05 + h, z, .37, .6); for (let i = 1; i < 4; i++) b.cincin(D, W.batu, x, .05 + h * i / 4, z, .362, .012); b.cincin(N, W.nHangat, x, .05 + h, z, .365, .016) }
    b.kotak(D, W.teal, 0, .05, .42, 1.4, .52, .66, 0, .07); b.kotak(D, W.putih, 0, .55, .42, 1.5, .07, .76, 0, .03); b.kotak(D, W.gelap, -.3, .06, .74, .46, .4, .04, 0, .02); b.kotak(D, W.gelap, .3, .06, .74, .46, .4, .04, 0, .02)
    b.kotak(D, 0xd98b45, .66, .05, .84, .2, .2, .2, .2, .02); b.kotak(D, 0xe9a55f, .62, .25, .84, .16, .16, .16, -.2, .02); b.kotak(D, 0xd98b45, -.74, .05, .86, .2, .2, .2, .4, .02)
    return { diam: b }
  },
  angin() {
    const b = B().tapak(2, 0xbfe08a); b.sil(D, W.putih, 0, .05, 0, .26, .34, .2, 20); b.sil(D, W.putih, 0, .2, 0, .06, .13, 3.1, 16); b.kotak(D, W.putih, 0, 3.2, .06, .2, .2, .5, 0, .08); b.cincin(N, W.nCyan, 0, .27, 0, .25, .016)
    b.kotak(D, W.gelap, .55, .05, .5, .4, .3, .3, 0, .05); b.tajam(N, W.nHijau, .55, .2, .655, .2, .05, .01); b.semak(-.6, .6, 1.4); b.semak(-.7, -.5, 1.1); b.pokok(.65, -.62, .7)
    const s = B(); s.bola(D, W.jingga, 0, 0, .02, .1, 1, 12); for (let i = 0; i < 3; i++) { const a = i * 2.094; s.tambah(D, W.putih, kotakSatu(), Math.sin(a) * .74, Math.cos(a) * .74, 0, .13, 1.34, .03, 0, 0, -a); s.tambah(D, W.jingga, kotakSatu(), Math.sin(a) * 1.36, Math.cos(a) * 1.36, 0, .1, .14, .032, 0, 0, -a) }
    return { diam: b, gerak: { b: s, y: 3.3, z: .36, paksi: 'z', laju: 1.6, apung: 0 } }
  },
  suria() {
    const b = B().tapak(2, W.batu); b.sil(D, W.gelap, 0, .05, 0, .8, .86, .12, 8); b.sil(D, W.putih, 0, .16, 0, .5, .7, .3, 8); for (let i = 0; i < 8; i++) { const a = i * PI / 4 + PI / 8; b.tambah(K, 0x274a8f, kotakSatu(), Math.sin(a) * .7, .42, Math.cos(a) * .7, .44, .03, .5, .5, a) }
    b.sil(D, W.gelap, 0, .45, 0, .2, .3, .2, 16); for (const x of [-1, 1]) b.cincin(D, W.putih, 0, 1.12, 0, .56, .03, 0, x * .78); b.kubah(J, 0xc8f6ff, 0, .6, 0, .001)
    const s = B(); s.bola(N, W.nHangat, 0, 0, 0, .34, 1, 24); s.cincin(N, W.nCyan, 0, 0, 0, .46, .016, PI / 2.4); s.cincin(N, W.nCyan, 0, 0, 0, .5, .012, PI / 1.7)
    return { diam: b, gerak: { b: s, y: 1.12, paksi: 'y', laju: 1.2, apung: .03 } }
  },
  pokok() { const b = B(); b.pokok(0, 0, 1.5); b.semak(.2, .24, .8); return { diam: b } },
  bunga() {
    const b = B(); b.kotak(D, W.putih, 0, 0, 0, .84, .14, .84, 0, .05); b.kotak(D, W.daunTua, 0, .06, 0, .72, .1, .72, 0, .02); const c = [W.merah, W.jambu, W.kuning, W.ungu, W.jingga]
    for (let i = 0; i < 13; i++) { const x = -.24 + (i % 4) * .16 + ((i * 7) % 5 - 2) * .012, z = -.24 + Math.floor(i / 4) * .16; b.sil(D, W.daun, x, .14, z, .01, .01, .1, 5); kelopak(b, x, .26 + (i % 3) * .03, z, c[i % 5]) } return { diam: b }
  },
  lampu() {
    const b = B(); b.sil(D, W.batu, 0, 0, 0, .18, .22, .07, 18); b.sil(D, W.gelap, 0, .05, 0, .03, .05, .5, 10); b.cincin(N, W.nCyan, 0, .08, 0, .18, .012); b.semak(-.26, .22, .8)
    const s = B(); s.bola(N, W.nHangat, 0, 0, 0, .13, 1, 16); s.cincin(D, W.putih, 0, 0, 0, .22, .022); return { diam: b, gerak: { b: s, y: .98, paksi: 'y', laju: .5, apung: .06 } }
  },
  cahaya() {
    const b = B(); b.sil(D, W.batu, 0, 0, 0, .28, .32, .07, 20); b.sil(D, 0x6e5a8a, 0, .05, 0, .04, .08, .72, 10); for (let i = 0; i < 5; i++) { const a = i * 1.257; b.tambah(D, 0x6e5a8a, kotakSatu(), Math.sin(a) * .14, .72, Math.cos(a) * .14, .03, .34, .03, .7, a); b.bola(N, i % 2 ? W.nCyan : W.nJambu, Math.sin(a) * .3, .9 + (i % 2) * .08, Math.cos(a) * .3, .115, 1, 12) }
    b.bola(N, W.nHangat, 0, 1.12, 0, .15, 1, 14); b.cincin(N, W.nCyan, 0, .075, 0, .26, .012); return { diam: b }
  },
  pancut() {
    const b = B(); b.sil(D, W.putih, 0, 0, 0, .92, .94, .22, 36); b.sil(D, W.air, 0, .14, 0, .8, .8, .1, 36); b.sil(D, W.putih, 0, .2, 0, .14, .22, .4, 18); b.sil(D, W.putih, 0, .56, 0, .44, .16, .12, 28); b.sil(D, W.air, 0, .64, 0, .38, .38, .05, 28); b.sil(D, W.putih, 0, .66, 0, .06, .09, .3, 14); b.cincin(N, W.nCyan, 0, .235, 0, .86, .016)
    const s = B(); s.kon(N, 0xc9f7ff, 0, -.05, 0, .09, .5, 10); for (let i = 0; i < 8; i++) { const a = i * PI / 4; s.tambah(N, 0xb8f1ff, titis(), Math.sin(a) * .2, .08, Math.cos(a) * .2, .035, .12, .035, .6, a); s.tambah(N, 0xb8f1ff, titis(), Math.sin(a) * .46, -.32, Math.cos(a) * .46, .035, .13, .035, .25, a) }
    return { diam: b, gerak: { b: s, y: .95, paksi: 'y', laju: 1.6, apung: .05 } }
  },
  arca() {
    const b = B(); b.sil(D, W.gelap, 0, 0, 0, .3, .36, .14, 6); b.sil(D, W.putih, 0, .13, 0, .2, .26, .12, 6); b.cincin(N, W.nCyan, 0, .26, 0, .2, .014)
    const s = B(); s.oktah(K, 0x8f8be8, 0, 0, 0, .24, 1.4); s.oktah(N, W.nCyan, 0, .44, 0, .06, 1.4); s.cincin(N, W.nJambu, 0, 0, 0, .33, .012, 1.1); s.cincin(N, W.nCyan, 0, 0, 0, .38, .01, 2); return { diam: b, gerak: { b: s, y: .78, paksi: 'y', laju: .9, apung: .05 } }
  }
}
/* geometri asas dikongsi */
import { T3 } from './05-render.js'
let _k, _s, _n, _t
function kotakSatu() { return _k ??= new T3.BoxGeometry(1, 1, 1) }
function silSatu() { return _s ??= new T3.CylinderGeometry(1, 1, 1, 36) }
function new_kon() { return _n ??= new T3.ConeGeometry(1, 1, 22) }
function titis() { return _t ??= new T3.SphereGeometry(1, 8, 6) }
function tiub(ra, rb) { return new T3.CylinderGeometry(ra, rb, 1, 56, 1, true) }
function tiubDalam(r) { return new T3.RingGeometry(r, r + .15, 56).rotateX(-PI / 2) }
function cincinRata(a, b) { const s = new T3.Shape(); s.absarc(0, 0, b, 0, PI * 2); const h = new T3.Path(); h.absarc(0, 0, a, 0, PI * 2, true); s.holes.push(h); return new T3.ExtrudeGeometry(s, { depth: .03, bevelEnabled: false, curveSegments: 40 }).rotateX(-PI / 2) }

/* ---------- tanaman: muda & masak ---------- */
const barisan = f => { for (let i = 0; i < 4; i++) for (let k = 0; k < 6; k++) f(-.68 + k * .272, -.63 + i * .42, i * 6 + k) }
export const MODEL_TANAMAN = {
  strawberi(m) { const b = B(); barisan((x, z, i) => { b.daunan(i % 2 ? W.daun : W.daunTua, x, .08, z, .11, .7); if (m) { b.kon(D, 0xe8354a, x + .07, -.02, z + .08, .05, .1, 8, PI); b.kon(D, 0xe8354a, x - .06, .02, z + .07, .045, .09, 8, PI) } }); return b },
  lobak(m) { const b = B(); barisan((x, z) => { for (let j = 0; j < 3; j++) b.tambah(D, W.daun, kotakSatu(), x + (j - 1) * .03, .13, z, .025, .24, .025, 0, 0, (1 - j) * .35); if (m) b.sil(D, 0xff8a1f, x, -.03, z, .07, .05, .09, 10) }); return b },
  padi(m) { const b = B(); barisan((x, z, i) => { for (let j = 0; j < 4; j++) { const dx = (j - 1.5) * .045; b.tambah(D, m ? 0xd9b84a : 0x8ccc4c, kotakSatu(), x + dx, .17, z + (j % 2) * .04, .02, .34, .02, 0, 0, -dx * 3); if (m) b.bola(D, 0xf0be46, x + dx * 1.8, .36, z + (j % 2) * .04, .035, 1.8, 6) } }); return b },
  jagung(m) { const b = B(); barisan((x, z, i) => { b.sil(D, 0x6db844, x, 0, z, .018, .025, .52, 6); for (let j = 0; j < 3; j++) b.tambah(D, j % 2 ? W.daun : 0x7cc84e, kotakSatu(), x + (j % 2 ? .07 : -.07), .18 + j * .11, z, .18, .015, .045, 0, j, j % 2 ? .6 : -.6); if (m) { b.bola(D, 0xffcf3f, x + .05, .33, z + .04, .045, 2, 8); b.bola(D, 0xe6c06a, x, .56, z, .025, 2, 6) } }); return b },
  tembikai(m) { const b = B(); barisan((x, z, i) => { b.daunan(W.daun, x, .05, z, .1, .5); if (m && i % 2 === 0) { b.bola(D, 0x2f8f46, x, .11, z + .03, .15, .86, 14); b.cincin(D, 0x9ad457, x, .11, z + .03, .148, .012, 0, 0); b.cincin(D, 0x9ad457, x, .11, z + .03, .148, .012, 0, PI / 2) } }); return b }
}
/* ---------- kenderaan & makhluk ---------- */
export const KECIL = {
  kereta1() { const b = B(); b.kotak(D, 0xffffff, 0, .08, 0, .2, .1, .4, 0, .045); b.kotak(K, 0x3a5068, 0, .15, -.02, .17, .09, .22, 0, .04); b.tajam(N, W.nPutih, 0, .11, .2, .14, .025, .01); b.tajam(N, W.nMerah, 0, .11, -.2, .14, .025, .01); b.tajam(N, W.nCyan, 0, .065, 0, .13, .01, .3); return b },
  kereta2() { const b = B(); b.kotak(D, 0xffffff, 0, .08, 0, .22, .24, .5, 0, .06); b.kotak(K, 0x3a5068, 0, .19, .02, .225, .09, .44, 0, .02); b.tajam(N, W.nPutih, 0, .12, .25, .16, .025, .01); b.tajam(N, W.nMerah, 0, .12, -.25, .16, .025, .01); b.tajam(N, W.nCyan, 0, .065, 0, .15, .01, .4); return b },
  badan() { const b = B(); b.tambah(D, 0xffffff, new T3.CapsuleGeometry(.045, .07, 4, 10), 0, .1, 0); return b },
  kepala() { const b = B(); b.bola(D, 0xffffff, 0, .215, 0, .046, 1, 10); return b },
  dronBina() { const b = B(); b.kotak(D, W.kuning, 0, 0, 0, .16, .08, .16, 0, .03); for (const x of [-1, 1]) for (const z of [-1, 1]) b.sil(D, W.gelap, x * .13, .07, z * .13, .07, .07, .01, 10); b.sil(N, W.nCyan, 0, -.12, 0, .02, .005, .12, 6); return b },
  dronNakal() { const b = B(); b.bola(D, 0x33425a, 0, 0, 0, .26, .82, 18); b.bola(N, W.nMerah, 0, .02, .2, .1, 1, 12); b.cincin(D, 0x55688a, 0, 0, 0, .3, .03); for (const x of [-1, 1]) for (const z of [-1, 1]) { b.tajam(D, 0x33425a, x * .26, .05, z * .26, .26, .03, .04, -x * z * .78); b.sil(D, 0x8ca3c4, x * .4, .1, z * .4, .17, .17, .015, 14) } b.kon(D, W.merah, -.13, .16, 0, .05, .16, 8); b.kon(D, W.merah, .13, .16, 0, .05, .16, 8); return b },
  gerabak(depan) { const b = B(); b.kotak(D, W.putih, 0, 0, 0, 2.9, .62, .74, 0, .2); b.kotak(K, W.kacaTua, 0, .3, 0, 2.6, .2, .75, 0, .05); b.tajam(N, W.nCyan, 0, .16, .372, 2.6, .035, .01); b.tajam(N, W.nCyan, 0, .16, -.372, 2.6, .035, .01); b.kotak(D, W.jingga, 0, .58, 0, 2.2, .06, .4, 0, .03); if (depan) { b.bola(D, W.putih, 1.35, .3, 0, .36, .84, 20); b.bola(K, W.kacaTua, 1.44, .38, 0, .29, .7, 16); b.bola(N, W.nPutih, 1.66, .2, .12, .05, 1, 8); b.bola(N, W.nPutih, 1.66, .2, -.12, .05, 1, 8) } return b },
  kapal() { const b = B(); b.kotak(D, W.putih, 0, -.25, 0, 1.5, .6, 4.6, 0, .24); b.kotak(D, W.teal, 0, -.3, 0, 1.54, .26, 4.64, 0, .1); b.kotak(D, W.batu, 0, .33, -.1, 1.3, .06, 4, 0, .02); const c = [W.jingga, W.kuning, W.teal, W.ungu, W.merah, W.nBiru]; for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { b.kotak(D, c[(i * 2 + j) % 6], -.32 + j * .64, .38, -1.6 + i * .72, .56, .36, .64, 0, .03); if ((i + j) % 2) b.kotak(D, c[(i + j * 3) % 6], -.32 + j * .64, .74, -1.6 + i * .72, .56, .36, .64, 0, .03) } b.kotak(D, W.putih, 0, .36, 1.5, 1.1, .8, .6, 0, .1); b.kotak(K, W.kacaTua, 0, .74, 1.54, 1.0, .24, .6, 0, .04); b.sil(D, W.gelap, 0, 1.15, 1.45, .02, .03, .5, 6); b.bola(N, W.nMerah, 0, 1.68, 1.45, .05, 1, 8); return b },
  terbang() { const b = B(); b.kotak(D, W.putih, 0, 0, 0, .34, .16, .7, 0, .07); b.kotak(K, W.kacaTua, 0, .1, .06, .28, .12, .36, 0, .05); for (const x of [-1, 1]) { b.kotak(D, W.jingga, x * .3, .02, -.12, .28, .04, .22, 0, .015); b.sil(N, W.nCyan, x * .4, -.01, -.12, .08, .08, .02, 10) } return b }
}

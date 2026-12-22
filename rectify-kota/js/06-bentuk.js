/* Alat bina bentuk: kumpul banyak bahagian → satu geometri dengan 4 kumpulan bahan */
import { T3 } from './05-render.js'
const PI = Math.PI
export const P = { padat: 0, kaca: 1, nyala: 2, jernih: 3 }
export const W = {
  putih: 0xf6f3ec, krim: 0xe9e1d2, batu: 0xc9c4ba, kelabu: 0x8d98a5, gelap: 0x34435a, aspal: 0x4a5568,
  teal: 0x2fb8b0, tealTua: 0x14807f, kaca: 0x63c3da, kacaTua: 0x2f7ea6, kacaUngu: 0x8f8be8, jingga: 0xff7a4d, kuning: 0xffc247, merah: 0xe5484d, jambu: 0xff9fb6, ungu: 0x7d62e0,
  daun: 0x5cb850, daunTua: 0x368a48, daunMuda: 0x9ad457, kayu: 0xa9713f, kayuMuda: 0xd8a467, tanah: 0x7a5337, air: 0x3cc4e8,
  nCyan: 0x35f0e0, nHangat: 0xffcf7a, nJambu: 0xff5fa2, nBiru: 0x4b9bff, nPutih: 0xf2fbff, nHijau: 0x7dff8a, nMerah: 0xff4a4a
}
const cache = {}
const g = (k, f) => cache[k] ??= f()
export class Bentuk {
  constructor() { this.b = []; this.m = new T3.Matrix4() }
  tambah(mat, warna, geo, x, y, z, sx = 1, sy = 1, sz = 1, rx = 0, ry = 0, rz = 0) {
    const o = new T3.Object3D(); o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.rotation.set(rx, ry, rz, 'YXZ'); o.updateMatrix()
    this.b.push({ mat, c: new T3.Color(warna), geo, m: o.matrix.clone() }); return this
  }
  /* y = dasar bentuk untuk kotak & silinder */
  kotak(mat, c, x, y, z, w, h, d, ry = 0, tumpul = .06) {
    const t = Math.min(tumpul, w / 2.1, h / 2.1, d / 2.1), q = v => Math.round(v * 200) / 200
    const geo = t < .012 ? g('k', () => new T3.BoxGeometry(1, 1, 1)) : g(`r${q(w)},${q(h)},${q(d)},${q(t)}`, () => new T3.RoundedBoxGeometry(w, h, d, 2, t))
    return t < .012 ? this.tambah(mat, c, geo, x, y + h / 2, z, w, h, d, 0, ry) : this.tambah(mat, c, geo, x, y + h / 2, z, 1, 1, 1, 0, ry)
  }
  tajam(mat, c, x, y, z, w, h, d, ry = 0, rx = 0, rz = 0) { return this.tambah(mat, c, g('k', () => new T3.BoxGeometry(1, 1, 1)), x, y + h / 2, z, w, h, d, rx, ry, rz) }
  sil(mat, c, x, y, z, ra, rb, h, n = 24, ry = 0) { const q = Math.round(ra / Math.max(rb, 1e-3) * 100) / 100; return this.tambah(mat, c, g(`s${q},${n}`, () => new T3.CylinderGeometry(q, 1, 1, n)), x, y + h / 2, z, rb, h, rb, 0, ry) }
  /* silinder baring: paksi x atau z */
  baring(mat, c, x, y, z, r, p, paksi = 'x', n = 20) { return this.tambah(mat, c, g(`s1,${n}`, () => new T3.CylinderGeometry(1, 1, 1, n)), x, y, z, r, p, r, paksi === 'z' ? PI / 2 : 0, 0, paksi === 'x' ? PI / 2 : 0) }
  bola(mat, c, x, y, z, r, sy = 1, n = 20) { return this.tambah(mat, c, g('b' + n, () => new T3.SphereGeometry(1, n, Math.round(n * .7))), x, y, z, r, r * sy, r) }
  kubah(mat, c, x, y, z, r, sy = 1, n = 24, sz = 1) { return this.tambah(mat, c, g('d' + n, () => new T3.SphereGeometry(1, n, Math.round(n * .45), 0, PI * 2, 0, PI / 2)), x, y, z, r, r * sy, r * sz) }
  cincin(mat, c, x, y, z, r, t, rx = PI / 2, ry = 0, busur = PI * 2, n = 40) { const q = Math.round(t / r * 200) / 200; return this.tambah(mat, c, g(`c${q},${busur.toFixed(2)},${n}`, () => new T3.TorusGeometry(1, q, 8, n, busur)), x, y, z, r, r, r, rx, ry) }
  batuan(mat, c, x, y, z, r, sy = 1, ry = 0) { return this.tambah(mat, c, g('i', () => new T3.IcosahedronGeometry(1, 0)), x, y, z, r, r * sy, r, 0, ry) }
  daunan(c, x, y, z, r, sy = 1) { return this.tambah(0, c, g('i1', () => { const o = new T3.IcosahedronGeometry(1, 1); return o }), x, y, z, r, r * sy, r, 0, x * 7 + z * 3) }
  oktah(mat, c, x, y, z, r, sy = 1, ry = 0) { return this.tambah(mat, c, g('o', () => new T3.OctahedronGeometry(1, 0)), x, y, z, r, r * sy, r, 0, ry) }
  kon(mat, c, x, y, z, r, h, n = 20, rx = 0, rz = 0) { return this.tambah(mat, c, g('n' + n, () => new T3.ConeGeometry(1, 1, n)), x, y + h / 2, z, r, h, r, rx, 0, rz) }
  tempa(mat, c, titik, tebal, x, y, z, rx = 0, ry = 0, rz = 0, s = 1) { /* bentuk 2D ditebalkan */
    const sh = new T3.Shape(titik.map(p => new T3.Vector2(p[0], p[1])))
    return this.tambah(mat, c, new T3.ExtrudeGeometry(sh, { depth: tebal, bevelEnabled: false }), x, y, z, s, s, s, rx, ry, rz)
  }
  pokok(x, z, s = 1, y = 0, c = W.daun) {
    this.sil(0, W.kayu, x, y, z, .035 * s, .055 * s, .34 * s, 7)
    this.daunan(c, x, y + .52 * s, z, .27 * s); this.daunan(W.daunMuda, x + .1 * s, y + .68 * s, z + .07 * s, .17 * s); return this.daunan(W.daunTua, x - .12 * s, y + .45 * s, z - .06 * s, .18 * s)
  }
  semak(x, z, s = 1, y = 0, c = W.daun) { this.daunan(c, x, y + .09 * s, z, .14 * s, .8); return this.daunan(W.daunMuda, x + .1 * s, y + .07 * s, z + .05 * s, .1 * s, .8) }
  tapak(n, c = W.krim, t = .06) { return this.kotak(0, c, 0, 0, 0, n - .12, t, n - .12, 0, .05) }
  siap() {
    const susun = [[], [], [], []]; this.b.forEach(p => susun[p.mat].push(p))
    let nv = 0, ni = 0
    this.b.forEach(p => { nv += p.geo.attributes.position.count; ni += p.geo.index ? p.geo.index.count : p.geo.attributes.position.count })
    const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), col = new Float32Array(nv * 3), idx = new Uint32Array(ni)
    const v = new T3.Vector3(), nm = new T3.Matrix3(), hasil = new T3.BufferGeometry()
    let a = 0, j = 0
    susun.forEach((sen, mat) => {
      const mula = j
      for (const p of sen) {
        const gp = p.geo.attributes.position, gn = p.geo.attributes.normal, n = gp.count
        nm.getNormalMatrix(p.m)
        for (let i = 0; i < n; i++) {
          const k = (a + i) * 3
          v.fromBufferAttribute(gp, i).applyMatrix4(p.m); pos[k] = v.x; pos[k + 1] = v.y; pos[k + 2] = v.z
          const ao = mat === 0 ? .76 + .24 * Math.min(1, Math.max(0, v.y) / .55) : 1
          col[k] = p.c.r * ao; col[k + 1] = p.c.g * ao; col[k + 2] = p.c.b * ao
          v.fromBufferAttribute(gn, i).applyMatrix3(nm).normalize(); nor[k] = v.x; nor[k + 1] = v.y; nor[k + 2] = v.z
        }
        const gi = p.geo.index
        if (gi) for (let i = 0; i < gi.count; i++) idx[j++] = a + gi.getX(i)
        else for (let i = 0; i < n; i++) idx[j++] = a + i
        a += n
      }
      if (j > mula) hasil.addGroup(mula, j - mula, mat)
    })
    hasil.setAttribute('position', new T3.BufferAttribute(pos, 3)); hasil.setAttribute('normal', new T3.BufferAttribute(nor, 3)); hasil.setAttribute('color', new T3.BufferAttribute(col, 3))
    hasil.setIndex(new T3.BufferAttribute(idx, 1)); hasil.computeBoundingBox(); hasil.computeBoundingSphere()
    return hasil
  }
}

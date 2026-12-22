/* Gambar kecil bangunan untuk laci, dirakam terus daripada model 3D */
import { T3, BAHAN, U } from './05-render.js'
import { MODEL } from './07-bangunan.js'
import { geoB } from './10-kota.js'
export const gambarKecil = {}
export async function rakam(kemajuan) {
  const kv = document.createElement('canvas'), w = new T3.WebGLRenderer({ canvas: kv, alpha: true, antialias: true, preserveDrawingBuffer: true }); w.setPixelRatio(1); w.setSize(220, 200, false); w.toneMapping = T3.NeutralToneMapping
  const a = new T3.Scene(), pm = new T3.PMREMGenerator(w), kam = new T3.PerspectiveCamera(22, 1.1, .1, 200); a.environment = pm.fromScene(new T3.RoomEnvironment(), .04).texture; a.environmentIntensity = .4
  a.add(new T3.HemisphereLight(0xffffff, 0x9fb58a, 1.5)); const l = new T3.DirectionalLight(0xfff0d8, 2.7); l.position.set(-3, 6, 5); a.add(l)
  /* bahan sendiri supaya tidak bercampur dengan pemapar utama */
  const bh = BAHAN.map(m => { const c = m.clone(); c.onBeforeCompile = m.onBeforeCompile; return c }), senarai = [...Object.keys(MODEL)], v = new T3.Vector3()
  for (let i = 0; i < senarai.length; i++) {
    const j = senarai[i], k = geoB(j), g = new T3.Group(); g.add(new T3.Mesh(k.geo, bh)); let g2
    if (k.gerak) { g2 = k.gerak.b.siap(); const m = new T3.Mesh(g2, bh); m.position.set(k.gerak.x || 0, k.gerak.y, k.gerak.z || 0); g.add(m) }
    if (j === 'lif') g.scale.setScalar(.55)
    a.add(g); const kt = new T3.Box3().setFromBufferAttribute(k.geo.attributes.position); if (k.gerak && j !== 'lif') kt.max.y = Math.max(kt.max.y, k.gerak.y + .3); if (j === 'lif') { kt.max.y = 7; kt.min.multiplyScalar(.55); kt.max.multiplyScalar(.55) }
    kt.getCenter(v); const s = kt.getSize(new T3.Vector3()), r = Math.max(s.y * .62, Math.hypot(s.x, s.z) * .5) + s.y * .06; const jarak = r / Math.tan(.192) * 1.04
    kam.position.set(v.x + jarak * .56, v.y + jarak * .52, v.z + jarak * .64); kam.lookAt(v); w.render(a, kam); gambarKecil[j] = kv.toDataURL('image/webp', .86); g.removeFromParent(); g2?.dispose(); kemajuan?.((i + 1) / senarai.length)
    if (i % 4 === 3) await new Promise(q => setTimeout(q))
  }
  /* jalan dilukis ringkas */
  const c = document.createElement('canvas'); c.width = 220; c.height = 200; const x = c.getContext('2d'); x.translate(110, 104); x.scale(1, .56); x.rotate(Math.PI / 4); x.fillStyle = '#EFE9DD'; x.fillRect(-62, -62, 124, 124); x.fillStyle = '#7d8a9d'; x.fillRect(-46, -62, 92, 124); x.fillStyle = '#2BE0C8'; for (const y of [-48, -10, 28]) x.fillRect(-4, y, 8, 20); gambarKecil.jalan = c.toDataURL('image/webp', .9)
  bh.forEach(m => m.dispose()); pm.dispose(); w.dispose(); w.forceContextLoss()
}

/* Pentas 3D tangan ORCA: model, sendi sebenar daripada URDF, kamera, kinematik songsang, label dan tendon.
   Unit adegan: 1 = 1 cm. Sudut dalam radian. */
import * as T from '../_kit/three.module.js';
export { T };
export const JARI = ['thumb', 'index', 'middle', 'ring', 'pinky'], NAMA = { thumb: 'ibu jari', index: 'jari telunjuk', middle: 'jari hantu', ring: 'jari manis', pinky: 'jari kelingking' };
export const RANTAI = { thumb: ['thumb_cmc', 'thumb_abd', 'thumb_mcp', 'thumb_dip'], ...Object.fromEntries(['index', 'middle', 'ring', 'pinky'].map(f => [f, [f + '_abd', f + '_mcp', f + '_pip']])) };
export const jepit = (x, a, b) => Math.min(b, Math.max(a, x)), der = Math.PI / 180, V = (x, y, z) => new T.Vector3(x, y, z);
const mudah = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;

/* geometri jari telunjuk dalam satahnya: dua pautan dan ofset reka bentuk (mm, rad) */
export const L1 = Math.hypot(1.5, 37), L2 = Math.hypot(10.181, 43.057), F1 = Math.atan2(-1.5, 37), F2 = Math.atan2(10.181, 43.057);
export const kehadapan = (a, b) => ({ x: L1 * Math.sin(a + F1) + L2 * Math.sin(a + b + F2), y: L1 * Math.cos(a + F1) + L2 * Math.cos(a + b + F2) });
export const songsang = (x, y) => { const d = Math.hypot(x, y), c = (d * d - L1 * L1 - L2 * L2) / (2 * L1 * L2); if (c > 1 || c < -1) return null; const t2 = Math.acos(c), a = Math.atan2(x, y); return [1, -1].map(s => { const b = s * t2, q1 = a - Math.atan2(L2 * Math.sin(b), L1 + L2 * Math.cos(b)); return [q1 - F1, b - F2 + F1]; }); };
export const jacob = (a, b) => { const p = a + F1, q = a + b + F2; return [[L1 * Math.cos(p) + L2 * Math.cos(q), L2 * Math.cos(q)], [-L1 * Math.sin(p) - L2 * Math.sin(q), -L2 * Math.sin(q)]]; };

export async function buat(el, kemajuan) {
  let R; try { R = new T.WebGLRenderer({ canvas: el.c, antialias: true, powerPreference: 'high-performance' }); } catch { throw new Error('webgl'); }
  const kecil = innerWidth < 760; R.setPixelRatio(Math.min(devicePixelRatio || 1, kecil ? 1.75 : 2)); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.toneMapping = T.NeutralToneMapping; R.toneMappingExposure = 1.05;
  const S = new T.Scene(), LATAR = new T.Color('#dfe3df'); S.background = LATAR; S.fog = new T.Fog(LATAR, 90, 190); const kam = new T.PerspectiveCamera(26, 1, 1, 400);
  { // studio: panel cahaya lembut untuk pantulan
    const s = new T.Scene(), kt = (w, h, c, k, p) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide })); m.position.set(...p); m.lookAt(0, 0, 0); s.add(m); };
    s.background = new T.Color('#7d8583'); kt(9, 5, '#fff6e6', 9, [-5, 7, 4]); kt(3, 10, '#ffffff', 7, [9, 2, 1]); kt(4, 6, '#cfe2ff', 4, [-8, 1, -6]); kt(14, 3, '#ffffff', 3, [0, 8, -7]); kt(30, 30, '#b9bdb8', 1.3, [0, -7, 0]);
    const g = new T.PMREMGenerator(R); S.environment = g.fromScene(s, .03).texture; g.dispose(); S.environmentIntensity = .8;
  }
  const lampu = new T.DirectionalLight('#fff3df', 2.5); lampu.position.set(-22, 46, 34); lampu.castShadow = true; lampu.shadow.mapSize.setScalar(kecil ? 1024 : 2048); Object.assign(lampu.shadow.camera, { left: -26, right: 26, top: 30, bottom: -26, near: 10, far: 120 }); lampu.shadow.bias = -.0006; lampu.shadow.normalBias = .04; lampu.shadow.radius = 5; S.add(lampu, lampu.target, new T.HemisphereLight('#ffffff', '#8d938f', .7));

  /* meja kerja bergrid */
  const lantai = new T.Mesh(new T.CircleGeometry(170, 64).rotateX(-Math.PI / 2), new T.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'varying vec2 g;void main(){g=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 g;float gr(float k,float w){vec2 p=abs(fract(g/k-.5)-.5)*k,d=fwidth(g);vec2 a=1.-smoothstep(vec2(w)*.5,vec2(w)*.5+d*1.2,p);return max(a.x,a.y);}void main(){float j=smoothstep(62.,12.,length(g));gl_FragColor=vec4(.2,.33,.32,max(gr(1.,.02)*.14,gr(5.,.05)*.38)*j);}' })), bayang = new T.Mesh(new T.CircleGeometry(170, 48).rotateX(-Math.PI / 2), new T.ShadowMaterial({ color: '#1c2b2a', opacity: .3 })); lantai.renderOrder = -2; bayang.renderOrder = -1; bayang.position.y = .01; bayang.receiveShadow = true; S.add(lantai, bayang);

  /* model */
  const [j, b] = await Promise.all([fetch('model/tangan.json').then(r => { if (!r.ok) throw new Error('model'); return r.json(); }), fetch('model/tangan.bin.gz').then(async r => { if (!r.ok) throw new Error('model'); const a = new Uint8Array(await r.arrayBuffer()); kemajuan(.6); return a[0] === 31 && a[1] === 139 ? new Response(new Blob([a]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : a.buffer; })]); kemajuan(.85);
  const geo = {}; for (const [n, m] of Object.entries(j.mesh)) { const g = geo[n] = new T.BufferGeometry(), p = new Uint16Array(b, m.p, m.n * 4), P = new Float32Array(m.n * 3); for (let i = 0; i < m.n; i++) for (let k = 0; k < 3; k++) P[i * 3 + k] = p[i * 4 + k] * m.s + m.lo[k]; g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.InterleavedBufferAttribute(new T.InterleavedBuffer(new Int8Array(b, m.nm, m.n * 4), 4), 3, 0, true)); g.setIndex(new T.BufferAttribute(new Uint16Array(b, m.i, m.t * 3), 1)); }
  const bahan = kulit => new T.MeshPhysicalMaterial(kulit ? { color: '#efece4', roughness: .62, sheen: .4, sheenRoughness: .6, sheenColor: '#ffffff' } : { color: '#393e41', roughness: .5, clearcoat: .3, clearcoatRoughness: .45 });
  const akar = new T.Group(), tangan = new T.Group(); akar.scale.setScalar(100); akar.rotation.x = -Math.PI / 2; tangan.rotation.y = -Math.PI / 2; tangan.add(akar); S.add(tangan);
  const pautan = {}, sendi = {}, q = {}, jaring = []; for (const n in j.badan) { const g = pautan[n] = new T.Group(); g.name = n; for (const v of j.badan[n].v) { const m = new T.Mesh(geo[v.m], bahan(v.kulit)); m.scale.setScalar(.001); m.position.set(...v.xyz); m.castShadow = m.receiveShadow = true; m.userData = { p: n, kulit: v.kulit, asal: m.material.color.clone() }; if (n === 'carpals' && v.kulit) { m.material.color.set('#4b5154'); m.userData.asal.set('#4b5154'); m.material.roughness = .8; } g.add(m); jaring.push(m); } }
  for (const s of j.sendi) { const g = new T.Group(); g.position.set(...s.xyz); g.rotation.set(...s.rpy, 'ZYX'); if (s.n === 'tower_fixed') { // menara jadi akar, lengan bawah tergantung padanya
      const m = new T.Matrix4().makeRotationFromEuler(new T.Euler(...s.rpy, 'ZYX')).setPosition(...s.xyz).invert(); m.decompose(pautan.forearm.position, pautan.forearm.quaternion, pautan.forearm.scale); akar.add(pautan.tower); pautan.tower.add(pautan.forearm); continue; }
    pautan[s.ibu].add(g); g.add(pautan[s.anak]); if (s.ax) { sendi[s.n] = { ...s, g, ax: V(...s.ax).normalize(), o: g.quaternion.clone() }; q[s.n] = 0; } }
  const milik = {}, kv = new T.Quaternion(), putar = (n, a, bebas) => { const s = sendi[n]; q[n] = bebas ? a : jepit(a, s.had[0], s.had[1]); s.g.quaternion.copy(s.o).multiply(kv.setFromAxisAngle(s.ax, q[n])); }, set = (n, a, bebas) => { milik[n] = 0; putar(n, a, bebas); }, pasang = p => { for (const n in p) if (sendi[n]) set(n, p[n]); }; let siri = 0;
  for (const n in sendi) set(n, 0);
  S.updateMatrixWorld(true); { const k = new T.Box3().setFromObject(pautan.forearm); tangan.position.y = -k.min.y; S.updateMatrixWorld(true); } const rehat = tangan.position.clone();
  const titik = (p, x = 0, y = 0, z = 0) => pautan[p].localToWorld(V(x, y, z)), hujung = f => titik(f + '_tip'), tapak = f => titik(f + '_pad');

  /* animasi dengan pembatalan */
  let token = 0; const gerak = new Set(), tik = new Set(); const E = { S, kam, R, tangan, rehat, pautan, sendi, q, jaring, geo, titik, hujung, tapak, set, pasang, tik, cepat: false, putar: 0 };
  const anim = E.anim = (ms, fn) => new Promise(ok => { const a = { t: 0, ms: E.cepat ? 1 : ms, fn, ok, tk: token }; gerak.add(a); }); E.batal = () => { token++; gerak.clear(); tik.clear(); };
  E.ke = (p, ms = 700) => { const a = {}; for (const n in p) if (sendi[n]) a[n] = [q[n], jepit(p[n], ...sendi[n].had)]; const id = ++siri; for (const n in a) milik[n] = id; return anim(ms, t => { for (const n in a) if (milik[n] === id) putar(n, a[n][0] + (a[n][1] - a[n][0]) * t); }); }; // set() oleh pengguna mengambil alih sendi daripada animasi
  E.jeda = ms => anim(ms, () => { });

  /* kamera: sasaran, azimut, dongak, tinggi bingkai */
  const kw = { x: 0, y: 20, z: 0, a: .5, d: .12, h: 44 }, bebas = E.bebas = { a: 0, d: 0, z: 1 }; E.kw = kw;
  E.lihat = (o, ms = 1000) => { const a = { ...kw }, bb = { ...bebas }; if (o.p) o = { ...o, x: o.p.x, y: o.p.y, z: o.p.z }; return anim(ms, t => { for (const k in kw) if (o[k] !== undefined) kw[k] = a[k] + (o[k] - a[k]) * t; bebas.a = bb.a * (1 - t); bebas.d = bb.d * (1 - t); bebas.z = bb.z + (1 - bb.z) * t; }); };
  let W = 1, H = 1; const ruang = E.ruang = { x: 0, y: 0, w: 1, h: 1 }; E.saiz = r => { W = innerWidth; H = innerHeight; Object.assign(ruang, r); R.setSize(W, H, false); kam.aspect = W / H; kam.setViewOffset(W, H, W / 2 - (r.x + r.w / 2), H / 2 - (r.y + r.h / 2), W, H); kam.updateProjectionMatrix(); };
  const letakKam = () => { const a = kw.a + bebas.a, d = jepit(kw.d + bebas.d, -.15, 1.45), had = Math.min(ruang.h, ruang.w * 1.12), r = kw.h / bebas.z * H / had / (2 * Math.tan(kam.fov * der / 2)); kam.position.set(kw.x + Math.sin(a) * Math.cos(d) * r, kw.y + Math.sin(d) * r, kw.z + Math.cos(a) * Math.cos(d) * r); if (kam.position.y < .8) kam.position.y = .8; kam.lookAt(kw.x, kw.y, kw.z); kam.near = Math.max(.5, r - 70); kam.far = r + 260; S.fog.near = r + 55; S.fog.far = r + 190; kam.updateProjectionMatrix(); kam.updateMatrixWorld(); };
  const v0 = V(); E.kePx = v => { v0.copy(v).project(kam); return [(v0.x + 1) * W / 2, (1 - v0.y) * H / 2, v0.z]; }; const rc = new T.Raycaster(); E.sinar = (x, y) => { rc.setFromCamera(new T.Vector2(x / W * 2 - 1, 1 - y / H * 2), kam); return rc; };
  E.pilih = (x, y, set = jaring) => { const r = E.sinar(x, y).intersectObjects(set.filter(m => m.visible && !(m.material.opacity < .3)), false)[0]; return r ? { ...r, p: r.object.userData.p } : null; };

  /* rupa bahagian: warna sorot dan lut sinar */
  E.warna = (ps, c) => { for (const m of jaring) if (ps === '*' || ps.includes(m.userData.p)) { m.material.color.copy(m.userData.asal); if (c) m.material.color.set(c); m.material.emissive.set(c || '#000'); m.material.emissiveIntensity = c ? .16 : 0; } };
  E.pudar = (ps, o) => { for (const m of jaring) if (ps === '*' || ps.includes(m.userData.p)) { m.material.transparent = o < 1; m.material.opacity = o; m.material.depthWrite = o >= .6; m.castShadow = o > .4; m.material.needsUpdate = true; } };
  E.bahagian = f => f === 'palm' ? ['carpals'] : f === 'thumb' ? ['thumb_tp', 'thumb_ap', 'thumb_pp', 'thumb_dp'] : [f + '_ap', f + '_pp', f + '_dp'];

  /* objek tambahan setiap langkah */
  const extra = new T.Group(); S.add(extra); E.tambah = o => { extra.add(o); return o; }; E.buang = o => { o.removeFromParent(); };
  E.jisim = (g, c, o = {}) => { const m = new T.Mesh(g, c.isMaterial ? c : new T.MeshPhysicalMaterial({ color: c, roughness: .5, ...o })); m.castShadow = m.receiveShadow = true; return m; };
  const sil = new T.CylinderGeometry(1, 1, 1, 10, 1); E.tiub = (n, r, c, had = {}) => { const m = new T.InstancedMesh(sil, new T.MeshStandardMaterial({ color: c, roughness: .45, emissive: c, emissiveIntensity: .25, ...had }), n), d = new T.Object3D(), y = V(0, 1, 0), a = V(); m.frustumCulled = false; m.count = 0; extra.add(m); m.jejari = r; m.lukis = P => { m.count = Math.min(n, P.length - 1); for (let i = 0; i < m.count; i++) { a.subVectors(P[i + 1], P[i]); const l = a.length() || 1e-4; d.position.addVectors(P[i], P[i + 1]).multiplyScalar(.5); d.quaternion.setFromUnitVectors(y, a.divideScalar(l)); d.scale.set(m.jejari, l + m.jejari * .5, m.jejari); d.updateMatrix(); m.setMatrixAt(i, d.matrix); } m.instanceMatrix.needsUpdate = true; }; return m; };
  E.garis = (c, n = 2, had = {}) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3)); const m = new T.Line(g, new T.LineBasicMaterial({ color: c, transparent: true, depthTest: false, ...had })); m.renderOrder = 5; m.frustumCulled = false; extra.add(m); m.lukis = P => { const a = g.attributes.position; P.forEach((v, i) => a.setXYZ(i, v.x, v.y, v.z)); g.setDrawRange(0, P.length); a.needsUpdate = true; }; return m; };
  E.anak = (c, r = .32) => { const m = new T.Mesh(new T.SphereGeometry(r, 24, 16), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: .95, depthTest: false })); m.renderOrder = 6; extra.add(m); return m; };
  E.panah = (c, r = .16) => { const g = new T.Group(), m = new T.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: .35, roughness: .5 }), a = new T.Mesh(new T.CylinderGeometry(r, r, 1, 14).translate(0, .5, 0), m), b = new T.Mesh(new T.ConeGeometry(r * 2.6, r * 5, 18).translate(0, r * 2.5, 0), m); g.add(a, b); extra.add(g); g.ke = (o, d) => { const l = d.length(); g.visible = l > .05; if (!g.visible) return; g.position.copy(o); g.quaternion.setFromUnitVectors(V(0, 1, 0), d.clone().normalize()); const k = Math.max(.01, l - r * 5); a.scale.y = k; b.position.y = k; }; return g; };

  /* label HTML yang mengikut titik 3D */
  const label = new Set(); E.label = (teks, ikut, o = {}) => { const e = document.createElement('div'); e.className = 'lb' + (o.k ? ' ' + o.k : ''); e.innerHTML = teks; el.label.append(e); const l = { e, ikut, dx: o.dx || 0, dy: o.dy || 0 }; label.add(l); requestAnimationFrame(() => e.classList.add('on')); l.buang = () => { label.delete(l); e.remove(); }; l.teks = t => { if (e.innerHTML !== t) e.innerHTML = t; }; return l; };
  E.kosong = () => { for (const l of [...label]) l.buang(); extra.traverse(o => { if (o.geometry && o.geometry !== sil && !Object.values(geo).includes(o.geometry)) o.geometry.dispose(); }); extra.clear(); E.warna('*'); E.pudar('*', 1); tangan.position.copy(rehat); tangan.rotation.set(0, -Math.PI / 2, 0); for (const n in sendi) sendi[n].g.position.set(...sendi[n].xyz); for (const m of jaring) m.visible = true; };

  /* kinematik songsang berangka (kuasa dua terkecil teredam) untuk mana-mana titik pada jari */
  E.ik = (f, sasar, o = {}) => { const J = o.sendi || RANTAI[f], p = f + '_' + (o.titik || 'pad'); let e = V(); for (let k = 0; k < (o.n || 12); k++) { tangan.updateMatrixWorld(true); const h = titik(p); e.subVectors(sasar, h); if (e.length() < .02) break; const L = Math.min(1, 1.2 / e.length()); e.multiplyScalar(L); const C = J.map(n => { const s = sendi[n], ax = s.ax.clone().transformDirection(s.g.matrixWorld), o = V().setFromMatrixPosition(s.g.matrixWorld); return ax.cross(h.clone().sub(o)); }); const A = new T.Matrix3(), m = [0, 0, 0, 0, 0, 0, 0, 0, 0]; for (const c of C) { const a = [c.x, c.y, c.z]; for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++) m[r * 3 + k] += a[r] * a[k]; } const l = o.l || .6; m[0] += l; m[4] += l; m[8] += l; A.set(...m).invert(); const y = e.clone().applyMatrix3(A); J.forEach((n, i) => set(n, q[n] + jepit(C[i].dot(y), -.25, .25))); } tangan.updateMatrixWorld(true); return titik(p).distanceTo(sasar); };

  /* gelung */
  let lalu = performance.now(), hidup = true; E.lukis = () => { letakKam(); R.render(S, kam); for (const l of label) { const v = typeof l.ikut === 'function' ? l.ikut() : l.ikut; if (!v) { l.e.style.visibility = 'hidden'; continue; } const [x, y] = E.kePx(v), w = l.e.offsetWidth, h = l.e.offsetHeight; l.e.style.visibility = ''; l.e.style.transform = `translate(${jepit(x + l.dx - (l.dx < 0 ? w : l.dx > 0 ? 0 : w / 2), ruang.x + 4, ruang.x + ruang.w - w - 4)}px,${jepit(y + l.dy - h / 2, ruang.y + 4, ruang.y + ruang.h - h - 4)}px)`; } };
  const gelung = t => { requestAnimationFrame(gelung); if (!hidup || document.hidden) { lalu = t; return; } const dt = Math.min(.05, (t - lalu) / 1000); lalu = t; for (const a of [...gerak]) { a.t += dt * 1000; const k = Math.min(1, a.t / a.ms); a.fn(mudah(k)); if (k >= 1) { gerak.delete(a); a.ok(); } } tangan.updateMatrixWorld(true); for (const f of [...tik]) f(dt, t / 1000); E.lukis(); };
  E.mula = () => requestAnimationFrame(gelung); kemajuan(1); return E;
}

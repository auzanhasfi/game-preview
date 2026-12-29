// Benda kecil 3D yang dibina dengan kod: serabut otot, sarkomer, aktin dan miosin, tulang berongga, alat sukan.
import { T, jepit } from './enjin.js';
const V = (x, y, z) => new T.Vector3(x, y, z), Yk = V(0, 1, 0);
export function gab(l) { const P = [], N = []; for (const g0 of l) { const g = g0.index ? g0.toNonIndexed() : g0; P.push(g.attributes.position.array); N.push(g.attributes.normal.array); } const satu = a => { const r = new Float32Array(a.reduce((x, y) => x + y.length, 0)); let o = 0; for (const x of a) { r.set(x, o); o += x.length; } return r; }, g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(satu(P), 3)); g.setAttribute('normal', new T.BufferAttribute(satu(N), 3)); return g; }
export const batang = (a, b, r, r2 = r, s = 14) => { const d = b.clone().sub(a), g = new T.CylinderGeometry(r2, r, d.length(), s, 1); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(Yk, d.clone().normalize())); const m = a.clone().add(b).multiplyScalar(.5); g.translate(m.x, m.y, m.z); return g; };
export const bola = (p, r, s = 18) => { const g = new T.SphereGeometry(r, s, s * .7 | 0); g.translate(p.x, p.y, p.z); return g; };
export const tiub = (t, r, n = 60, s = 8) => new T.TubeGeometry(new T.CatmullRomCurve3(t), n, r, s);
export { V };

export function panah(E, warna = '#a8281c', r = .007) { const u = new T.Group(); E.prop.add(u); const b = E.benda(new T.CylinderGeometry(r, r, 1, 12).translate(0, .5, 0), warna, { induk: u }), k = E.benda(new T.ConeGeometry(r * 3, r * 7.5, 18).translate(0, -r * 3.7, 0), warna, { induk: u }); return { u, atur(a, c) { const d = c.clone().sub(a), L = Math.max(.02, d.length()); u.position.copy(a); u.quaternion.setFromUnitVectors(Yk, d.normalize()); b.scale.y = Math.max(.005, L - r * 6); k.position.y = L; E.kotor(); return this; } }; }
export function raket(E) { const g = []; g.push(batang(V(0, -.05, 0), V(0, .12, 0), .013), batang(V(0, .12, 0), V(0, .4, 0), .0045)); const t = new T.TorusGeometry(.1, .0055, 8, 40); t.scale(1, 1.2, 1); t.translate(0, .52, 0); g.push(t); for (let i = -4; i <= 4; i++) { const a = i * .021, h = Math.sqrt(1 - (a / .1) ** 2); g.push(batang(V(a, .52 - .12 * h, 0), V(a, .52 + .12 * h, 0), .0009, .0009, 4), batang(V(-.1 * h, .52 + a * 1.2, 0), V(.1 * h, .52 + a * 1.2, 0), .0009, .0009, 4)); } return E.benda(gab(g), '#c9b18a'); }
export function bulu(E) { const g = [bola(V(0, 0, 0), .014, 12)]; for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; g.push(batang(V(Math.cos(a) * .011, .005, Math.sin(a) * .011), V(Math.cos(a) * .033, .075, Math.sin(a) * .033), .0012, .006, 5)); } return E.benda(gab(g), '#fbf6e8'); }
export function raga(E, r = .075) { const g = [new T.SphereGeometry(r * .9, 24, 16)]; for (const n of [[1, .62, 0], [-1, .62, 0], [0, 1, .62], [0, -1, .62], [.62, 0, 1], [.62, 0, -1]]) for (const o of [-.2, 0, .2]) { const t = new T.TorusGeometry(r * Math.sqrt(1 - o * o), r * .075, 6, 44); t.translate(0, 0, r * o); t.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0, 0, 1), V(...n).normalize())); g.push(t); } return E.benda(gab(g), '#d9a653'); }

/* berkas otot: epimisium > fasikel > serabut > miofibril */
export function berkas(E) {
  const hex = (n, j) => { const p = [[0, 0]]; for (let k = 1; k <= n; k++) for (let i = 0; i < 6 * k; i++) { const a = i / (6 * k) * 6.283; p.push([Math.cos(a) * k * j, Math.sin(a) * k * j]); } return p; }, u = new T.Group(); E.prop.add(u); u.rotation.z = -Math.PI / 2;
  const pz = (r, a, b, s) => { const g = new T.CylinderGeometry(r, r, b - a, s || 20, 1); g.translate(0, (a + b) / 2, 0); return g; }, di = (g, x, z) => g.clone().translate(x, 0, z);
  const kulit = E.benda(gab([new T.CylinderGeometry(.262, .23, .62, 40, 1, true).translate(0, -.45, 0), new T.TorusGeometry(.262, .009, 8, 48).rotateX(Math.PI / 2).translate(0, -.14, 0)]), '#e9cdb4', { induk: u, arah: [0, .2, 1] });
  const F = hex(2, .098), fas = pz(.046, -.75, -.04, 18); E.benda(gab(F.filter((_, i) => i).map(([x, z]) => di(fas, x, z))), '#c4382a', { induk: u, arah: [1, .02, 1] });
  const satu = new T.Group(); u.add(satu); E.benda(gab([pz(.047, -.75, .06), new T.TorusGeometry(.047, .004, 8, 30).rotateX(Math.PI / 2).translate(0, .06, 0)]), '#d9806a', { induk: satu, arah: [1, .02, 1] });
  const S = hex(2, .0175), ser = pz(.0082, -.2, .2, 12); E.benda(gab(S.filter((_, i) => i).map(([x, z]) => di(ser, x, z))), '#c4382a', { induk: satu, arah: [1, .02, 1] });
  const dalam = new T.Group(); satu.add(dalam); const jl = []; for (let i = 0; i < 16; i++) jl.push(pz(.0089, -.02 + i * .0225, -.02 + i * .0225 + .012, 14)); E.benda(gab([pz(.0083, -.2, .34, 14)]), '#e39a80', { induk: dalam }); E.benda(gab(jl), '#a8281c', { induk: dalam });
  const mf = hex(1, .0052), m = pz(.0023, .3, .47, 8); E.benda(gab(mf.map(([x, z]) => di(m, x, z))), '#d65b47', { induk: dalam });
  return { u, satu, dalam, titik: (a, b, c) => () => u.localToWorld(V(a, b, c)), buka(x) { satu.position.y = x * .12; dalam.position.y = x * .13; E.kotor(); } };
}
/* sarkomer: 1 unit = 1 mikrometer */
export function sarkomer(E) {
  const u = new T.Group(); E.prop.add(u); const baris = [-.3, 0, .3], G = [], H = [], L = [new T.Group(), new T.Group()]; L.forEach(l => u.add(l));
  for (const z of [-.22, 0, .22]) for (const y of baris) { G.push(batang(V(-.8, y, z), V(.8, y, z), .032)); for (let i = 0; i < 20; i++) for (const s of [-1, 1]) { const x = s * (.12 + i * .034), a = i * 2.1 + y * 9 + z * 5, d = V(-s * .012, Math.cos(a) * .062, Math.sin(a) * .062); H.push(bola(V(x + d.x, y + d.y, z + d.z), .0155, 8)); } }
  E.benda(gab(G), '#c4382a', { induk: u, arah: [.1, 1, .5] }); E.benda(gab(H), '#d96a52', { induk: u }); E.benda(gab([-.22, 0, .22].flatMap(z => baris.slice(1).map(y => batang(V(0, y - .3, z), V(0, y, z), .009)))), '#7d5a4a', { induk: u });
  [-1, 1].forEach((s, k) => { const g = []; for (const z of [-.33, -.11, .11, .33]) for (const y of [-.4, -.15, .15, .4]) for (let i = 0; i < 26; i++) g.push(bola(V(-s * i * .0385, y + Math.cos(i * .9) * .012, z + Math.sin(i * .9) * .012), .023, 8)); E.benda(gab(g), '#9db9d6', { induk: L[k] }); const c = []; for (let i = -4; i <= 4; i++) c.push(batang(V(-.018, i * .13, -.44), V(.018, i * .13 + (i % 2 ? .07 : -.07), .44), .02), batang(V(0, -.56, i * .1), V(0, .56, i * .1 + (i % 2 ? .04 : -.04)), .02)); E.benda(gab(c), '#6f8c67', { induk: L[k] }); });
  return { u, atur(sl) { L[0].position.x = -sl / 2; L[1].position.x = sl / 2; E.kotor(); } };
}
/* satu kepala miosin pada filamen aktin */
export function silang(E) {
  const u = new T.Group(), ak = new T.Group(), tr = new T.Group(); E.prop.add(u); u.add(ak); ak.add(tr); const jr = .125, n = 22, a = [], b = []; for (let i = 0; i < n; i++) { const t = i * .52, x = (i - n / 2) * .155; a.push(bola(V(x, Math.cos(t) * jr, Math.sin(t) * jr), .108, 18)); b.push(bola(V(x + .07, -Math.cos(t) * jr, -Math.sin(t) * jr), .108, 18)); }
  E.benda(gab([...a, ...b]), '#a9c3dd', { induk: ak }); const hl = o => Array.from({ length: 70 }, (_, i) => { const x = (i / 69 - .5) * n * .155, t = (x / .155 + n / 2) * .52 + 1.57 + o; return V(x, Math.cos(t) * .215, Math.sin(t) * .215); }); E.benda(gab([tiub(hl(0), .022, 160), tiub(hl(Math.PI), .022, 160)]), '#74966b', { induk: tr });
  const tb = []; E.benda(gab([batang(V(-1.75, -1.12, 0), V(1.75, -1.12, 0), .15, .15, 26)]), '#c4382a', { induk: u, arah: [.1, 1, .6] }); const kp = [-1.15, 0, 1.15].map(x => { const k = new T.Group(); k.position.set(x, -1, 0); u.add(k); E.benda(gab([batang(V(0, 0, 0), V(0, .36, 0), .042)]), '#cf5544', { induk: k }); const g = new T.Group(); g.position.y = .36; k.add(g); const s = new T.SphereGeometry(.15, 24, 18); s.scale(.82, 1.32, .82); s.translate(0, .17, 0); E.benda(s, '#d24a37', { induk: g }); return { k, g }; });
  const ca = E.benda(bola(V(0, 0, 0), .085, 20), '#e6b840', { induk: u }), at = new T.Group(); u.add(at); E.benda(gab([bola(V(0, 0, 0), .07, 14), bola(V(.12, .02, 0), .045, 12), bola(V(.2, .01, 0), .045, 12), bola(V(.28, .02, 0), .045, 12)]), '#e08a2e', { induk: at }); at.visible = false; ca.position.set(-1.05, 1.0, .2);
  const st = { geser: .42, sudut: .55, ikat: 0, buka: 0 }; const susun = () => { ak.position.x = st.geser; tr.rotation.x = st.buka * .85; for (const { k, g } of kp) { k.rotation.z = -st.sudut * .55 + .0; g.rotation.z = -st.sudut * .5; k.position.y = -1.06 + st.ikat * .12; } E.kotor(); }; susun(); return { u, st, susun, ca, at, kp, ak };
}
/* tulang spongiosa: permukaan giroid yang dikira dalam shader */
export function spongiosa(E) {
  const frag = c => `uniform mat4 modelMatrix;uniform float uBayang,uTebal;uniform vec3 uWarna;in vec3 vN,vR;in float vZ;layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;float jepitf(float x){return clamp(x,0.,1.);}` + c + `
float gy(vec3 p){vec3 q=p*17.+vec3(.6*sin(p.y*9.),.5*sin(p.z*8.),.6*sin(p.x*7.));return uTebal+.16*sin(p.x*5.+p.y*3.+1.)-dot(sin(q),cos(q.yzx));}
float f(vec3 p){vec3 q=abs(p)-.42;float k=length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-.05;return max(k,gy(p)*.03);}
void main(){vec3 cam=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz,d=normalize(vR-cam),p=vR;if(uBayang>.5){o0=vec4(.8,0.,0.,1.);return;}float t=0.,k=1.;bool ada=false;for(int i=0;i<90;i++){k=f(p+d*t);if(k<.0012){ada=true;break;}t+=k;if(t>1.9)break;}if(!ada)discard;
 p+=d*t;vec2 e=vec2(.002,0.);vec3 n=normalize(vec3(f(p+e.xyy)-f(p-e.xyy),f(p+e.yxy)-f(p-e.yxy),f(p+e.yyx)-f(p-e.yyx)));float ao=jepitf(f(p+n*.07)/.05);vec3 nv=normalize(mat3(viewMatrix)*mat3(modelMatrix)*n);o0=vec4(tinta(uWarna,nv,ao*.8+.1,dot(p,vec3(.25,1.,.3)),dot(p,vec3(1.,.3,-.4))),1.);o1=vec4(nv.xy,vZ+t,1.);}`;
  const m = E.benda(new T.BoxGeometry(.95, .95, .95), '#f6ecd6', { frag, tambah: { uTebal: { value: 0 } } }); return { m, atur(x) { m.material.uniforms.uTebal.value = x; E.kotor(); } };
}

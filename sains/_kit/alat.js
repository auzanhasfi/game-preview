/* Alat bersama untuk bab Buku Sains Tinta: papan graf, tulisan 3D, roda gigi, roda, tokoh, kereta, zarah. */
import {T,V,cat,bentuk,bola,kotak,silinder,dahan,lengkung,rata,garis,acak,campur,licin,jepit} from './buku.js';
export * from './buku.js';
export const S=(q,p,b,ya,tidak)=>({q,p,b,ya,tidak}),Q=(...a)=>[S(...a)];
export const putarX=m=>{m.rotation.z=Math.PI/2;return m},putarZ=m=>{m.rotation.x=Math.PI/2;return m};
export const lut=(w,o=.4,x={})=>cat(w,{transparent:true,opacity:o,depthWrite:false,...x});
export const nyala=(w,o=1)=>new T.MeshBasicMaterial({color:w,transparent:o<1,opacity:o,depthWrite:o>=1});
export const tanpaGaris=o=>{o.traverse(n=>{if(n.isMesh||n.isLine){n.layers.set(1);n.castShadow=false}});return o};
export const kumpul=(g,...a)=>{const q=new T.Group();a.forEach(x=>x&&q.add(x));g?.add(q);return q};
export const warna=(m,a,b,t)=>m.color.set(a).lerp(new T.Color(b),jepit(t));

/* tulisan yang sentiasa menghadap kamera; .userData.tulis('teks') untuk menukar */
export function tulis(teks,s=.5,w='#2b2a28',o={}){if(s<.45&&innerWidth<560)s*=1.3;const c=document.createElement('canvas'),x=c.getContext('2d'),m=new T.SpriteMaterial({transparent:true,depthTest:false}),p=new T.Sprite(m);p.layers.set(1);p.renderOrder=o.urut||6;let lama=null;
 const f=(o.berat||700)+' 72px '+(o.serif?"'Source Serif 4',Georgia,serif":"Figtree,system-ui,sans-serif");
 p.userData.tulis=(t,w2)=>{t=String(t);const kk=t+'|'+(w2||w);if(kk===lama)return;lama=kk;x.font=f;const l=Math.ceil(x.measureText(t).width)+(o.latar?56:16);c.width=l;c.height=104;x.font=f;x.textAlign='center';x.textBaseline='middle';if(o.latar){x.fillStyle=o.latar;x.strokeStyle=o.sempadan||'#2b2a28';x.lineWidth=5;x.beginPath();x.roundRect(4,4,l-8,96,18);x.fill();x.stroke()}x.fillStyle=w2||w;x.fillText(t,l/2,55);m.map?.dispose();m.map=new T.CanvasTexture(c);m.map.colorSpace=T.SRGBColorSpace;m.needsUpdate=true;p.scale.set(s*l/104,s,1)};
 p.userData.tulis(teks);document.fonts?.ready.then(()=>{const t=lama;lama=null;p.userData.tulis(t.split('|')[0])});return p}

/* garis tebal: beberapa garis selapis supaya jelas pada skrin padat */
export function garisTebal(g,n,w,tebal=.02){const a=[[0,0],[0,tebal],[0,-tebal],[tebal,0],[-tebal,0]].map(([x,y])=>{const l=garis(n,w);l.position.set(x,y,0);g.add(l);return l});const q={titik:f=>a.forEach(l=>l.userData.titik(f)),lihat:v=>a.forEach(l=>l.visible=v),warna:c=>a.forEach(l=>l.material.color.set(c))};return q}
/* papan graf: koordinat data (x0..x1, y0..y1) */
export function papan(g,o){const{x=0,y=0,z=0,w=4,h=3,x0=0,x1=1,y0=0,y1=1,warna:wr='#fbf5e6',grid=[4,4],tinta='#8d8371',bingkai=true}=o,q=new T.Group();q.position.set(x,y,z);g.add(q);if(bingkai)q.add(kotak(w+.5,h+.5,.12,wr,0,0,-.08));
 const ke=(a,b,c=.04)=>V((a-x0)/(x1-x0)*w-w/2,(b-y0)/(y1-y0)*h-h/2,c);const lr=(a,b,t=.35)=>{const l=garis(2,tinta,t);l.userData.titik(u=>u?b:a);q.add(l);return l};
 for(let i=0;i<=grid[0];i++){const u=campur(x0,x1,i/grid[0]);lr(ke(u,y0),ke(u,y1),.28)}for(let i=0;i<=grid[1];i++){const u=campur(y0,y1,i/grid[1]);lr(ke(x0,u),ke(x1,u),.28)}
 const p0=jepit(0,Math.min(y0,y1),Math.max(y0,y1)),q0=jepit(0,Math.min(x0,x1),Math.max(x0,x1));const A=garisTebal(q,2,tinta,.012);A.titik(t=>t?ke(x1,p0):ke(x0,p0));const B=garisTebal(q,2,tinta,.012);B.titik(t=>t?ke(q0,y1):ke(q0,y0));
 return{q,ke,dunia:(a,b,c=.04)=>q.localToWorld(ke(a,b,c)),garis:(w2,n=120,tb=.022)=>{const l=garisTebal(q,n,w2,tb);return{...l,fungsi:(f,a=x0,b=x1)=>l.titik(t=>{const u=a+(b-a)*t;return ke(u,jepit(f(u),Math.min(y0,y1),Math.max(y0,y1)),.06)})}},titik:(w2,r=.11)=>{const b=bola(r,w2,0,0,.08);q.add(b);return(a,c)=>b.position.copy(ke(a,c,.1))}}}

/* roda gigi, roda, spring */
export function gigi(r,n,w,t=.3,lb=.16){const s=new T.Shape(),d=.16*Math.min(1,r);for(let i=0;i<n;i++){const a=i/n*6.2832,u=6.2832/n;[[0,r-d],[.22,r-d],[.32,r+d*.7],[.68,r+d*.7],[.78,r-d]].forEach(([f,R],j)=>{const x=Math.cos(a+u*f)*R,y=Math.sin(a+u*f)*R;i||j?s.lineTo(x,y):s.moveTo(x,y)})}s.closePath();const h=new T.Path();h.absarc(0,0,lb,0,6.2832,true);s.holes.push(h);if(r>.6)for(let i=0;i<5;i++){const a=i*1.2566,p=new T.Path();p.absarc(Math.cos(a)*r*.52,Math.sin(a)*r*.52,r*.17,0,6.2832,true);s.holes.push(p)}const g=new T.ExtrudeGeometry(s,{depth:t,bevelEnabled:false,curveSegments:14});g.translate(0,0,-t/2);return bentuk(g,w)}
export function roda(r=.45,t=.3,w='#33323a',v='#c9ced8'){const g=new T.Group();g.add(putarZ(silinder(r,r,t,w,0,0,0,30)),putarZ(silinder(r*.62,r*.62,t*1.06,v,0,0,0,24)));for(let i=0;i<5;i++){const h=new T.Group();h.rotation.z=i*1.2566;h.add(kotak(r*.12,r*.5,t*1.12,'#6d7684',0,r*.33,0));g.add(h)}g.add(putarZ(silinder(r*.14,r*.14,t*1.2,'#6d7684',0,0,0,14)));return g}
export function spring(w='#a3aab5',n=7,r=.3,t=.05){const q=new T.Group();let lama=-1,m=null;q.userData.panjang=l=>{if(Math.abs(l-lama)<.004)return;lama=l;const p=[];for(let i=0;i<=n*10;i++){const a=i/10*6.2832;p.push(V(Math.cos(a)*r,l*i/(n*10),Math.sin(a)*r))}const b=dahan(p,t,t,w,n*12,6);if(m){q.remove(m);m.geometry.dispose()}q.add(m=b)};q.userData.panjang(1);return q}
/* laluan lurus nipis di antara dua titik yang boleh bergerak */
export function batang(r,w){const m=silinder(r,r,1,w,0,0,0,14);m.userData.hubung=(a,b)=>{const d=b.clone().sub(a),l=d.length();m.position.copy(a).addScaledVector(d,.5);m.scale.y=Math.max(.001,l);m.quaternion.setFromUnitVectors(V(0,1,0),d.normalize())};return m}

/* tokoh murid: kepala besar, anggota boleh dipusing (userData.tg, .kk, .kp) */
export function orang(w='#c4502f',o={}){const q=new T.Group(),ku=o.kulit||'#e7b893',sl=o.seluar||'#3d4a66',ra=o.rambut||'#3a2c26',U=q.userData;
 q.add(dahan([V(0,.95,0),V(0,1.35,0),V(0,1.85,0)],o.r||.3,.27,w,10,14),bola(.3,sl,0,.95,0,1,.7,.85));const kp=U.kp=new T.Group();kp.position.set(0,2.02,0);q.add(kp);kp.add(silinder(.1,.1,.2,ku,0,0,0,12),bola(.42,ku,0,.42,0),bola(.045,'#222',-.15,.46,.39),bola(.045,'#222',.15,.46,.39),bola(.05,'#d98d70',0,.36,.42));if(o.tudung){kp.add(bola(.47,o.tudung,0,.44,-.09,1.02,1.04,.95),bola(.36,o.tudung,0,-.06,-.02,1.15,.75,1))}else kp.add(bola(.45,ra,0,.55,-.07,1,.82,.98));
 U.tg=[-1,1].map(s=>{const a=new T.Group();a.position.set(s*.29,1.75,0);a.add(dahan([V(0,0,0),V(s*.04,-.34,.02),V(s*.02,-.68,.05)],.1,.08,w,8,8),bola(.1,ku,s*.02,-.75,.05));q.add(a);return a});U.kk=[-1,1].map(s=>{const a=new T.Group();a.position.set(s*.15,.92,0);a.add(dahan([V(0,0,0),V(0,-.4,0),V(0,-.78,0)],.14,.1,sl,8,8),bola(.13,'#2f3038',0,-.83,.07,1,.6,1.6));q.add(a);return a});return q}

/* kereta kecil pandangan sisi, hadapan ke arah +x */
export function kereta(w='#c4502f',o={}){const q=new T.Group(),U=q.userData;const bd=new T.Shape([[-1.9,.35],[-1.95,.85],[-1.5,1],[-1.05,1.5],[.35,1.5],[.95,1],[1.8,.82],[1.95,.6],[1.9,.35]].map(p=>new T.Vector2(...p)));U.badan=bentuk(new T.ExtrudeGeometry(bd,{depth:1.5,bevelEnabled:true,bevelThickness:.08,bevelSize:.08,bevelSegments:2}),o.lut?lut(w,o.lut):w,0,0,-.75);U.badan.castShadow=!o.lut;q.add(U.badan);
 if(!o.lut)for(const z of[-.84,.84]){const c=bentuk(new T.ShapeGeometry(new T.Shape([[-.98,1.02],[-.8,1.38],[-.2,1.38],[-.2,1.02]].map(p=>new T.Vector2(...p)))),cat('#bfe0e6',{side:T.DoubleSide}),0,0,z),d=bentuk(new T.ShapeGeometry(new T.Shape([[-.08,1.02],[-.08,1.38],[.28,1.38],[.7,1.02]].map(p=>new T.Vector2(...p)))),cat('#bfe0e6',{side:T.DoubleSide}),0,0,z);q.add(c,d)}
 U.roda=[[-1.15,.72],[1.15,.72],[-1.15,-.72],[1.15,-.72]].map(([x,z])=>{const r=roda(.42,.26);r.position.set(x,.42,z);q.add(r);return r});q.add(bola(.1,'#ffe9a8',1.94,.72,.5),bola(.1,'#ffe9a8',1.94,.72,-.5));U.jalan=d=>U.roda.forEach(r=>r.rotation.z-=d/.42);return q}

/* sekumpulan zarah bebas: f(i,p) menetapkan kedudukan; kembalikan skala */
export function zarah(n,r,w,o={}){const m=new T.InstancedMesh(o.g||new T.SphereGeometry(r,12,9),o.toon?cat(w):nyala(w,o.telus??1),n),M=new T.Matrix4(),p=V(0,0,0),s=V(1,1,1),q=new T.Quaternion(),C=new T.Color();m.frustumCulled=false;if(!o.toon)m.layers.set(1);else m.castShadow=false;m.userData.atur=f=>{for(let i=0;i<n;i++){const k=f(i,p,q)??1;M.compose(p,q,s.setScalar(Math.max(k,.0001)));m.setMatrixAt(i,M)}m.instanceMatrix.needsUpdate=true};m.userData.cat=f=>{for(let i=0;i<n;i++)m.setColorAt(i,C.set(f(i)));m.instanceColor.needsUpdate=true};return m}
export const awan=(x,y,z,s=1,w='#ffffff')=>{const q=new T.Group();[[0,0,0,.6],[.6,-.1,.1,.45],[-.6,-.12,0,.48],[.2,.3,-.1,.45]].forEach(a=>q.add(bola(a[3],w,a[0],a[1],a[2])));q.position.set(x,y,z);q.scale.setScalar(s);return q};
export const pokok=(x,y,z,s=1,w='#6d9a55')=>{const q=new T.Group();q.add(silinder(.09,.13,.8,'#8a5b3a',0,.4,0,10),bola(.55,w,0,1.15,0),bola(.38,w,.32,.95,.1),bola(.36,w,-.32,.98,-.05));q.position.set(x,y,z);q.scale.setScalar(s);return q};
/* lampu yang menyala */
export function mentol(s=1){const q=new T.Group(),k=bola(.42,cat('#f1ecdf',{transparent:true,opacity:.85}),0,.72,0),h=tanpaGaris(bola(.95,nyala('#ffd45e',.35),0,.72,0));h.material.opacity=0;q.add(silinder(.19,.21,.3,'#8f98a6',0,.2,0,18),k,h);q.scale.setScalar(s);q.userData.set=v=>{v=jepit(v);warna(k.material,'#d8d2c2','#ffdf6a',v);h.material.opacity=.4*v;h.scale.setScalar(.6+.6*v)};q.userData.set(0);return q}
/* skrin yang dilukis dengan kanvas 2D: x = konteks, siap() selepas melukis */
export function skrin(g,w,h,pw,ph,o={}){const c=document.createElement('canvas');c.width=pw;c.height=ph;const x=c.getContext('2d'),t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;if(o.tajam){t.magFilter=T.NearestFilter}const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t,transparent:!!o.telus}));m.position.set(o.x||0,o.y||0,o.z||0);m.layers.set(1);m.renderOrder=o.urut||0;g.add(m);return{m,x,c,siap:()=>{t.needsUpdate=true}}}

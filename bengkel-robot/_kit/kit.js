/* Kit Bengkel Robot: pentas three.js, panel misi, tahap, bintang, soalan dan bunyi. Setiap permainan menulis dunia dan peraturannya sendiri. */
import * as T from '../../sains/_kit/three.module.js';
export {T};
export const $=(s,r=document)=>r.querySelector(s);
export const el=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!==undefined)e.innerHTML=h;return e};
const simpan=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}},baca=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
export const kemajuan=()=>{try{return JSON.parse(baca('bengkel-robot')||'{}')}catch(e){return{}}};

let ac=null,senyap=baca('bengkel-senyap')==='1';
function nota(f,d=.13,j='triangle',v=.1,ke=f,t0=0){if(senyap)return;try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();const t=ac.currentTime+t0,o=ac.createOscillator(),g=ac.createGain();o.type=j;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,ke),t+d);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d+.02)}catch(e){}}
export const bunyi={klik:()=>nota(460,.06,'triangle',.08,620),letak:()=>{nota(190,.09,'square',.04,120);nota(900,.04,'triangle',.05,500,.02)},buang:()=>nota(380,.1,'triangle',.07,190),salah:()=>nota(210,.28,'sawtooth',.045,95),betul:()=>[523,784].forEach((f,i)=>nota(f,.16,'triangle',.09,f,i*.08)),menang:()=>[392,494,587,784].forEach((f,i)=>nota(f,.26,'triangle',.09,f,i*.1))};

/* bahan dan bentuk */
export const plastik=(c,o={})=>new T.MeshPhysicalMaterial({color:c,roughness:.38,clearcoat:.35,clearcoatRoughness:.3,...o});
export const logam=(c='#c9ced2',o={})=>new T.MeshStandardMaterial({color:c,metalness:.95,roughness:.3,...o});
export const pudar=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.85,...o});
export const jisim=(g,m,x=0,y=0,z=0)=>{const n=new T.Mesh(g,typeof m==='string'?plastik(m):m);n.position.set(x,y,z);n.castShadow=n.receiveShadow=true;return n};
export function geoKotak(w,h,d,r=.08){r=Math.min(r,w/2.1,d/2.1,h/2.1);const s=new T.Shape(),a=w/2,b=d/2,e=Math.max(r,.001);s.moveTo(-a+e,-b);s.lineTo(a-e,-b);s.quadraticCurveTo(a,-b,a,-b+e);s.lineTo(a,b-e);s.quadraticCurveTo(a,b,a-e,b);s.lineTo(-a+e,b);s.quadraticCurveTo(-a,b,-a,b-e);s.lineTo(-a,-b+e);s.quadraticCurveTo(-a,-b,-a+e,-b);const v=Math.min(r*.55,h*.3),g=new T.ExtrudeGeometry(s,{depth:h-2*v,bevelEnabled:true,bevelThickness:v,bevelSize:v,bevelOffset:-v,bevelSegments:3,curveSegments:5});g.rotateX(-Math.PI/2);g.translate(0,-h/2+v,0);return g}
export const kotak=(w,h,d,m,x,y,z,r)=>jisim(geoKotak(w,h,d,r),m,x,y,z);
export const silinder=(a,b,h,m,x,y,z,s=40)=>jisim(new T.CylinderGeometry(a,b,h,s),m,x,y,z);
export function kanvas(w,h,lukis){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');lukis(x,w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;t.userData={c,x,lukis:()=>{lukis(x,w,h);t.needsUpdate=true}};return t}
/* alas potong: 1 unit = 1 petak */
export function alas(w,d,o={}){const S=Math.min(96,2048/Math.max(w,d)),t=kanvas(w*S,d*S,(x,W,H)=>{x.fillStyle=o.warna||'#1f6f5b';x.fillRect(0,0,W,H);for(let i=0;i<=w*2;i++){x.fillStyle=i%2?'rgba(214,240,220,.10)':'rgba(214,240,220,.24)';x.fillRect(i*S/2-1,0,2,H)}for(let i=0;i<=d*2;i++){x.fillStyle=i%2?'rgba(214,240,220,.10)':'rgba(214,240,220,.24)';x.fillRect(0,i*S/2-1,W,2)}x.strokeStyle='rgba(224,245,228,.75)';x.lineWidth=S*.05;x.strokeRect(S*.5,S*.5,W-S,H-S);x.fillStyle='rgba(224,245,228,.8)';x.font=`600 ${S*.24}px Overpass, sans-serif`;x.textAlign='center';for(let i=1;i<w-1;i++){x.fillText(i,(i+.5)*S,S*.36);x.fillText(i,(i+.5)*S,H-S*.16)}});
 const g=new T.Group(),m=kotak(w,.16,d,plastik('#1b6250',{roughness:.7,clearcoat:0}),0,-.08,0,.3);const p=new T.Mesh(new T.PlaneGeometry(w-.3,d-.3),new T.MeshStandardMaterial({map:t,roughness:.72}));p.rotation.x=-Math.PI/2;p.position.y=.004;p.receiveShadow=true;g.add(m,p);return g}
/* robot kecil yang muncul dalam semua permainan */
export function robot(){const g=new T.Group(),k=plastik('#ffc233'),h=plastik('#22302c',{roughness:.6}),b=new T.Group();
 b.add(kotak(1,.52,.8,k,0,.52,0,.16),kotak(.62,.42,.62,k,.06,.98,0,.14),kotak(.06,.28,.46,plastik('#10201c',{roughness:.15}),.385,.99,0,.05));
 const mt=new T.MeshBasicMaterial({color:'#a9ffe0'});for(const z of[-.11,.11]){const m=new T.Mesh(new T.CapsuleGeometry(.035,.06,4,10),mt);m.position.set(.42,1,z);b.add(m)}
 b.add(silinder(.02,.02,.24,logam(),-.14,1.28,0,10),jisim(new T.SphereGeometry(.055,16,12),'#e2502f',-.14,1.42,0),kotak(.5,.05,.82,h,0,.3,0,.02));g.add(b);
 const rd=[];for(const x of[-.32,.32])for(const z of[-.45,.45]){const w=new T.Group();w.position.set(x,.24,z);const t=silinder(.24,.24,.17,h,0,0,0,28);t.rotation.x=Math.PI/2;const c=silinder(.11,.11,.19,logam(),0,0,0,6);c.rotation.x=Math.PI/2;w.add(t,c);g.add(w);rd.push(w)}
 g.userData={badan:b,gerak:d=>rd.forEach(w=>w.rotation.z-=d/.24)};return g}
/* anak panah lengkung */
export function panahPusing(r,arah,c){const g=new T.Group(),m=new T.MeshStandardMaterial({color:c,roughness:.5}),a=2.1,t=jisim(new T.TorusGeometry(r,.05,10,40,a),m),k=jisim(new T.ConeGeometry(.14,.28,18),m);const e=arah>0?a:0;k.position.set(Math.cos(e)*r,Math.sin(e)*r,0);k.rotation.z=arah>0?a:Math.PI;const i=new T.Group();i.add(t,k);i.rotation.set(-Math.PI/2,0,.5);g.add(i);return g}

function studio(R){const s=new T.Scene(),bx=(c,i,w,h,x,y,z)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)};s.background=new T.Color('#7d8a83');bx('#fff6e4',7,6,5,-5,7,3);bx('#e6f2ff',3.5,4,6,8,4,-2);bx('#ffffff',2,9,2,0,5,-8);bx('#35564a',1,20,20,0,-6,0);const p=new T.PMREMGenerator(R),t=p.fromScene(s,.04).texture;p.dispose();return t}
const IK={balik:'<svg viewBox="0 0 24 24"><path d="M19 12H5m6-6-6 6 6 6"/></svg>',bunyi:'<svg viewBox="0 0 24 24"><path d="M11 5 6.500 9H3v6h3.500L11 19z"/><path class="on" d="M15 9a4 4 0 0 1 0 6m3-9a8.500 8.500 0 0 1 0 12"/><path class="off" d="m15.500 9.500 5 5m0-5-5 5"/></svg>',bintang:'<svg viewBox="0 0 24 24"><path d="m12 2.500 2.900 6.200 6.700.8-5 4.600 1.400 6.700L12 17.400 6 20.800l1.400-6.700-5-4.600 6.700-.8z"/></svg>'};
export const PERINGKAT=[['gear','Bina','Kotak Gear'],['litar','Hidupkan','Papan Litar'],['mata','Lihat','Mata Robot'],['lengan','Gerak','Lengan Kilang'],['latih','Belajar','Latih Robot']];

export function mula(def){
 const no=PERINGKAT.findIndex(p=>p[0]===def.id),pr=PERINGKAT[no];
 document.body.innerHTML=`<div id="pentas"><div id="tanda" aria-hidden="true"></div></div><main id="panel"><header id="kepala"><a class="ikon" href="../" aria-label="Kembali ke Bengkel Robot">${IK.balik}</a><p>${pr[2]}<small>Peringkat ${no+1} daripada 5: ${pr[1]}</small></p><button class="ikon" id="bunyi" type="button" aria-label="Bunyi">${IK.bunyi}</button></header><nav id="tahap" aria-label="Tahap"></nav><div id="isi" tabindex="-1"></div><footer id="kaki"><p id="status" role="status"></p><div id="aksi"></div></footer></main>`;
 const wadah=$('#pentas'),isi=$('#isi'),st=$('#status'),aksi=$('#aksi'),bb=$('#bunyi');
 const b0=()=>bb.setAttribute('aria-pressed',!senyap);b0();bb.onclick=()=>{senyap=!senyap;simpan('bengkel-senyap',senyap?'1':'0');b0();bunyi.klik()};
 let R;try{R=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'})}catch(e){isi.innerHTML='<h1>Pelayar ini belum menyokong 3D</h1><p>Buka halaman ini dengan Chrome, Edge atau Safari versi terkini.</p>';return}
 R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.toneMapping=T.NeutralToneMapping;wadah.prepend(R.domElement);const cv=R.domElement;cv.setAttribute('aria-label',def.label||'Pentas permainan 3D');
 const S=new T.Scene(),C=new T.PerspectiveCamera(30,1,.5,120);S.background=new T.Color('#eddfbc');S.fog=new T.Fog('#eddfbc',50,120);S.environment=studio(R);S.environmentIntensity=.55;
 S.add(new T.HemisphereLight('#fffdf5','#6f7d70',.9));const mt=new T.DirectionalLight('#fff0d6',2.3);mt.position.set(-6,12,5);mt.castShadow=true;mt.shadow.mapSize.set(2048,2048);const sb=def.bayang||10;Object.assign(mt.shadow.camera,{left:-sb,right:sb,top:sb,bottom:-sb,near:1,far:40});mt.shadow.bias=-.0004;mt.shadow.normalBias=.03;mt.shadow.radius=4;S.add(mt);
 const lantai=new T.Mesh(new T.PlaneGeometry(200,200),pudar(def.latar||'#d9d2c0'));lantai.rotation.x=-Math.PI/2;lantai.position.y=-.17;lantai.receiveShadow=true;S.add(lantai);
 const k={T,S,C,R,cv,matahari:mt,lantai,dunia:new T.Group(),i:0,L:null,laju:1,cuba:0,pandang:def.pandang};S.add(k.dunia);
 /* kamera memuatkan kotak pandang dalam ruang yang ada */
 let putar=0,dongak=0;k.setPutar=(a,b=0)=>{putar=a;dongak=b};
 function kamera(){const W=wadah.clientWidth,H=wadah.clientHeight,p=k.pandang,c=new T.Vector3(...(p.pusat||[0,0,0])),a=(p.sudut??50)*Math.PI/180+dongak,b=(p.putar??0)*Math.PI/180+putar,d=new T.Vector3(Math.sin(b)*Math.cos(a),Math.sin(a),Math.cos(b)*Math.cos(a));C.aspect=W/H;C.updateProjectionMatrix();const[w,h,z]=p.kotak,ty=Math.tan(C.fov*Math.PI/360)*.95,tx=ty*C.aspect;C.position.copy(c).add(d);C.up.set(0,1,0);C.lookAt(c);C.updateMatrixWorld();const X=new T.Vector3().setFromMatrixColumn(C.matrixWorld,0),Y=new T.Vector3().setFromMatrixColumn(C.matrixWorld,1);let m=1;for(const i of[-1,1])for(const j of[-1,1])for(const l of[-1,1]){const v=new T.Vector3(i*w/2,j*h/2,l*z/2);m=Math.max(m,Math.abs(v.dot(X))/tx+v.dot(d),Math.abs(v.dot(Y))/ty+v.dot(d))}S.fog.near=m*1.5;S.fog.far=m*3.2;C.position.copy(c).addScaledVector(d,m);C.updateMatrixWorld()}
 function saiz(){const w=wadah.clientWidth,h=wadah.clientHeight;R.setPixelRatio(Math.min(devicePixelRatio||1,1.75)*skala);R.setSize(w,h,false)}let skala=1;new ResizeObserver(()=>saiz()).observe(wadah);
 const ray=new T.Raycaster(),v2=new T.Vector2(),bidang=new T.Plane();
 k.sinar=e=>{const r=cv.getBoundingClientRect();v2.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);ray.setFromCamera(v2,C);return ray};
 k.titik=(e,y=0)=>{k.sinar(e);bidang.set(new T.Vector3(0,1,0),-y);return ray.ray.intersectPlane(bidang,new T.Vector3())};
 if(def.orbit){let s=null;cv.addEventListener('pointerdown',e=>{s=[e.clientX,e.clientY,putar,dongak];cv.setPointerCapture(e.pointerId)});cv.addEventListener('pointermove',e=>{if(!s)return;putar=Math.max(-1.1,Math.min(1.1,s[2]-(e.clientX-s[0])*.006));dongak=Math.max(-.35,Math.min(.45,s[3]+(e.clientY-s[1])*.005))});['pointerup','pointercancel'].forEach(n=>cv.addEventListener(n,()=>s=null))}
 /* tanda teks di atas dunia */
 const td=[];k.tanda=(teks,p,c='')=>{const s=el('span',c);s.textContent=teks;$('#tanda').append(s);const o={s,p:p.isVector3?p:new T.Vector3(...p)};td.push(o);return o};k.buangTanda=()=>{td.splice(0).forEach(o=>o.s.remove())};
 function letakTanda(){const W=wadah.clientWidth,H=wadah.clientHeight,v=new T.Vector3();for(const o of td){v.copy(o.p).project(C);const w=o.s.offsetWidth,h=o.s.offsetHeight,x=Math.max(6,Math.min(W-w-6,(v.x+1)/2*W-w/2)),y=Math.max(6,Math.min(H-h-6,(1-v.y)/2*H-h/2));o.s.style.transform=`translate(${x}px,${y}px)`}}
 /* gerak */
 let an=[];k.anim=(d,f)=>new Promise(r=>an.push({t:0,d,f,r}));k.batalAnim=()=>{an=[]};
 /* panel */
 k.kata=(t,c='')=>{st.className=c;st.textContent=t;if(c==='salah')bunyi.salah()};
 k.butang=(t,f,o={})=>{const b=el('button','btn'+(o.utama?' utama':''));b.type='button';b.textContent=t;b.onclick=()=>{bunyi.klik();f(b)};(o.di||aksi).append(b);return b};
 k.gelongsor=(nama,a,b,l,v,f,rupa=x=>x)=>{const g=el('label','gel','<span><i style="font-style:normal"></i><output></output></span><input type="range">'),i=$('input',g),o=$('output',g);$('i',g).textContent=nama;Object.assign(i,{min:a,max:b,step:l});i.value=v;const u=()=>o.textContent=rupa(+i.value);i.oninput=()=>{u();f(+i.value)};u();k.kawal.append(g);g.set=x=>{i.value=x;i.oninput()};g.i=i;return g};
 k.pilih=(nama,arr,v,f)=>{const d=el('div'),l=el('span','lbl');l.textContent=nama;const g=el('div','baris');g.setAttribute('role','group');g.setAttribute('aria-label',nama);arr.forEach(([val,t])=>{const b=el('button','btn');b.type='button';b.textContent=t;b.setAttribute('aria-pressed',val===v);b.onclick=()=>{bunyi.klik();d.set(val)};b.dataset.v=val;g.append(b)});d.set=x=>{[...g.children].forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===String(x)));f(x)};d.append(l,g);k.kawal.append(d);return d};
 k.baca=arr=>{let d=$('dl.baca',k.kawal);if(!d){d=el('dl','baca');k.kawal.append(d)}d.innerHTML=arr.map(([a,b,c])=>`<dt>${a}</dt><dd class="${c===undefined?'':c?'v':'x'}">${b}</dd>`).join('')};
 const dapat=()=>{const s=kemajuan();return s[def.id]||{}};
 function nav(){const s=dapat(),n=$('#tahap');n.innerHTML='';for(const[a,t]of[['s','Sekolah'],['u','Universiti']]){const d=el('div','',`<span>${t}</span><div></div>`);def.tahap.forEach((L,i)=>{if(L.aras!==a)return;const b=el('button',s[i]?'siap':'');b.type='button';b.textContent=i+1;b.setAttribute('aria-label',`Tahap ${i+1}: ${L.t}${s[i]?', '+s[i]+' bintang':''}`);b.setAttribute('aria-current',i===k.i);b.onclick=()=>{bunyi.klik();k.buka(i)};$('div',d).append(b)});n.append(d)}}
 k.buka=i=>{k.i=i;const L=k.L=def.tahap[i];k.cuba=0;k.siap=false;k.batalAnim();k.buangTanda();k.dunia.traverse(o=>{o.geometry?.dispose()});k.dunia.clear();nav();
  isi.innerHTML=`<h1>${L.t}</h1><p class="kod">${L.kod}</p><p class="misi">${L.misi}</p><div id="kawal"></div><details><summary>Petua</summary><p>${L.petua}</p></details>`;isi.scrollTop=0;k.kawal=$('#kawal');aksi.innerHTML='';k.kata('');def.muat(k,L,i);simpan('bengkel-'+def.id,i)};
 k.menang=({cekap,teks,laporan=''})=>{if(k.siap)return;k.siap=true;bunyi.menang();const L=k.L,i=k.i;let q=false;
  const rekod=()=>{const s=kemajuan(),m=s[def.id]=s[def.id]||{};m[i]=Math.max(m[i]||0,1+!!cekap+!!q);simpan('bengkel-robot',JSON.stringify(s));nav()};rekod();
  const bt=()=>`<li class="ada">${IK.bintang}<span>Misi selesai</span></li><li class="${cekap?'ada':''}">${IK.bintang}<span>${teks}</span></li><li class="${q?'ada':''}">${IK.bintang}<span>Soalan dijawab betul pada cubaan pertama</span></li>`;
  isi.innerHTML=`<h1>Berjaya</h1><ul class="bintang">${bt()}</ul>${laporan}<p>${L.terang}</p><h2>${L.soal[0]}</h2><div class="jawab"></div><p id="sebab" hidden></p><h2>Alat sebenar</h2><p class="alat">${L.alat}</p>`;isi.scrollTop=0;isi.focus({preventScroll:true});
  L.soal[1].forEach((t,n)=>{const b=el('button','btn');b.type='button';b.textContent=t;b.onclick=()=>{const ok=n===L.soal[2];[...$('.jawab').children].forEach((c,z)=>{c.disabled=true;if(z===L.soal[2])c.classList.add('b')});if(!ok)b.classList.add('s');q=ok;ok?bunyi.betul():bunyi.salah();$('.bintang').innerHTML=bt();$('#sebab').hidden=false;$('#sebab').textContent=(ok?'Betul. ':'Belum tepat. ')+L.soal[3];rekod()};$('.jawab').append(b)});
  aksi.innerHTML='';k.kata('Tahap '+(i+1)+' selesai.','betul');k.butang('Main lagi',()=>k.buka(i));
  if(i<def.tahap.length-1)k.butang('Tahap seterusnya',()=>k.buka(i+1),{utama:true});else k.butang(no<4?'Ke '+PERINGKAT[no+1][2]:'Kembali ke bengkel',()=>location.href=no<4?'../'+PERINGKAT[no+1][0]+'/':'../',{utama:true})};
 def.bina?.(k);const m=+new URLSearchParams(location.search).get('tahap')||0;k.buka(m?Math.min(def.tahap.length,m)-1:Math.min(def.tahap.length-1,+baca('bengkel-'+def.id)||0));
 let tl=performance.now(),ms=[];function gelung(t){requestAnimationFrame(gelung);const d=t-tl;tl=t;if(document.hidden)return;if(d<400)ms.push(d);if(ms.length>60){const q=ms.sort((a,b)=>a-b)[30];ms=[];if(q>34&&skala>.55){skala*=.8;saiz()}}
  const dt=Math.min(.05,d/1000);for(let n=0;n<k.laju;n++){k.masa=(k.masa||0)+dt;for(const a of[...an]){a.t+=dt;const u=Math.min(1,a.t/a.d);a.f(u);if(u>=1){an=an.filter(b=>b!==a);a.r()}}def.detik?.(k,dt)}
  if(k.hemat)return;kamera();letakTanda();def.sebelum?.(k);R.render(S,C)}
 saiz();requestAnimationFrame(gelung);
 window.__b={k,buka:k.buka,auto:()=>def.auto(k),siap:()=>k.siap};return k}

/* Kit bersama Makmal Sains 3D: pentas three.js, kamera, sentuhan, bunyi, soalan dan bintang.
   Setiap game hanya menulis dunia dan peraturannya sendiri. */
import * as T from './three.module.js';
import {kubahStudio} from './buku.js';
export {T};
const IK={balik:'<path d="M19 12H5M11 6l-6 6 6 6"/>',bunyi:'<path d="M11 5 6 9H3v6h3l5 4zM15.5 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>',senyap:'<path d="M11 5 6 9H3v6h3l5 4zM16 9.5l5 5M21 9.5l-5 5"/>',ulang:'<path d="M4 4v6h6M20 12a8 8 0 1 1-2.3-5.6L20 9"/>',bintang:'<path d="m12 2.5 2.9 6.2 6.7.8-5 4.6 1.4 6.7L12 17.4 6 20.8l1.400-6.7-5-4.600 6.700-.8z"/>'};
const svg=n=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+IK[n]+'</svg>';
const $=(s,r=document)=>r.querySelector(s);
const jeda=ms=>new Promise(r=>setTimeout(r,ms));
export {jeda};

/* bunyi sintesis, tiada fail luar */
let ac=null,senyap=false;try{senyap=localStorage.getItem('sains-senyap')==='1'}catch(e){}
function nota(f,d=.14,j='sine',v=.12,ke=f,tunda=0){if(senyap)return;try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();const t=ac.currentTime+tunda,o=ac.createOscillator(),g=ac.createGain();o.type=j;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,ke),t+d);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d+.02)}catch(e){}}
export const bunyi={nota,klik:()=>nota(520,.07,'triangle',.1,680),betul:()=>[523,659,784].forEach((f,i)=>nota(f,.2,'triangle',.11,f,i*.07)),salah:()=>nota(200,.24,'sine',.14,130),menang:()=>[392,523,659,784,1047].forEach((f,i)=>nota(f,.32,'triangle',.1,f,i*.09))};

/* pembantu bentuk */
export const bahan=(w,o={})=>new T.MeshPhysicalMaterial({color:w,roughness:.42,metalness:0,clearcoat:o.transparent?0:.5,clearcoatRoughness:.22,...o});
export function jisim(g,m,x=0,y=0,z=0,o={}){const n=new T.Mesh(g,m.isMaterial?m:bahan(m));n.position.set(x,y,z);n.castShadow=o.bayang!==false;n.receiveShadow=o.terima!==false;return n}
export function kotak(w,h,d,m,x,y,z,r=.08){r=Math.min(r,w/2.01,d/2.01,h/2.01);const s=new T.Shape(),a=w/2-r,b=d/2-r,e=r;
 s.moveTo(-a,-b-e);s.lineTo(a,-b-e);s.quadraticCurveTo(a+e,-b-e,a+e,-b);s.lineTo(a+e,b);s.quadraticCurveTo(a+e,b+e,a,b+e);s.lineTo(-a,b+e);s.quadraticCurveTo(-a-e,b+e,-a-e,b);s.lineTo(-a-e,-b);s.quadraticCurveTo(-a-e,-b-e,-a,-b-e);
 const v=Math.min(r*.6,h*.3),g=new T.ExtrudeGeometry(s,{depth:h-2*v,bevelEnabled:true,bevelThickness:v,bevelSize:v,bevelOffset:-v,bevelSegments:3,curveSegments:5});g.rotateX(-Math.PI/2);g.translate(0,-h/2+v,0);return jisim(g,m,x,y,z)}
export const bola=(r,m,x,y,z)=>jisim(new T.SphereGeometry(r,44,32),m,x,y,z);
export const silinder=(a,b,h,m,x,y,z,s=48)=>jisim(new T.CylinderGeometry(a,b,h,s),m,x,y,z);
export function tiub(p,r,m,n=60){const c=new T.CatmullRomCurve3(p.map(q=>new T.Vector3(...q)));const g=jisim(new T.TubeGeometry(c,n,r,20),m);g.userData.lengkung=c;return g}
let texS=null;function texSinar(){if(texS)return texS;const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.2,'rgba(255,255,255,.5)');g.addColorStop(.45,'rgba(255,255,255,.17)');g.addColorStop(.72,'rgba(255,255,255,.04)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128);return texS=new T.CanvasTexture(c)}
export function sinar(w,s,x=0,y=0,z=0,o=1){const p=new T.Sprite(new T.SpriteMaterial({map:texSinar(),color:w,transparent:true,opacity:o,blending:T.AdditiveBlending,depthWrite:false}));p.scale.setScalar(s);p.position.set(x,y,z);return p}
export function label(teks,o={}){const c=document.createElement('canvas'),x=c.getContext('2d'),f='700 56px Gabarito, Figtree, sans-serif';x.font=f;const w=Math.ceil(x.measureText(teks).width)+56;c.width=w;c.height=92;x.font=f;if(o.latar!==null){x.fillStyle=o.latar||'rgba(255,255,255,.94)';x.beginPath();x.roundRect(0,0,w,92,34);x.fill()}x.fillStyle=o.warna||'#1b2233';x.textAlign='center';x.textBaseline='middle';x.fillText(teks,w/2,49);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const p=new T.Sprite(new T.SpriteMaterial({map:t,transparent:true,depthTest:false,toneMapped:false}));const s=o.saiz||.42;p.scale.set(s*w/92,s,1);p.renderOrder=20;return p}

export function mula(def){
 const st=document.documentElement.style;Object.entries(def.warna||{}).forEach(([k,v])=>st.setProperty('--'+k,v));
 document.body.insertAdjacentHTML('beforeend','<div class="atas"><a class="ikon" href="../" aria-label="Kembali ke Makmal Sains">'+svg('balik')+'</a><div class="titik"></div><button class="ikon" id="bUlang" aria-label="Mula semula">'+svg('ulang')+'</button><button class="ikon" id="bBunyi" aria-label="Bunyi"></button></div><div class="kata" role="status"></div><div class="bawah"><p class="arah"></p><div class="kawalan"></div></div><div class="lapis" id="lapis"></div>');
 const elArah=$('.arah'),elKaw=$('.kawalan'),elKata=$('.kata'),lapis=$('#lapis'),elBawah=$('.bawah');
 const ikonBunyi=()=>$('#bBunyi').innerHTML=svg(senyap?'senyap':'bunyi');ikonBunyi();
 $('#bBunyi').onclick=()=>{senyap=!senyap;try{localStorage.setItem('sains-senyap',senyap?'1':'0')}catch(e){}ikonBunyi();bunyi.klik()};
 let R;try{R=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'})}catch(e){lapis.className='lapis on mula';lapis.innerHTML='<div class="isi"><h2>Pelayar ini belum menyokong 3D</h2><p>Cuba buka dengan Chrome, Edge atau Safari versi terkini.</p></div>';return}
 R.setPixelRatio(Math.min(devicePixelRatio||1,1.75));R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.toneMapping=T.NeutralToneMapping;document.body.prepend(R.domElement);
 const S=new T.Scene(),C=new T.PerspectiveCamera(32,1,.1,200);
 C.layers.enable(1);S.environment=kubahStudio(R,!def.cerah);S.environmentIntensity=def.cahaya?.pantul??.6;S.add(new T.HemisphereLight(def.cahaya?.langit||'#ffffff',def.cahaya?.tanah||'#6b6480',(def.cahaya?.kuat??1.5)*.6));const tb=new T.DirectionalLight(def.cahaya?.tepi||'#cfe0ff',def.cahaya?.pantul!==undefined?def.cahaya.pantul*1.5:1);tb.position.set(7,5,-9);S.add(tb);
 const mt=new T.DirectionalLight(def.cahaya?.matahari||'#fff1d8',def.cahaya?.terus??2.2);mt.position.set(-5,11,6);mt.castShadow=true;mt.shadow.mapSize.set(innerWidth<700?1024:2048,innerWidth<700?1024:2048);Object.assign(mt.shadow.camera,{left:-9,right:9,top:9,bottom:-9,far:40});mt.shadow.bias=-.0006;mt.shadow.normalBias=.03;mt.shadow.radius=5;S.add(mt,mt.target);
 const k={T,S,C,R,matahari:mt,tetap:new T.Group(),grup:new T.Group(),sentuh:[],keadaan:'mula',idx:0,masa:0,skor:[]};S.add(k.tetap,k.grup);

 /* kamera: dunia selebar w dan setinggi h sentiasa muat di antara bar atas dan bawah */
 let bk={w:8,h:8,p:[0,0,0],sudut:50,putar:0},cp=new T.Vector3(),ct=new T.Vector3(),baru=true,gx=0,gy=0;
 k.bingkai=(w,h,o={})=>{bk={w,h,p:o.p||[0,0,0],sudut:o.sudut??50,putar:o.putar??0}};
 function kamera(dt){const W=innerWidth,H=innerHeight,mu=k.keadaan==='mula',sisi=mu&&W>H*1.15,tepi=!mu&&H<=520&&W>H*1.3,at=mu?20:62,bw=mu?(sisi?20:Math.min(H*.6,($('.isi',lapis)?.offsetHeight||0)+24)):tepi?8:Math.min(H*.5,elBawah.offsetHeight+10),f=Math.max(110,H-at-bw),wx=sisi?W*.56:tepi?W*.56:W;C.aspect=W/H;const tn=Math.tan(C.fov*Math.PI/360)*2,d=Math.max(bk.h*H/f,bk.w*H/wx)/tn,a=bk.sudut*Math.PI/180,b=bk.putar*Math.PI/180;
  const t=new T.Vector3(...bk.p),p=new T.Vector3(Math.sin(b)*Math.cos(a)*d,Math.sin(a)*d,Math.cos(b)*Math.cos(a)*d).add(t),l=baru?1:1-Math.exp(-dt*(k.kejar||5));cp.lerp(p,l);ct.lerp(t,l);baru=false;C.position.copy(cp);C.lookAt(ct);gx+=((sisi?-W*.22:tepi?W*.21:0)-gx)*l;gy+=((H/2-(at+f/2))-gy)*l;C.setViewOffset(W,H,gx,gy,W,H)}
 /* peranti perlahan: jika bingkai lazim melebihi 30 ms, kecilkan resolusi berperingkat; jika lancar semula, naikkan (paling banyak 4 kali) */
 let skala=1,tj=0,lancar=0,naik=0;const bk_=[];function jimat(ms){const d=ms-tj;tj=ms;if(d>0&&d<400)bk_.push(d);if(bk_.length<50)return;const t=bk_.sort((a,b)=>a-b)[25];bk_.length=0;if(t>30){lancar=0;if(skala>.5){skala=Math.max(.5,skala*.8);saiz()}}else if(skala<1&&t<19&&++lancar>4&&naik<4){lancar=0;naik++;skala=Math.min(1,skala*1.25);saiz()}}
 function saiz(){R.setPixelRatio(Math.min(devicePixelRatio||1,1.75)*skala);R.setSize(innerWidth,innerHeight,false);baru=true}addEventListener('resize',saiz);

 /* sentuhan */
 const ray=new T.Raycaster(),v2=new T.Vector2();ray.layers.enableAll();
 const arahRay=e=>{v2.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2);ray.setFromCamera(v2,C)};
 k.titikDi=(e,y=0)=>{arahRay(e);const p=new T.Vector3();return ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),-y),p)};
 const tahap=()=>k.bebas?def.teroka:def.tahap[k.idx];
 function cari(e){arahRay(e);const h=ray.intersectObjects(k.sentuh,true);for(const x of h){let o=x.object;while(o&&!k.sentuh.includes(o))o=o.parent;if(o)return o}return null}
 const cv=R.domElement;
 cv.addEventListener('pointerdown',e=>{if(k.keadaan!=='main')return;const o=cari(e);if(o)tahap().tekan?.(k,o,e);tahap().turun?.(k,e,o);try{cv.setPointerCapture(e.pointerId)}catch(x){}});
 cv.addEventListener('pointermove',e=>{if(k.keadaan!=='main')return;if(e.pointerType==='mouse'&&!e.buttons)cv.style.cursor=k.sentuh.length&&cari(e)?'pointer':'';tahap().gerak?.(k,e)});
 ['pointerup','pointercancel'].forEach(n=>cv.addEventListener(n,e=>{if(k.keadaan==='main')tahap().lepas?.(k,e)}));

 /* gerak halus dan letusan */
 let gerak=[],btr=[];
 k.anim=(d,fn,siap)=>{const a={t:0,d,fn,siap};gerak.push(a);return a};
 k.ke=(o,x,y,z,d=.4,siap)=>{const a=o.position.clone(),b=new T.Vector3(x,y,z);return k.anim(d,u=>o.position.lerpVectors(a,b,1-(1-u)**3),siap)};
 k.lantun=(o,s=1.18)=>{const b=o.userData.skala||(o.userData.skala=o.scale.clone());k.anim(.35,u=>o.scale.copy(b).multiplyScalar(1+(s-1)*Math.sin(u*Math.PI)))};
 const gB=new T.SphereGeometry(.07,8,6);
 k.letus=(p,w,n=16)=>{const m=new T.MeshBasicMaterial({color:w,transparent:true});for(let i=0;i<n;i++){const o=new T.Mesh(gB,m);o.position.copy(p);S.add(o);const a=Math.random()*6.28,r=1.4+Math.random()*2.4;btr.push({o,m,v:new T.Vector3(Math.cos(a)*r,2+Math.random()*3,Math.sin(a)*r),t:0})}};

 /* teks dan butang */
 k.arah=(t,kecil)=>{elArah.innerHTML='';elArah.append(t);if(kecil){const s=document.createElement('small');s.textContent=kecil;elArah.append(s)}};
 let tk;k.kata=(t,ms=1900)=>{elKata.textContent=t;elKata.classList.add('on');clearTimeout(tk);tk=setTimeout(()=>elKata.classList.remove('on'),ms)};
 k.butang=(t,fn,o={})=>{const b=document.createElement('button');b.className='btn '+(o.kelas||'');b.textContent=t;if(o.uji)b.dataset.uji=o.uji;if(o.tahan){const a=e=>{e.preventDefault();if(k.keadaan!=='main')return;b.classList.add('tekan');fn(true)},z=()=>{b.classList.remove('tekan');fn(false)};b.addEventListener('pointerdown',a);['pointerup','pointerleave','pointercancel','blur'].forEach(n=>b.addEventListener(n,z));b.addEventListener('keydown',e=>{if((e.key===' '||e.key==='Enter')&&!e.repeat)a(e)});b.addEventListener('keyup',z);b.addEventListener('contextmenu',e=>e.preventDefault())}else b.onclick=()=>{if(k.keadaan==='main'){bunyi.klik();fn(b)}};elKaw.append(b);return b};
 k.meter=()=>{const m=document.createElement('div');m.className='meter';m.innerHTML='<u></u><b></b>';elKaw.append(m);return{el:m,isi:(v,w)=>{const b=m.lastChild;b.style.width=Math.max(0,Math.min(1,v))*100+'%';if(w)b.style.background=w},zon:(a,b)=>{const u=m.firstChild;u.style.left=a*100+'%';u.style.width=(b-a)*100+'%'}}};
 k.kosongKawalan=()=>elKaw.innerHTML='';
 k.gelongsor=(nama,a,b,step,v,fn,rupa=x=>x)=>{const l=document.createElement('label');l.className='gel';l.innerHTML='<span></span><output></output><input type="range">';const[n,o,i]=l.children;n.textContent=nama;Object.assign(i,{min:a,max:b,step,value:v});const u=()=>{o.textContent=rupa(+i.value);i.style.setProperty('--u',(i.value-a)/(b-a)*100+'%')};i.oninput=()=>{u();fn(+i.value)};u();elKaw.append(l);return i};
 k.pilihan=(nama,arr,v,fn)=>{const g=document.createElement('div');g.className='pil';g.setAttribute('role','group');g.setAttribute('aria-label',nama);arr.forEach((t,i)=>{const b=document.createElement('button');b.className='btn'+(i===v?' pilih':'');b.textContent=t;b.setAttribute('aria-pressed',i===v);b.onclick=()=>{[...g.children].forEach(q=>{q.classList.toggle('pilih',q===b);q.setAttribute('aria-pressed',q===b)});bunyi.klik();fn(i)};g.append(b)});elKaw.append(g);return g};

 function titik(){const e=$('.titik');e.innerHTML='<button class="t-bebas'+(k.bebas?' kini':'')+'" data-uji="bebas">Teroka</button>'+def.tahap.map((_,i)=>'<button class="t-n '+(!k.bebas&&i===k.idx?'kini':k.skor[i]?'siap':'')+'" aria-label="Pelajaran '+(i+1)+'">'+(i+1)+'</button>').join('');[...e.children].forEach((b,i)=>b.onclick=()=>{bunyi.klik();i?k.mulaTahap(i-1):k.mulaBebas()})}
 function bersih(){k.grup.traverse(o=>{o.geometry?.dispose();const m=o.material;if(m)(Array.isArray(m)?m:[m]).forEach(q=>{if(q.map&&q.map!==texS)q.map.dispose();q.dispose()})});k.grup.clear();k.sentuh.length=0;gerak=[];btr.forEach(b=>S.remove(b.o));btr=[];k.kosongKawalan()}
 let pusingan=0;
 k.mulaTahap=i=>{pusingan++;k.bebas=false;k.idx=i;k.masa=0;k.keadaan='main';lapis.className='lapis';bersih();titik();const t=tahap();k.arah(t.arah,t.kecil);t.mula(k)};
 k.mulaBebas=()=>{pusingan++;k.bebas=true;k.masa=0;k.keadaan='main';lapis.className='lapis';bersih();titik();k.arah(def.teroka.arah,def.teroka.kecil);def.teroka.mula(k)};
 k.lepas=(ms,fn)=>{const p=pusingan;setTimeout(()=>{if(p===pusingan&&k.keadaan==='main')fn()},ms)};
 k.menang=(cekap=true)=>{if(k.keadaan!=='main'||k.bebas)return;k.keadaan='menang';bunyi.menang();const p=pusingan;setTimeout(()=>{if(p===pusingan)tanya(cekap?2:1)},1300)};
 function tanya(asas){k.keadaan='soalan';k.kosongKawalan();elArah.textContent='';const q=tahap().soalan,pil=[q.b,...q.x].sort(()=>Math.random()-.5);let cuba=0;
  lapis.className='lapis on tanya';lapis.innerHTML='<div class="isi"><h2></h2><div class="jwb"></div></div>';$('h2',lapis).textContent=q.s;const kot=$('.jwb',lapis);
  pil.forEach(t=>{const b=document.createElement('button');b.className='btn';b.textContent=t;b.dataset.betul=t===q.b?1:0;b.onclick=()=>{if(t===q.b){b.classList.add('betul');bunyi.betul();kot.querySelectorAll('button').forEach(z=>z.disabled=z!==b);b.onclick=null;setTimeout(()=>hasil(asas+(cuba?0:1),q.k),650)}else{cuba++;b.classList.add('salah');b.disabled=true;bunyi.salah()}};kot.append(b)})}
 const bin=n=>'<div class="bintang" role="img" aria-label="'+n+' daripada 3 bintang">'+[1,2,3].map(i=>'<span class="'+(i<=n?'ada':'')+'">'+svg('bintang')+'</span>').join('')+'</div>';
 function hasil(n,sebab){k.keadaan='hasil';k.skor[k.idx]=Math.max(n,k.skor[k.idx]||0);const akhir=k.idx===def.tahap.length-1;
  lapis.innerHTML='<div class="isi">'+bin(n)+'<h2></h2><div class="baris"><button class="btn utama" data-uji="terus">'+(akhir?'Lihat rumusan':'Pelajaran seterusnya')+'</button><button class="btn" data-uji="semula">Cuba lagi</button></div></div>';$('h2',lapis).textContent=sebab;
  $('[data-uji=terus]',lapis).onclick=()=>akhir?tamat():k.mulaTahap(k.idx+1);$('[data-uji=semula]',lapis).onclick=()=>k.mulaTahap(k.idx)}
 function tamat(){k.keadaan='tamat';const j=k.skor.reduce((a,b)=>a+(b||0),0),m=def.tahap.length*3;try{const s=JSON.parse(localStorage.getItem('sains-3d')||'{}');s[def.id]=Math.max(j/m,s[def.id]||0);localStorage.setItem('sains-3d',JSON.stringify(s))}catch(e){}bunyi.menang();
  lapis.innerHTML='<div class="isi">'+bin(j>=m*.85?3:j>=m*.6?2:1)+'<h2>'+j+' daripada '+m+' bintang</h2><p>'+def.tahun+'. Standard yang dilatih:</p><ul class="sp">'+def.sp.map(s=>'<li><b>'+s[0]+'</b>'+s[1]+'</li>').join('')+'</ul><div class="baris"><button class="btn utama" data-uji="lagi">Ulang pelajaran</button><button class="btn" data-uji="akhirbebas">Teroka bebas</button><a class="btn" style="text-decoration:none;color:inherit" href="../">Topik lain</a></div></div>';
  $('[data-uji=akhirbebas]',lapis).onclick=()=>{bunyi.klik();k.mulaBebas()};$('[data-uji=lagi]',lapis).onclick=()=>{k.skor=[];k.mulaTahap(0)}}
 $('#bUlang').onclick=()=>{if(k.keadaan==='main'||k.keadaan==='hasil'||k.keadaan==='soalan'){bunyi.klik();k.bebas?k.mulaBebas():k.mulaTahap(k.idx)}};

 /* gelung */
 let l=performance.now();function gelung(n){requestAnimationFrame(gelung);const dt=Math.min(.05,(n-l)/1000);l=n;if(document.hidden)return;jimat(n);langkah(dt)}
 function langkah(dt){k.masa+=dt;for(const a of [...gerak]){a.t+=dt;const u=Math.min(1,a.t/a.d);a.fn(u);if(u>=1){gerak.splice(gerak.indexOf(a),1);a.siap?.()}}
  btr=btr.filter(b=>{b.t+=dt;b.v.y-=9*dt;b.o.position.addScaledVector(b.v,dt);b.m.opacity=Math.max(0,1-b.t/1.1);if(b.t>1.1){S.remove(b.o);return false}return true});
  tahap().kemas?.(k,dt,k.masa);def.kemas?.(k,dt,k.masa);kamera(dt);R.render(S,C)}
 saiz();
 const buka=()=>{def.sedia?.(k);const t0=def.tahap[def.latar||0];k.idx=def.latar||0;t0.mula(k);k.kosongKawalan();k.sentuh.length=0;k.keadaan='mula';
  lapis.className='lapis on mula';lapis.innerHTML='<div class="isi"><h1></h1><p></p><div class="baris"><button class="btn utama besar" data-uji="mula">Mula belajar</button><button class="btn besar" data-uji="mulabebas">Teroka bebas</button></div></div>';$('h1',lapis).textContent=def.tajuk;$('p',lapis).textContent=def.pengenalan;elArah.textContent='';$('.titik').innerHTML='';
  $('[data-uji=mula]',lapis).onclick=()=>{bunyi.klik();k.skor=[];k.mulaTahap(0)};$('[data-uji=mulabebas]',lapis).onclick=()=>{bunyi.klik();k.skor=[];k.mulaBebas()};requestAnimationFrame(gelung)};
 (document.fonts?.load?Promise.race([Promise.all([document.fonts.load('700 20px Gabarito'),document.fonts.load('500 16px Figtree')]),jeda(1500)]):Promise.resolve()).then(buka,buka);
 window.__game={k,get keadaan(){return k.keadaan},get tahap(){return k.idx},jumlah:def.tahap.length,auto:()=>tahap().auto(k,jeda)};
 return k;
}

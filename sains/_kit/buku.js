/* Buku Sains Tinta: enjin pelajaran 3D bergaya kertas dan dakwat.
   Setiap bab menulis dunianya sendiri; enjin menguruskan garisan dakwat, label, peluncur, langkah, tugasan dan soalan. */
import * as T from './three.module.js';
export {T};
const $=(s,r=document)=>r.querySelector(s),el=(t,c='',h='')=>{const e=document.createElement(t);if(c)e.className=c;if(h)e.innerHTML=h;return e};
const jepit=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),campur=(a,b,t)=>a+(b-a)*t,licin=(a,b,x)=>{x=jepit((x-a)/(b-a));return x*x*(3-2*x)};
export {jepit,campur,licin};
export const acak=(s=>()=>(s=(s*16807)%2147483647)/2147483647);
export const V=(x,y,z=0)=>new T.Vector3(x,y,z);

/* ---------- bunyi sintesis ---------- */
let ac=null,senyap=false;try{senyap=localStorage.getItem('sains-senyap')==='1'}catch(e){}
function nota(f,d=.14,j='triangle',v=.09,ke=f,tunda=0){if(senyap)return;try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();const t=ac.currentTime+tunda,o=ac.createOscillator(),g=ac.createGain();o.type=j;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,ke),t+d);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d+.02)}catch(e){}}
function desis(d=.25,v=.05,f=1800){if(senyap)return;try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();const n=ac.sampleRate*d|0,b=ac.createBuffer(1,n,ac.sampleRate),q=b.getChannelData(0);for(let i=0;i<n;i++)q[i]=(Math.random()*2-1)*(1-i/n)**2;const s=ac.createBufferSource(),k=ac.createBiquadFilter(),g=ac.createGain();k.type='bandpass';k.frequency.value=f;g.gain.value=v;s.buffer=b;s.connect(k).connect(g).connect(ac.destination);s.start()}catch(e){}}
export const bunyi={nota,desis,klik:()=>nota(520,.07,'triangle',.07,680),helai:()=>desis(.22,.09,2600),betul:()=>[523,659,784].forEach((f,i)=>nota(f,.2,'triangle',.09,f,i*.07)),salah:()=>nota(200,.24,'sine',.12,130)};

/* ---------- bahan dan bentuk ---------- */
/* bahan fizikal: kelabu kebiruan menjadi logam, selebihnya cat separa kilat. o.metalness / o.roughness boleh ditetapkan sendiri */
const _c=new T.Color(),_h={};
export const cat=(w,o={})=>{_c.set(w).getHSL(_h,T.SRGBColorSpace);const lg=o.metalness===undefined&&!o.transparent&&_h.s<.24&&_h.l>.3&&_h.l<.88&&_h.h>.45&&_h.h<.78;const m=new T.MeshStandardMaterial({color:w,roughness:lg?.34:.58,metalness:lg?.82:0,...o});if(o.transparent&&(o.opacity??1)<.9)tepiKaca(m);return m};
/* tepi kaca: lebih pekat di pinggir (fresnel), jernih di tengah */
const tepiKaca=m=>{m.roughness=Math.min(m.roughness,.16);m.envMapIntensity=1.5;m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>','float fz=pow(1.-abs(dot(normalize(normal),normalize(vViewPosition))),2.4);diffuseColor.a=clamp(diffuseColor.a*(.55+1.9*fz),0.,.96);\n#include <opaque_fragment>')};m.customProgramCacheKey=()=>'kaca';return m};
export const logam=(w='#c3c9d2',k=.28,o={})=>new T.MeshStandardMaterial({color:w,roughness:k,metalness:.95,...o});
export const cat2=(w,o={})=>new T.MeshPhysicalMaterial({color:w,roughness:.38,clearcoat:1,clearcoatRoughness:.08,metalness:.05,...o});
export const getah=(w='#1d1e22')=>new T.MeshStandardMaterial({color:w,roughness:.86,metalness:0});
export const kaca=(w='#cfe6ee',a=.28,o={})=>tepiKaca(new T.MeshStandardMaterial({color:w,transparent:true,opacity:a,depthWrite:false,side:T.DoubleSide,roughness:.06,metalness:0,...o}));
/* imbasan bercahaya: hanya pinggir yang berpendar, untuk badan lut sinar dan mesin hologram */
export const pendar=(w,o={})=>new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:o.side??T.DoubleSide,uniforms:{w:{value:new T.Color(w)},a:{value:o.a??1},d:{value:o.dasar??.06},p:{value:o.kuasa??2.2}},vertexShader:'varying vec3 n,e;void main(){vec4 q=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;e=-q.xyz;gl_Position=projectionMatrix*q;}',fragmentShader:'uniform vec3 w;uniform float a,d,p;varying vec3 n,e;void main(){float f=pow(1.-abs(dot(normalize(n),normalize(e))),p);gl_FragColor=vec4(w*(d+f*1.5)*a,(d+f)*a);}'});
const jm=m=>m&&m.isMaterial?m:cat(m);
export function bentuk(g,m,x=0,y=0,z=0){const n=new T.Mesh(g,jm(m));n.position.set(x,y,z);n.castShadow=n.receiveShadow=true;return n}
export const bola=(r,m,x,y,z,sx=1,sy=1,sz=1)=>{const b=bentuk(new T.SphereGeometry(r,36,26),m,x,y,z);b.scale.set(sx,sy,sz);return b};
const gk={};
export function geoKotak(w,h,d,r=Math.min(w,h,d)*.16){r=Math.min(r,.09,w/2,h/2,d/2);const id=[w,h,d,r].map(v=>v.toFixed(3)).join();if(gk[id])return gk[id];if(r<.004)return gk[id]=new T.BoxGeometry(w,h,d);const g=new T.BoxGeometry(1,1,1,7,7,7),p=g.attributes.position,n=g.attributes.normal,s=[w,h,d],v=[0,0,0],c=[0,0,0],K=[-1,-.92,-.7,-.001,.001,.7,.92,1];
 for(let i=0;i<p.count;i++){let L=0;for(let a=0;a<3;a++){const q=Math.round((p.getComponent(i,a)+.5)*7),z=q<4?-1:1,e=s[a]/2-r,u=q===0||q===7?r:q===1||q===6?r*.74:q===2||q===5?r*.0:-e*.0;const pos=q===3||q===4?z*e*.5:z*(e+u);c[a]=jepit(pos,-e,e);v[a]=pos-c[a];L+=v[a]*v[a]}L=Math.sqrt(L);const N=[n.getX(i),n.getY(i),n.getZ(i)];for(let a=0;a<3;a++){const m=L>1e-6?v[a]/L:N[a];v[a]=m}for(let a=0;a<3;a++){p.setComponent(i,a,c[a]+v[a]*r);n.setComponent(i,a,v[a])}}return gk[id]=g}
export const kotak=(w,h,d,m,x,y,z)=>bentuk(geoKotak(w,h,d),m,x,y,z);
/* pusaran dengan tepi tajam: setiap ruas profil mempunyai normal sendiri */
export function pusar(P,s=48){const p=[],n=[],u=[],I=[];for(let i=0;i<P.length-1;i++){const[a,b]=P[i],[c,d]=P[i+1],l=Math.hypot(c-a,d-b)||1,nr=(d-b)/l,ny=-(c-a)/l,o=p.length/3;for(let j=0;j<=s;j++){const t=j/s*Math.PI*2,x=Math.sin(t),z=Math.cos(t);p.push(a*x,b,a*z,c*x,d,c*z);n.push(nr*x,ny,nr*z,nr*x,ny,nr*z);u.push(j/s,i/P.length,j/s,(i+1)/P.length);if(j<s){const q=o+j*2;I.push(q,q+2,q+1,q+1,q+2,q+3)}}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(I);return g}
export function geoSilinder(a,b,h,s=48){const r=Math.min(a,b,h)*.12,k=Math.min(r,.05);if(k<.004)return new T.CylinderGeometry(a,b,h,s);const q=.3*k;return pusar([[0,-h/2],[b-k,-h/2],[b-q,-h/2+q],[b,-h/2+k],[a,h/2-k],[a-q,h/2-q],[a-k,h/2],[0,h/2]],s)}
export const silinder=(a,b,h,m,x,y,z,s=48,buka=false)=>bentuk(buka?new T.CylinderGeometry(a,b,h,s,1,true):geoSilinder(a,b,h,s),m,x,y,z);
export const larik=(p,m,s=40)=>bentuk(new T.LatheGeometry(p.map(q=>new T.Vector2(...q)),s),m);
export const lengkung=p=>new T.CatmullRomCurve3(p.map(q=>q.isVector3?q:new T.Vector3(q[0],q[1],q[2]||0)));
/* paip meruncing: jejari r0 di pangkal, r1 di hujung, atau fungsi jejari */
export function dahan(p,r0,r1,m,n=28,s=10){const c=p.getPoint?p:lengkung(p),f=c.computeFrenetFrames(n,false),P=[],N=[],I=[],r=typeof r0==='function'?r0:t=>campur(r0,r1,t);
 for(let i=0;i<=n;i++){const t=i/n,q=c.getPointAt(t),R=r(t);for(let j=0;j<=s;j++){const a=j/s*Math.PI*2,x=Math.cos(a),y=Math.sin(a),nx=f.normals[i].x*x+f.binormals[i].x*y,ny=f.normals[i].y*x+f.binormals[i].y*y,nz=f.normals[i].z*x+f.binormals[i].z*y;P.push(q.x+nx*R,q.y+ny*R,q.z+nz*R);N.push(nx,ny,nz);if(i<n&&j<s){const a0=i*(s+1)+j,b0=a0+s+1;I.push(a0,a0+1,b0,b0,a0+1,b0+1)}}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setIndex(I);const o=bentuk(g,m);if(!m||m.side===undefined||m.side===T.FrontSide){o.material=o.material.clone();o.material.side=T.DoubleSide}o.userData.lengkung=c;return o}
/* rata: bentuk 2D diberi tebal */
/* normal licin merentas sudut landai, tajam pada sudut curam */
export function lipat(g,dj=38){const p=g.attributes.position,n=p.count,c=Math.cos(dj*Math.PI/180),A=new Float32Array(n*3),H=new Map(),a=V(0,0,0),b=V(0,0,0),d=V(0,0,0),N=[];for(let i=0;i<n;i+=3){a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,i+1);d.fromBufferAttribute(p,i+2);const q=b.clone().sub(a).cross(d.clone().sub(a));N.push(q,q.clone().normalize());for(let j=0;j<3;j++){const k=[p.getX(i+j),p.getY(i+j),p.getZ(i+j)].map(v=>Math.round(v*2e3)).join();(H.get(k)||H.set(k,[]).get(k)).push(i/3)}}for(let i=0;i<n;i++){const k=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>Math.round(v*2e3)).join(),f=N[(i/3|0)*2+1],s=V(0,0,0);for(const q of H.get(k))if(N[q*2+1].dot(f)>c)s.add(N[q*2]);s.normalize();A.set([s.x,s.y,s.z],i*3)}g.setAttribute('normal',new T.BufferAttribute(A,3));return g}
export function rata(p,t,m,lubang){const s=p instanceof T.Shape?p:new T.Shape(p.map(q=>new T.Vector2(...q)));if(lubang)s.holes.push(...lubang);const g=new T.ExtrudeGeometry(s,{depth:t,bevelEnabled:true,bevelThickness:Math.min(t*.18,.05),bevelSize:Math.min(t*.18,.05),bevelSegments:3,curveSegments:28});g.translate(0,0,-t/2);lipat(g);return bentuk(g,m)}
export const tanpaTinta=o=>{o.traverse(n=>{n.layers.set(1);n.castShadow=false});return o};
/* zarah yang mengalir di sepanjang lengkung */
export function aliran(cs,w,n,r,o={}){const c=[].concat(cs),m=new T.InstancedMesh(new T.SphereGeometry(r,10,8),new T.MeshBasicMaterial({color:w,transparent:o.telus!==undefined,opacity:o.telus??1}),n);m.frustumCulled=false;m.layers.set(1);const R=acak(o.benih||7),d=[...Array(n)].map((_,i)=>({c:c[i%c.length],t:R(),j:[(R()-.5),(R()-.5),(R()-.5)],s:.7+R()*.6})),M=new T.Matrix4(),p=new T.Vector3(),se=o.serak||0;
 m.userData.tik=(v,dt)=>{for(let i=0;i<n;i++){const q=d[i];q.t=((q.t+v*dt*q.s)%1+1)%1;q.c.getPointAt(q.t,p);const s=o.pudar?Math.min(1,q.t*8,(1-q.t)*8):1,k=s*(o.saiz?o.saiz(q.t):1);M.makeScale(k,k,k);M.setPosition(p.x+q.j[0]*se,p.y+q.j[1]*se,p.z+q.j[2]*se);m.setMatrixAt(i,M)}m.instanceMatrix.needsUpdate=true};m.userData.tik(0,0);return m}
/* anak panah 3D boleh ubah panjang */
export function panah(w,tebal=.06){const g=new T.Group(),b=silinder(tebal,tebal,1,w,0,.5,0,14),k=bentuk(new T.ConeGeometry(tebal*2.6,tebal*5,18),w);g.add(b,k);g.userData.atur=(dari,arah,p)=>{g.visible=p>.02;const h=Math.max(.001,p-tebal*5);b.scale.y=h;b.position.y=h/2;k.position.y=h+tebal*2.5;g.position.copy(dari);g.quaternion.setFromUnitVectors(V(0,1,0),arah.clone().normalize())};return g}
/* tanda cas + atau − */
let tx={};export function cas(tanda,s=.34){if(!tx[tanda]){const c=document.createElement('canvas');c.width=c.height=96;const x=c.getContext('2d');x.fillStyle=tanda>0?'#f08a3c':'#5fb4e8';x.strokeStyle='#2b2a28';x.lineWidth=6;x.beginPath();x.arc(48,48,38,0,7);x.fill();x.stroke();x.beginPath();x.lineWidth=9;x.lineCap='round';x.moveTo(30,48);x.lineTo(66,48);if(tanda>0){x.moveTo(48,30);x.lineTo(48,66)}x.stroke();tx[tanda]=new T.CanvasTexture(c);tx[tanda].colorSpace=T.SRGBColorSpace}
 const p=new T.Sprite(new T.SpriteMaterial({map:tx[tanda],transparent:true,depthTest:false}));p.scale.setScalar(s);p.layers.set(1);p.renderOrder=5;return p}
export function garis(n,w,telus=1){const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(n*3),3));const l=new T.Line(g,new T.LineBasicMaterial({color:w,transparent:true,opacity:telus}));l.frustumCulled=false;l.layers.set(1);l.userData.titik=f=>{const a=g.attributes.position;for(let i=0;i<n;i++){const p=f(i/(n-1));a.setXYZ(i,p.x,p.y,p.z)}a.needsUpdate=true};return l}

/* ---------- lorekan dakwat ---------- */
const VS='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
const HN=`precision highp float;varying vec2 v;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}`;
/* bayang sentuh (AO) separuh resolusi */
const FA=HN+`uniform sampler2D tN,tD;uniform mat4 iP,pP;uniform float R;uniform vec2 res;vec3 P(vec2 u){vec4 q=iP*vec4(u*2.-1.,texture2D(tD,u).x*2.-1.,1.);return q.xyz/q.w;}
void main(){float d=texture2D(tD,v).x;if(d>.9999){gl_FragColor=vec4(1.);return;}vec3 p=P(v),n=normalize(texture2D(tN,v).xyz*2.-1.);float a=h(gl_FragCoord.xy)*6.283,o=0.,sr=R*pP[1][1]/-p.z*.5;for(int i=0;i<14;i++){float f=(float(i)+.6)/14.,t=a+float(i)*2.4;vec2 u=v+vec2(cos(t)*res.y/res.x,sin(t))*sr*f;vec3 q=P(u)-p;float l=length(q)+1e-4;o+=max(0.,dot(n,q)/l-.12)*smoothstep(1.3,.25,l/R);}gl_FragColor=vec4(vec3(clamp(1.-o/14.*2.6,0.,1.)),1.);}`;
/* pendaran: ambil bahagian terang lalu kaburkan */
const FT=HN+`uniform sampler2D t;uniform float amb;void main(){vec4 c=texture2D(t,v);float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(min(c.rgb,vec3(4.))*smoothstep(amb,amb+.5,l),1.);}`;
const FK=HN+`uniform sampler2D t;uniform vec2 arah;void main(){vec3 s=texture2D(t,v).rgb*.2;s+=(texture2D(t,v+arah).rgb+texture2D(t,v-arah).rgb)*.17;s+=(texture2D(t,v+arah*2.).rgb+texture2D(t,v-arah*2.).rgb)*.12;s+=(texture2D(t,v+arah*3.).rgb+texture2D(t,v-arah*3.).rgb)*.07;s+=(texture2D(t,v+arah*4.2).rgb+texture2D(t,v-arah*4.2).rgb)*.04;gl_FragColor=vec4(s,1.);}`;
const FS=HN+`uniform sampler2D tC,tN,tD,tE,tA,tB,tB2;uniform vec2 res;uniform float tebal,near,far,arsir,dpr,mekar,tinta,ao;uniform vec3 ink,Lv,aoW;uniform vec4 bx;
float L(float d){return near*far/(far-d*(far-near));}
vec3 lembut(vec3 x){vec3 a=vec3(.78);return mix(x,a+(1.-a)*(1.-exp(-(x-a)/(1.-a))),step(a,x));}
void main(){vec2 px=1./res,q=v*res/dpr;vec4 nc=texture2D(tN,v);float dk=L(texture2D(tE,v).x),dc=L(texture2D(tD,v).x);
 vec4 c=texture2D(tC,v);vec3 k=c.a>.001?c.rgb/c.a:vec3(0.);
 if(ao>0.&&nc.a>.5&&dk>dc-.03){float s=0.,w=0.;for(int i=-2;i<2;i++)for(int j=-2;j<2;j++){vec2 u=v+(vec2(i,j)+.5)*2.*px;float g=step(abs(L(texture2D(tD,u).x)-dc),dc*.02)+.001;s+=texture2D(tA,u).r*g;w+=g;}k*=mix(aoW,vec3(1.),mix(1.,s/w,ao));}
 vec4 o=vec4(k,c.a);
 if(tinta>0.){vec2 g=(vec2(n2(q/23.),n2(q/23.+31.))-.5)*1.1*px*dpr;vec2 u=v+g;float w=tebal*dpr*(.8+.4*n2(q/60.+3.));vec2 a=vec2(w*.5)*px,b=vec2(-a.x,a.y);
 vec4 n0=texture2D(tN,u-a),n1=texture2D(tN,u+a),n3=texture2D(tN,u-b),n4=texture2D(tN,u+b);
 float d0=L(texture2D(tD,u-a).x),d1=L(texture2D(tD,u+a).x),d2=L(texture2D(tD,u-b).x),d3=L(texture2D(tD,u+b).x),dm=L(texture2D(tD,u).x);
 float eN=smoothstep(.5,1.3,length(n0.xyz-n1.xyz)+length(n3.xyz-n4.xyz));float m=min(min(min(d0,d1),min(d2,d3)),dm);float eD=smoothstep(.018,.05,(abs(d0+d1-2.*dm)+abs(d2+d3-2.*dm))/m);
 float e=max(eN*.6,eD)*tinta;e*=1.-step(dk,m-.03);
 if(arsir>0.&&nc.a>.5&&dk>dc-.03){vec3 N=normalize(nc.xyz*2.-1.);float s=1.-smoothstep(-.5,.1,dot(N,Lv));float r=abs(fract((q.x+q.y+n2(q/14.)*3.)/5.5)-.5)*2.;o.rgb=mix(o.rgb,ink,smoothstep(.78,.95,r)*s*arsir*step(.4,n2(q/3.+9.)+.45*s));}
 o.rgb=mix(o.rgb,ink,e);o.a=max(o.a,e);}
 o.rgb=lembut(o.rgb);vec3 bl=(texture2D(tB,v).rgb*.7+texture2D(tB2,v).rgb*.8)*mekar;
 if(bx.z>0.){vec2 s=vec2(v.x,1.-v.y)*res/dpr;float f=46.;vec2 A=smoothstep(bx.xy-f*.55,bx.xy+f*.45,s)*(1.-smoothstep(bx.zw-f*.45,bx.zw+f*.55,s));o.a*=A.x*A.y;bl*=A.x*A.y;}
 vec3 z=o.rgb*o.a+bl;float A2=max(o.a,min(1.,max(bl.r,max(bl.g,bl.b))));gl_FragColor=vec4(A2>.001?min(z/A2,vec3(1.)):vec3(0.),1.);
 #include <colorspace_fragment>
 gl_FragColor.rgb+=(h(gl_FragCoord.xy)-.5)/200.;gl_FragColor=vec4(gl_FragColor.rgb*A2,A2);}`;
/* studio pantulan: kubah gradasi dengan kotak lampu, dikira sekali menjadi peta persekitaran */
function studio(R,gelap){const s=new T.Scene(),b=(w,k)=>new T.MeshBasicMaterial({color:new T.Color(w).multiplyScalar(k),side:T.DoubleSide});const d=new T.Mesh(new T.SphereGeometry(20,32,24),new T.ShaderMaterial({side:T.BackSide,uniforms:{a:{value:new T.Color(gelap?'#4a5364':'#ffffff')},t:{value:new T.Color(gelap?'#141821':'#b9b6b0')},b:{value:new T.Color(gelap?'#0d0e13':'#8d8478')}},vertexShader:'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 a,t,b;varying vec3 p;void main(){gl_FragColor=vec4(p.y>0.?mix(t,a,smoothstep(0.,.75,p.y)):mix(t,b,smoothstep(0.,-.4,p.y)),1.);}'}));s.add(d);
 for(const[w,h,x,y,z,k,c]of[[9,3,-7,11,6,gelap?9:6,'#fff6e6'],[2,11,-14,3,3,gelap?7:4.5,'#ffffff'],[2,11,14,3,-2,gelap?6:3.5,'#dfeaff'],[10,1.2,3,7,-13,gelap?7:4,'#ffffff'],[5,2,8,12,8,gelap?5:3,'#ffffff'],[16,2.6,0,-1.5,-15,.12,'#30343c'],[16,2.6,0,-1.5,15,.12,'#30343c']]){const m=new T.Mesh(new T.PlaneGeometry(w,h),b(c,k));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)}
 const p=new T.PMREMGenerator(R),e=p.fromScene(s,.025).texture;p.dispose();return e}

/* ---------- enjin ---------- */
export function buku(def){
 document.body.classList.add('tema-'+def.tema);if(def.gelap)document.body.classList.add('gelap');if(def.labelKertas)document.body.classList.add('lbk');Object.entries(def.warna||{}).forEach(([a,b])=>document.documentElement.style.setProperty('--'+a,b));
 const app=el('div','hal');app.innerHTML=`<header class="kepala"><a class="balik" href="../" aria-label="Kembali ke Makmal Sains">‹ Makmal Sains</a><b class="nm">${def.tajuk}</b><button class="bunyi" type="button"></button></header>
 <nav class="daftar" aria-label="Pelajaran"></nav>
 <section class="panel" aria-live="polite"><p class="atasan"></p><h1></h1><div class="teks"></div><div class="tugas"></div><div class="semak"></div><div class="kendali"></div><p class="kecil"></p></section>
 <div class="bebas"><svg class="gr" aria-hidden="true"></svg><div class="lbs"></div></div>
 <footer class="kaki"><button class="bk" type="button">‹ Kembali</button><div class="dot"></div><button class="nx" type="button">Seterusnya ›</button></footer>`;
 document.body.prepend(app);
 const bebas=$('.bebas'),panel=$('.panel'),svg=$('.gr'),lbs=$('.lbs');
 const bB=$('.bunyi'),ikB=()=>{bB.textContent=senyap?'Bunyi mati':'Bunyi hidup';bB.setAttribute('aria-pressed',!senyap)};ikB();bB.onclick=()=>{senyap=!senyap;try{localStorage.setItem('sains-senyap',senyap?'1':'0')}catch(e){}ikB();bunyi.klik()};
 let R;try{R=new T.WebGLRenderer({antialias:false,alpha:true,powerPreference:'high-performance'});R.localClippingEnabled=true}catch(e){$('h1').textContent='Pelayar ini belum menyokong 3D';$('.teks').innerHTML='<p>Cuba buka dengan Chrome, Edge atau Safari versi terkini.</p>';return}
 R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.setClearColor(0,0);R.autoClear=true;document.body.prepend(R.domElement);const cv=R.domElement;cv.className='pentas'+(def.piksel?' piksel':'');
 const S=new T.Scene(),C=new T.PerspectiveCamera(28,1,1,120);C.layers.enable(1);
 S.environment=studio(R,def.gelap);S.environmentIntensity=def.cahaya?.pantul??(def.gelap?.75:.62);S.add(new T.HemisphereLight('#ffffff',def.cahaya?.tanah||'#b9a98c',(def.cahaya?.kuat??1.7)*.5));const tb=new T.DirectionalLight(def.cahaya?.tepi||'#cfe0ff',def.gelap?1.9:.9);tb.position.set(7,5,-9);S.add(tb);
 const mt=new T.DirectionalLight(def.cahaya?.warna||'#fff3dc',(def.cahaya?.terus??2.1)*1.25);mt.position.set(-6,10,9);mt.castShadow=true;mt.shadow.mapSize.set(2048,2048);mt.shadow.radius=5;mt.shadow.bias=-.0006;Object.assign(mt.shadow.camera,{left:-8,right:8,top:8,bottom:-8,far:40});mt.shadow.normalBias=.03;S.add(mt,mt.target);S.traverse(o=>{if(o.isLight)o.layers.enable(1)});
 const bd=new T.Mesh(new T.PlaneGeometry(90,60),new T.ShadowMaterial({color:def.gelap?'#000008':'#4a3420',opacity:.26,depthWrite:false}));bd.receiveShadow=true;bd.layers.set(1);bd.visible=false;S.add(bd);
 const rt=(o={})=>{const r=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,...o});r.depthTexture=new T.DepthTexture(4,4);return r};
 const rC=rt({samples:4}),rN=rt();rN.texture.minFilter=rN.texture.magFilter=T.NearestFilter;
 const mN=new T.MeshNormalMaterial({side:T.DoubleSide});
 const kosong=o=>new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,depthBuffer:false,...o}),rA=kosong(),rB=[kosong(),kosong(),kosong(),kosong()],sk=(f,u)=>new T.ShaderMaterial({uniforms:u,vertexShader:VS,fragmentShader:f,depthTest:false,depthWrite:false,blending:T.NoBlending});
 const mekar=def.piksel?0:def.mekar??(def.gelap?.75:.12),tinta=def.tinta??1;
 const U={tC:{value:rC.texture},tE:{value:rC.depthTexture},tN:{value:rN.texture},tD:{value:rN.depthTexture},tA:{value:rA.texture},tB:{value:rB[0].texture},tB2:{value:rB[2].texture},res:{value:new T.Vector2()},tebal:{value:(def.tebal?def.tebal*.8:1.25)*(def.piksel||1)},near:{value:1},far:{value:120},arsir:{value:(def.arsir??.42)*.35},dpr:{value:1},mekar:{value:mekar},tinta:{value:tinta},ao:{value:def.ao??.9},aoW:{value:new T.Color(def.gelap?'#0b0c14':'#5d463c')},ink:{value:new T.Color(def.dakwat||'#2b2a28')},Lv:{value:V(0,1,0)},bx:{value:new T.Vector4()}};
 const UA={tN:U.tN,tD:U.tD,iP:{value:new T.Matrix4()},pP:{value:new T.Matrix4()},R:{value:.5},res:U.res},mA=sk(FA,UA),UT={t:{value:null},amb:{value:def.ambang??(def.gelap?.7:1.05)}},mT=sk(FT,UT),UK={t:{value:null},arah:{value:new T.Vector2()}},mK=sk(FK,UK),mF=sk(FS,U);
 const qS=new T.Scene(),qC=new T.OrthographicCamera(-1,1,1,-1,0,1),qM=new T.Mesh(new T.PlaneGeometry(2,2),mF);qM.frustumCulled=false;qS.add(qM);const laju=(m,ke)=>{qM.material=m;R.setRenderTarget(ke);R.render(qS,qC)};
 const diam=matchMedia('(prefers-reduced-motion: reduce)').matches;

 const k={T,S,C,t:0,v:0,kasar:0,mt,bunyi,laju:1};let iP=0,iL=0,P=null,L=null,a=null,siap={},W=1,H=1,rb={left:0,top:0,width:1,height:1};
 const kunci=(p,l)=>p+'.'+l,semua=def.pelajaran.flatMap((p,i)=>p.langkah.map((l,j)=>(l.soal||l.tampal||l.tugas)?kunci(i,j):0)).filter(Boolean);
 function simpan(){try{const s=JSON.parse(localStorage.getItem('sains-3d')||'{}');s[def.id]=Math.max(s[def.id]||0,Object.keys(siap).filter(x=>siap[x]).length/semua.length);localStorage.setItem('sains-3d',JSON.stringify(s))}catch(e){}}
 function tamat(){const q=kunci(iP,iL);if(siap[q])return;siap[q]=1;simpan();daftar();titik()}

 /* senarai pelajaran */
 const nav=$('.daftar');
 function daftar(){const pil=['halaman','buku','lembar'].includes(def.tema);const isi=def.pelajaran.map((p,i)=>{const n=p.langkah.map((l,j)=>kunci(i,j)).filter(q=>semua.includes(q)),ok=n.length&&n.every(q=>siap[q]);return `<button type="button" data-i="${i}" ${i===iP?'aria-current="true"':''} class="${ok?'ok':''}"><i>${ok?'✓':i+1}</i><span>${p.nama}<small>${p.pendek||''}</small></span></button>`}).join('');
  nav.innerHTML=pil?`<details><summary>Pelajaran ${iP+1} · ${def.standard}</summary><div>${isi}</div></details>`:isi;nav.querySelectorAll('button').forEach(b=>b.onclick=()=>{bunyi.helai();buka(+b.dataset.i,0)})}
 const dot=$('.dot');function titik(){dot.innerHTML=P.langkah.map((l,j)=>`<button type="button" aria-label="Langkah ${j+1}" ${j===iL?'aria-current="true"':''} class="${siap[kunci(iP,j)]?'ok':''}"></button>`).join('');[...dot.children].forEach((b,j)=>b.onclick=()=>{bunyi.klik();buka(iP,j)})}

 /* peluncur */
 let gs=null;const kend=$('.kendali');
 function peluncur(){const g=gs=L.geser===null?null:L.geser||P.geser;kend.innerHTML='';bebas.querySelector('.langit')?.remove();const pl=L.pilih===null?null:L.pilih||P.pilih,ak=L.aksi||(L.soal||L.tampal?null:P.aksi);const tam=()=>{if(pl){const d=el('div','pil2',`<span>${pl.label}</span><div role="group" aria-label="${pl.label}">${pl.opsi.map(q=>`<button type="button" data-v="${q[0]}">${q[1]}</button>`).join('')}</div>`);const s=()=>d.querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',a[pl.kunci]===pl.opsi[i][0]));d.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{a[pl.kunci]=pl.opsi[i][0];bunyi.klik();s();pl.ubah?.(a,k)});s();kend.append(d)}if(ak){const d=el('div','aksi');ak.forEach(q=>{const b=el('button','',q.t);b.type='button';b.onclick=()=>q.buat(a,k);d.append(b)});kend.append(d)}};if(!g){tam();kend.append(el('div','baca'));return}
  if(g.jenis==='matahari'){const d=el('div','langit',`<svg viewBox="0 0 100 20" preserveAspectRatio="none"><path d="M2 19Q50 -14 98 19" fill="none" vector-effect="non-scaling-stroke"/></svg><div class="suria" role="slider" tabindex="0" aria-label="${g.label}" aria-valuemin="0" aria-valuemax="100"><svg viewBox="-50 -50 100 100">${[...Array(12)].map((_,i)=>`<path d="M0 -34L0 -46" transform="rotate(${i*30})"/>`).join('')}<circle r="28"/></svg></div>`);bebas.append(d);const s=$('.suria',d);
   const seret=e=>{const r=d.getBoundingClientRect();atur((e.clientX-r.left)/r.width)};s.onpointerdown=e=>{s.setPointerCapture(e.pointerId);s.onpointermove=seret;bunyi.klik()};s.onpointerup=s.onpointercancel=()=>s.onpointermove=null;s.onkeydown=e=>{const z={ArrowLeft:-.05,ArrowRight:.05}[e.key];if(z){e.preventDefault();e.stopPropagation();atur(k.kasar+z)}};
   g._=v=>{s.style.left=v*100+'%';s.style.top=(1-4*v*(1-v))*100+'%';s.setAttribute('aria-valuenow',Math.round(v*100))};
  }
  const bk=el('div','gs');if(g.jenis!=='matahari'){bk.innerHTML=`<div class="gl"><span>${g.label}</span><b></b></div><input type="range" min="0" max="1000" aria-label="${g.label}">${g.tanda?`<div class="gt">${g.tanda.map(q=>`<button type="button" style="left:${q[0]*100}%">${q[1]}</button>`).join('')}</div>`:''}`;const i=$('input',bk);i.oninput=()=>atur(i.value/1000,true);bk.querySelectorAll('.gt button').forEach((b,n)=>b.onclick=()=>{bunyi.klik();luncur(g.tanda[n][0])});g._=v=>{if(document.activeElement!==i||Math.abs(i.value/1000-v)>.002)i.value=v*1000;i.style.setProperty('--v',v*100+'%');$('b',bk).textContent=g.papar?g.papar(v,k):'';bk.querySelectorAll('.gt button').forEach((b,n)=>{const d=g.tanda.map(q=>Math.abs(q[0]-v));b.classList.toggle('on',d.indexOf(Math.min(...d))===n)})}}
  kend.append(bk);tam();kend.append(el('div','baca'));g._(k.kasar)}
 let tuju=null;const luncur=v=>tuju=v;k.luncur=luncur;
 function atur(v,ta){k.kasar=jepit(v);if(ta)tuju=null;gs?._?.(k.kasar)}k.atur=atur;k.pilih=v=>kend.querySelector(`.pil2 [data-v="${v}"]`)?.click();k.aksi=(i=0)=>kend.querySelectorAll('.aksi button')[i]?.click();

 /* label bergaris */
 let lb=[];
 function label(nama){lbs.innerHTML='';svg.innerHTML='';lb=nama.map(n=>{const d=P.label[n];if(!d)throw new Error('label tiada: '+n);const e=el('button','lb',`<b>${d.t}</b>${d.s?`<small>${d.s}</small>`:''}${d.info?`<em>${d.info}</em>`:''}`);e.type='button';if(d.info)e.onclick=()=>{const b=e.classList.toggle('buka');lb.forEach(q=>q.e!==e&&q.e.classList.remove('buka'));if(b)bunyi.klik()};else e.tabIndex=-1;lbs.append(e);const g=document.createElementNS('http://www.w3.org/2000/svg','g');g.innerHTML='<path/><circle r="3.4"/>';svg.append(g);return{n,d,e,g,x:0,y:0,baru:true}})}
 const tv=new T.Vector3();function tempat(d){const q=typeof d.p==='function'?d.p(a,k):d.p;if(!q)return null;if(q.isObject3D)q.getWorldPosition(tv);else tv.copy(q);return tv}
 function layar(p){p.project(C);return[(p.x*.5+.5)*W-rb.left,(.5-p.y*.5)*H-rb.top]}
 function susun(dt){const f=jepit(Math.min(rb.width/620,rb.height/520),.42,1.15),bw=rb.width,bh=rb.height;const A=[];
  for(const q of lb){const p=tempat(q.d),ada=p&&!(q.d.jika&&!q.d.jika(a,k));q.e.hidden=!ada;q.g.style.display=ada?'':'none';if(!ada)continue;const[x,y]=layar(p);q.ax=x;q.ay=y;q.w=q.e.offsetWidth;q.h=q.e.offsetHeight;q.tx=x+q.d.d[0]*f-(q.d.d[0]<0?q.w:0);q.ty=y+q.d.d[1]*f-q.h/2;q.tx=jepit(q.tx,4,Math.max(4,bw-q.w-4));q.ty=jepit(q.ty,4,Math.max(4,bh-q.h-4));A.push(q)}
  for(let z=0;z<5;z++)for(let i=0;i<A.length;i++)for(let j=i+1;j<A.length;j++){const p=A[i],q=A[j],ox=Math.min(p.tx+p.w,q.tx+q.w)-Math.max(p.tx,q.tx),oy=Math.min(p.ty+p.h,q.ty+q.h)-Math.max(p.ty,q.ty)+5;if(ox>0&&oy>0){const s=p.ty+p.h/2<q.ty+q.h/2?1:-1;p.ty=jepit(p.ty-s*oy/2,4,bh-p.h-4);q.ty=jepit(q.ty+s*oy/2,4,bh-q.h-4)}}
  for(const q of A){const l=q.baru?1:1-Math.exp(-dt*12);q.x+=(q.tx-q.x)*l;q.y+=(q.ty-q.y)*l;q.baru=false;q.e.style.transform=`translate(${q.x.toFixed(1)}px,${q.y.toFixed(1)}px)`;const kx=q.ax<q.x?q.x-3:q.ax>q.x+q.w?q.x+q.w+3:q.x+q.w/2,ky=kx===q.x+q.w/2?(q.ay<q.y?q.y-2:q.y+q.h+2):q.y+Math.min(q.h/2,13);q.g.firstChild.setAttribute('d',`M${q.ax.toFixed(1)} ${q.ay.toFixed(1)}L${kx.toFixed(1)} ${ky.toFixed(1)}`);q.g.lastChild.setAttribute('cx',q.ax);q.g.lastChild.setAttribute('cy',q.ay)}
  for(const c of cc){const p=tempat(c.d);if(!p)continue;const[x,y]=layar(p);c.e.style.transform=`translate(${x}px,${y}px)`;c.x=x;c.y=y}}

 /* tampal label pada gambar */
 let cc=[];
 function tampal(){cc=[];const box=$('.semak');if(!L.tampal)return;const R=acak(iP*31+iL*7+11),nm=[...L.tampal].map(n=>[R(),n]).sort((x,y)=>x[0]-y[0]).map(x=>x[1]);box.innerHTML=`<div class="kep">${nm.map(n=>`<button type="button" data-n="${n}">${P.label[n].t}</button>`).join('')}</div><p class="maklum" role="status"></p>`;const msg=$('.maklum',box);let pil=null;
  L.tampal.forEach(n=>{const e=el('button','cincin');e.type='button';e.setAttribute('aria-label','Tempat label');lbs.append(e);const c={n,d:P.label[n],e,x:0,y:0};cc.push(c);e.onclick=()=>pil&&letak(pil,c)});
  const letak=k.letak=(b,c)=>{const n=b.dataset.n;b.classList.remove('pil');pil=null;if(c.n===n){c.e.className='cincin isi';c.e.innerHTML=`<span>${P.label[n].t}</span>`;c.ok=1;b.remove();bunyi.betul();msg.textContent=P.label[n].info?.replace(/<[^>]+>/g,'')||'Betul.';if(cc.every(q=>q.ok)){msg.textContent=L.siap||'Semua label di tempatnya.';tamat()}}else{bunyi.salah();c.e.classList.add('goyang');setTimeout(()=>c.e.classList.remove('goyang'),400);msg.textContent=`Belum tepat. ${P.label[c.n].bantu||'Cuba bulatan lain.'}`}};
  box.querySelectorAll('.kep button').forEach(b=>{let s=null;b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);s=[e.clientX,e.clientY,0]};b.onpointermove=e=>{if(!s)return;const x=e.clientX-s[0],y=e.clientY-s[1];if(Math.hypot(x,y)>6)s[2]=1;if(s[2]){b.style.transform=`translate(${x}px,${y}px)`;b.classList.add('seret')}};b.onpointerup=e=>{if(!s)return;const g=s[2];s=null;b.style.transform='';b.classList.remove('seret');if(g){const X=e.clientX-rb.left,Y=e.clientY-rb.top,c=cc.filter(q=>!q.ok).map(q=>[Math.hypot(q.x-X,q.y-Y),q]).sort((p,q)=>p[0]-q[0])[0];if(c&&c[0]<56)letak(b,c[1])}else{const sama=pil===b;box.querySelectorAll('.pil').forEach(q=>q.classList.remove('pil'));pil=sama?null:b;if(pil){b.classList.add('pil');bunyi.klik();msg.textContent='Sekarang tekan bulatannya pada gambar.'}}};b.onpointercancel=()=>{s=null;b.style.transform='';b.classList.remove('seret')};b.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();pil=b;b.classList.add('pil')}}})}

 /* soalan */
 function semak(){const box=$('.semak');if(!L.soal)return;box.innerHTML=L.soal.map((s,i)=>`<fieldset data-i="${i}"><legend>${s.q}</legend><div>${s.p.map((p,j)=>`<button type="button" data-j="${j}">${p}</button>`).join('')}</div><p class="maklum" role="status"></p></fieldset>`).join('');let ok=0;
  box.querySelectorAll('fieldset').forEach((f,i)=>{const s=L.soal[i];f.querySelectorAll('button').forEach(b=>b.onclick=()=>{if(f.dataset.ok)return;const j=+b.dataset.j,m=$('.maklum',f);if(j===s.b){f.dataset.ok=1;b.className='ya';m.textContent='Betul. '+(s.ya||'');bunyi.betul();if(++ok===L.soal.length)tamat()}else{b.className='bukan';b.disabled=true;m.textContent=s.tidak||'Belum tepat. Lihat gambar sekali lagi.';bunyi.salah()}})})}

 /* tugasan bertanda */
 let tg=[];const bT=$('.tugas');function tugas(){tg=(L.tugas||[]).map(t=>({...t,ok:0}));bT.innerHTML=tg.length?`<ul>${tg.map(t=>`<li><i></i><span>${t.t}</span></li>`).join('')}</ul>`:''}
 function cekTugas(){tg.forEach((t,i)=>{if(!t.ok&&(!i||tg[i-1].ok)&&t.siap(a,k)){t.ok=1;const l=bT.querySelectorAll('li')[i];l.className='ok';if(t.kata)$('span',l).innerHTML=t.t+`<small>${t.kata}</small>`;bunyi.betul();if(tg.every(q=>q.ok))tamat()}})}

 /* buka langkah */
 const kotakL=new Map();
 function buka(p,l){const tukar=p!==iP||!P;iP=p;iL=l;P=def.pelajaran[p];L=P.langkah[l];if(tukar){kotakL.forEach(q=>q.g.visible=false);if(!kotakL.has(p)){const g=new T.Group();S.add(g);k.sentuhan=[];const o=P.bina(g,k)||{};o.sentuhan=k.sentuhan;kotakL.set(p,{g,o})}const q=kotakL.get(p);q.g.visible=true;a=q.o;baru=true;oy=op=0;const g=P.geser;k.kasar=k.v=P.awal??0;tuju=null}
  {const b=P.bayang??def.bayang;bd.visible=b!==undefined&&b!==null;if(bd.visible)bd.position.set(0,0,b)}
  document.body.dataset.pelajaran=p;if(def.pandang)document.body.style.setProperty('--pandang',def.pandang[p%def.pandang.length]);a.langkah?.(l,k);if(L.awal!==undefined)luncur(L.awal);bk={...{w:8,h:8,p:[0,0,0],sudut:12,putar:0},...P.kamera,...L.kamera};
  $('.atasan').innerHTML=L.atas||P.nama;$('h1').textContent=L.tajuk;$('.teks').innerHTML=(L.teks||[]).map(t=>`<p>${t}</p>`).join('')+(L.ajak?`<p class="ajak">${L.ajak}</p>`:'');$('.kecil').textContent=L.nota||P.nota||'';$('.semak').innerHTML='';
  peluncur();label(L.tampal?[]:L.label||[]);tugas();tampal();semak();daftar();titik();panel.scrollTop=0;panel.classList.remove('masuk');void panel.offsetWidth;panel.classList.add('masuk');document.title=L.tajuk+' | '+def.tajuk;
  const akhir=l===P.langkah.length-1,habis=akhir&&p===def.pelajaran.length-1;$('.bk').disabled=!p&&!l;$('.bk').textContent=l||!p?'‹ Kembali':'‹ Pelajaran '+p;$('.nx').textContent=habis?'Selesai ›':akhir?`Pelajaran ${p+2} ›`:'Seterusnya ›';ukur()}
 $('.nx').onclick=()=>{bunyi.helai();if(iL<P.langkah.length-1)buka(iP,iL+1);else if(iP<def.pelajaran.length-1)buka(iP+1,0);else location.href='../'};
 $('.bk').onclick=()=>{bunyi.helai();if(iL)buka(iP,iL-1);else if(iP)buka(iP-1,def.pelajaran[iP-1].langkah.length-1)};
 addEventListener('keydown',e=>{if(e.target.matches?.('input,.suria'))return;if(e.key==='ArrowRight')$('.nx').click();if(e.key==='ArrowLeft'&&!$('.bk').disabled)$('.bk').click()});

 /* kamera: seret untuk memusing sedikit, dunia sentiasa muat dalam ruang bebas */
 let bk={},baru=true,cs=null,oy=0,op=0,ty=0,tp=0,zum=1;
 function kamera(dt){const A=C.aspect=W/H,tn=2*Math.tan(C.fov*Math.PI/360),d=Math.max(bk.h*H/rb.height,bk.w*H/rb.width)/tn/zum;const n={d,s:bk.sudut,q:bk.putar,x:bk.p[0],y:bk.p[1],z:bk.p[2]};if(!cs||baru){cs=n;baru=false}const l=1-Math.exp(-dt*(diam?30:4.5));for(const i in n)cs[i]+=(n[i]-cs[i])*l;oy+=(ty-oy)*(1-Math.exp(-dt*9));op+=(tp-op)*(1-Math.exp(-dt*9));const e=jepit(cs.s+op,-4,88)*Math.PI/180,q=(cs.q+oy)*Math.PI/180;C.position.set(cs.x+Math.sin(q)*Math.cos(e)*cs.d,cs.y+Math.sin(e)*cs.d,cs.z+Math.cos(q)*Math.cos(e)*cs.d);C.lookAt(cs.x,cs.y,cs.z);C.near=Math.max(.5,cs.d-22);C.far=cs.d+45;U.near.value=C.near;U.far.value=C.far;
  C.setViewOffset(W,H,W/2-(rb.left+rb.width/2),H/2-(rb.top+rb.height/2),W,H);C.updateMatrixWorld()}
 function ukur(){const r=bebas.getBoundingClientRect();rb={left:r.left,top:r.top,width:Math.max(60,r.width),height:Math.max(60,r.height)};if(def.tema!=='kaca')U.bx.value.set(rb.left<30?-99:rb.left,rb.top<70&&innerWidth>820?rb.top-30:rb.top-10,r.right>innerWidth-30?innerWidth+99:r.right,r.bottom)}
 /* peranti perlahan: jika bingkai lazim melebihi 30 ms, kecilkan resolusi berperingkat; jika lancar semula, naikkan (paling banyak 4 kali) */
 let skala=1,tj=0,lancar=0,naik=0;const bk_=[];function jimat(ms){const d=ms-tj;tj=ms;if(d>0&&d<400)bk_.push(d);if(bk_.length<50)return;const t=bk_.sort((a,b)=>a-b)[25];bk_.length=0;if(t>30){lancar=0;if(skala>.5){skala=Math.max(.5,skala*.8);saiz()}}else if(skala<1&&t<19&&++lancar>4&&naik<4){lancar=0;naik++;skala=Math.min(1,skala*1.25);saiz()}}
 function saiz(){W=innerWidth;H=innerHeight;const D=def.piksel?1/def.piksel:Math.min(devicePixelRatio||1,2,Math.sqrt(2.1e6/(W*H)))*skala;R.setPixelRatio(D);R.setSize(W,H,false);const w=cv.width,h=cv.height;for(const r of[rC,rN])r.setSize(w,h);rA.setSize(w>>1,h>>1);rB.forEach((r,i)=>r.setSize(Math.max(2,w>>(i<2?2:4)),Math.max(2,h>>(i<2?2:4))));U.res.value.set(w,h);U.dpr.value=D;ukur();baru=true}
 addEventListener('resize',saiz);new ResizeObserver(ukur).observe(bebas);

 /* sentuhan pada gambar */
 const ray=new T.Raycaster();ray.layers.enable(1);const v2=new T.Vector2(),sat=new T.Plane(),ph=new T.Vector3();let peg=null,putar=null;
 k.sentuh=(o,h)=>k.sentuhan.push({o,...h});
 const arah=e=>{v2.set(e.clientX/W*2-1,1-e.clientY/H*2);ray.setFromCamera(v2,C)};
 function cari(e){arah(e);const s=a.sentuhan.filter(q=>q.o.visible&&(!q.jika||q.jika(a,k)));const h=ray.intersectObjects(s.map(q=>q.o),true)[0];if(!h)return null;let o=h.object;while(o){const q=s.find(z=>z.o===o);if(q)return{q,p:h.point};o=o.parent}return null}
 cv.addEventListener('pointerdown',e=>{const c=cari(e);cv.setPointerCapture(e.pointerId);if(c){peg=c;sat.setFromNormalAndCoplanarPoint(C.getWorldDirection(new T.Vector3()).negate(),c.p);c.q.tekan?.(c.p,a,k)}else putar=[e.clientX,e.clientY]});
 cv.addEventListener('pointermove',e=>{if(peg){if(peg.q.tarik){arah(e);if(ray.ray.intersectPlane(sat,ph))peg.q.tarik(ph,a,k)}}else if(putar){ty=jepit(ty-(e.clientX-putar[0])*.35,-(def.pusing||70),def.pusing||70);tp=jepit(tp+(e.clientY-putar[1])*.2,-14,40);putar=[e.clientX,e.clientY]}else if(e.pointerType==='mouse')cv.style.cursor=cari(e)?'pointer':'grab'});
 for(const n of['pointerup','pointercancel'])cv.addEventListener(n,()=>{peg?.q.lepas?.(a,k);peg=putar=null});
 cv.addEventListener('wheel',e=>{e.preventDefault();zum=jepit(zum*Math.exp(-e.deltaY*.001),.8,2.4)},{passive:false});

 function kabur(a,b,s){UK.t.value=a.texture;UK.arah.value.set(s/a.width,0);laju(mK,b);UK.t.value=b.texture;UK.arah.value.set(0,s/a.height);laju(mK,a)}
 function lukis(){U.Lv.value.copy(mt.position).sub(mt.target.position).normalize().transformDirection(C.matrixWorldInverse);
  R.shadowMap.autoUpdate=true;R.setRenderTarget(rC);R.render(S,C);R.shadowMap.autoUpdate=false;C.layers.disable(1);S.overrideMaterial=mN;R.setRenderTarget(rN);R.render(S,C);S.overrideMaterial=null;C.layers.enable(1);
  if(U.ao.value>0){UA.iP.value.copy(C.projectionMatrixInverse);UA.pP.value.copy(C.projectionMatrix);UA.R.value=(cs?.d||20)*.034;laju(mA,rA)}
  if(mekar>0){UT.t.value=rC.texture;laju(mT,rB[0]);kabur(rB[0],rB[1],1.3);UK.t.value=rB[0].texture;UK.arah.value.set(0,0);laju(mK,rB[2]);kabur(rB[2],rB[3],1.4)}
  laju(mF,null)}
 let tl=0,ub=0;
 function langkah(dt){k.t+=dt;if(tuju!==null){const d=tuju-k.kasar;if(Math.abs(d)<.004){atur(tuju);tuju=null}else atur(k.kasar+d*Math.min(1,dt*4))}k.v+=(k.kasar-k.v)*(1-Math.exp(-dt*8));a.tik?.(dt,k);cekTugas()}
 function gelung(ms){requestAnimationFrame(gelung);if(document.hidden)return;jimat(ms);const dt=Math.min(.05,(ms-tl)/1000||.016);tl=ms;langkah(dt);kamera(dt);lukis();susun(dt);ub+=dt;if(ub>.12){ub=0;const b=kend.querySelector('.baca'),f=L.baca||P.baca;if(b)b.innerHTML=f?f(a,k).map(q=>`<div><span>${q[0]}</span><b>${q[1]}</b></div>`).join(''):'';gs?._?.(k.kasar)}}
 let m=location.hash.match(/^#(\d+)(?:\.(\d+))?/);buka(m?jepit(m[1]-1,0,def.pelajaran.length-1):0,m&&m[2]?+m[2]-1:0);saiz();document.fonts?.ready.then(ukur);requestAnimationFrame(gelung);document.body.classList.add('sedia');

 /* ujian: menyelesaikan langkah semasa melalui peraturan sebenar */
 const tidur=ms=>new Promise(r=>setTimeout(r,ms));
 window.__buku={k,def,buka,get a(){return a},get ok(){return !semua.includes(kunci(iP,iL))||!!siap[kunci(iP,iL)]},get di(){return[iP,iL]},
  async auto(){for(const t of tg){if(t.ok)continue;for(const u of[].concat(t.uji)){if(typeof u==='number'){atur(u,true);await tidur(t.tunggu||500)}else{u(a,k);await tidur(t.tunggu||700)}}for(let i=0;i<20&&!t.ok;i++)await tidur(120)}
   if(L.tampal)for(const c of cc)k.letak($(`.kep [data-n="${c.n}"]`),c);if(L.soal)L.soal.forEach((s,i)=>$(`fieldset[data-i="${i}"] [data-j="${s.b}"]`).click());await tidur(60);return this.ok}};
 return k}

export{studio as kubahStudio};

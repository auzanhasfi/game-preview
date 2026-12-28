/* Tekstur prosedur (kanvas) dan pentas luas yang pudar ke ufuk. */
import {T,cat,acak,bentuk} from './buku.js';
const simpan={};const N=512;
function buat(id,f,n=N){if(simpan[id])return simpan[id];const c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d');f(x,n,acak(id.length*977+13));const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return simpan[id]=t}
const bintik=(x,n,R,b,a,w)=>{for(let i=0;i<b;i++){x.fillStyle=`rgba(${w||(R()<.5?'0,0,0':'255,255,255')},${R()*a})`;const s=1+R()*2.4;x.fillRect(R()*n,R()*n,s,s)}};
const tompok=(x,n,R,b,a,w)=>{for(let i=0;i<b;i++){const r=20+R()*90,X=R()*n,Y=R()*n;for(const dx of[-n,0,n])for(const dy of[-n,0,n]){if(X+dx<-r||X+dx>n+r||Y+dy<-r||Y+dy>n+r)continue;const g=x.createRadialGradient(X+dx,Y+dy,0,X+dx,Y+dy,r);g.addColorStop(0,`rgba(${w||(i%2?'0,0,0':'255,255,255')},${a})`);g.addColorStop(1,`rgba(${w||(i%2?'0,0,0':'255,255,255')},0)`);x.fillStyle=g;x.fillRect(X+dx-r,Y+dy-r,r*2,r*2)}}};
export const tx={
 aspal:()=>buat('aspal',(x,n,R)=>{x.fillStyle='#8a8d95';x.fillRect(0,0,n,n);tompok(x,n,R,30,.07);bintik(x,n,R,16000,.3)}),
 konkrit:()=>buat('konkrit',(x,n,R)=>{x.fillStyle='#d8d9dc';x.fillRect(0,0,n,n);tompok(x,n,R,40,.06);bintik(x,n,R,9000,.12);x.strokeStyle='rgba(60,64,72,.5)';x.lineWidth=2.5;x.strokeRect(0,0,n,n);x.strokeRect(0,0,n/2,n);x.strokeRect(0,0,n,n/2)}),
 kayu:()=>buat('kayu',(x,n,R)=>{const p=4,h=n/p;for(let i=0;i<p;i++){const s=205+R()*40;x.fillStyle=`rgb(${s},${s*.94|0},${s*.88|0})`;x.fillRect(0,i*h,n,h);for(let j=0;j<46;j++){const y=i*h+R()*h,a=2+R()*5,f=R()*6;x.strokeStyle=`rgba(70,38,16,${.05+R()*.16})`;x.lineWidth=.6+R()*1.6;x.beginPath();for(let q=0;q<=n;q+=16)x.lineTo(q,Math.min(i*h+h-1,Math.max(i*h+1,y+Math.sin(q/n*6.283*(1+(j%2))+f)*a)));x.stroke()}x.fillStyle='rgba(40,20,8,.55)';x.fillRect(0,i*h,n,2.5);const g=(i*.37%1)*n;x.fillRect(g,i*h,2.5,h)}}),
 urat:()=>buat('urat',(x,n,R)=>{x.fillStyle='#e8e0d4';x.fillRect(0,0,n,n);for(let j=0;j<150;j++){const y=R()*n,a=2+R()*7,f=R()*6;x.strokeStyle=`rgba(80,44,18,${.05+R()*.17})`;x.lineWidth=.7+R()*2;x.beginPath();for(let q=0;q<=n;q+=16)x.lineTo(q,y+Math.sin(q/n*6.283+f)*a);x.stroke()}}),
 rumput:()=>buat('rumput',(x,n,R)=>{x.fillStyle='#c9d8b0';x.fillRect(0,0,n,n);tompok(x,n,R,40,.1);for(let i=0;i<9000;i++){const X=R()*n,Y=R()*n,l=4+R()*9;x.strokeStyle=R()<.5?`rgba(40,70,20,${.12+R()*.2})`:`rgba(240,255,190,${.1+R()*.2})`;x.lineWidth=1.2;x.beginPath();x.moveTo(X,Y);x.lineTo(X+(R()-.5)*4,Y-l);x.stroke()}}),
 batu:()=>buat('batu',(x,n,R)=>{x.fillStyle='#5c5a62';x.fillRect(0,0,n,n);const h=n/6;for(let i=0;i<6;i++){let q=-(i%2)*48;while(q<n){const w=70+R()*50,s=165+R()*60|0;x.fillStyle=`rgb(${s},${s-2},${s+4})`;x.beginPath();x.roundRect(q+3,i*h+3,w-6,h-6,9);x.fill();q+=w}}tompok(x,n,R,36,.12);bintik(x,n,R,9000,.16)}),
 kain:()=>buat('kain',(x,n,R)=>{x.fillStyle='#e6e4de';x.fillRect(0,0,n,n);for(let i=0;i<n;i+=4){x.fillStyle=`rgba(0,0,0,${.03+R()*.07})`;x.fillRect(i,0,2,n);x.fillStyle=`rgba(255,255,255,${.05+R()*.1})`;x.fillRect(0,i,n,2)}bintik(x,n,R,5000,.08)}),
 pasir:()=>buat('pasir',(x,n,R)=>{x.fillStyle='#e9e2d2';x.fillRect(0,0,n,n);tompok(x,n,R,40,.07);bintik(x,n,R,22000,.18)}),
 kertas:()=>buat('kertas',(x,n,R)=>{x.fillStyle='#f6efdf';x.fillRect(0,0,n,n);tompok(x,n,R,30,.03,'120,80,30');for(let i=0;i<900;i++){x.strokeStyle=`rgba(${R()<.5?'120,90,50':'255,255,255'},${.05+R()*.16})`;x.lineWidth=.7;const X=R()*n,Y=R()*n,a=R()*6.3;x.beginPath();x.moveTo(X,Y);x.quadraticCurveTo(X+Math.cos(a)*9,Y+Math.sin(a)*9,X+Math.cos(a+.6)*18,Y+Math.sin(a+.6)*18);x.stroke()}}),
 radial:()=>buat('radial',(x,n)=>{const g=x.createRadialGradient(n/2,n/2,0,n/2,n/2,n/2);g.addColorStop(0,'#fff');g.addColorStop(.45,'#fff');g.addColorStop(.78,'#555');g.addColorStop(1,'#000');x.fillStyle=g;x.fillRect(0,0,n,n)}),
};
/* salinan tekstur dengan ulangan sendiri */
export const ulang=(j,a,b=a)=>{const t=tx[j]().clone();t.repeat.set(a,b);t.needsUpdate=true;return t};
export const bahan=(j,w,a=1,b=a,o={})=>new T.MeshStandardMaterial({color:w,map:ulang(j,a,b),roughness:.82,metalness:0,...o});
/* lantai luas berbentuk bulat, pudar ke latar di pinggir */
export function pentasLuas(g,o={}){const r=o.r||26,m=new T.MeshStandardMaterial({color:o.warna||'#59606e',map:ulang(o.jenis||'aspal',(o.ulang||r/3)),alphaMap:tx.radial(),transparent:true,roughness:o.kasar??.7,metalness:o.logam??0,envMapIntensity:o.pantul??.7}),q=new T.Mesh(new T.CircleGeometry(r,96),m);q.rotation.x=-Math.PI/2;q.position.set(o.x||0,o.y||0,o.z||0);q.receiveShadow=true;q.renderOrder=-5;q.layers.set(1);g?.add(q);return q}
/* gambar kanvas sebagai tekstur bahan: f(x,w,h) */
export function lukisan(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');f(x,w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}

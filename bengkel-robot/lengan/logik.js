/* Lengan dua pautan dalam satah menegak + putaran tapak. Pergelangan sentiasa menunduk (alat tegak sepanjang ALAT). */
export const L1=2.2,L2=2,TAPAK=1.1,ALAT=.75,rad=d=>d*Math.PI/180,dar=r=>r*180/Math.PI;
export const HAD={y:[-90,90],a:[0,150],b:[-150,0]};
/* a = sudut bahu dari ufuk, b = sudut siku relatif */
export function fk(a,b){a=rad(a);b=rad(b);const s=[L1*Math.cos(a),TAPAK+L1*Math.sin(a)],p=[s[0]+L2*Math.cos(a+b),s[1]+L2*Math.sin(a+b)];return{siku:s,perg:p,hujung:[p[0],p[1]-ALAT]}}
export function ik(r,h,atas=true){const x=r,y=h+ALAT-TAPAK,D=(x*x+y*y-L1*L1-L2*L2)/(2*L1*L2);if(D<-1||D>1)return null;const b=(atas?-1:1)*Math.acos(D),a=Math.atan2(y,x)-Math.atan2(L2*Math.sin(b),L1+L2*Math.cos(b));return{a:dar(a),b:dar(b),D}}
const dalam=(x,y,k,m)=>x>k[0]-m&&x<k[1]+m&&y>k[2]-m&&y<k[3]+m;
/* halangan: [rMin,rMax,hMin,hMax] dalam satah lengan; pulang true jika mana-mana bahagian lengan kena */
export function langgar(a,b,hal,bawa){const f=fk(a,b),t=[[[0,TAPAK],f.siku],[f.siku,f.perg],[f.perg,f.hujung]];if(f.hujung[1]<-.02||f.siku[1]<.2)return true;for(const[p,q]of t)for(let i=0;i<=14;i++){const u=i/14,x=p[0]+(q[0]-p[0])*u,y=p[1]+(q[1]-p[1])*u;for(const k of hal)if(dalam(x,y,k,.1))return true}if(bawa)for(const k of hal)if(dalam(f.hujung[0],f.hujung[1]-.15,k,.2))return true;return false}
/* gerak lurus dalam ruang sendi */
export function bebas(p,q,hal,bawa){const n=Math.max(2,Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1])/2));for(let i=0;i<=n;i++){const u=i/n;if(langgar(p[0]+(q[0]-p[0])*u,p[1]+(q[1]-p[1])*u,hal,bawa))return false}return true}
export const panjang=l=>l.slice(1).reduce((s,p,i)=>s+Math.hypot(p[0]-l[i][0],p[1]-l[i][1]),0);
export function rawak(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
/* RRT dalam ruang sendi */
export function rrt(mula,tuju,hal,{langkah=10,pincang=.1,maks=600,benih=1,licin=false}){const R=rawak(benih),N=[{p:mula,i:-1}];let siap=-1;
 for(let k=0;k<maks&&siap<0;k++){const s=R()<pincang?tuju:[HAD.a[0]+R()*(HAD.a[1]-HAD.a[0]),HAD.b[0]+R()*(HAD.b[1]-HAD.b[0])];let bi=0,bd=1e9;N.forEach((n,i)=>{const d=Math.hypot(n.p[0]-s[0],n.p[1]-s[1]);if(d<bd){bd=d;bi=i}});if(bd<1e-6)continue;const u=Math.min(1,langkah/bd),b=N[bi].p,q=[b[0]+(s[0]-b[0])*u,b[1]+(s[1]-b[1])*u];if(!bebas(b,q,hal,true))continue;N.push({p:q,i:bi});if(Math.hypot(q[0]-tuju[0],q[1]-tuju[1])<=langkah&&bebas(q,tuju,hal,true)){N.push({p:tuju,i:N.length-1});siap=N.length-1}}
 if(siap<0)return{pokok:N,laluan:null};let l=[],i=siap;while(i>=0){l.unshift(N[i].p);i=N[i].i}
 if(licin)for(let k=0;k<200&&l.length>2;k++){const i=Math.floor(R()*(l.length-2)),j=i+2+Math.floor(R()*(l.length-i-2));if(bebas(l[i],l[j],hal,true))l=[...l.slice(0,i+1),...l.slice(j)]}
 return{pokok:N,laluan:l}}
/* kotak kuning = objek, hijau = tempat letak: {y: sudut tapak, r, h} */
export const TAHAP=[
 {aras:'s',mod:'gelongsor',ambil:{y:40,r:2.6,h:.2},letak:{y:-45,r:2.2,h:.2},hal:[],mula:[0,90,-90]},
 {aras:'s',mod:'rakam',had:6,par:4,ambil:{y:-30,r:3,h:.2},letak:{y:60,r:2.4,h:.8},alas:.6,hal:[],mula:[0,90,-90],jawab:[['ambil',.9],['ambil',0,1],['ambil',1.2],['letak',.9],['letak',0,0]]},
 {aras:'s',mod:'rakam',had:7,par:5,ambil:{y:-40,r:2.6,h:.2},letak:{y:40,r:2.6,h:.2},tembok:{y:0,h:1.5},hal:[],mula:[-75,90,-90],jawab:[['ambil',1.6],['ambil',0,1],['ambil',2],['letak',2],['letak',0,0]]},
 {aras:'u',mod:'ik',ambil:{y:0,r:2.2,h:.2},letak:{y:0,r:3.3,h:.8},alas:.6,hal:[],mula:[0,90,-90]},
 {aras:'u',mod:'cspace',ambil:{y:0,r:1.5,h:.2},letak:{y:0,r:3.3,h:.2},hal:[[2.15,2.65,0,1.35]],mula:[0,90,-90]},
 {aras:'u',mod:'rrt',ambil:{y:0,r:1.5,h:.2},letak:{y:0,r:3.3,h:.2},hal:[[2.15,2.65,0,1.2],[1.6,3.3,3.1,3.5]],mula:[0,90,-90]}];

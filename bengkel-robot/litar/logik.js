/* Penyelesai litar: analisis nod (MNA) dengan LED dan diod linear sekeping, suis, MOSFET dan pin mikropengawal. */
export const VF=2,RD=12;
function gauss(A,b){const n=b.length;for(let i=0;i<n;i++){let p=i;for(let r=i+1;r<n;r++)if(Math.abs(A[r][i])>Math.abs(A[p][i]))p=r;if(Math.abs(A[p][i])<1e-14)return null;[A[i],A[p]]=[A[p],A[i]];[b[i],b[p]]=[b[p],b[i]];for(let r=i+1;r<n;r++){const f=A[r][i]/A[i][i];if(!f)continue;for(let c=i;c<n;c++)A[r][c]-=f*A[i][c];b[r]-=f*b[i]}}
 const x=Array(n);for(let i=n-1;i>=0;i--){let s=b[i];for(let c=i+1;c<n;c++)s-=A[i][c]*x[c];x[i]=s/A[i][i]}return x}
/* kabel: [[pinA,pinB]]  komponen: {id,jenis,...}  pin = 'id.nama' */
export function jaring(komp,kabel){const ibu={},cari=a=>{while(ibu[a]!==a)a=ibu[a]=ibu[ibu[a]];return a};
 for(const k of komp)for(const p of Object.keys(k.pin))ibu[k.id+'.'+p]=k.id+'.'+p;for(const[a,b]of kabel)ibu[cari(a)]=cari(b);return cari}
/* st: {tekan, gelap, atur(bacaPin)->{D1:true}} */
export function selesai(komp,kabel,st={}){
 const cari=jaring(komp,kabel),no={},P=(k,p)=>{const r=cari(k.id+'.'+p);return no[r]??=Object.keys(no).length};
 komp.forEach(k=>Object.keys(k.pin).forEach(p=>P(k,p)));const N=Object.keys(no).length;
 const bat=komp.find(k=>k.jenis==='bateri'),gnd=P(bat,'-');const on={};let V=null,I={},out={};
 for(let it=0;it<40;it++){const vs=[],R=[];
  for(const k of komp){const r=(a,b,o)=>R.push([P(k,a),P(k,b),o,k.id]);
   if(k.jenis==='bateri')vs.push([P(k,'+'),P(k,'-'),k.v,k.id,.05]);
   if(k.jenis==='perintang')r('a','b',k.r);if(k.jenis==='buzzer')r('+','-',220);if(k.jenis==='motor')r('a','b',12);if(k.jenis==='mentol')r('a','b',20);
   if(k.jenis==='butang')r('a','b',st.tekan?.05:1e9);if(k.jenis==='ldr')r('a','b',st.gelap?47e3:1e3);if(k.jenis==='sonar')r('+','-',330);
   if(k.jenis==='led'||k.jenis==='diod'){if(on[k.id])vs.push([P(k,'+'),P(k,'-'),k.jenis==='led'?VF:.7,k.id,RD]);else r('+','-',1e8)}
   if(k.jenis==='mosfet'){r('g','s',1e7);r('d','s',on[k.id]?.1:1e8)}
   if(k.jenis==='mcu'){r('5V','GND',1000);for(const p of Object.keys(k.pin)){if(p==='5V'||p==='GND')continue;if(k.keluar.includes(p)){if(k.hidup)vs.push([P(k,p),P(k,'GND'),out[p]?k.v||5:0,k.id+'.'+p,25])}else r(p,'GND',1e7)}}}
  const M=vs.length,A=Array.from({length:N+M},()=>Array(N+M).fill(0)),b=Array(N+M).fill(0);
  for(const[a,c,o]of R){const g=1/o;A[a][a]+=g;A[c][c]+=g;A[a][c]-=g;A[c][a]-=g}
  for(let i=0;i<N;i++)A[i][i]+=1e-11;
  vs.forEach(([a,c,v,,rs],i)=>{const j=N+i;A[a][j]+=1;A[c][j]-=1;A[j][a]+=1;A[j][c]-=1;A[j][j]-=rs;b[j]=v});
  for(let c=0;c<N+M;c++)A[gnd][c]=0;A[gnd][gnd]=1;b[gnd]=0;
  V=gauss(A,b);if(!V)return{ralat:true};I={};vs.forEach(([,,,id],i)=>I[id]=V[N+i]);R.forEach(([a,c,o,id])=>{if(I[id]===undefined)I[id]=(V[a]-V[c])/o});
  let ubah=false;const vd=(k,a,c)=>V[P(k,a)]-V[P(k,c)];
  for(const k of komp){let s;if(k.jenis==='led'||k.jenis==='diod'){const vf=k.jenis==='led'?VF:.7;s=on[k.id]?I[k.id]>0:vd(k,'+','-')>vf+1e-6}else if(k.jenis==='mosfet')s=vd(k,'g','s')>2;else if(k.jenis==='mcu'){const h=vd(k,'5V','GND');s=h>3&&h<5.6;const w=h>5.6||h<-1;if(s!==!!k.hidup){k.hidup=s;ubah=true}k.rosak=w;const baca=p=>vd(k,p,'GND');const o=s&&st.atur?st.atur(baca):{};for(const p of k.keluar)if(!!o[p]!==!!out[p]){out[p]=!!o[p];ubah=true}continue}else continue;
   if(!!on[k.id]!==s){on[k.id]=s;ubah=true}}
  if(!ubah)break}
 for(const k of komp)if(k.jenis==='led'||k.jenis==='diod'){if(!on[k.id])I[k.id]=0}
 const volt=(id,p)=>{const k=komp.find(q=>q.id===id);return V[P(k,p)]};
 return{V,I,volt,arus:id=>I[id]||0,out,pin:id=>I[id]||0,mcu:komp.find(k=>k.jenis==='mcu'),jumlah:Math.abs(I[bat.id]||0)}}

/* Papan grid 14 x 9. Komponen: x,y = penjuru badan; pin = petak relatif papan. */
const pin=(o)=>o;
const bateri=(x,y,v)=>({id:'BAT',jenis:'bateri',v,x,y,w:2,h:3,pin:pin({'+':[x+2,y],'-':[x+2,y+2]}),nama:'Bateri '+v+' V'});
const led=(id,x,y,balik)=>({id,jenis:'led',x:x+1,y,w:1,h:1,pin:balik?{'-':[x,y],'+':[x+2,y]}:{'+':[x,y],'-':[x+2,y]},nama:'LED'});
const res=(id,x,y,r,pilih)=>({id,jenis:'perintang',r,pilih,x:x+1,y,w:1,h:1,pin:{a:[x,y],b:[x+2,y]},nama:'Perintang'});
const mcu=(x,y,kiri,kanan,keluar)=>{const p={};kiri.forEach((n,i)=>p[n]=[x-1,y+i*2]);kanan.forEach((n,i)=>p[n]=[x+3,y+i*2]);return{id:'MCU',jenis:'mcu',x,y,w:3,h:Math.max(kiri.length,kanan.length)*2-1,pin:p,keluar,nama:'Mikropengawal'}};
const LEDOK=(s,id)=>{const i=s.arus(id)*1000;return i>25?'LED terbakar: arus '+i.toFixed(0)+' mA, hadnya 20 mA.':i>20.5?'Arus LED '+i.toFixed(0)+' mA melebihi had 20 mA.':i<4?(i<.05?'LED tidak menyala. Semak laluan dan kutub + dan −.':'LED malap: arus hanya '+i.toFixed(1)+' mA.'):''};
export const TAHAP=[
 {aras:'s',komp:()=>[bateri(0,3,5),res('R1',6,1,10,[10,220,4700]),led('LED',9,4)],
  semak(s){return LEDOK(s(),'LED')},jawab:{kabel:[['BAT.+','R1.a'],['R1.b','LED.+'],['LED.-','BAT.-']],r:{R1:220}},par:3},
 {aras:'s',komp:()=>[bateri(0,3,3),{id:'L1',jenis:'mentol',x:7,y:1,w:1,h:1,pin:{a:[6,1],b:[8,1]},nama:'Mentol 1'},{id:'L2',jenis:'mentol',x:7,y:6,w:1,h:1,pin:{a:[6,6],b:[8,6]},nama:'Mentol 2'}],
  semak(s){const q=s(),a=Math.abs(q.arus('L1')),b=Math.abs(q.arus('L2'));if(q.jumlah>2)return'Litar pintas! Arus bateri terlalu besar.';if(a<.01||b<.01)return'Ada mentol yang belum menyala.';if(a<.14||b<.14)return'Kedua-dua mentol malap. Dalam litar siri, voltan 3 V terbahagi dua.';return''},jawab:{kabel:[['BAT.+','L1.a'],['BAT.+','L2.a'],['L1.b','L2.b'],['L2.b','BAT.-']]},par:4},
 {aras:'s',komp:()=>[bateri(0,3,5),mcu(6,2,['5V','GND'],['D2','D8'],['D8']),{id:'BTN',jenis:'butang',x:11,y:1,w:1,h:1,pin:{a:[10,1],b:[12,1]},nama:'Butang'},res('R1',9,6,220),led('LED',5,8,true)],
  atur:{input:['D2'],output:['D8'],mula:{i:'D2',b:'<',o:'D8'},jawab:{i:'D2',b:'>',o:'D8'}},turun:'D2',
  semak(s){const a=s({tekan:true}),b=s({tekan:false});if(!a.mcu.hidup)return'Mikropengawal belum hidup. Sambung 5V dan GND ke bateri.';const e=LEDOK(a,'LED');if(e)return'Butang ditekan: '+e;if(b.arus('LED')>.001)return'LED menyala walaupun butang tidak ditekan. Semak atur cara.';return''},
  jawab:{kabel:[['BAT.+','MCU.5V'],['MCU.GND','BAT.-'],['MCU.D8','R1.a'],['R1.b','LED.+'],['LED.-','BAT.-'],['MCU.D2','BTN.a'],['BTN.b','BAT.+']]},par:7},
 {aras:'s',komp:()=>[bateri(0,3,5),mcu(6,2,['5V','GND'],['A0','D8'],['D8']),{id:'LDR',jenis:'ldr',x:4,y:0,w:1,h:1,pin:{a:[3,0],b:[5,0]},nama:'Perintang peka cahaya'},res('R2',10,0,10000),res('R1',9,5,220),led('LED',9,7)],
  atur:{input:['A0'],output:['D8'],ambang:true,mula:{i:'A0',b:'>',o:'D8',t:1},jawab:{i:'A0',b:'<',o:'D8',t:2.5}},cahaya:true,
  semak(s){const a=s({gelap:true}),b=s({gelap:false});if(!a.mcu.hidup)return'Mikropengawal belum hidup. Sambung 5V dan GND ke bateri.';const va=a.volt('MCU','A0')-a.volt('MCU','GND'),vb=b.volt('MCU','A0')-b.volt('MCU','GND');if(Math.abs(va-vb)<.5)return'Voltan A0 hampir sama ketika gelap ('+va.toFixed(1)+' V) dan cerah ('+vb.toFixed(1)+' V). Bina pembahagi voltan dengan LDR dan perintang 10 kΩ.';const e=LEDOK(a,'LED');if(e)return'Waktu gelap: '+e+' Voltan A0 = '+va.toFixed(1)+' V.';if(b.arus('LED')>.001)return'LED menyala pada waktu siang. Voltan A0 waktu cerah = '+vb.toFixed(1)+' V.';return''},
  jawab:{kabel:[['BAT.+','MCU.5V'],['MCU.GND','BAT.-'],['BAT.+','LDR.a'],['LDR.b','MCU.A0'],['MCU.A0','R2.a'],['MCU.D8','R1.a'],['R1.b','LED.+'],['LED.-','BAT.-'],['R2.b','LED.-']]},par:9},
 {aras:'u',komp:()=>[bateri(0,3,5),{id:'SEN',jenis:'sumber',x:5,y:0,w:2,h:1,pin:{'+':[4,0],'-':[4,1],ECHO:[7,0]},nama:'Penderia 5 V'},res('R1',9,2,1000,[1000,10000,33000]),res('R2',9,5,1000,[1000,10000,20000,47000]),{id:'ESP',jenis:'esp',x:5,y:5,w:2,h:3,pin:{IO4:[7,5],GND:[7,7]},nama:'ESP32 (3.3 V)'}],
  semak(s){const q=s();const v=q.volt('ESP','IO4')-q.volt('ESP','GND'),i=Math.abs(q.arus('R1'))*1000;if(q.jumlah>2)return'Litar pintas pada bekalan 5 V.';if(v<.2)return'Pin IO4 tidak menerima isyarat.';if(v>3.6)return'IO4 menerima '+v.toFixed(2)+' V. Pin ESP32 rosak melebihi 3.6 V.';if(v<2.5)return'IO4 hanya '+v.toFixed(2)+' V. Logik TINGGI ESP32 perlu sekurang-kurangnya 2.5 V.';if(i>1)return'Isyarat selamat, tetapi pembahagi membazir '+i.toFixed(1)+' mA. Guna perintang lebih besar (had 1 mA).';return''},
  jawab:{kabel:[['BAT.+','SEN.+'],['SEN.-','BAT.-'],['SEN.ECHO','R1.b'],['R1.a','ESP.IO4'],['ESP.IO4','R2.a'],['R2.b','ESP.GND'],['ESP.GND','BAT.-']],r:{R1:10000,R2:20000}},par:7},
 {aras:'u',komp:()=>[bateri(0,3,5),mcu(5,3,['5V','GND'],['D9'],['D9']),{id:'Q1',jenis:'mosfet',x:10,y:5,w:2,h:1,pin:{g:[9,5],d:[12,4],s:[12,6]},nama:'MOSFET'},{id:'M',jenis:'motor',x:9,y:1,w:2,h:2,pin:{a:[8,1],b:[11,2]},nama:'Motor'},{id:'D',jenis:'diod',x:9,y:0,w:1,h:1,pin:{'-':[8,0],'+':[10,0]},nama:'Diod'}],
  atur:{input:[],output:['D9'],selalu:true},
  semak(s){const q=s();if(!q.mcu.hidup)return'Mikropengawal belum hidup. Sambung 5V dan GND ke bateri.';const ip=Math.abs(q.arus('MCU.D9'))*1000,im=Math.abs(q.arus('M'));if(ip>20)return'Pin D9 dipaksa membekalkan '+ip.toFixed(0)+' mA. Hadnya 20 mA. Guna MOSFET sebagai suis.';if(im<.3)return'Motor belum berpusing. Arusnya '+(im*1000).toFixed(0)+' mA, perlu lebih 300 mA.';if(Math.abs(q.arus('D'))>.01)return'Diod mengalir ketika motor hidup. Pusingkan kutubnya.';
   const m=q.komp.find(k=>k.id==='M'),r=p=>q.cari(p);if(!((r('D.-')===r('M.a')&&r('D.+')===r('M.b'))||(r('D.-')===r('M.b')&&r('D.+')===r('M.a'))))return'Motor berpusing, tetapi diod belum selari dengan motor. Voltan balikan akan merosakkan MOSFET.';return''},
  jawab:{kabel:[['BAT.+','MCU.5V'],['MCU.GND','BAT.-'],['BAT.+','M.a'],['M.b','Q1.d'],['Q1.s','BAT.-'],['MCU.D9','Q1.g'],['D.-','M.a'],['D.+','M.b']]},par:8}];
/* bungkus: kadar tambahan bagi penderia dan ESP */
export function jalan(L,komp,kabel,atur,st={}){
 const k2=komp.flatMap(k=>k.jenis==='sumber'?[{...k,jenis:'mcu',keluar:['ECHO'],pin:{'5V':0,GND:0,ECHO:0},v:5}]:[k]).map(k=>({...k,hidup:false}));
 const kb=kabel.map(p=>p.map(q=>q==='SEN.+'?'SEN.5V':q==='SEN.-'?'SEN.GND':q));
 if(L.turun)k2.push({id:'_t',jenis:'perintang',r:10000,pin:{a:0,b:0}}),kb.push(['_t.a','MCU.'+L.turun],['_t.b','MCU.GND']);
 const f=b=>{if(k2.some(k=>k.id==='SEN'))return{ECHO:true};if(!atur)return{};if(L.atur?.selalu)return{[L.atur.output[0]]:true};const v=b(atur.i),t=atur.t??2.5;return{[atur.o]:atur.b==='>'?v>t:v<t}};
 const r=selesai(k2,kb,{...st,atur:f});r.komp=k2;r.cari=jaring(k2,kb);return r}
export const uji=(L,komp,kabel,atur)=>{let e;try{e=L.semak(st=>{const r=jalan(L,komp,kabel,atur,st);if(r.ralat)throw 0;return r})}catch(x){if(x!==0)throw x;return'Litar belum lengkap.'}return e};

/* laluan tembaga pada grid: satu lapisan, tidak boleh bersilang */
export const LX=14,LY=9,kunci=(x,y)=>x+','+y;
export function halangan(komp){const s=new Set();for(const k of komp)for(let i=0;i<k.w;i++)for(let j=0;j<k.h;j++)s.add(kunci(k.x+i,k.y+j));return s}
export const pinDi=(komp)=>{const m=new Map();for(const k of komp)for(const[p,[x,y]]of Object.entries(k.pin))m.set(kunci(x,y),k.id+'.'+p);return m};
export function cariLaluan(komp,jejak,a,b){const H=halangan(komp),P=pinDi(komp),guna=new Set(jejak.flatMap(j=>j.sel.slice(1,-1).map(q=>kunci(...q))));let A,Bk;for(const[k,v]of P){if(v===a)A=k;if(v===b)Bk=k}
 const q=[A],dari=new Map([[A,null]]);while(q.length){const c=q.shift();if(c===Bk){const r=[];let z=c;while(z){r.unshift(z.split(',').map(Number));z=dari.get(z)}return r}
  const[x,y]=c.split(',').map(Number);for(const[dx,dy]of[[1,0],[0,1],[-1,0],[0,-1]]){const X=x+dx,Y=y+dy,k=kunci(X,Y);if(X<0||Y<0||X>=LX||Y>=LY||dari.has(k)||H.has(k)||guna.has(k)||(P.has(k)&&k!==Bk))continue;dari.set(k,c);q.push(k)}}return null}

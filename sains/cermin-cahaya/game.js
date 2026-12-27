/* Taman Cahaya: pantulan cahaya pada cermin (Sains Tahun 4, Tema Sifat Cahaya) */
import {mula,T,kotak,bola,silinder,jisim,bahan,sinar,bunyi} from '../_kit/kit.js';
const PETA=[
 [".....",">.../",".....",".....",".#..*"],
 [">../.",".*o\\.",".#.#.",".....","....."],
 ["..\\.\\","..*..","....o",".....",".#...",">.\\#*"],
 ["...##.",">/#...",".*....","......","......","../*.o","./\\..."],
 ["......",".#/../",".#....",".....o","../*/.",".#..*.",">..*.\\"]];
const ARAH={'>':[1,0],'<':[-1,0],'^':[0,-1],'v':[0,1]};
let s;
function jejak(){let[x,y]=s.punca,d=s.d,t=[[x,y]],kena=new Set,habis=null;for(let i=0;i<200;i++){x+=d[0];y+=d[1];if(x<0||y<0||x>=s.C||y>=s.R){habis=[x-d[0]*.45,y-d[1]*.45];break}const q=s.g[y][x];if(q==='#'){habis=[x-d[0]*.42,y-d[1]*.42];break}if(ARAH[q])break;if(q==='*')kena.add(x+','+y);if(q==='/'){t.push([x,y]);d=[-d[1],-d[0]]}else if(q==='\\'){t.push([x,y]);d=[d[1],d[0]]}}if(habis)t.push(habis);return{t,kena}}
const px=x=>x-(s.C-1)/2,pz=y=>y-(s.R-1)/2,Y=.42;
function lukis(k){s.cahaya.children.slice().forEach(o=>{o.geometry?.dispose();s.cahaya.remove(o)});const j=jejak();s.titik=[];s.jarak=0;
 for(let i=1;i<j.t.length;i++){const a=new T.Vector3(px(j.t[i-1][0]),Y,pz(j.t[i-1][1])),b=new T.Vector3(px(j.t[i][0]),Y,pz(j.t[i][1])),n=a.distanceTo(b);
  for(const[r,o,w]of[[.035,1,'#fffbe0'],[.11,.32,'#ffd76a']]){const m=new T.Mesh(new T.CylinderGeometry(r,r,n,10,1,true),new T.MeshBasicMaterial({color:w,transparent:true,opacity:o,blending:T.AdditiveBlending,depthWrite:false}));m.position.copy(a).lerp(b,.5);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),b.clone().sub(a).normalize());s.cahaya.add(m)}
  s.cahaya.add(sinar('#ffd76a',.8,b.x,Y,b.z,.8));s.titik.push([a,b,n]);s.jarak+=n}
 s.butir=[0,1,2].map(()=>{const p=sinar('#ffffff',.45);s.cahaya.add(p);return p});
 s.bunga.forEach((b,id)=>{const on=j.kena.has(id);if(on&&!b.on){k.lantun(b.o);bunyi.nota(700+s.bunga.size*40,.25,'triangle',.1,1050);k.letus(b.o.position.clone().setY(.6),'#ff9fd0',10)}b.on=on});
 if(j.kena.size===s.bunga.size&&k.keadaan==='main')k.menang(s.pusing<=s.min+1)}
function bina(k,n){const g=PETA[n].map(r=>r.split(''));s={g,R:g.length,C:g[0].length,bunga:new Map,cermin:[],pusing:0,min:[1,2,2,3,4][n],cahaya:new T.Group};
 k.bingkai(s.C+1.3,s.R*.88+1.5,{p:[0,0,0],sudut:58});
 const G=k.grup;G.add(kotak(s.C+.7,.5,s.R+.7,'#2f6f63',0,-.33,0,.35));const u1=bahan('#3f8f7c'),u2=bahan('#398472');
 for(let y=0;y<s.R;y++)for(let x=0;x<s.C;x++){const X=px(x),Z=pz(y),q=g[y][x];const t=kotak(.94,.12,.94,(x+y)%2?u1:u2,X,-.02,Z,.12);t.castShadow=false;G.add(t);
  if(q==='#'){const b=kotak(.74,.82,.74,'#7d6a5b',X,.45,Z,.16);b.rotation.y=.1;G.add(b,kotak(.8,.14,.8,'#69b072',X,.86,Z,.07))}
  if(q==='o'){G.add(jisim(new T.BoxGeometry(.8,.8,.12),new T.MeshPhysicalMaterial({color:'#bfeaff',transparent:true,opacity:.32,roughness:.05,metalness:0}),X,.45,Z,{bayang:false}),kotak(.92,.1,.24,'#e9dcc0',X,.08,Z,.05))}
  if(ARAH[q]){s.punca=[x,y];s.d=ARAH[q];const l=new T.Group;l.position.set(X,0,Z);const b=silinder(.2,.2,.62,'#e2574c',-.08,Y,0);b.rotation.z=Math.PI/2;const kp=silinder(.33,.22,.24,'#ffc857',.32,Y,0);kp.rotation.z=-Math.PI/2;l.add(b,kp,kotak(.5,.2,.5,'#e9dcc0',-.05,.12,0,.08),sinar('#ffe9a0',1.3,.46,Y,0,.9));l.rotation.y=-Math.atan2(s.d[1],s.d[0]);G.add(l)}
  if(q==='/'||q==='\\'){const c=new T.Group;c.position.set(X,0,Z);c.add(silinder(.4,.44,.14,'#e9dcc0',0,.1,0));const m=new T.Group;m.add(kotak(.92,.66,.09,'#c78b4a',0,.5,0,.04),jisim(new T.BoxGeometry(.8,.54,.1),new T.MeshStandardMaterial({color:'#e6f7ff',roughness:.12,metalness:.35,emissive:'#7fc4e8',emissiveIntensity:.25}),0,.5,0));m.rotation.y=(q==='/'?1:-1)*Math.PI/4;c.add(m);c.userData={x,y,m,sudut:m.rotation.y};G.add(c);s.cermin.push(c);k.sentuh.push(c)}
  if(q==='*'){const b=new T.Group;b.position.set(X,0,Z);const tk=silinder(.04,.05,.4,'#74c47b',0,.2,0);const kel=[];for(let i=0;i<6;i++){const p=new T.Group;p.position.y=.4;p.rotation.y=i*Math.PI/3;const d=bola(.17,bahan('#8d6fc9',{emissive:'#ff7ac0',emissiveIntensity:0}),.2,0,0);d.scale.set(1.25,.35,.75);const h=new T.Group;h.add(d);p.add(h);b.add(p);kel.push([h,d])}const t=bola(.13,bahan('#ffd76a',{emissive:'#ffc23d',emissiveIntensity:.1}),0,.43,0),h=sinar('#ff8fcb',2,0,.5,0,0);b.add(tk,t,h);G.add(b);s.bunga.set(x+','+y,{o:b,kel,t,h,on:false,u:0})}}
 G.add(s.cahaya);lukis(k)}
function pusing(k,c){const d=c.userData;s.g[d.y][d.x]=s.g[d.y][d.x]==='/'?'\\':'/';s.pusing++;const a=d.m.rotation.y,b=d.sudut-=Math.PI/2;bunyi.nota(420,.1,'triangle',.1,620);k.anim(.22,u=>d.m.rotation.y=a+(b-a)*(1-(1-u)**3));lukis(k)}
const tahap=(n,arah,soalan,kecil)=>({arah,kecil,soalan,mula:k=>bina(k,n),tekan:(k,o)=>pusing(k,o),
 kemas(k,dt,t){for(const b of s.bunga.values()){b.u+=((b.on?1:0)-b.u)*Math.min(1,dt*7);b.kel.forEach(([h,d])=>{h.rotation.z=1.25-b.u*1.05;d.material.emissiveIntensity=b.u*.75});b.t.material.emissiveIntensity=.1+b.u;b.h.material.opacity=b.u*(.55+.12*Math.sin(t*3))}
  s.butir?.forEach((p,i)=>{let q=((t*3.2+i*s.jarak/3)%s.jarak);for(const[a,b,n]of s.titik){if(q<=n){p.position.lerpVectors(a,b,q/n);break}q-=n}})},
 async auto(k,jeda){for(let m=0;m<1<<s.cermin.length;m++){const asal=s.g.map(r=>r.slice());s.cermin.forEach((c,i)=>{if(m>>i&1){const d=c.userData;s.g[d.y][d.x]=s.g[d.y][d.x]==='/'?'\\':'/'}});const ok=jejak().kena.size===s.bunga.size;s.g=asal;if(ok){for(let i=0;i<s.cermin.length;i++)if(m>>i&1){pusing(k,s.cermin[i]);await jeda(120)}return}}throw Error('tiada jalan')}});
/* Teroka bebas: satu alur cahaya, empat objek */
let q;const BND=['Cermin','Kaca','Kayu','Air'];
function objek(k){q.o.clear();const j=q.j;if(j===0)q.o.add(kotak(.16,.9,2.2,'#c78b4a',.1,.45,0,.05),jisim(new T.BoxGeometry(.06,.78,2),new T.MeshStandardMaterial({color:'#e6f7ff',roughness:.1,metalness:.4,emissive:'#7fc4e8',emissiveIntensity:.3}),.0,.45,0));if(j===1)q.o.add(jisim(new T.BoxGeometry(.14,.9,2.2),new T.MeshPhysicalMaterial({color:'#bfeaff',transparent:true,opacity:.35,roughness:.05}),.07,.45,0,{bayang:false}));if(j===2)q.o.add(kotak(.5,.9,2.2,'#a8703c',.25,.45,0,.08));if(j===3){const g=new T.CylinderGeometry(1.5,1.5,.8,48,1,false,0,Math.PI);q.o.add(jisim(g,new T.MeshPhysicalMaterial({color:'#4fb0ea',transparent:true,opacity:.42,roughness:.05,depthWrite:false}),0,.42,0,{bayang:false}))}}
function alur(k){q.c.children.slice().forEach(o=>{o.geometry?.dispose();q.c.remove(o)});const a=q.a*Math.PI/180,c=Math.cos(a),sn=Math.sin(a);q.o.rotation.y=-a;
 const tarik=(x1,z1,x2,z2,o=1)=>{const A=new T.Vector3(x1,Y,z1),B=new T.Vector3(x2,Y,z2),n=A.distanceTo(B);for(const[r,p,w]of[[.035,1,'#fffbe0'],[.12,.34,'#ffd76a']]){const m=new T.Mesh(new T.CylinderGeometry(r,r,n,10,1,true),new T.MeshBasicMaterial({color:w,transparent:true,opacity:p*o,blending:T.AdditiveBlending,depthWrite:false}));m.position.copy(A).lerp(B,.5);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),B.clone().sub(A).normalize());q.c.add(m)}};
 tarik(-2.7,0,0,0);q.c.add(sinar('#ffd76a',.9,0,Y,0,.8));const L=2.9;if(q.j===0)tarik(0,0,-Math.cos(2*a)*L,-Math.sin(2*a)*L);if(q.j===1)tarik(0,0,L,0,.92);if(q.j===3){const e=1/1.33,ct=Math.sqrt(1-e*e*sn*sn),m=e*c-ct;tarik(0,0,(e-m*c)*L,-m*sn*L,.9)}
 if(q.j===0||q.j===3)for(let i=1;i<7;i++)q.c.add(jisim(new T.BoxGeometry(.18,.03,.03),new T.MeshBasicMaterial({color:'#cfeee6'}),-c*i*.32,Y,-sn*i*.32,{bayang:false})),q.c.children.at(-1).rotation.y=-a;
 const s2=Math.round(Math.abs(q.a));k.arah(['Cermin memantulkan cahaya','Kaca lutsinar membenarkan cahaya melaluinya','Kayu legap menghalang cahaya','Air membiaskan cahaya'][q.j],[s2?'Sudut datang '+s2+'°, sudut pantulan '+s2+'°. Sentiasa sama!':'Cermin menghadap lampu, jadi cahaya kembali ke arah asal.','Cahaya terus bergerak lurus.','Tiada cahaya di belakang kayu, maka bayang-bayang terbentuk.',s2?'Arah cahaya berubah apabila masuk ke dalam air.':'Cahaya masuk tegak, jadi arahnya tidak berubah. Cuba pusingkan air.'][q.j])}
const teroka={arah:'',mula(k){q={j:0,a:30,o:new T.Group,c:new T.Group};k.bingkai(7.3,6.2,{p:[0,0,0],sudut:60});k.grup.add(kotak(7,.4,6.2,'#2f6f63',0,-.22,0,.35),q.o,q.c);const b=silinder(.22,.22,.6,'#e2574c',-2.9,Y,0);b.rotation.z=Math.PI/2;k.grup.add(b,kotak(.6,.22,.55,'#e9dcc0',-2.9,.1,0,.08));objek(k);k.pilihan('Objek',BND,0,i=>{q.j=i;objek(k);alur(k)});q.g=k.gelongsor('Pusing objek',-70,70,1,30,v=>{q.a=v;alur(k)},v=>v+'°');alur(k)}};
mula({teroka,id:'cermin-cahaya',tajuk:'Taman Cahaya',pengenalan:'Bunga malam hanya kembang apabila terkena cahaya. Pusing cermin dan pantulkan cahaya kepadanya.',tahun:'Sains Tahun 4',latar:4,
 warna:{latar1:'#1f5650',latar2:'#0b2223',aksen:'#ffd76a'},cahaya:{langit:'#bfeee0',tanah:'#1d3b46',kuat:1.05,matahari:'#cfe6ff',terus:1.5},
 sp:[['5.1','Cahaya bergerak lurus; objek lutsinar dan legap'],['5.2.1','Cahaya boleh dipantulkan menggunakan cermin'],['5.2.3','Gambar rajah sinar pantulan pada cermin'],['5.3','Cahaya boleh dibiaskan (mod Teroka)']],
 tahap:[
 tahap(0,'Tekan cermin untuk memusingkannya',{s:'Bagaimanakah cahaya bergerak sebelum terkena cermin?',b:'Lurus',x:['Berliku-liku','Berpusing dalam bulatan'],k:'Cahaya bergerak lurus. Arahnya berubah apabila dipantulkan oleh cermin.'}),
 tahap(1,'Cahaya boleh menembusi kaca',{s:'Mengapakah cahaya boleh melalui kaca jernih?',b:'Kaca jernih ialah objek lutsinar',x:['Kaca jernih ialah objek legap','Kaca jernih menghasilkan cahaya'],k:'Objek lutsinar membenarkan hampir semua cahaya melaluinya.'}),
 tahap(2,'Dua cermin, satu bunga di setiap laluan',{s:'Apakah yang terbentuk di belakang batu apabila cahaya terhalang?',b:'Bayang-bayang',x:['Pelangi','Pantulan yang lebih terang'],k:'Batu ialah objek legap. Cahaya terhalang, maka bayang-bayang terbentuk.'}),
 tahap(3,'Lambungkan cahaya mengelilingi batu',{s:'Alat manakah menggunakan pantulan cahaya?',b:'Cermin pandang belakang kereta',x:['Kipas angin','Pembesar suara'],k:'Cermin pandang belakang memantulkan cahaya dari belakang kereta ke mata pemandu.'}),
 tahap(4,'Kembangkan ketiga-tiga bunga',{s:'Jika cermin dipusingkan, apakah yang berubah?',b:'Arah cahaya yang dipantulkan',x:['Warna cahaya','Cahaya berhenti bergerak lurus'],k:'Arah pantulan bergantung pada kedudukan cermin. Selepas dipantulkan, cahaya tetap bergerak lurus.'})]});

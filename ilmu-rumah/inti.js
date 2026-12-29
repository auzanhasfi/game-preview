/* Ilmu di Balik Dinding: kerangka halaman, gulungan, panggung, dan navigasi. Isi pelajaran ada di p1.js sampai p8.js. */
import {SVG,DEF,H,HD,rumahPipa} from './gambar.js';
import * as bunyi from './suara.js';
import p1 from './p1.js';import p2 from './p2.js';import p3 from './p3.js';import p4 from './p4.js';import p5 from './p5.js';import p6 from './p6.js';import p7 from './p7.js';import p8 from './p8.js';
const PEL=[p1,p2,p3,p4,p5,p6,p7,p8];
const WARNA={air:['#1467b8','#2f86e6','#bcd9f7','#d3e5f5'],listrik:['#5b34ad','#7a52d6','#d9ccf6','#e4dcf5'],gas:['#8a5a00','#e6a514','#f6dfa1','#f8ebc4'],panas:['#bb2f1d','#e5503a','#f8c9bd','#fadfd6'],buang:['#0d6b48','#25a575','#bfe6d3','#d5ecdf'],asap:['#1b2433','#566378','#d2d5da','#dfe0db']};
/* motif gulungan: kawung, mega, lereng, api, akar, lurik */
const motif=(w,h,isi)=>`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" fill="none" stroke-width="1.6" stroke-linecap="round">${isi}</svg>`)}")`;
const kawung=c=>motif(28,28,`<g fill="${c}"><ellipse cx="7" cy="7" rx="6.500" ry="3" transform="rotate(45 7 7)"/><ellipse cx="21" cy="7" rx="6.500" ry="3" transform="rotate(-45 21 7)"/><ellipse cx="7" cy="21" rx="6.500" ry="3" transform="rotate(-45 7 21)"/><ellipse cx="21" cy="21" rx="6.500" ry="3" transform="rotate(45 21 21)"/><circle cx="14" cy="14" r="1.500"/></g>`);
const MOTIF={air:c=>motif(44,30,`<g stroke="${c}"><path d="M2 24c0-8 7-12 13-10 2-8 14-8 15 0 7-1 11 4 12 10"/><path d="M8 24c0-4 4-7 8-5 2-6 10-6 11 0 5-1 8 1 9 5"/><path d="M15 24c1-2 4-3 7-1 2-2 5-1 6 1"/></g>`),listrik:c=>motif(32,28,`<g stroke="${c}" stroke-width="2"><path d="M-2 30 12 16c5-5-3-9-6-5M14 30 28 16c5-5-3-9-6-5M30 30 44 16M-2 2 6-6"/></g><circle cx="18" cy="6" r="2" fill="${c}"/>`),gas:c=>motif(34,34,`<path d="M17 4c1 7 8 9 8 17a8 8 0 0 1-16 0c0-4 3-5 4-9 2 2 3 4 3 6 2-3 2-8 1-14z" fill="${c}"/><circle cx="1" cy="17" r="2" fill="${c}"/><circle cx="33" cy="17" r="2" fill="${c}"/>`),panas:c=>motif(30,34,`<g stroke="${c}" stroke-width="2.200"><path d="M5 2c7 5-7 10 0 15s-7 10 0 15M20 2c7 5-7 10 0 15s-7 10 0 15"/></g>`),buang:c=>motif(40,34,`<g stroke="${c}" stroke-width="2.200"><path d="M4 0v14a7 7 0 0 0 14 0 7 7 0 0 1 14 0v20M24 0v4"/><circle cx="25" cy="25" r="2"/></g>`),asap:c=>kawung(c)};
const lurik=motif(40,30,'<g stroke="#8a5a40"><path d="M0 5h24M30 5h6M0 12h40M4 19h8M18 19h22M0 26h40" stroke-dasharray="9 3"/></g>');
const $=(s,r=document)=>r.querySelector(s),app=$('#app');
const el=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!==undefined)e.innerHTML=h;return e};
const baca=k=>{try{return localStorage.getItem('ilmu-rumah-'+k)||''}catch(e){return''}},simpan=(k,v)=>{try{localStorage.setItem('ilmu-rumah-'+k,v)}catch(e){}};
const IK={kiri:'<svg class="ik" viewBox="0 0 24 24"><path d="M19 12H5m6-6-6 6 6 6"/></svg>',kanan:'<svg class="ik" viewBox="0 0 24 24"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>',cetak:'<svg class="ik" viewBox="0 0 24 24"><path d="M7 9V3h10v6M7 17H4V9h16v8h-3M7 14h10v7H7z"/></svg>',suara:()=>`<svg class="ik" viewBox="0 0 24 24"><path d="M11 5 6.500 9H3v6h3.500L11 19z"/>${bunyi.senyap()?'<path d="m16 9 5 6m0-6-5 6"/>':'<path d="M15 9a4 4 0 0 1 0 6m3-9a8.500 8.500 0 0 1 0 12"/>'}</svg>`};
const warna=n=>{const w=WARNA[PEL[n].w];return`--c:${w[0]};--c2:${w[1]};--c3:${w[2]}`};
let hal=null,urut=0;let negara=baca('negara')||'id';
const alamat=(l,s=0)=>`#pelajaran-${l+1}-halaman-${s+1}`;
const daftar=()=>`<ul class="dfl">${PEL.map((p,i)=>`<li style="${warna(i)}"><a href="${alamat(i)}" data-i="${i}"><span class="kotakno">${i+1}</span>${p.t}</a></li>`).join('')}</ul>`;
const tblSuara=()=>{const b=el('button','btn sr',IK.suara());b.type='button';const f=()=>b.setAttribute('aria-label',bunyi.senyap()?'Nyalakan suara':'Matikan suara');f();b.onclick=()=>{bunyi.gantiSenyap();b.innerHTML=IK.suara();f();bunyi.klik()};return b};
document.body.insertAdjacentHTML('beforeend',`<svg width="0" height="0" style="position:absolute" aria-hidden="true">${DEF}</svg>`);

/* panggung: menyesuaikan kotak gambar ke ruang yang tersedia */
function pasang(wadah,w,h,rapat=1){const b=el('div','bingkai');wadah.append(b);const f=()=>{const W=wadah.clientWidth,Hh=wadah.clientHeight,s=Math.min(W/w,Hh/h)*rapat;b.style.width=w*s+'px';b.style.height=h*s+'px'};const o=new ResizeObserver(f);o.observe(wadah);f();return b}
const gambarStatis=(w,h,isi)=>{const i=new Image();i.className='latar';i.alt='';i.src='data:image/svg+xml,'+encodeURIComponent(SVG(w,h,isi));return i};

function gulungan(L,P){
 const g=el('div');g.id='gulungan';const W=WARNA[L.w];
 const buat=(c,nama,isi,lat,pola,uk)=>{const s=el('section','gul '+c,`<div><div class="lembar" tabindex="-1">${isi}</div><div class="batang"><button type="button" aria-expanded="false">${nama}<i aria-hidden="true">↓</i></button></div></div>`);s.style.cssText=`--lat:${lat};--pola:${pola};--uk:auto`;
  $('.batang button',s).onclick=()=>{const b=!s.classList.contains('buka');g.querySelectorAll('.buka').forEach(tutup);if(b){s.classList.add('buka');$('.batang button',s).setAttribute('aria-expanded','true')}bunyi.nada(b?300:420,.16,'sine',.06,b?180:620)};g.append(s);return s};
 const tutup=s=>{s.classList.remove('buka');$('.batang button',s).setAttribute('aria-expanded','false')};
 const kata=`<h2>Sama barangnya, beda sebutannya</h2><table><thead><tr><th>Indonesia</th><th>Malaysia</th></tr></thead><tbody>${L.kata.map(k=>`<tr><td>${k[0]}</td><td>${k[1]}</td></tr>`).join('')}</tbody></table>`;
 buat('dt','Semua pelajaran',`<h2>Semua pelajaran</h2>${daftar()}<p style="margin-top:12px"><a href="#rumah">Kembali ke rumah</a></p>`,'#dcdcd4',kawung('#7b7d7a'));
 const teks=Array.isArray(P.t)?P.t.map(t=>`<p>${t}</p>`).join(''):`<div data-negara></div>`;
 buat('hp','Baca',`<h2>${P.j}</h2>${teks}<h2 style="margin-top:20px">Kata Indonesia dan Malaysia</h2>${kata.slice(kata.indexOf('<table'))}`,'#dcdcd4',kawung('#7b7d7a'));
 buat('catat',P.g.n,`<h2>${P.g.j}</h2>${P.g.h}`,W[3],MOTIF[L.w](W[1]));
 buat('dt','Kata Indonesia dan Malaysia',kata,'#f4dfd0',lurik);
 g.tutup=()=>g.querySelectorAll('.buka').forEach(tutup);return g}

function bersih(){urut++;hal?.lepas?.forEach(f=>f());hal=null;bunyi.hentikan();app.innerHTML='';app.append(Object.assign(el('div'),{id:'cetak'}));isiCetak()}
const BARIS=['Keran induk air','Kotak MCB','Katup atau regulator gas','Pemanas air','Keran paling tinggi','Detektor dinding','Leher angsa dibersihkan','Alarm asap diuji'];
function isiCetak(){const c=$('#cetak');if(c)c.innerHTML=`<h1>Rumahku dalam satu halaman</h1><table>${BARIS.map((b,i)=>`<tr><th>${i+1}. ${b}</th><td>${(baca('catat-'+i)||'').replace(/[<&]/g,m=>m==='<'?'&lt;':'&amp;')||'……………………………………'}</td></tr>`).join('')}</table><p>${negara==='id'?'Pemadam kebakaran: 113. PLN: 123. Darurat: 112 (belum aktif di semua daerah, tanyakan nomor setempat).':'Kecemasan dan bomba: 999. TNB (Semenanjung): 15454.'}</p>`}

function depan(){
 bersih();document.title='Ilmu di Balik Dinding | Edu Game Labs';
 const d=el('div','',`<h1>Ilmu di Balik Dinding</h1><div class="kiri"><p>Delapan pelajaran pendek tentang apa yang mengalir di balik dindingmu. Setelah selesai, kamu tahu cara mematikan air, listrik, dan gas di rumahmu sendiri.</p>${daftar()}</div><div id="rumah"></div><div class="bawah"><button class="btn gelap" type="button">Mulai pelajaran 1 ${IK.kanan}</button><div class="legenda">${[['air','Air'],['listrik','Listrik'],['gas','Gas'],['panas','Panas'],['buang','Air kotor']].map(([k,n])=>`<span><i style="background:${WARNA[k][1]}"></i>${n}</span>`).join('')}</div></div><p class="kredit">Diilhami karya <a href="https://iamtechartist.com/science-inside-your-home/" rel="noopener">Techartist</a>. Gambar, teks, dan kode dibuat sendiri oleh Edu Game Labs.</p>`);d.id='depan';app.prepend(d);
 $('.bawah',d).append(tblSuara());$('.gelap',d).onclick=()=>{bunyi.klik();location.hash=alamat(0)};
 const r=$('#rumah',d),b=pasang(r,1950,1200);b.innerHTML=`<img class="latar" src="aset/siang.webp" alt="Rumah dua lantai yang dibelah, dengan ruang tamu, tangga, dapur, kamar tidur, kamar mandi, dan loteng"><svg class="hidup" viewBox="0 0 1950 1200" aria-hidden="true">${rumahPipa()}</svg>`;
 const pos=[HD(8.75,2.7,1.5),HD(6.02,1.3,1.42),HD(5.08,1.3,.33),HD(7.2,2.6,1.9),HD(4.7,3.1,3.25),HD(.4,1,1.75),HD(8.95,2.4,.25),HD(5.35,1.8,5.2)];
 const it=el('div');it.id='intip';it.innerHTML='<div class="lembar"><div class="g"></div><p></p></div><div class="batang"><span></span></div>';r.append(it);let kini=-1,jeda=0;
 const intip=i=>{if(i===kini)return;kini=i;const w=WARNA[PEL[i].w];it.style.cssText=`--lat:${w[3]};--pola:${MOTIF[PEL[i].w](w[1])};--uk:auto`;$('.g',it).innerHTML=`<img src="aset/intip${i+1}.webp" alt="">`;$('p',it).textContent=PEL[i].intip[1];$('.batang span',it).textContent=PEL[i].kunci;b.querySelectorAll('.pin').forEach((p,n)=>p.classList.toggle('nyala',n===i))};
 PEL.forEach((p,i)=>{const n=el('button','pin',i+1);n.type='button';n.setAttribute('aria-label',`Pelajaran ${i+1}: ${p.t}`);n.style.cssText=`left:${pos[i][0]/19.5}%;top:${pos[i][1]/12}%;${warna(i)}`;n.onclick=()=>{bunyi.klik();location.hash=alamat(i)};b.append(n)});
 d.addEventListener('pointerover',e=>{const q=e.target.closest('.pin,.dfl a');if(q){jeda=performance.now()+9000;intip(q.dataset.i?+q.dataset.i:[...b.querySelectorAll('.pin')].indexOf(q))}});
 d.addEventListener('focusin',e=>{const q=e.target.closest('.dfl a');if(q){jeda=performance.now()+9000;intip(+q.dataset.i)}});
 intip(0);const t=setInterval(()=>{if(performance.now()>jeda)intip((kini+1)%8)},4200);hal={lepas:[()=>clearInterval(t)]}}

function buka(l,s){
 bersih();const L=PEL[l],P=L.h[s],no=urut;document.title=`${P.j} | Ilmu di Balik Dinding`;app.style.cssText=warna(l);
 const G=gulungan(L,P);app.append(G);
 const p=el('main','',`<header id="kepala"><span class="kotakno">${l+1}</span><span>${L.t}</span></header><div id="teks"><h1>${P.j}</h1>${Array.isArray(P.t)?P.t.map(t=>`<p>${t}</p>`).join(''):'<div class="saklar2" role="group" aria-label="Negara" style="margin-bottom:12px"><button class="btn" type="button" data-n="id">Di Indonesia</button><button class="btn" type="button" data-n="my">Di Malaysia</button></div><div data-negara></div>'}</div><div id="pentas"></div><div id="kendali"></div>`);p.id='pel';app.append(p);
 const kd=$('#kendali'),pt=$('#pentas'),lepas=[];hal={lepas};
 const nav=el('nav','');nav.id='nav';nav.setAttribute('aria-label','Halaman pelajaran');
 const mundur=el('button','btn',IK.kiri);mundur.type='button';mundur.setAttribute('aria-label',s||l?'Sebelumnya':'Kembali ke rumah');mundur.onclick=()=>{bunyi.klik();location.hash=s?alamat(l,s-1):l?alamat(l-1,3):'#rumah'};
 const pipa=el('div');pipa.id='pipa';pipa.style.setProperty('--isi',`${12.5+Math.max(0,s-.0)*25-(s?25:12)}%`);L.h.forEach((h,i)=>{const b=el('button',i<s?'lewat':'',`<b>${i+1}</b>${h.n}`);b.type='button';b.setAttribute('aria-label',`Halaman ${i+1}: ${h.n}`);if(i===s)b.setAttribute('aria-current','page');b.onclick=()=>{bunyi.klik();location.hash=alamat(l,i)};pipa.append(b)});requestAnimationFrame(()=>requestAnimationFrame(()=>pipa.style.setProperty('--isi',12.5+s*25+'%')));
 const maju=el('button','btn gelap maju',`<span>${s<3?'Lanjut':l<7?'Pelajaran '+(l+2):'Ke rumah'}</span>${IK.kanan}`);maju.type='button';maju.setAttribute('aria-label',s<3?'Lanjut: '+L.h[s+1].n:l<7?'Pelajaran '+(l+2):'Kembali ke rumah');maju.onclick=()=>{bunyi.klik();location.hash=s<3?alamat(l,s+1):l<7?alamat(l+1):'#rumah'};
 nav.append(mundur,pipa,maju,tblSuara());app.append(nav);
 /* alat yang dipakai setiap adegan */
 const st=el('p','');st.id='status';st.setAttribute('aria-live','polite');const tik=[];
 const k={negara,bunyi,isi:kd,detik:f=>tik.push(f),
  kata:t=>{if(st.textContent!==t)st.textContent=t},
  tombol(t,f,o={}){const b=el('button','btn',t);b.type='button';if(o.tekan!==undefined)b.setAttribute('aria-pressed',o.tekan);b.onclick=()=>{bunyi.klik();f(b)};let r=o.di||kd.lastElementChild;if(!o.di&&!r?.classList.contains('baris')){r=el('div','baris');kd.append(r)}r.append(b);return b},
  pilih(arr,v,f,nama='Pilihan'){const g=el('div','baris');g.setAttribute('role','group');g.setAttribute('aria-label',nama);kd.append(g);const set=x=>[...g.children].forEach((b,i)=>b.setAttribute('aria-pressed',arr[i][0]===x));arr.forEach(([id,t])=>{const b=el('button','btn',t);b.type='button';b.onclick=()=>{bunyi.klik();set(id);f(id)};g.append(b)});set(v);return set},
  geser(o){const g=el('div','gsr',`<input type="range" min="${o.a}" max="${o.b}" step="${o.l||1}" value="${o.v}" aria-label="${o.nama}">${o.kiri?`<div class="ujung"><span>${o.kiri}</span><span>${o.kanan}</span></div>`:''}`),i=$('input',g);if(o.jalur)i.style.setProperty('--jalur',o.jalur);const f=()=>{i.style.setProperty('--v',(i.value-o.a)/(o.b-o.a)*100+'%');if(o.baca)i.setAttribute('aria-valuetext',o.baca(+i.value));o.f(+i.value)};i.oninput=f;kd.append(g);const q={i,set(v){i.value=v;f()}};queueMicrotask(()=>no===urut&&f());return q},
  angka(){const d=el('div','besar');kd.append(d);return d},html(h){const d=el('div','',h);kd.append(d);return d},status(){kd.append(st)}};
 if(P.main){
  const kecil=matchMedia('(max-width:860px) and (orientation:portrait),(max-width:560px)').matches,U=kecil&&P.hp||P.u||[900,640],w=U[0],h=U[1],dy=U[2]||0,b=pasang(pt,w,h);k.kecil=kecil;k.dy=dy;k.h=h;if(P.kotak)b.classList.add('kotakan');
  if(P.rumah){for(const[n,q]of P.rumah){const i=new Image();i.className='latar';i.alt='';i.src=`aset/${n}.webp`;i.dataset.n=n;i.style.cssText=(q||'')+(dy?`;top:${dy/h*100}%;height:${1200/h*100}%`:'');b.append(i)}}else b.append(gambarStatis(w,h,P.latar()));
  if(P.kanvas){k.kanvas=el('canvas');k.kanvas.width=P.kanvas[0];k.kanvas.height=P.kanvas[1];b.append(k.kanvas)}
  b.insertAdjacentHTML('beforeend',`<svg class="hidup" viewBox="0 0 ${w} ${h}" role="img" aria-label="${P.alt||P.j}">${[0,1,'i',9].map(n=>`<g data-l="${n}"${dy&&n!=='i'?` transform="translate(0 ${dy})"`:''}></g>`).join('')}</svg>`);const sv=b.lastElementChild;k.b=b;k.svg=sv;
  const lap=n=>$(`[data-l="${n}"]`,sv);
  k.tambah=(s,n=0)=>{const g=document.createElementNS('http://www.w3.org/2000/svg','g');g.innerHTML=s;lap(n).append(g);return g};
  k.alir=(d,lb,c,o={})=>{const g=k.tambah(`${o.polos?'':`<path d="${d}" fill="none" stroke="#1b2433" stroke-width="${lb+5}" stroke-linecap="round" stroke-linejoin="round"/>`}<path class="i" d="${d}" fill="none" stroke="${c}" stroke-width="${lb}" stroke-linecap="round" stroke-linejoin="round"/><path class="a" d="${d}" fill="none" stroke="#fff" stroke-width="${Math.max(2,lb*(o.tebal||.26))}" stroke-dasharray="${o.pola||'13 13'}" stroke-linejoin="round" opacity="${o.op??.95}"/>`,o.n||0),i=$('.i',g),a=$('.a',g);let of=0;const q={g,v:o.v||0,warna:c=>i.setAttribute('stroke',c),ruas:d=>g.querySelectorAll('path').forEach(p=>p.setAttribute('d',d))};k.detik(dt=>{a.style.visibility=Math.abs(q.v)>.01?'':'hidden';if(q.v){of-=q.v*dt*60;a.setAttribute('stroke-dashoffset',of.toFixed(1))}});return q};
  k.label=(x,y,t,o={})=>{const e=el(o.f?'button':'span','lbl '+(o.c||''),t);if(o.f){e.type='button';e.onclick=()=>{bunyi.klik();o.f(e)};if(o.tekan!==undefined)e.setAttribute('aria-pressed',o.tekan)}e.style.left=x/w*100+'%';e.style.top=(y+(o.sisip?0:dy))/h*100+'%';if(o.ke){const g=k.tambah(`<path d="M${x} ${y}L${o.ke[0]} ${o.ke[1]}" stroke="#1b2433" stroke-width="2" fill="none"/><circle cx="${o.ke[0]}" cy="${o.ke[1]}" r="4.500" fill="#fff" stroke="#1b2433" stroke-width="2"/>`,9);e.garis=g}b.append(e);jepit.push(e);return e};
  const jepit=[],rapikan=()=>{const a=pt.getBoundingClientRect();for(const e of jepit){e.style.marginLeft='';const c=e.getBoundingClientRect();if(!c.width)continue;const kr=a.left+2-c.left,kn=c.right-a.right+2;if(kr>0)e.style.marginLeft=kr+'px';else if(kn>0)e.style.marginLeft=-kn+'px'}},rj=new ResizeObserver(rapikan);rj.observe(b);lepas.push(()=>rj.disconnect());setTimeout(rapikan,60);document.fonts?.ready.then(()=>no===urut&&rapikan());k.rapikan=rapikan;
  P.main(k)
 }else{ /* halaman Temukan */
  const t=el('div','temu');const W=P.u||[340,460];t.innerHTML=`<div class="foto"><div class="wadah"><svg class="hidup" viewBox="0 0 ${W[0]} ${W[1]}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${P.alt||''}"></svg></div><div class="baris"></div><p aria-live="polite"></p></div><div class="lbr"><h2>Rumahku dalam satu halaman</h2>${BARIS.map((r,i)=>`<label class="r${i===l?' ini':''}" style="${warna(i)}"><b class="kotakno">${i+1}</b><div>${r}</div>${i<=l||baca('catat-'+i)?`<input data-i="${i}" maxlength="80" placeholder="${i>5?'Tanggal?':'Di mana?'}" autocomplete="off">`:`<span>Pelajaran ${i+1}</span>`}</label>`).join('')}<button class="btn" type="button">${IK.cetak} Cetak halaman ini</button></div>`;pt.append(t);
  const sv=$('svg.hidup',t);k.svg=sv;k.tambah=s=>{const g=document.createElementNS('http://www.w3.org/2000/svg','g');g.innerHTML=s;sv.append(g);return g};k.kata=x=>$('.foto p',t).textContent=x;const br=$('.foto .baris',t),tb=k.tombol;k.tombol=(a,f)=>tb(a,f,{di:br});P.temu(k);
  kd.innerHTML=`<label for="satu" class="hp" style="font-weight:700">${BARIS[l]}</label><div class="satu"><input id="satu" data-i="${l}" maxlength="80" placeholder="${l>5?'Tanggal?':'Di mana?'}" autocomplete="off"><button class="btn" type="button" aria-label="Cetak halaman">${IK.cetak}</button></div>`;
  app.querySelectorAll('input[data-i]').forEach(i=>{i.value=baca('catat-'+i.dataset.i);i.oninput=()=>{simpan('catat-'+i.dataset.i,i.value);app.querySelectorAll(`input[data-i="${i.dataset.i}"]`).forEach(j=>j!==i&&(j.value=i.value));isiCetak()}});
  app.querySelectorAll('.lbr .btn,.satu .btn').forEach(b=>b.onclick=()=>{isiCetak();print()});
  const isiN=()=>{app.querySelectorAll('[data-negara]').forEach(e=>e.innerHTML=(e.closest('.gul')?`<p><b>${negara==='id'?'Di Indonesia':'Di Malaysia'}</b></p>`:'')+P.t[negara].map(t=>`<p>${t}</p>`).join(''));app.querySelectorAll('[data-n]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.n===negara));isiCetak()};
  $('.hp .lembar',G).insertAdjacentHTML('afterbegin','<div class="saklar2" style="margin-bottom:14px"><button class="btn" type="button" data-n="id">Indonesia</button><button class="btn" type="button" data-n="my">Malaysia</button></div>');
  app.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>{bunyi.klik();negara=b.dataset.n;simpan('negara',negara);isiN()});isiN()}
 let tl=performance.now(),id;const putar=t=>{id=requestAnimationFrame(putar);const dt=Math.min(.05,(t-tl)/1000);tl=t;for(const f of tik)f(dt,t/1000)};id=requestAnimationFrame(putar);lepas.push(()=>cancelAnimationFrame(id));
 window.__k=k;const tk=e=>{if(!G.contains(e.target))G.tutup()};app.addEventListener('pointerdown',tk);lepas.push(()=>app.removeEventListener('pointerdown',tk));hal.gulung=G}

function arah(){const m=location.hash.match(/^#pelajaran-([1-8])(?:-halaman-([1-4]))?$/);m?buka(m[1]-1,(m[2]||1)-1):depan()}
addEventListener('hashchange',arah);
addEventListener('keydown',e=>{if(e.key==='Escape')hal?.gulung?.tutup();if(/INPUT/.test(e.target.tagName)||e.metaKey||e.ctrlKey||e.altKey)return;const b=e.key==='ArrowRight'?$('#nav .maju'):e.key==='ArrowLeft'?$('#nav>.btn'):null;b?.click()});
arah();

/* Kotak gear: satu unit papan = jejari 16 gigi. Dua gear bersambung jika jarak gandar = jumlah jejari dan arasnya sama. */
export const jejari=t=>t/16;
export const CEKAP=.95;
const jarak=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
/* gear: {x,y,g,a}  a = aras 0 (bawah) atau 1 (atas) */
export function halangan(gears,b){
 for(const g of gears){const d=jarak(g,b),s=jejari(g.g)+jejari(b.g);
  if(d<.01){if(g.a===b.a)return'penuh';continue}
  if(g.a===b.a&&d<s-.02)return'bertindih';
  /* gandar gear aras atas menembusi aras bawah */
  if(g.a!==b.a){const bawah=g.a?b:g,atas=g.a?g:b;if(d<jejari(bawah.g)+.14&&!gears.some(q=>q.a===0&&jarak(q,atas)<.01))return'gandar';if(d<jejari(atas.g)+.14&&d<jejari(bawah.g)+.14)return'gandar'}}
 return''}
/* sebar kelajuan dari motor; pulang ω relatif (tanda = arah) dan bilangan sambungan */
export function kira(gears,motor){
 const mula=gears.filter(g=>jarak(g,motor)<.01);const w=new Map(),n=new Map(),q=[];let sekat=false;
 for(const g of mula){w.set(g,1);n.set(g,0);q.push(g)}
 while(q.length){const g=q.shift();for(const h of gears){if(h===g)continue;const d=jarak(g,h);let r=null,k=n.get(g);
  if(d<.01)r=w.get(g);else if(g.a===h.a&&Math.abs(d-jejari(g.g)-jejari(h.g))<.02){r=-w.get(g)*g.g/h.g;k++}
  if(r===null)continue;if(w.has(h)){if(Math.abs(w.get(h)-r)>1e-6)sekat=true}else{w.set(h,r);n.set(h,k);q.push(h)}}}
 return{w,n,sekat}}
export function keluaran(gears,L){const{w,n,sekat}=kira(gears,L.motor);const o=gears.find(g=>jarak(g,L.keluar)<.01&&w.has(g));
 if(sekat)return{sekat:true,ada:false};if(!o)return{ada:false};const r=w.get(o),m=n.get(o);
 return{ada:true,rpm:L.rpm*r,tork:L.tork/Math.abs(r)*CEKAP**m,nisbah:1/Math.abs(r),arah:Math.sign(r),sambung:m}}
export function semak(L,o){if(o.sekat)return'Gear terkunci: dua laluan memaksa kelajuan berbeza.';if(!o.ada)return'Roda belum bersambung dengan motor.';const s=L.sasar;
 if(s.arah&&o.arah!==s.arah)return'Roda berpusing ke arah yang salah.';
 if(s.tork&&o.tork<s.tork-1e-6)return'Tork tidak cukup. Robot tergelincir ke bawah.';
 if(s.rpm&&Math.abs(o.rpm)<s.rpm-1e-6)return'Roda terlalu perlahan untuk misi ini.';
 if(s.nisbah&&Math.abs(o.nisbah-s.nisbah)>.01)return'Nisbah gear ialah '+(+o.nisbah.toFixed(2))+' : 1, bukan '+s.nisbah+' : 1.';return''}
export const TAHAP=[
 {aras:'s',w:4,h:4,motor:{x:0,y:2},keluar:{x:4,y:2},rpm:120,tork:.2,tetap:[[0,2,16,0],[4,2,16,0]],stok:[8,16,24],had:3,cerun:0,sasar:{arah:1},par_:1,jawab:[[2,2,16,0]]},
 {aras:'s',w:6,h:4,motor:{x:0,y:2},keluar:{x:6,y:2},rpm:120,tork:.2,tetap:[[0,2,16,0],[6,2,16,0]],stok:[8,16,24,32],had:6,cerun:0,sasar:{arah:-1},par_:2,jawab:[[2,2,16,0],[4,2,16,0]]},
 {aras:'s',w:5,h:4,motor:{x:0,y:2},keluar:{x:3,y:2},rpm:200,tork:.2,tetap:[[0,2,8,0]],stok:[8,16,24,32,40],had:5,cerun:18,sasar:{tork:.9},par_:1,jawab:[[3,2,40,0]]},
 {aras:'s',w:7,h:4,motor:{x:0,y:2},keluar:{x:6,y:2},rpm:60,tork:2,tetap:[[0,2,40,0]],stok:[8,16,24,32,40],had:5,cerun:0,sasar:{arah:1,rpm:90},par_:2,jawab:[[4,2,24,0],[6,2,8,0]]},
 {aras:'u',w:5,h:4,motor:{x:0,y:2},keluar:{x:4,y:2},rpm:360,tork:.15,tetap:[[0,2,8,0]],stok:[8,16,24,32,40],had:6,cerun:14,sasar:{nisbah:9},par_:3,jawab:[[2,2,24,0],[2,2,8,1],[4,2,24,1]]},
 {aras:'u',w:6,h:5,motor:{x:0,y:2},keluar:{x:5,y:2},rpm:300,tork:.12,tetap:[[0,2,8,0]],stok:[8,16,24,32,40],had:6,cerun:30,sasar:{tork:1.47,rpm:18},par_:3,jawab:[[2,2,24,0],[2,2,8,1],[5,2,40,1]]}];

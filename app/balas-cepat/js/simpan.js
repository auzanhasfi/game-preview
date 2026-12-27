// Penyimpanan di perangkat sendiri, tidak ada yang dikirim ke internet
const DB={
 k:'balas-cepat-contoh',item:[],bhs:'id',paket:0,dengar:[],
 // di HP disimpan lewat HP (Android), di browser lewat localStorage
 baca(){return window.HP?HP.muat():localStorage.getItem(this.k)},
 tulis(s){window.HP?HP.simpan(s):localStorage.setItem(this.k,s)},
 muat(){try{const d=JSON.parse(this.baca());this.item=d.item;this.bhs=d.bhs;this.paket=d.paket||0}catch{}
  if(!Array.isArray(this.item)||!this.item.length&&!this.baca())this.item=structuredClone(AWAL);},
 simpan(){try{this.tulis(JSON.stringify({item:this.item,bhs:this.bhs,paket:this.paket}))}catch{}this.dengar.forEach(f=>f())},
 teks(i){return this.bhs==='ms'&&i.ms?i.ms:i.id},
 perluIsi(i){return /\[isi[^\]]*\]/i.test(this.teks(i))},
 jadi(i){const j=new Date().getHours(),s=this.bhs==='ms'
   ?(j<12?'pagi':j<14?'tengah hari':j<19?'petang':'malam'):(j<11?'pagi':j<15?'siang':j<18?'sore':'malam');
  return this.teks(i).replaceAll('{salam}',s)},
 taruh(d){if(d.n)Object.assign(this.item.find(i=>i.n===d.n),d);
  else this.item.push({...d,n:Math.max(0,...this.item.map(i=>i.n))+1,pakai:0});this.simpan()},
 buang(n){this.item=this.item.filter(i=>i.n!==n);this.simpan()},
 cari(q){q=q.toLowerCase();return this.item.filter(i=>(i.judul+' '+i.kode+' '+this.teks(i)).toLowerCase().includes(q))},
 cocok(q){q=q.toLowerCase().replace(/^\//,'');return q.length<2?[]:this.item.filter(i=>i.kode.startsWith(q)||i.judul.toLowerCase().split(' ').some(w=>w.startsWith(q)))}
};
DB.muat();

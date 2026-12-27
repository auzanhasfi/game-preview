// Aplikasi untuk menambah, mengubah, dan menghapus teks
const KL={
 el:null,q:'',edit:null,
 mulai(el){this.el=el;DB.dengar.push(()=>{if(!this.edit)this.gambar()});
  el.addEventListener('click',e=>{const b=e.target.closest('[data-b]');if(!b)return;const v=b.dataset.v;
   if(b.dataset.b==='ubah')this.buka(+v);if(b.dataset.b==='baru')this.buka(0);if(b.dataset.b==='batal')this.tutup();
   if(b.dataset.b==='buang'){if(this.yakin){const n=this.edit.n;this.edit=null;DB.buang(n)}else{this.yakin=true;b.textContent='Yakin hapus?'}}});
  el.addEventListener('input',e=>{if(e.target.id==='cari'){this.q=e.target.value;this.isi()}});
  el.addEventListener('submit',e=>{e.preventDefault();const f=Object.fromEntries(new FormData(e.target));
   const d={...f,judul:f.judul.trim(),kode:f.kode.trim().toLowerCase().replace(/[\s/]/g,''),n:this.edit.n};this.edit=null;DB.taruh(d)});
  this.gambar()},
 buka(n,teks=''){this.yakin=false;this.edit=DB.item.find(i=>i.n===n)||{n:0,judul:'',kode:'',kat:KATEGORI[0],id:teks,ms:''};this.gambar()},
 tutup(){this.edit=null;this.gambar()},
 gambar(){if(this.edit)return this.form();
  this.el.innerHTML=`<div class="kh"><h2>Auto text saya</h2></div><input class="cari" id="cari" type="search" placeholder="Cari teks" aria-label="Cari teks" value="${aman(this.q)}"><div class="daftar"></div><button class="tambah" data-b="baru">${ik('tambah')}Teks baru</button>`;this.isi()},
 isi(){const d=DB.cari(this.q);this.el.querySelector('.daftar').innerHTML=KATEGORI.map(k=>{const r=d.filter(i=>i.kat===k);return r.length?`<h3>${k}</h3>`+r.map(i=>`<button class="item" data-b="ubah" data-v="${i.n}"><div><b>${aman(i.judul)}</b><span class="${DB.perluIsi(i)?'isi':''}">${DB.perluIsi(i)?'Perlu diisi dulu':aman(DB.teks(i))}</span></div>${ik('lanjut')}</button>`).join(''):''}).join('')||'<p class="ket">Tidak ada yang cocok.</p>'},
 form(){const i=this.edit;this.el.innerHTML=`<div class="kh"><h2>${i.n?'Ubah teks':'Teks baru'}</h2><button class="ikb" data-b="batal" aria-label="Tutup">${ik('tutup')}</button></div>
  <form><label>Judul<input id="fJudul" name="judul" required maxlength="40" value="${aman(i.judul)}"></label>
  <label>Teks Indonesia<textarea id="fId" name="id" required>${aman(i.id)}</textarea></label>
  <label>Teks Melayu (boleh kosong)<textarea id="fMs" name="ms">${aman(i.ms)}</textarea></label>
  <label>Kategori<select id="fKat" name="kat">${KATEGORI.map(k=>`<option ${k===i.kat?'selected':''}>${k}</option>`).join('')}</select></label>
  <label>Kata singkat, misalnya harga<input id="fKode" name="kode" maxlength="20" value="${aman(i.kode)}"></label>
  <p class="ket">Tulis {salam} supaya berubah sendiri jadi pagi, siang, sore, atau malam.</p>
  <div class="aksi">${i.n?'<button type="button" data-b="buang">Hapus</button>':''}<button class="ya">Simpan</button></div></form>`;
  const t=this.el.querySelector('#fId'),m=t.value.match(/\[isi[^\]]*\]/i);if(m){t.focus({preventScroll:true});t.setSelectionRange(m.index,m.index+m[0].length)}}
};

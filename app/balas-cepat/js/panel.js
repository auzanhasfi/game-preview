// Panel samping: langkah -> klik kartu -> teks masuk ke chat -> pindah ke langkah berikutnya
const $=s=>document.querySelector(s);
IK.salin='<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/>';
IK.ubah='<path d="M4 20h4L19 9l-4-4L4 16Z"/><path d="m13 7 4 4"/>';
const LANJUT={'1 Buka':'2 Contoh','2 Contoh':'3 Jawab','3 Jawab':'4 Bayar','4 Bayar':'5 Selesai'};
const KHUSUS={};
let kat='1 Buka',q='',urung=null,jam;
let cariTab=async()=>null;

function tab(){
 const b=k=>`<button class="chip${k===kat&&!q?' on':''}" data-kat="${k}">${k}</button>`;
 $('#langkah').innerHTML=TAHAP.map(b).join('');
 const l=['Sering',...KATEGORI.filter(k=>!TAHAP.includes(k)&&DB.item.some(i=>i.kat===k))];
 $('#lain').innerHTML=`<option value="">Kategori lain</option>`+l.map(k=>`<option ${k===kat?'selected':''}>${k}</option>`).join('');
 $('#lain').classList.toggle('on',l.includes(kat)&&!q);$('#bhs').textContent=DB.bhs==='ms'?'BM':'ID'}
function kartu(){
 const d=q?DB.cari(q):kat==='Sering'?DB.item.filter(i=>i.pakai).sort((a,b)=>b.pakai-a.pakai).slice(0,20):DB.item.filter(i=>i.kat===kat);
 $('#isi').innerHTML=d.map((i,n)=>{const p=DB.perluIsi(i);
  return `<article class="kartu${!n&&!q&&i.petunjuk&&kat!=='2 Contoh'?' utama':''}"><button class="pakai" data-n="${i.n}" title="${aman(DB.jadi(i))}"><b>${aman(i.judul)}</b>${i.petunjuk?`<em>${aman(i.petunjuk)}</em>`:''}<span class="${p?'isi':''}">${p?'Perlu diisi dulu':aman(DB.jadi(i))}</span></button><div class="alat"><button data-salin="${i.n}" title="Salin saja" aria-label="Salin ${aman(i.judul)}">${ik('salin')}</button><button data-ubah="${i.n}" title="Ubah teks" aria-label="Ubah ${aman(i.judul)}">${ik('ubah')}</button></div></article>`}).join('')
  ||`<p class="kosong">${q?'Tidak ada yang cocok.':'Belum ada teks yang dipakai.'}</p>`}
function gambar(){tab();kartu()}
function pindah(k){kat=k;q=$('#cari').value='';gambar();$('#isi').scrollTop=0}
function kabar(s,balik){clearTimeout(jam);urung=balik||null;$('#pesan').textContent=s;$('#urung').hidden=!balik;$('#kabar').hidden=false;
 jam=setTimeout(()=>{$('#kabar').hidden=true;urung=null},balik?7000:4500)}
async function salin(t){try{await navigator.clipboard.writeText(t);return true}catch{return false}}

async function pakai(i){
 if(DB.perluIsi(i))return ubah(i.n);
 const t=DB.jadi(i),dulu=kat,t0=await cariTab();let h='bukan-wa';const ok=await salin(t);
 if(t0?.url?.startsWith('https://web.whatsapp.com/'))
  try{h=(await chrome.scripting.executeScript({target:{tabId:t0.id},func:sisipDiWA,args:[t]}))[0].result}catch{h='gagal'}
 i.pakai++;DB.simpan();
 const k=KHUSUS[i.kode]||LANJUT[i.kat];if(!q&&k&&i.kat===kat)pindah(k);else gambar();
 if(h==='masuk')kabar('Masuk ke chat. Cek, lalu tekan kirim.',async()=>{
  const [r]=await chrome.scripting.executeScript({target:{tabId:t0.id},func:urungDiWA,args:[t]});
  if(r.result)pindah(dulu);kabar(r.result?'Dibatalkan.':'Isi chat sudah berubah, hapus manual saja.')});
 else kabar(!ok?'Gagal menyalin, coba klik lagi.':h==='tanpa-chat'?'Tersalin. Buka satu chat dulu, lalu tempel.':'Tersalin. Tempel di chat.')}

// Halaman ubah teks memakai kode yang sama dengan aplikasi HP
const formAsli=KL.gambar.bind(KL);
KL.gambar=()=>{const b=!!KL.edit;$('#kelola').hidden=!b;$('#utama').hidden=b;if(b)formAsli();else gambar()};
const ubah=n=>KL.buka(n);

document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||b.closest('#kelola'))return;const it=n=>DB.item.find(i=>i.n===+n);
 if(b.dataset.kat)pindah(b.dataset.kat);
 if(b.dataset.n)pakai(it(b.dataset.n));
 if(b.dataset.ubah)ubah(+b.dataset.ubah);
 if(b.dataset.salin){const i=it(b.dataset.salin);DB.perluIsi(i)?ubah(i.n):salin(DB.jadi(i)).then(ok=>kabar(ok?'Tersalin. Tempel di chat.':'Gagal menyalin, coba klik lagi.'))}
 if(b.id==='bhs'){DB.bhs=DB.bhs==='ms'?'id':'ms';DB.simpan()}
 if(b.id==='baru')ubah(0);
 if(b.id==='urung'&&urung)urung()});
$('#cari').addEventListener('input',e=>{q=e.target.value.trim();gambar()});
$('#lain').addEventListener('change',e=>{if(e.target.value)pindah(e.target.value)});
$('#baru').innerHTML=ik('tambah');
KL.mulai($('#kelola'));

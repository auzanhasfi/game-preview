const T=[
['cermin-cahaya','Taman Cahaya','Pantulan, bayang-bayang dan pembiasan','Tahun 4',5],
['nafas','Tarik Nafas','Organ pernafasan dan pertukaran gas','Tahun 4',4],
['gema-kelawar','Gema Kelawar','Bunyi bergerak dan dipantulkan','Tahun 4',3],
['rantai-tenaga','Rantai Tenaga','Sumber dan perubahan bentuk tenaga','Tahun 4',5],
['litar-lampu','Litar Lampu','Litar bersiri dan litar selari','Tahun 5',5],
['edar-darah','Penghantar Oksigen','Sistem peredaran darah manusia','Tahun 5',3],
['brek-geseran','Brek Untuk Kancil','Geseran, jarak brek dan laju','Tahun 6',5],
['hayat-bintang','Hayat Bintang','Kelahiran, warna dan pengakhiran bintang','Tingkatan 2',4]];
let s={};try{s=JSON.parse(localStorage.getItem('sains-3d')||'{}')}catch(e){}
const th=['Semua',...new Set(T.map(t=>t[3]))],tp=document.querySelector('.tapis'),gr=document.getElementById('grid');
function lukis(p){tp.innerHTML=th.map(t=>`<button aria-pressed="${t===p}">${t}</button>`).join('');[...tp.children].forEach((b,i)=>b.onclick=()=>lukis(th[i]));
gr.innerHTML=T.filter(t=>p==='Semua'||t[3]===p).map(t=>`<a href="${t[0]}/"><div class="g"><img src="${t[0]}/sampul.jpg" alt="" width="800" height="500"></div><h2>${t[1]}</h2><p>${t[2]}</p><div class="k"><span>${t[3]}, ${t[4]} pelajaran</span>${s[t[0]]?`<i>${Math.round(s[t[0]]*100)}% bintang</i>`:''}</div></a>`).join('')}
lukis('Semua');

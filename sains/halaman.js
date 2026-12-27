const T=[
['pokok-minum', 'Bagaimana Pokok Minum', 'Xilem, fotosintesis, stoma dan buih oksigen', 'Tahun 4, Tingkatan 3', 4],
['kemandirian-haiwan', 'Haiwan Bertahan Hidup', 'Sisik, penyamaran, gurun dan telur', 'Tahun 5', 4],
['rangka-otot', 'Rangka dan Otot', 'Tulang, sendi dan pasangan otot', 'Tahun 5', 3],
['sistem-saraf', 'Saraf', 'Neuron, refleks dan masa tindak balas', 'Tahun 6, Tingkatan 3', 4],
['daya-gerakan', 'Daya dan Gerakan', 'Landaian, neraca spring, tindak balas', 'Tahun 6, Tingkatan 2', 3],
['cas-elektrik', 'Cas Elektrik', 'Lebah, labah-labah, kilat dan belut', 'Tingkatan 2', 5],
['elektromagnet', 'Elektromagnet', 'Kompas, gegelung dan kren', 'Tingkatan 2', 4],
['penjana-elektrik', 'Penjana Elektrik', 'Engkol, turbin dan transformer', 'Tingkatan 3', 4],
['cermin-cahaya','Taman Cahaya','Pantulan, bayang-bayang dan pembiasan','Tahun 4',5],
['nafas','Tarik Nafas','Organ pernafasan dan pertukaran gas','Tahun 4',4],
['gema-kelawar','Gema Kelawar','Bunyi bergerak dan dipantulkan','Tahun 4',3],
['rantai-tenaga','Rantai Tenaga','Sumber dan perubahan bentuk tenaga','Tahun 4',5],
['litar-lampu','Litar Lampu','Litar bersiri dan litar selari','Tahun 5',5],
['edar-darah','Penghantar Oksigen','Sistem peredaran darah manusia','Tahun 5',3],
['brek-geseran','Brek Untuk Kancil','Geseran, jarak brek dan laju','Tahun 6',5],
['hayat-bintang','Hayat Bintang','Kelahiran, warna dan pengakhiran bintang','Tingkatan 2',4]];
let s={};try{s=JSON.parse(localStorage.getItem('sains-3d')||'{}')}catch(e){}
const th=['Semua',...[...new Set(T.flatMap(t=>t[3].split(', ')))].sort((a,b)=>(a[1]==='i')-(b[1]==='i')||a.localeCompare(b))],tp=document.querySelector('.tapis'),gr=document.getElementById('grid');
function lukis(p){tp.innerHTML=th.map(t=>`<button aria-pressed="${t===p}">${t}</button>`).join('');[...tp.children].forEach((b,i)=>b.onclick=()=>lukis(th[i]));
gr.innerHTML=T.filter(t=>p==='Semua'||t[3].split(', ').includes(p)).map(t=>`<a href="${t[0]}/"><div class="g"><img src="${t[0]}/sampul.jpg" alt="" width="800" height="500"></div><h2>${t[1]}</h2><p>${t[2]}</p><div class="k"><span>${t[3].replace(', ',' dan ')}, ${t[4]} pelajaran</span>${s[t[0]]?`<i>${Math.round(s[t[0]]*100)}% siap</i>`:''}</div></a>`).join('')}
lukis('Semua');

/* Pustaka gambar: semua ilustrasi mekanisme digambar dengan SVG bergaya tinta. */
export const T='#1b2433';
const lg=(id,a,x2=0,y2=1)=>`<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${a.map(([o,c])=>`<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;
export const DEF=`<defs>
${lg('kng',[[0,'#f4d27a'],[.35,'#d9a440'],[.75,'#a8741f'],[1,'#7d5312']])}${lg('kngv',[[0,'#8a5d18'],[.25,'#f0cb70'],[.55,'#d09a37'],[1,'#7d5312']],1,0)}
${lg('krm',[[0,'#fdfefe'],[.35,'#cfd8de'],[.7,'#97a4ae'],[1,'#6f7c87']])}${lg('krmv',[[0,'#8894a0'],[.25,'#f7fafb'],[.6,'#c2ccd4'],[1,'#7e8b96']],1,0)}
${lg('mrh',[[0,'#f4745c'],[.5,'#d8422f'],[1,'#9d2618']])}${lg('mrhv',[[0,'#b3301f'],[.3,'#f07058'],[.65,'#d8422f'],[1,'#8f2114']],1,0)}
${lg('tmb',[[0,'#f2a877'],[.4,'#d17a45'],[1,'#8c4a22']])}${lg('hij',[[0,'#59b487'],[.5,'#35906a'],[1,'#1f6249']])}${lg('hijv',[[0,'#246f52'],[.3,'#62bd90'],[.65,'#35906a'],[1,'#1d5c44']],1,0)}
${lg('put',[[0,'#ffffff'],[.6,'#f4f0e4'],[1,'#d9d2bf']])}${lg('kay',[[0,'#e3ae72'],[1,'#c78b4e']])}${lg('gel',[[0,'#3b4656'],[1,'#1c2330']])}${lg('kaca',[[0,'#eaf6fb'],[1,'#c9e2ee']])}
${lg('bay',[[0,'#1b2433'],[1,'#1b243300']])}<linearGradient id="bw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b2433" stop-opacity=".28"/><stop offset="1" stop-color="#1b2433" stop-opacity="0"/></linearGradient>
<linearGradient id="bs" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1b2433" stop-opacity=".22"/><stop offset=".16" stop-color="#1b2433" stop-opacity="0"/><stop offset=".84" stop-color="#1b2433" stop-opacity="0"/><stop offset="1" stop-color="#1b2433" stop-opacity=".22"/></linearGradient>
<radialGradient id="cah"><stop offset="0" stop-color="#fff3c4" stop-opacity=".95"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient>
<pattern id="ars" width="11" height="11" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="11" height="11" fill="#fbf8ee"/><path d="M0 0V11" stroke="#6d7280" stroke-width="2.200"/></pattern>
<pattern id="arsk" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><rect width="10" height="10" fill="#efca72"/><path d="M0 0V10" stroke="#8a5d18" stroke-width="2.200"/></pattern>
<pattern id="tnh" width="150" height="110" patternUnits="userSpaceOnUse"><rect width="150" height="110" fill="#e8c88f"/><g fill="#f6ead0" stroke="#1b2433" stroke-width="1.500"><ellipse cx="24" cy="26" rx="11" ry="7"/><ellipse cx="96" cy="58" rx="8" ry="5"/><ellipse cx="52" cy="88" rx="13" ry="8"/><ellipse cx="128" cy="18" rx="7" ry="5"/></g><g fill="#c79c5c"><circle cx="68" cy="20" r="2"/><circle cx="20" cy="66" r="2"/><circle cx="130" cy="92" r="2.500"/><circle cx="110" cy="32" r="1.800"/></g></pattern>
<filter id="goy" x="-2%" y="-2%" width="104%" height="104%"><feTurbulence type="fractalNoise" baseFrequency=".018" numOctaves="2" seed="5"/><feDisplacementMap in="SourceGraphic" scale="5" xChannelSelector="R" yChannelSelector="G"/></filter></defs>`;
export const SVG=(w,h,isi)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w*1.6|0}" height="${h*1.6|0}">${DEF}<g filter="url(#goy)">${isi}</g></svg>`;
/* bentuk dasar */
export const R=(x,y,w,h,f,r=0,s=2.5)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="${T}" stroke-width="${s}"${s?'':' stroke-opacity="0"'}/>`;
export const F=(x,y,w,h,f,r=0,o=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" opacity="${o}"/>`;
export const D=(d,f='none',s=2.5,x='')=>`<path d="${d}" fill="${f}" stroke="${T}" stroke-width="${s}" stroke-linejoin="round" stroke-linecap="round" ${x}/>`;
export const O=(x,y,r,f,ry=r,s=2.5)=>`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${ry}" fill="${f}" stroke="${T}" stroke-width="${s}"${s?'':' stroke-opacity="0"'}/>`;
export const G=(d,c,w=3,x='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
export const PP=(d,w,c)=>G(d,T,w+5,'style="stroke-linecap:butt"')+G(d,c,w,'style="stroke-linecap:butt"')+G(d,'#ffffff55',w*.22,`transform="translate(${-w*.18} ${-w*.18})"`);
/* pipa terbelah: dinding terarsir dan rongga */
export const PB=(d,w,isi,t=9)=>G(d,T,w+2*t+5,'style="stroke-linecap:butt"')+G(d,'url(#ars)',w+2*t,'style="stroke-linecap:butt"')+G(d,T,w+4,'style="stroke-linecap:butt"')+G(d,isi,w,'style="stroke-linecap:butt"');
export const N=(x,y,t)=>`<g transform="translate(${x} ${y})">${t}</g>`;
/* perabot kecil yang dipakai ulang */
export const tanaman=(x,y,s=1,pot='url(#mrhv)')=>N(x,y,`<g transform="scale(${s})">`+[[-58,-62],[-40,-96],[-14,-118],[16,-112],[42,-92],[60,-56],[-30,-50],[32,-46]].map(([a,b],i)=>D(`M0-18Q${a*.25-10} ${b*.7} ${a} ${b}Q${a*.7+6} ${b*.45} 0-18Z`,i%2?'#4c9a56':'#6cb668',2)).join('')+D('M-26-22H26L20 24H-20Z',pot)+R(-30,-30,60,12,pot,3)+'</g>');
export const buku=(x,y,h=70)=>[['#d8422f',14,1],['#2f86e6',12,.86],['#f2c14e',16,.95],['#35906a',12,.8],['#7a52d6',13,.9]].map(([c,w,k],i,a)=>R(x+a.slice(0,i).reduce((q,b)=>q+b[1]+1,0),y-h*k,w,h*k,c,1,2)).join('');
export const papan=(w,h,c='#f6d9ae',g='#c99a62',l=90)=>F(0,0,w,h,c)+Array.from({length:Math.ceil(w/l)},(_,i)=>G(`M${i*l+20} 0V${h}`,g,2,'opacity=".55"')).join('');
export const ubin=(x,y,w,h,s,c='#fdf8ea',g='#d8ceb4')=>F(x,y,w,h,c)+Array.from({length:Math.ceil(w/s)},(_,i)=>G(`M${x+i*s} ${y}V${y+h}`,g,2)).join('')+Array.from({length:Math.ceil(h/s)},(_,i)=>G(`M${x} ${y+i*s}H${x+w}`,g,2)).join('');
export const botol=(x,y,c,k='#fff')=>R(x-15,y-62,30,62,c,7,2)+R(x-8,y-76,16,15,c,2,2)+R(x-11,y-84,22,9,k,2,2)+F(x-10,y-44,20,26,'#fff8',3);
export const jendela=(x,y,w,h,c='url(#kaca)')=>R(x-10,y-10,w+20,h+20,'url(#put)',2)+R(x,y,w,h,c)+G(`M${x+w/2} ${y}V${y+h}M${x} ${y+h/2}H${x+w}`,T,9)+G(`M${x+w/2} ${y}V${y+h}M${x} ${y+h/2}H${x+w}`,'#fffdf5',5)+R(x-18,y+h+8,w+36,12,'url(#put)',2);
export const radiator=(x,y,n,s,h,f='url(#hijv)')=>R(x-6,y+16,n*s+8,20,f,8)+R(x-6,y+h-38,n*s+8,20,f,8)+Array.from({length:n},(_,i)=>R(x+i*s,y,s-5,h,f,(s-5)/2)).join('')+R(x+4,y+h-6,14,24,f,2)+R(x+n*s-22,y+h-6,14,24,f,2);
/* koordinat rumah: meter ke unit gambar. H untuk bidang potong, HD untuk benda di kedalaman y */
export const H=(x,z)=>[(x+6.5)*100,(9.6-z)*100];
export const HD=(x,y,z)=>{const f=26/(26+y);return H(3.25+(x-3.25)*f,3.6+(z-3.6)*f)};
export const HP=a=>a.map((p,i)=>(i?'L':'M')+(p.length>2?HD(...p):H(...p)).map(v=>v.toFixed(0)).join(' ')).join('');
export const JALUR={
 air:[[[-5.2,-1.6],[-1.3,-1.6],[-1.3,-.5],[6.62,-.5],[6.62,2.72],[7.95,2.72],[8.45,2.8,3.68]],[[6.62,-.5],[8.1,-.5],[8.1,1.05],[8.42,2.7,1.3]],[[7.0,2.72],[7.42,2.8,4.95]],[[7.95,2.72],[8.4,2.72],[9,3,3.75]]],
 listrik:[[[-4.5,-1.15],[-.8,-1.15],[-.8,-.32],[5.7,-.32],[6.02,1.3,.65]],[[6.02,1.3,1.35],[4.07,2.72],[4.07,5.47],[.6,5.47]],[[4.07,5.47],[9.4,5.47]]],
 gas:[[[-4,-1.38],[-.55,-1.38],[-.55,-.66],[5.05,-.66],[5.08,1.3,.12]],[[5.08,1.3,.12],[5.05,-.66],[6.85,-.66],[6.85,1.3],[7.2,2.6,1.35]]],
 panas:[[[7.4,2.6,1.35],[7.12,-.2],[.75,-.2],[.95,3.1,.12]],[[7.12,-.2],[4.1,-.2],[4.1,2.74],[4.45,3.1,3]],[[4.1,2.74],[2.6,2.74],[2.78,3.1,3]]],
 buang:[[[8.42,2.8,.75],[8.6,-.14],[10.13,-.14],[10.13,-1.9],[-5.6,-2.12]],[[8.3,2.9,3],[8.35,2.7],[10.13,2.7],[10.13,-1.9]]]};
export const WP={air:'#2f86e6',listrik:'#7a52d6',gas:'#e6a514',panas:'#e5503a',buang:'#25a575'};
export const rumahPipa=()=>Object.keys(JALUR).map(k=>{const d=JALUR[k].map(HP);return d.map(q=>G(q,T,14)).join('')+d.map(q=>G(q,WP[k],9)).join('')}).join('')+[[-5.2,-1.6,'air'],[-4.5,-1.15,'listrik'],[-4,-1.38,'gas']].map(([x,z,k])=>O(...H(x,z),13,WP[k])).join('')+O(...H(-5.6,-2.12),19,'#22303a');
export const mix=(a,b,t)=>{t=Math.max(0,Math.min(1,t));const h=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),A=h(a),B=h(b);return'#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('')};
export const batas=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),dekati=(v,t,r,dt)=>v+(t-v)*(1-Math.exp(-r*dt)),kom=(v,n=1)=>v.toFixed(n).replace('.',',');

/* Pembelajaran-Q sebenar pada peta petak. Peta: . lantai, # dinding, S mula, G matlamat, L lava, C pengecas, g hadiah kecil */
export const ARAH=[[0,-1],[1,0],[0,1],[-1,0]];
export function rawak(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
export function dunia(peta){const w=peta[0].length,h=peta.length,sel=peta.join('');return{w,h,sel,mula:sel.indexOf('S'),n:w*h}}
export function gerak(D,s,a,licin,R){if(licin&&R()<licin)a=(a+(R()<.5?1:3))%4;const x=s%D.w+ARAH[a][0],y=Math.floor(s/D.w)+ARAH[a][1];if(x<0||y<0||x>=D.w||y>=D.h)return s;const t=y*D.w+x;return D.sel[t]==='#'?s:t}
export const tamat=c=>c==='G'||c==='L'||c==='g';
/* h: {G,L,g,C,langkah}  */
export const ganjaran=(c,h)=>(c==='G'?h.G:c==='L'?h.L:c==='g'?h.g??0:c==='C'?h.C??0:0)+(h.langkah??0);
export function pelatih(D,h,o={}){const Q=new Float64Array(D.n*4),R=rawak(o.benih??1),eps=o.eps??.2,al=o.alfa??.3,ga=o.gama??.95,lc=o.licin??0,maks=o.maks??80;const T={Q,ep:0,jum:[]};
 const pilih=s=>{let b=0,n=0,m=-1e9;for(let a=0;a<4;a++){const q=Q[s*4+a];if(q>m+1e-9){m=q;b=a;n=1}else if(Math.abs(q-m)<=1e-9&&R()<1/++n)b=a}return b};
 T.episod=()=>{let s=D.mula,j=0;const l=[s];for(let k=0;k<maks;k++){const a=R()<eps?Math.floor(R()*4):pilih(s),t=gerak(D,s,a,lc,R),c=D.sel[t],r=ganjaran(c,h);let m=0;if(!tamat(c)){m=-1e9;for(let i=0;i<4;i++)m=Math.max(m,Q[t*4+i])}Q[s*4+a]+=al*(r+ga*m-Q[s*4+a]);s=t;j+=r;l.push(s);if(tamat(c))break}T.ep++;T.jum.push(j);return l};return T}
export const terbaik=(Q,s)=>{let b=-1,m=-1e9,sama=0;for(let a=0;a<4;a++){const q=Q[s*4+a];if(q>m+1e-9){m=q;b=a;sama=1}else if(Math.abs(q-m)<=1e-9)sama++}return sama===4?-1:b};
/* jalankan dasar terbaik; tiada pilihan jelas = rawak */
export function cuba(D,Q,licin=0,benih=9,maks=60){const R=rawak(benih);let s=D.mula;const l=[s];for(let k=0;k<maks;k++){let a=terbaik(Q,s);if(a<0)a=Math.floor(R()*4);s=gerak(D,s,a,licin,R);l.push(s);if(tamat(D.sel[s]))break}return{laluan:l,akhir:D.sel[s],langkah:l.length-1}}
export function kadar(D,Q,licin,n=200){let g=0,L=0;for(let i=0;i<n;i++){const c=cuba(D,Q,licin,1000+i).akhir;if(c==='G')g++;if(c==='L')L++}return{G:g/n,L:L/n}}
/* tiruan: robot hanya tahu petak yang pernah ditunjuk */
export function tiru(D,demo){const m={};for(const l of demo)for(let i=0;i<l.length-1;i++){const d=l[i+1]-l[i],a=d===1?1:d===-1?3:d===D.w?2:0;(m[l[i]]??=[0,0,0,0])[a]++}return m}
export function ikut(D,m,s,maks=60){const l=[s];for(let k=0;k<maks;k++){const v=m[s];if(!v)return{laluan:l,akhir:'?'};const a=v.indexOf(Math.max(...v));const t=gerak(D,s,a,0);s=t;l.push(s);if(tamat(D.sel[s]))break}return{laluan:l,akhir:D.sel[s]}}
export const TAHAP=[
 {aras:'s',mod:'ganjar',peta:['S..#...','.L.#.L.','.......','.#.L#..','.#...#G'],mula:{G:0,L:0,langkah:0},boleh:['G','L'],ep:300,jawab:{G:10,L:-10,langkah:0}},
 {aras:'s',mod:'ganjar',peta:['S.....#','.##.#..','...C...','.#..##.','.L....G'],mula:{G:10,L:-10,C:5,langkah:0},boleh:['G','C','langkah'],ep:400,jawab:{G:10,L:-10,C:0,langkah:-1}},
 {aras:'s',mod:'tunjuk',peta:['...#...','.L...L.','.#.#.#.','...L...','.L...#G'],mulaan:[0,6,14,28],had:3},
 {aras:'u',mod:'latih',peta:['g..S...','.##....','.......','...L.G.','.......'],h:{G:10,g:4,L:-10,langkah:0},boleh:['eps','gama'],mula:{eps:0,gama:.5},ep:1500,jawab:{eps:.5,gama:.9}},
 {aras:'u',mod:'latih',peta:['.......','.......','.......','S.....G','LLLLLLL'],h:{G:10,L:-1,langkah:-1},boleh:['L','langkah'],mula:{L:-1,langkah:-1},eps:.2,gama:.97,alfa:.1,licin:.3,uji:.3,ep:1500,perlu:.9,jawab:{L:-50,langkah:-.1}},
 {aras:'u',mod:'latih',peta:['.......','.#####.','S..L..G','...L...','.......'],h:{G:10,L:-30,langkah:-.2},boleh:['licin','ep'],mula:{licin:0,ep:500},eps:.3,gama:.97,alfa:.1,uji:.3,rahsia:true,perlu:.85,jawab:{licin:.3,ep:2000}}];

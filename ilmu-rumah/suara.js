/* Semua bunyi disintesis di peramban, tidak ada berkas audio. */
let ac,ut,bisu=false;try{bisu=localStorage.getItem('ilmu-rumah-bisu')==='1'}catch(e){}
const siap=()=>{if(!ac){ac=new(window.AudioContext||window.webkitAudioContext)();ut=ac.createGain();ut.gain.value=bisu?0:1;ut.connect(ac.destination)}if(ac.state==='suspended')ac.resume();return ac};
export const senyap=()=>bisu;
export function gantiSenyap(){bisu=!bisu;try{localStorage.setItem('ilmu-rumah-bisu',bisu?'1':'0')}catch(e){}if(ut)ut.gain.value=bisu?0:1;return bisu}
export function nada(f,d=.1,j='triangle',v=.1,ke=f,tunda=0){if(bisu)return;const a=siap(),t=a.currentTime+tunda,o=a.createOscillator(),g=a.createGain();o.type=j;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,ke),t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0006,t+d);o.connect(g).connect(ut);o.start(t);o.stop(t+d+.02)}
let bising;const derau=a=>{if(!bising){bising=a.createBuffer(1,a.sampleRate*2,a.sampleRate);const d=bising.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}const s=a.createBufferSource();s.buffer=bising;s.loop=true;return s};
export function letup(d=.25,f=1200,v=.2){if(bisu)return;const a=siap(),s=derau(a),q=a.createBiquadFilter(),g=a.createGain(),t=a.currentTime;q.type='bandpass';q.frequency.value=f;q.Q.value=.7;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0006,t+d);s.connect(q).connect(g).connect(ut);s.start(t);s.stop(t+d)}
/* bunyi terus-menerus: air, desis, dengung. Volume diatur dengan .v(0..1) */
const aktif=new Set();
export function terus(jenis){const o={g:null,n:0,v(x){if(!o.g){if(x<.01||!ac)return;const a=siap(),s=derau(a),q=a.createBiquadFilter();[q.type,q.frequency.value,q.Q.value]={air:['bandpass',900,.6],desis:['highpass',4200,.3],api:['lowpass',260,.5]}[jenis];o.g=a.createGain();o.g.gain.value=0;s.connect(q).connect(o.g).connect(ut);s.start();o.s=s}o.g.gain.setTargetAtTime(x*({air:.09,desis:.05,api:.3}[jenis]),ac.currentTime,.08)}};aktif.add(o);return o}
export function hentikan(){for(const o of aktif)if(o.s){try{o.g.gain.setTargetAtTime(0,ac.currentTime,.05);o.s.stop(ac.currentTime+.3)}catch(e){}}aktif.clear()}
export const klik=()=>nada(430,.06,'triangle',.08,600),cetek=()=>{nada(1500,.03,'square',.06,300);letup(.05,2600,.25)},bip=()=>nada(3000,.16,'square',.035);
addEventListener('pointerdown',()=>{if(!bisu)siap()},{passive:true});

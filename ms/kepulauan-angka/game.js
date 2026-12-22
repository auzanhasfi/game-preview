import * as T from './assets/three.module.js';
import { worlds,createWorld,clearWorld,makeParticles } from './world.js';
import { questionFor } from './questions.js';

const $=id=>document.getElementById(id);
const clamp=T.MathUtils.clamp, mix=T.MathUtils.lerp;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const moveKeys=new Set(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyA','KeyD','KeyW','KeyS','Space']);
const storageKey='kepulauan-angka-run-v1';
const names={jump:'pop',gem:'koin',gate:'loceng',right:'siap',wrong:'whoosh',fall:'jatuh',island:'kilau',win:'akhir'};

function load(key){
  try{return JSON.parse(localStorage.getItem(key));}catch{return null;}
}
function save(key,value){
  try{localStorage.setItem(key,JSON.stringify(value));}catch{/* Storage may be disabled. */}
}
let sound=load(storageKey+'-sound')!==false;
const effects=new Map();
function play(name,volume=.28,rate=1){
  if(!sound)return;
  let audio=effects.get(name);
  if(!audio){
    audio=new Audio('./audio/'+names[name]+'.mp3');
    effects.set(name,audio);
  }
  audio.volume=volume;audio.playbackRate=rate;audio.currentTime=0;
  audio.play().catch(()=>{});
}
function syncSound(){
  $('sound').setAttribute('aria-pressed',String(sound));
  $('sound-label').textContent=sound?'Bunyi hidup':'Bunyi senyap';
}
$('sound').addEventListener('click',()=>{
  sound=!sound;save(storageKey+'-sound',sound);syncSound();
  if(sound)play('jump');
  else for(const effect of effects.values())effect.pause();
});
syncSound();

function readRun(){
  const data=load(storageKey);
  if(!data||!Number.isInteger(data.level)||data.level<0||data.level>=worlds.length||
    !Number.isInteger(data.seed)|| !Number.isInteger(data.solved)||
    data.solved<data.level*2||data.solved>data.level*2+2||!Array.isArray(data.collected) ||
    data.collected.some(id=>typeof id!=='string'||!/^[0-2]:(?:[0-9]|1[0-2])$/.test(id)))return null;
  return data;
}
let state='intro', run=null, world, activeQuestion, activeGate, attempts=0;
let toastTimer, quizTimer, startedAt=0, last=performance.now();
let input=new Set(), jumpBuffer=0, coyote=0, dust=0, landing=0;
const player={x:0,y:0,z:0,vx:0,vy:0,vz:0,support:null,heading:0};
const camAt=new T.Vector3(), camTarget=new T.Vector3();
const scene=new T.Scene();
const camera=new T.PerspectiveCamera(38,1,.12,180);
const hemi=new T.HemisphereLight(0xfff8d6,0x739095,2.1);
scene.add(hemi);
const sun=new T.DirectionalLight(0xffe6b7,2.45);
sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);
Object.assign(sun.shadow.camera,{left:-21,right:21,top:17,bottom:-16,near:1,far:52});
sun.shadow.normalBias=.045;sun.shadow.bias=-.0002;
scene.add(sun,sun.target);
const rim=new T.DirectionalLight(0xd8fcff,1.35);rim.position.set(-12,6,-8);scene.add(rim);
const vfx=makeParticles(scene,120);
let renderer;

function setState(next){
  state=next;input.clear();jumpBuffer=0;
  $('intro').hidden=next!=='intro';
  $('hud').hidden=next==='intro';
  $('touch').hidden=next!=='play';
  $('stage').dataset.state=next;
}
function updateHud(){
  $('chapter').textContent='PULAU '+(run.level+1)+' / '+worlds.length;
  $('zone-name').textContent=worlds[run.level].name;
  $('gems').textContent=run.collected.length;
  $('gates').textContent=run.solved+' / 6';
  setRoute(run.level);
}
function setRoute(level){
  document.querySelectorAll('.journey li').forEach((li,i)=>{
    if(i===level)li.setAttribute('aria-current','step');
    else li.removeAttribute('aria-current');
  });
}
function notice(message,duration=2900){
  clearTimeout(toastTimer);
  $('toast').hidden=false;$('toast').textContent=message;
  toastTimer=setTimeout(()=>{$('toast').hidden=true;},duration);
}
function focusArena(){ $('scene').focus({preventScroll:true}); }

function displayIntro(){
  clearTimeout(quizTimer);clearTimeout(toastTimer);
  $('toast').hidden=true;
  clearWorld(scene,world);vfx.clear();
  world=createWorld(scene,0,true);
  world.hero.root.position.set(5.05,-.1,1.52);
  world.hero.root.scale.setScalar(1.90);
  setState('intro');setRoute(0);
  $('continue').hidden=!readRun();
  startedAt=0;placeCamera(1,0);
}

function loadLevel(){
  clearWorld(scene,world);vfx.clear();
  world=createWorld(scene,run.level);startedAt=0;
  for(const gate of world.gates){
    gate.solved=run.solved>run.level*2+gate.index;
    gate.open=gate.solved?1:0;gate.solid.enabled=gate.solved;gate.door.visible=!gate.solved;
  }
  world.gems.forEach((gem,i)=>{gem.item.visible=!run.collected.includes(run.level+':'+i);});
  resetPlayer();placeCamera(1,0);updateHud();
}
function checkpoint(){
  const solvedHere=run.solved-run.level*2;
  return solvedHere===0?0:world.gates[solvedHere-1].x+.45;
}
function resetPlayer(){
  Object.assign(player,{x:checkpoint(),y:0,z:0,vx:0,vy:0,vz:0,support:null,heading:Math.PI/2});
  player.support=world.platforms.find(p=>!p.bridge&&covers(p,player.x,0));
  coyote=.1;jumpBuffer=0;landing=0;
  world.hero.root.position.set(player.x,0,0);
}
function start(continuing){
  const previous=continuing&&readRun();
  run=previous||{level:0,seed:Math.floor(Math.random()*1_000_000_000),solved:0,collected:[]};
  save(storageKey,run);
  setState('play');loadLevel();focusArena();play('island',.20);
  notice(previous?'Titik simpan dimuat.': 'Gerak ke kanan, kumpul kristal, kemudian lompat melepasi jurang.',3700);
}

function openQuestion(gate){
  activeGate=gate;activeQuestion=questionFor(run.level,gate.index,run.seed);attempts=0;
  setState('quiz');
  $('pause').disabled=true;
  $('quiz-title').textContent=activeQuestion.title;
  $('quiz-step').textContent='GERBANG '+(run.solved+1)+' DARIPADA 6';
  $('quiz-prompt').textContent=activeQuestion.prompt;
  $('equation').textContent=activeQuestion.equation;
  $('feedback').textContent='';$('feedback').classList.remove('correct');
  $('answer').value='';$('answer').disabled=false;$('answer').removeAttribute('aria-invalid');
  $('check').disabled=false;
  $('hint').disabled=false;$('hint').setAttribute('aria-expanded','false');$('hint').textContent='Lihat petunjuk';
  $('hint-panel').hidden=true;
  $('hint-text').textContent=activeQuestion.hint;
  $('hint-model').replaceChildren();
  const groups=activeQuestion.boxes?Array(activeQuestion.boxes).fill(0):activeQuestion.groups;
  groups.forEach((size,i)=>{
    const cluster=document.createElement('span');
    cluster.className='hint-group'+(activeQuestion.removed===i?' removed':'');
    if(!size)cluster.textContent='□';
    for(let j=0;j<size;j++)cluster.append(document.createElement('i'));
    $('hint-model').append(cluster);
  });
  play('gate',.24);
  $('quiz').showModal();
  if(matchMedia('(pointer:coarse)').matches)$('hint').focus({preventScroll:true});
  else $('answer').focus({preventScroll:true});
}
function toggleHint(show){
  $('hint-panel').hidden=!show;
  $('hint').setAttribute('aria-expanded',String(show));
  $('hint').textContent=show?'Tutup petunjuk':'Lihat petunjuk';
}
$('hint').addEventListener('click',()=>toggleHint($('hint-panel').hidden));
$('quiz').addEventListener('cancel',event=>event.preventDefault());
$('answer-form').addEventListener('submit',event=>{
  event.preventDefault();
  if(state!=='quiz'||$('check').disabled)return;
  if(Number($('answer').value)!==activeQuestion.answer){
    attempts++;
    $('answer').setAttribute('aria-invalid','true');
    $('feedback').textContent='Belum tepat. Cuba kira sekali lagi.';
    play('wrong',.16,.95);$('answer').focus();$('answer').select();
    if(attempts>=2)toggleHint(true);
    return;
  }
  const gate=activeGate;
  gate.solved=true;run.solved++;
  save(storageKey,run);updateHud();
  $('answer').removeAttribute('aria-invalid');
  $('answer').disabled=true;$('check').disabled=true;$('hint').disabled=true;
  $('feedback').textContent='Betul! Jambatan sudah menyala.';
  $('feedback').classList.add('correct');play('right',.29);
  vfx.burst(gate.x,1.1,0,0x83fbd1,reduced.matches?9:36,1.3);
  quizTimer=setTimeout(()=>{
    $('quiz').close();$('pause').disabled=false;
    setState('play');focusArena();
    notice('Jambatan terbuka. Ikut laluan kristal!');
  },750);
});

function intermission(kind){
  setState(kind);
  const dialog=$('break');
  const completed=run.level+1;
  if(kind==='pause'){
    $('break-title').textContent='Pengembaraan dijeda';
    $('break-message').textContent='Rumi menunggu awak.';
    $('break-action').textContent='Sambung bermain';
  }else if(kind==='island'){
    $('break-title').textContent=worlds[run.level].name+' menyala!';
    $('break-message').textContent='Dua gerbang terbuka. Teruskan ke '+worlds[completed].name+'.';
    $('break-action').textContent='Terbang ke pulau seterusnya';
    run.level++;save(storageKey,run);play('island',.26);
  }else{
    $('break-title').textContent='Rumah api menyala!';
    $('break-message').textContent='Enam gerbang terbuka dan '+run.collected.length+' kristal terkumpul. Kepulauan ini selamat!';
    $('break-action').textContent='Main lagi';
    save(storageKey,null);play('win',.35);
  }
  dialog.showModal();$('break-action').focus();
}

function celebrate(){
  const final=run.level===worlds.length-1;
  setState('celebration');
  player.vx=0;player.vz=0;
  vfx.burst(59.4,1.8,0,0xffd170,reduced.matches?13:58,1.5);
  if(final){
    vfx.burst(60.2,6,-3.45,0x9dffe5,reduced.matches?5:37,1.7);
    notice('Rumah api menyala!',1550);
  }
  setTimeout(()=>intermission(final?'win':'island'),reduced.matches?350:final?1750:850);
}
function closeBreak(){
  const previous=state;
  $('break').close();
  if(previous==='win'){displayIntro();return;}
  if(previous==='island'){loadLevel();notice('Pulau baharu! Ikut kristal dan perhatikan tempat berpijak.',3400);}
  setState('play');focusArena();
}
$('break-action').addEventListener('click',closeBreak);
$('break').addEventListener('cancel',event=>{
  event.preventDefault();
  if(state==='pause')closeBreak();
});
$('menu').addEventListener('click',()=>{
  $('break').close();displayIntro();$('start').focus();
});
$('pause').addEventListener('click',()=>{if(state==='play')intermission('pause');});
$('start').addEventListener('click',()=>start(false));
$('continue').addEventListener('click',()=>start(true));

window.addEventListener('keydown',event=>{
  if(state!=='play')return;
  if(event.code==='Escape'){event.preventDefault();intermission('pause');return;}
  if(!moveKeys.has(event.code)||(event.code==='Space'&&document.activeElement?.tagName==='BUTTON'))return;
  event.preventDefault();
  input.add(event.code);
  if(event.code==='Space'&&!event.repeat)jumpBuffer=.16;
});
window.addEventListener('keyup',event=>input.delete(event.code));
window.addEventListener('blur',()=>{input.clear();jumpBuffer=0;});
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){input.clear();jumpBuffer=0;}
});
for(const button of document.querySelectorAll('[data-key]')){
  const key=button.dataset.key;
  const pointers=new Set();
  button.addEventListener('pointerdown',event=>{
    if(state!=='play')return;
    event.preventDefault();pointers.add(event.pointerId);
    button.setPointerCapture(event.pointerId);
    input.add(key);if(key==='Space')jumpBuffer=.16;
  });
  function release(event){
    pointers.delete(event.pointerId);
    if(!pointers.size)input.delete(key);
  }
  button.addEventListener('pointerup',release);
  button.addEventListener('pointercancel',release);
  button.addEventListener('lostpointercapture',release);
}

function pressed(a,b){return input.has(a)||input.has(b);}
function covers(p,x,z){
  const ax=Math.abs(x-p.x), az=Math.abs(z-p.z);
  const cut=Math.min(p.w,p.d)*.15;
  return ax<p.w/2+.12&&az<p.d/2+.12&&ax+az<(p.w+p.d)/2-cut+.16;
}
function physics(dt){
  for(const mover of world.movers){
    const p=mover.solid, before=p.z;
    p.z=mover.original+Math.sin(startedAt*mover.rate)*mover.amp;
    p.at.position.z=p.z;
    if(player.support===p)player.z+=p.z-before;
  }
  const dx=Number(pressed('ArrowRight','KeyD'))-Number(pressed('ArrowLeft','KeyA'));
  const dz=Number(pressed('ArrowDown','KeyS'))-Number(pressed('ArrowUp','KeyW'));
  const length=Math.hypot(dx,dz)||1;
  const steer=1-Math.exp(-dt*(player.support?14:10));
  player.vx=mix(player.vx,dx/length*8.15,steer);
  player.vz=mix(player.vz,dz/length*6.4,steer);
  if(dx||dz)player.heading=Math.atan2(dx,dz);
  jumpBuffer=Math.max(0,jumpBuffer-dt);
  coyote=player.support?.112:Math.max(0,coyote-dt);
  if(jumpBuffer>0&&coyote>0){
    player.vy=9.2;player.support=null;jumpBuffer=0;coyote=0;
    play('jump',.22,1.12);
    vfx.burst(player.x,player.y+.07,player.z,0xffefc6,reduced.matches?4:10,.62);
  }
  const oldY=player.y;
  const locked=world.gates.find(gate=>!gate.solved);
  player.x=clamp(player.x+player.vx*dt,-6,62.5);
  player.z=clamp(player.z+player.vz*dt,-6,6);
  if(locked&&player.x>locked.x-1.65){
    player.x=locked.x-1.65;
    if(Math.abs(player.z)<2.6&&player.y<2.2&&player.y>-.12){openQuestion(locked);return;}
    player.vx=0;
  }
  player.vy-=22.7*dt;
  player.y+=player.vy*dt;
  const oldSupport=player.support;
  player.support=null;
  if(player.vy<=0){
    for(const p of world.platforms){
      if(p.enabled===false||oldY<p.y-.03||player.y>p.y||!covers(p,player.x,player.z))continue;
      if(!player.support||p.y>player.support.y)player.support=p;
    }
    if(player.support){
      if(!oldSupport&&player.vy<-3){
        landing=.17;
        vfx.burst(player.x,player.support.y+.065,player.z,0xffefc6,reduced.matches?3:8,.62);
      }
      player.y=player.support.y;player.vy=0;
    }
  }
  if(player.y<-4.8){
    play('fall',.19);resetPlayer();placeCamera(1,0);
    notice('Awan menangkap Rumi. Cuba lompat lagi!',2200);
    return;
  }
  world.gems.forEach((gem,i)=>{
    if(!gem.item.visible||Math.abs(gem.y-player.y-.58)>.95||Math.hypot(gem.x-player.x,gem.z-player.z)>.67)return;
    gem.item.visible=false;run.collected.push(run.level+':'+i);save(storageKey,run);updateHud();
    play('gem',.19,1+(run.collected.length%5)*.045);
    vfx.burst(gem.x,gem.y,gem.z,0xffd170,reduced.matches?5:15,.8);
  });
  if(run.solved===(run.level+1)*2&&player.x>58.3&&Math.abs(player.z)<2.6&&player.support){
    celebrate();
  }
}

function poseHero(dt,time,intro){
  const hero=world.hero, pace=Math.hypot(player.vx,player.vz);
  if(intro){
    hero.root.rotation.y=-.14+Math.sin(time*.8)*.20;
    hero.pivot.position.y=reduced.matches?0:Math.sin(time*2.6)*.055;
    hero.head.rotation.z=-.11;
    hero.arms[1].rotation.z=-1.18+Math.sin(time*5)*.18;
    return;
  }
  hero.root.position.set(player.x,player.y,player.z);
  const angle=player.heading-hero.root.rotation.y;
  hero.root.rotation.y+=Math.atan2(Math.sin(angle),Math.cos(angle))*(1-Math.exp(-dt*14));
  const stride=Math.sin(time*(pace>1?13:5))*Math.min(.72,pace*.094);
  hero.legs.forEach((leg,i)=>{leg.rotation.x=player.support?stride*(i?1:-1):i?.42:-.73;});
  hero.arms.forEach((arm,i)=>{arm.rotation.x=player.support?-stride*(i?1:-1):-.66;arm.rotation.z=i?.22:-.22;});
  hero.head.rotation.x=-.06-Math.min(.15,pace*.02);
  hero.pivot.position.y=player.support&&!reduced.matches?Math.abs(stride)*.075:0;
  landing=Math.max(0,landing-dt);
  hero.pivot.scale.set(1+landing*.55,1-landing*.85,1+landing*.55);
  hero.pivot.rotation.x=player.support?pace*.024:-.12;
  hero.tail.rotation.x=Math.sin(time*7)*.24;
  dust-=dt;
  if(state==='play'&&pace>4&&player.support&&dust<0&&!reduced.matches){
    vfx.burst(player.x,player.y+.04,player.z,0xe9e0bd,2,.35);dust=.095;
  }
}
function placeCamera(alpha,time){
  const intro=state==='intro', narrow=camera.aspect<1.05;
  const drift=reduced.matches?0:Math.sin(time*.48)*.36;
  if(intro){
    if(narrow){
      camAt.set(9.6+drift,7.3,17.8);camTarget.set(5.9,-1.75,-.6);
    }else{
      camAt.set(-1.2+drift,7.0,17.4);camTarget.set(-.25,1.15,-1.35);
    }
  }else{
    const x=player.x;
    const y=Math.max(0,player.y)*.35;
    camAt.set(x+(narrow?-1.1:-.6), (narrow?9:8.6)+y, (narrow?17:16)+player.z*.36);
    camTarget.set(x+(narrow?2.1:4.25),.8+y,player.z*.30-.4);
    if(world.tower&&(state==='celebration'||state==='win')){
      camAt.set(56,8.6,narrow?16:15);
      camTarget.set(59.9,3.15,-1.7);
    }
  }
  camera.position.lerp(camAt,alpha);
  currentTarget.lerp(camTarget,alpha);camera.lookAt(currentTarget);
  sun.position.set(camTarget.x-7,15,10);sun.target.position.set(camTarget.x,0,0);
}
const currentTarget=new T.Vector3();

function animateWorld(time,dt){
  for(const {at,x,y,phase} of world.clouds){
    at.position.x=x+Math.sin(time*.18+phase)*1.0;
    at.position.y=y+Math.sin(time*.21+phase)*.21;
  }
  for(const {at,y,phase} of world.air){
    at.position.y=y+Math.sin(time*.55+phase)*.37;
    at.rotation.y=time*.43+phase;
  }
  for(const gem of world.gems){
    gem.item.rotation.y=time*1.9+gem.phase;
    gem.item.position.y=gem.y+Math.sin(time*3+gem.phase)*.11;
  }
  for(const gate of world.gates){
    if(gate.solved)gate.open=Math.min(1,gate.open+dt*2.6);
    gate.door.visible=gate.open<.99;
    gate.door.scale.y=1-gate.open;
    gate.planks.forEach((plank,i)=>{
      const amount=clamp(gate.open*1.42-i*.055,0,1);
      plank.visible=amount>0;plank.position.y=-((1-amount)**2)*2;
      plank.rotation.z=(1-amount)*.33;
    });
    gate.solid.enabled=gate.open>=1;
  }
  world.finish.light.rotation.y=time*1.1;
  world.finish.light.position.y=1.95+Math.sin(time*2.2)*.15;
  world.finish.halo.rotation.z=time*.5;
  if(world.tower){
    const lit=state==='celebration'||state==='win';
    world.tower.beam.visible=lit;
    world.tower.beam.rotation.y=reduced.matches?0:time*.8;
    world.tower.lamp.material.emissive.setHex(lit?0xffc86a:0x000000);
    world.tower.lamp.material.emissiveIntensity=lit?1.8:0;
  }
}
function resize(){
  const {clientWidth:w,clientHeight:h}=$('stage');
  if(!w||!h)return;
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));
  renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();
  if(world)placeCamera(1,0);
}
function frame(now){
  requestAnimationFrame(frame);
  const dt=Math.min(.05,Math.max(0,(now-last)/1000));last=now;
  if(document.hidden)return;
  if(state==='play'){
    startedAt+=dt;
    const steps=Math.max(1,Math.ceil(dt/.012));
    for(let i=0;i<steps&&state==='play';i++)physics(dt/steps);
  }
  const time=reduced.matches&&state==='intro'?0:now/1000;
  animateWorld(time,dt);
  poseHero(dt,time,state==='intro');
  vfx.update(dt);
  placeCamera(1-Math.exp(-dt*5.3),time);
  renderer.render(scene,camera);
}

try{
  renderer=new T.WebGLRenderer({canvas:$('scene'),antialias:true,powerPreference:'high-performance',alpha:false});
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
  renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.06;
  resize();displayIntro();renderer.render(scene,camera);
  new ResizeObserver(resize).observe($('stage'));
  $('start').disabled=false;
  requestAnimationFrame(frame);
}catch(error){
  $('loading').textContent='Arena 3D gagal dimuatkan. Cuba muat semula dalam pelayar yang menyokong WebGL 2.';
  console.error(error);
}

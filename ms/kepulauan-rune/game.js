(() => {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const T = THREE;
  const {data, createWorld, releaseWorld, clamp} = RuneWorld;
  const ids = ['grove','sky','fort'];
  const defaults = {coins:0, runes:[], difficulty:'mudah', muted:false};
  const storageKey = 'dunia-clawd-kepulauan-rune-v1';
  let save = {...defaults};
  try {
    const old = JSON.parse(localStorage.getItem(storageKey));
    if (old && typeof old === 'object') {
      save = {
        coins: Number.isSafeInteger(old.coins) && old.coins >= 0 ? old.coins : 0,
        runes: Array.isArray(old.runes) ? ids.filter((id)=>old.runes.includes(id)) : [],
        difficulty: ['mudah','sedang','sulit'].includes(old.difficulty) ? old.difficulty : 'mudah',
        muted: old.muted === true
      };
    }
  } catch {}

  const music = (() => {
    const chords = [[50,57,60,65],[46,53,57,60],[53,60,64,67],[48,55,62,64]];
    const tunes = {
      hub:[69,74,null,76,77,null,76,72,67,null,69,null,72,74,null,69],
      grove:[77,81,null,79,77,null,74,72,69,72,null,74,77,null,76,72],
      sky:[74,null,81,79,76,null,84,null,82,79,null,77,76,72,null,74],
      fort:[62,65,null,69,null,65,62,null,60,null,63,65,67,null,63,60]
    };
    let ctx, bus, bed, timer, next, step=0, zone='hub';
    function tone(midi, at, duration, volume, voice, destination, attack=.022){
      const osc=ctx.createOscillator(), envelope=ctx.createGain();
      osc.type=voice;
      osc.frequency.value=440*Math.pow(2,(midi-69)/12);
      envelope.gain.setValueAtTime(.0001,at);
      envelope.gain.exponentialRampToValueAtTime(volume,at+attack);
      envelope.gain.exponentialRampToValueAtTime(.0001,at+duration);
      osc.connect(envelope).connect(destination);
      osc.start(at);
      osc.stop(at+duration+.02);
    }
    function schedule(){
      if(ctx.state!=='running'||save.muted||document.hidden) return;
      if(next<ctx.currentTime) next=ctx.currentTime+.05;
      const beat=zone==='fort'?.31:zone==='grove'?.35:.4;
      while(next<ctx.currentTime+.22){
        const bank=chords[Math.floor(step/8)%chords.length];
        if(step%8===0){
          bank.forEach((n,i)=>tone(zone==='fort'?n-2:n,next+i*.035,beat*7.5,.044,'sine',bed,.27));
          tone(bank[0]-12,next,beat*3.4,.115,'sine',bed,.07);
        }
        if(step%2===0){
          const n=bank[[0,2,1,3][Math.floor(step/2)%4]]+12;
          tone(n,next,beat*2.2,.053,'triangle',bed);
          tone(n,next+.18,beat*2.6,.016,'sine',bed);
        }
        const note=tunes[zone][step%16];
        if(note) {
          tone(note,next+.018,beat*2.9,.078,'sine',bed);
          tone(note+12,next+.018,beat*.85,.018,'sine',bed);
        }
        next+=beat;
        step++;
      }
    }
    function start(){
      if(save.muted) return;
      const Audio=window.AudioContext||window.webkitAudioContext;
      if(!Audio) return;
      try{
        if(!ctx){
          ctx=new Audio();
          bus=ctx.createGain();
          bus.gain.value=.65;
          bus.connect(ctx.destination);
          bed=ctx.createGain();
          bed.gain.value=.48;
          bed.connect(bus);
          next=ctx.currentTime+.06;
          timer=setInterval(schedule,90);
        }
        bus.gain.setTargetAtTime(.65,ctx.currentTime,.1);
        ctx.resume().then(schedule).catch(()=>{});
      }catch{}
    }
    function effect(kind){
      if(!ctx||save.muted||ctx.state!=='running') return;
      const notes={ok:[74,78,81],wrong:[57,53],jump:[62,67],portal:[62,69,74,81],pulse:[52,64,76],win:[62,66,69,74,78,81],fall:[55,49]}[kind];
      notes?.forEach((n,i)=>tone(n,ctx.currentTime+.045*i,.19+i*.025,.12,i===0?'triangle':'sine',bus));
    }
    return {
      start,effect,
      zone(id){if(zone!==id){zone=id;step=0;}},
      toggle(){if(save.muted){if(ctx) bus.gain.setTargetAtTime(.0001,ctx.currentTime,.08);}else start();},
      pause(){if(ctx) ctx.suspend().catch(()=>{});},
      destroy(){clearInterval(timer);if(ctx) ctx.close().catch(()=>{});}
    };
  })();

  const keyboard=new Set(), movement=new T.Vector2(), touch=new T.Vector2();
  const velocity=new T.Vector3(), temporary=new T.Vector3();
  const eye=new T.Vector3(), aim=new T.Vector3(), focus=new T.Vector3();
  let world, renderer, camera, nearest;
  let frame=0,lastFrame=0,clock=0,timeInWorld=0,walk=0,lastMap=0,quality=1,slowFrames=0;
  let angle=0,pitch=.4,distance=8.4,grounded=true,jumpQueued=0,grace=0;
  let hits=0,fruitCount=0,lockUntil=0,attack=0;
  let toastTimer, pointer=null, stickPointer=null, cardFocus=null, uiFocus=null;
  const bursts=[];
  const ctxMap=$('minimap').getContext('2d');
  const dialog=$('dialog');
  const dialogContent=$('dialog-content');

  function persist(){
    try{localStorage.setItem(storageKey,JSON.stringify(save));}catch{}
    $('lobby-coins').textContent=$('game-coins').textContent=save.coins.toLocaleString('ms-MY');
    $('start-label').textContent=save.runes.length?'Sambung ekspedisi':'Mula ekspedisi';
    document.querySelectorAll('.audio').forEach((b)=>{
      b.textContent=save.muted?'♫̸':'♫';
      b.setAttribute('aria-label',save.muted?'Hidupkan bunyi':'Senyapkan bunyi');
      b.setAttribute('aria-pressed',String(save.muted));
    });
    document.querySelectorAll('.card').forEach((card)=>{
      const d=data[card.dataset.world];
      card.querySelector('.card-art span').textContent=save.runes.includes(card.dataset.world)?'✓ RUNE DIPEROLEH':d.label;
    });
  }

  function initRenderer(){
    if(renderer) return;
    const view=$('viewport');
    renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
    renderer.outputColorSpace=T.SRGBColorSpace;
    renderer.toneMapping=T.ACESFilmicToneMapping;
    renderer.toneMappingExposure=1.06;
    renderer.shadowMap.enabled=true;
    renderer.shadowMap.type=T.PCFSoftShadowMap;
    view.append(renderer.domElement);
    camera=new T.PerspectiveCamera(58,1,.1,210);
    resize();
    renderer.domElement.addEventListener('webglcontextlost',(event)=>{
      event.preventDefault();
      leaveWorld();
      openDialog('Paparan dijeda','Sambungan WebGL terputus. Cuba buka dunia ini sekali lagi.');
    });
  }
  function resize(){
    if(!renderer||$('game').hidden) return;
    const {clientWidth:w,clientHeight:h}=$('viewport');
    if(!w||!h) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio||1,w<750?1.45:1.65)*quality);
    renderer.setSize(w,h,false);
    camera.aspect=w/h;
    camera.fov=w<h?65:58;
    camera.updateProjectionMatrix();
  }
  function resetInputs(){
    keyboard.clear();
    touch.set(0,0);
    $('stick').firstElementChild.style.transform='';
    jumpQueued=0;
    pointer=null;
    stickPointer=null;
  }
  function dropBursts(){
    while(bursts.length) {
      const {object}=bursts.pop();
      object.removeFromParent();
      object.geometry.dispose();
      object.material.dispose();
    }
  }
  function enterWorld(id){
    const fromLobby = $('game').hidden;
    if(fromLobby) cardFocus = document.activeElement;
    music.start();
    try{
      $('lobby').hidden=true;
      $('game').hidden=false;
      initRenderer();
      dropBursts();
      releaseWorld(world);
      world=createWorld(id,renderer);
    }catch(error){
      console.error(error);
      leaveWorld();
      openDialog('WebGL tidak disokong','Buka permainan ini dalam pelayar yang menyokong grafik 3D.');
      return;
    }
    if(dialog.open) dialog.close();
    resetInputs();
    nearest=null;
    $('interact').hidden=true;
    hits=0;
    fruitCount=0;
    lockUntil=0;
    attack=0;
    timeInWorld=0;
    lastMap=-1;
    angle=0;
    pitch=.41;
    distance=innerWidth<650?7.4:8.7;
    $('world-title').textContent=data[id].title;
    resetPlayer();
    $('toast').classList.remove('show');
    updateMission();
    resize();
    music.zone(id);
    music.effect('portal');
    lastFrame=performance.now();
    if(!frame) frame=requestAnimationFrame(loop);
  }
  function resetPlayer(message){
    if(!world) return;
    world.avatar.group.position.copy(world.checkpoint);
    world.avatar.group.rotation.y=angle;
    velocity.set(0,0,0);
    grounded=true;
    grace=.1;
    walk=0;
    jumpQueued=0;
    alignCamera(1);
    if(message){music.effect('fall');notify(message);}
  }
  function leaveWorld(){
    if(dialog.open) dialog.close();
    resetInputs();
    if(frame) cancelAnimationFrame(frame);
    frame=0;
    dropBursts();
    releaseWorld(world);
    world=nearest=null;
    $('game').hidden=true;
    $('lobby').hidden=false;
    music.zone('hub');
    persist();
    if(cardFocus instanceof HTMLElement) cardFocus.focus({preventScroll:true});
  }
  function notify(message){
    $('toast').textContent=message;
    $('toast').classList.add('show');
    clearTimeout(toastTimer);
    toastTimer=setTimeout(()=>$('toast').classList.remove('show'),2150);
  }
  function updateMission(){
    const id=world.id;
    const total=data[id].total||3;
    const value=id==='hub'?save.runes.length:id==='grove'?fruitCount:hits;
    const current={
      hub:['Pulihkan tiga rune',`${value}/3 rune · Dekati portal, kemudian tekan E.`],
      grove:['Isi Altar Matahari',value===total?'Empat buah terkumpul · Aktifkan altar di hujung kebun.':`${value}/${total} buah · Dekati buah untuk menuai.`],
      sky:['Hidupkan meterai langit',`${value}/${total} meterai · Lompat merentasi jurang. Setiap meterai menjadi titik simpan.`],
      fort:['Tewaskan golem batu',`${value}/${total} golem · Dekati golem dan jawab soalan untuk menembak rune.`]
    }[id];
    $('mission-title').textContent=current[0];
    $('mission-detail').textContent=world.complete?'Rune sudah pulih. Awak boleh kembali ke peta.':current[1];
    $('mission-bar').style.width=(value/total*100)+'%';
  }
  function alignCamera(factor){
    const pos=world.avatar.group.position;
    const zoom=distance;
    const flat=Math.cos(pitch)*zoom;
    eye.set(pos.x+Math.sin(angle)*flat,pos.y+1.35+Math.sin(pitch)*zoom,pos.z+Math.cos(angle)*flat);
    const lead=innerWidth<650?.85:1.45;
    aim.set(pos.x-Math.sin(angle)*lead,pos.y+1.45,pos.z-Math.cos(angle)*lead);
    camera.position.lerp(eye,factor);
    focus.lerp(aim,factor);
    camera.lookAt(focus);
  }
  function physics(dt){
    const av=world.avatar, player=av.group, p=player.position;
    const forward=Number(keyboard.has('KeyW')||keyboard.has('ArrowUp'))-Number(keyboard.has('KeyS')||keyboard.has('ArrowDown'))-touch.y;
    const strafe=Number(keyboard.has('KeyD')||keyboard.has('ArrowRight'))-Number(keyboard.has('KeyA')||keyboard.has('ArrowLeft'))+touch.x;
    movement.set(strafe,forward);
    if(movement.lengthSq()>1) movement.normalize();
    const sprint=keyboard.has('ShiftLeft')||keyboard.has('ShiftRight');
    const speed=sprint?8.35:6.25;
    const cosine=Math.cos(angle), sine=Math.sin(angle);
    const acceleration=1-Math.exp(-dt*(grounded?16:9));
    velocity.x+=(speed*(movement.x*cosine-movement.y*sine)-velocity.x)*acceleration;
    velocity.z+=(speed*(-movement.y*cosine-movement.x*sine)-velocity.z)*acceleration;
    p.x+=velocity.x*dt;
    p.z+=velocity.z*dt;
    if(grounded) grace=.12; else grace-=dt;
    jumpQueued-=dt;
    if(jumpQueued>0&&grace>0){
      velocity.y=10.35;
      jumpQueued=grace=0;
      grounded=false;
      music.effect('jump');
    }
    const previous=p.y;
    velocity.y-=22*dt;
    p.y+=velocity.y*dt;
    let floor=-Infinity;
    for(const g of world.grounds){
      if(Math.abs(p.x-g.x)<=g.w/2+.055&&Math.abs(p.z-g.z)<=g.d/2+.055&&g.y>floor&&previous>=g.y-.12) floor=g.y;
    }
    grounded=velocity.y<=0&&p.y<=floor;
    if(grounded){p.y=floor;velocity.y=0;}
    if(p.y<(world.id==='sky'?-11:-5.5)){
      resetPlayer('Kembali ke titik simpan');
      return;
    }
    const pace=Math.hypot(velocity.x,velocity.z);
    if(movement.lengthSq()>.02){
      const goal=Math.atan2(-velocity.x,-velocity.z);
      const delta=Math.atan2(Math.sin(goal-player.rotation.y),Math.cos(goal-player.rotation.y));
      player.rotation.y+=delta*(1-Math.exp(-16*dt));
    }
    walk+=dt*pace*2.05;
    const stride=Math.min(pace/6,.98)*.74;
    av.legs[0].rotation.x=grounded?Math.sin(walk)*stride:-.55;
    av.legs[1].rotation.x=grounded?-av.legs[0].rotation.x:.36;
    av.arms[0].rotation.x=grounded?-av.legs[0].rotation.x*.76:.48;
    av.arms[1].rotation.x=world.id==='fort'?-.37-attack*1.32:-av.arms[0].rotation.x;
    av.body.position.y=1.04+(grounded?Math.abs(Math.sin(walk))*stride*.11:0);
    av.body.rotation.z=Math.sin(walk)*stride*.06;
    attack=Math.max(0,attack-dt*2.6);
    if(world.id==='fort'&&timeInWorld>lockUntil) {
      for(const t of world.targets){
        if(t.kind==='golem'&&t.active&&Math.hypot(t.x-p.x,t.z-p.z)<1.25&&p.y<1.1){
          p.x+=p.x<t.x?-.85:.85;
          p.z+=p.z<t.z?-.55:.55;
          lockUntil=timeInWorld+1.45;
          notify('Jaga jarak · tongkat rune boleh diguna dari beberapa langkah.');
          break;
        }
      }
    }
  }
  function locateTarget(){
    const p=world.avatar.group.position;
    let best=Infinity;
    let found=null;
    for(const t of world.targets){
      if(!t.active||Math.abs(t.y-p.y)>1.45) continue;
      const d=Math.hypot(t.x-p.x,t.z-p.z);
      if(d>t.radius||d>=best) continue;
      found=t;
      best=d;
    }
    if(nearest!==found){
      nearest=found;
      $('interact').hidden=!nearest;
      if(nearest){
        const verbs={fruit:'Tuai',portal:'Masuk',journal:'Buka',altar:'Aktifkan',seal:'Aktifkan',golem:'Sasar'};
        $('interact').textContent=verbs[nearest.kind]+' '+nearest.title;
      }
    }
  }
  function markerTargets(){
    if(world.id==='grove'&&fruitCount<4) return world.targets.filter((t)=>t.kind==='fruit'&&t.active);
    return world.targets.filter((t)=>t.active&&t.kind!=='journal');
  }
  function drawMap(){
    const ctx=ctxMap, size=152;
    ctx.clearRect(0,0,size,size);
    ctx.fillStyle='#101b17';
    ctx.fillRect(0,0,size,size);
    ctx.strokeStyle='#a3b4a124';
    for(let i=8;i<size;i+=15){
      ctx.beginPath();ctx.moveTo(i,0);ctx.lineTo(i,size);ctx.stroke();
      ctx.beginPath();ctx.moveTo(0,i);ctx.lineTo(size,i);ctx.stroke();
    }
    const zoom=world.id==='sky'?1.82:3.04, zOffset=world.id==='sky'?-24:world.id==='hub'?0:-7;
    const mx=(x)=>76+x*zoom,mz=(z)=>76+(z-zOffset)*zoom;
    for(const t of world.grounds){
      ctx.fillStyle='#b8d59137';
      ctx.strokeStyle='#b8d59172';
      const x=mx(t.x)-t.w*zoom*.5,z=mz(t.z)-t.d*zoom*.5;
      ctx.fillRect(x,z,t.w*zoom,t.d*zoom);
      ctx.strokeRect(x,z,t.w*zoom,t.d*zoom);
    }
    for(const t of markerTargets()){
      ctx.beginPath();ctx.arc(mx(t.x),mz(t.z),t===nearest?5:3.7,0,Math.PI*2);
      ctx.fillStyle=t===nearest?'#fff2b3':'#ffd477';
      ctx.fill();
    }
    const p=world.avatar.group.position;
    ctx.save();ctx.translate(mx(p.x),mz(p.z));ctx.rotate(-world.avatar.group.rotation.y);
    ctx.beginPath();ctx.moveTo(0,-7);ctx.lineTo(5,5);ctx.lineTo(0,2);ctx.lineTo(-5,5);ctx.closePath();
    ctx.fillStyle='#e4ff83';ctx.strokeStyle='#101b17';ctx.lineWidth=1.5;ctx.fill();ctx.stroke();
    ctx.restore();
  }
  function emit(target,color,launch=false){
    const points=new Float32Array(66);
    const velocities=Array.from({length:22},(_,i)=>{
      const turn=i*.91;
      return new T.Vector3(Math.sin(turn)*(1+i%5*.48),1.6+i%7*.46,Math.cos(turn)*(1+i%5*.48));
    });
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.Float32BufferAttribute(points,3));
    const sparkle=new T.Points(geometry,new T.PointsMaterial({color,size:.19,transparent:true,depthWrite:false}));
    sparkle.position.set(target.x,target.y+1.15,target.z);
    world.stage.add(sparkle);
    bursts.push({object:sparkle,velocities,live:.73});
    if(launch){
      const src=world.avatar.group.position;
      const dest=sparkle.position;
      const g=new T.BufferGeometry().setFromPoints([new T.Vector3(src.x,src.y+1.65,src.z),dest]);
      const beam=new T.Line(g,new T.LineBasicMaterial({color:0xbafff1,transparent:true}));
      world.stage.add(beam);
      bursts.push({object:beam,live:.25});
      attack=1;
    }
  }
  function updateBursts(dt){
    for(let i=bursts.length-1;i>=0;i--){
      const b=bursts[i];
      b.live-=dt;
      if(b.live<=0){
        b.object.removeFromParent();
        b.object.geometry.dispose();
        b.object.material.dispose();
        bursts.splice(i,1);
        continue;
      }
      b.object.material.opacity=Math.min(1,b.live*2.7);
      if(!b.velocities) continue;
      const a=b.object.geometry.attributes.position;
      const s=.73-b.live;
      for(let j=0;j<a.count;j++){
        const v=b.velocities[j];
        a.setXYZ(j,v.x*s,v.y*s-5*s*s,v.z*s);
      }
      a.needsUpdate=true;
    }
  }
  function loop(now){
    frame=requestAnimationFrame(loop);
    const elapsed=(now-lastFrame)/1000;
    const dt=clamp(elapsed,0,.15);
    lastFrame=now;
    if(!world||dialog.open||document.hidden) return;
    clock+=dt;
    timeInWorld+=dt;
    world.motions.forEach((f)=>f(timeInWorld));
    world.clouds.forEach(({g,x,speed})=>g.position.x=x+Math.sin(timeInWorld*.026)*speed*11);
    if(elapsed>.047) slowFrames++; else slowFrames=Math.max(0,slowFrames-1);
    if(slowFrames>=21 && quality>.68){
      quality=Math.max(.68,quality-.16);
      slowFrames=0;
      resize();
    }
    const steps=Math.max(1,Math.ceil(dt/.025));
    for(let i=0;i<steps;i++) physics(dt/steps);
    locateTarget();
    updateBursts(dt);
    alignCamera(1-Math.exp(-dt*9.8));
    const av=world.avatar.group.position;
    temporary.set(Math.round(av.x/2)*2,0,Math.round(av.z/2)*2);
    world.sun.position.set(temporary.x-19,34,temporary.z+15);
    world.sun.target.position.copy(temporary);
    if(clock-lastMap>.12){lastMap=clock;drawMap();}
    world.sky.position.copy(camera.position);
    renderer.render(world.sc,camera);
  }

  function openDialog(title,description='',section='JURNAL RUNE'){
    resetInputs();
    if(!dialog.open) uiFocus=document.activeElement;
    const heading=document.createElement('h2');
    heading.id='dialog-heading';
    heading.textContent=title;
    const eyebrow=document.createElement('div');
    eyebrow.className='eyebrow';
    eyebrow.textContent=section;
    const label=document.createElement('div');
    label.append(eyebrow,heading);
    const dismiss=document.createElement('button');
    dismiss.textContent='×';
    dismiss.setAttribute('aria-label','Tutup');
    dismiss.onclick=()=>dialog.close();
    const top=document.createElement('header');
    top.className='dialog-top';
    top.append(label,dismiss);
    dialogContent.replaceChildren(top);
    if(description){
      const p=document.createElement('p');
      p.className='dialog-copy';
      p.textContent=description;
      dialogContent.append(p);
    }
    dialog.setAttribute('aria-labelledby','dialog-heading');
    if(!dialog.open) dialog.showModal();
    dismiss.focus();
  }
  dialog.addEventListener('close',()=>{
    resetInputs();
    if(uiFocus instanceof HTMLElement&&uiFocus.offsetParent) uiFocus.focus({preventScroll:true});
  });
  function dialogAction(label,action){
    const button=document.createElement('button');
    button.className='primary';
    button.textContent=label;
    button.onclick=action;
    dialogContent.append(button);
    return button;
  }
  function journal(){
    openDialog('Jurnal Rune',`${save.runes.length} daripada 3 rune telah dipulihkan.`);
    for(const id of ids){
      const row=document.createElement('div');
      row.className='journal-row';
      const state=document.createElement('span');
      state.textContent=save.runes.includes(id)?'✓ Pulih':'Belum ditemui';
      row.append(data[id].title,state);
      dialogContent.append(row);
    }
    dialogAction('Tutup jurnal',()=>dialog.close());
  }
  function complete(){
    const id=world.id;
    world.complete=true;
    const isNew=!save.runes.includes(id);
    if(isNew){save.runes.push(id);save.coins+=25;}
    persist();
    updateMission();
    music.effect('win');
    notify(isNew?'+25 permata · Rune dipulihkan!':'Misi selesai!');
    world.celebrateAt=timeInWorld+.8;
  }
  function checkCelebration(){
    if(!world?.celebrateAt||timeInWorld<world.celebrateAt||dialog.open) return;
    world.celebrateAt=0;
    const all=save.runes.length===3;
    openDialog(all?'Kepulauan pulih!':'Rune dipulihkan!',all?'Ketiga-tiga rune telah kembali. Kepulauan Rune kini aman.':`${data[world.id].title} selesai. ${save.runes.length}/3 rune telah dikumpul.`,'MISI SELESAI');
    dialogAction('Kembali ke Plaza',()=>enterWorld('hub'));
  }
  function award(t){
    save.coins+=t.kind==='golem'?8:5;
    persist();
    if(t.kind==='golem'){
      t.hits++;
      emit(t,0xffa6e1,true);
      music.effect('pulse');
      if(t.hits<t.needed){
        notify('Kristal retak · satu tembakan lagi!');
        return;
      }
      hits++;
    } else {
      emit(t,t.kind==='fruit'?0xffd45a:0x86fff4);
      music.effect('ok');
      if(t.kind==='fruit') fruitCount++;
      if(t.kind==='seal'){
        hits++;
        world.checkpoint.copy(t.checkpoint);
      }
    }
    t.active=false;
    t.tag.visible=false;
    t.artwork.forEach((art)=>art.visible=false);
    $('interact').hidden=true;
    nearest=null;
    updateMission();
    if(t.kind==='altar'||(world.id==='sky'&&hits===3)||(world.id==='fort'&&hits===3)){
      complete();
    }else if(t.kind==='fruit'){
      notify(fruitCount===4?'Empat buah terkumpul · menuju altar!':t.title+' dipanen · +5 permata');
    }else if(t.kind==='seal'){
      notify('Meterai menyala · titik simpan aktif');
    }else{
      notify('Golem tewas · +8 permata');
    }
  }
  function quiz(target){
    const tier=target.kind==='golem'?hits:target.kind==='seal'?hits:Math.floor(fruitCount/2);
    const topics={fruit:['tambah','kurang','tambah','kali'],seal:['tambah','kali','bagi'],golem:['kurang','kali','bagi']};
    const index=target.kind==='fruit'?fruitCount:hits;
    const q=Soal.buatSoalMtk(topics[target.kind]?.[index]||'campur',save.difficulty,tier);
    const copy={fruit:'Jawab untuk menuai buah ajaib.',seal:'Jawab untuk menyalakan meterai dan menyimpan titik ini.',golem:'Jawab untuk mengisi tenaga tongkat rune.',altar:'Gabungkan empat buah dengan satu jawapan terakhir.'};
    openDialog(target.title,copy[target.kind],'CABARAN MATEMATIK');
    const equation=document.createElement('div');
    equation.className='equation';
    equation.textContent=Soal.teksSoal(q);
    const grid=document.createElement('div');
    grid.className='answers';
    const feedback=document.createElement('div');
    feedback.id='feedback';
    feedback.setAttribute('role','status');
    let finished=false;
    q.opts.forEach((n,i)=>{
      const b=document.createElement('button'), key=document.createElement('span');
      key.textContent=String(i+1);
      b.append(key,String(n));
      b.onclick=()=>{
        if(finished) return;
        if(n!==q.ans){
          b.classList.add('wrong');
          b.disabled=true;
          music.effect('wrong');
          feedback.innerHTML='<b>Cuba lagi. Begini cara mengiranya.</b>'+Soal.caraKira(q).map((line)=>'<p>'+line+'</p>').join('');
          return;
        }
        finished=true;
        b.classList.add('correct');
        [...grid.children].forEach((btn)=>btn.disabled=true);
        dialog.close();
        award(target);
      };
      grid.append(b);
    });
    dialogContent.append(equation,grid,feedback);
  }
  function interact(){
    if(!world||dialog.open||!nearest?.active) return;
    const t=nearest;
    if(t.kind==='portal'){enterWorld(t.to);return;}
    if(t.kind==='journal'){journal();return;}
    if(t.kind==='altar'&&fruitCount<4){notify(`Tuai ${4-fruitCount} buah lagi untuk membuka altar.`);return;}
    quiz(t);
  }

  for(const id of ids){
    const d=data[id];
    const card=document.createElement('button');
    card.className='card';
    card.dataset.world=id;
    card.innerHTML=`<div class="card-art" style="background-image:url('assets/${d.art}.jpg')"><span></span></div><div class="card-info"><div><strong>${d.title}</strong><small>${d.description}</small></div><span class="card-arrow" aria-hidden="true">↗</span></div>`;
    card.onclick=()=>enterWorld(id);
    $('world-cards').append(card);
  }
  $('start').onclick=()=>enterWorld('hub');
  $('leave').onclick=leaveWorld;
  $('interact').onclick=interact;
  $('journal').onclick=journal;
  $('reset').onclick=()=>resetPlayer('Kembali ke titik simpan');
  $('difficulty').value=save.difficulty;
  $('difficulty').onchange=(event)=>{save.difficulty=event.target.value;persist();};
  document.querySelectorAll('.audio').forEach((b)=>b.onclick=()=>{save.muted=!save.muted;persist();music.toggle();});
  $('jump').addEventListener('pointerdown',(e)=>{e.preventDefault();jumpQueued=.17;});
  const view=$('viewport');
  view.addEventListener('pointerdown',(e)=>{
    if(!world||dialog.open||pointer) return;
    view.setPointerCapture(e.pointerId);
    pointer={id:e.pointerId,x:e.clientX,y:e.clientY};
  });
  view.addEventListener('pointermove',(e)=>{
    if(pointer?.id!==e.pointerId) return;
    angle-=(e.clientX-pointer.x)*.0063;
    pitch=clamp(pitch+(e.clientY-pointer.y)*.0046,.1,1.18);
    pointer.x=e.clientX;
    pointer.y=e.clientY;
  });
  view.addEventListener('lostpointercapture',()=>{pointer=null;});
  view.addEventListener('contextmenu',(e)=>e.preventDefault());
  view.addEventListener('wheel',(e)=>{e.preventDefault();distance=clamp(distance+e.deltaY*.009,4.4,15);},{passive:false});
  const stick=$('stick');
  function stickMove(e){
    const r=stick.getBoundingClientRect();
    touch.set((e.clientX-r.left-r.width/2)/35,(e.clientY-r.top-r.height/2)/35);
    if(touch.lengthSq()>1) touch.normalize();
    stick.firstElementChild.style.transform=`translate(${touch.x*28}px,${touch.y*28}px)`;
  }
  stick.addEventListener('pointerdown',(e)=>{
    if(stickPointer!==null) return;
    stickPointer=e.pointerId;
    stick.setPointerCapture(e.pointerId);
    stickMove(e);
  });
  stick.addEventListener('pointermove',(e)=>{if(stickPointer===e.pointerId) stickMove(e);});
  stick.addEventListener('lostpointercapture',(e)=>{
    if(stickPointer!==e.pointerId) return;
    stickPointer=null;
    touch.set(0,0);
    stick.firstElementChild.style.transform='';
  });
  window.addEventListener('keydown',(e)=>{
    if(dialog.open){
      if(/^(Digit|Numpad)[1-4]$/.test(e.code)) {
        e.preventDefault();
        document.querySelectorAll('.answers button')[Number(e.code.at(-1))-1]?.click();
      }
      return;
    }
    if(!world) return;
    const key=e.code;
    if(/^(Space|Arrow|Key[WASDER]|Shift)/.test(key)) e.preventDefault();
    keyboard.add(key);
    if(e.repeat) return;
    if(key==='Space') jumpQueued=.17;
    if(key==='KeyE') interact();
    if(key==='KeyR') resetPlayer('Kembali ke titik simpan');
    if(key==='Escape') leaveWorld();
  });
  window.addEventListener('keyup',(e)=>keyboard.delete(e.code));
  window.addEventListener('blur',resetInputs);
  window.addEventListener('resize',resize);
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){resetInputs();music.pause();}
    else if(world) music.start();
  });
  document.addEventListener('pointerdown',()=>music.start(),{once:true});
  setInterval(checkCelebration,120);
  persist();
})();

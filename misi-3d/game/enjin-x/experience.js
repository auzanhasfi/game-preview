import * as THREE from 'three';
import {CONFIG,CYLINDERS,BANK_NAMES,TAU,wrap} from './mechanism.js';
import {registerStudyTool} from './webmcp.js';
export function createExperience(stage,engine){
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const {scene,camera,controls,renderer}=stage;
const state={theta:.72,rpm:180,speed:180,paused:reduced,mode:'solid',focus:'all',selected:null,hovered:null,exploded:false,explode:0,reveal:0,section:0,camera:'hero',tour:-1,tourTime:0,auto:true};
const exterior=new Set(['housing','head','case','manifold','accessory']);
const highlight=new THREE.Color(0xd8b17a),sectionPlane=new THREE.Plane(new THREE.Vector3(0,0,-1),.65);
let lastTime=performance.now(),transition=null,dragStart=null,lastReadout=0,frames=0,frameElapsed=0;
const presets=[
  {id:'hero',name:'Hero view',position:[8.3,4.3,20.5],target:[0,-.75,0],caption:'Four banks. A single rotating core.'},
  {id:'front',name:'Front X view',position:[0,-.65,21.7],target:[0,-.65,0],caption:'Four banks at 90°. One unmistakable X.'},
  {id:'core',name:'Crankshaft core',position:[7,4,12.5],target:[0,-.12,0],caption:'Four throws unite sixteen reciprocating pistons.'},
  {id:'bank',name:'Bank detail',position:[9,6.7,11.5],target:[1.3,1.2,.5],caption:'Bank A · four pistons, four precise crank relationships.'},
  {id:'cutaway',name:'Internal cutaway',position:[9,5.4,16.7],target:[0,-.4,0],caption:'The outer form opens. The mechanism becomes legible.'},
  {id:'exploded',name:'Exploded assembly',position:[15,7,28],target:[0,-.8,0],caption:'A spatial disassembly · motion pauses as the joints separate.'},
  {id:'technical',name:'Top / oblique technical',position:[13,13,13],target:[0,-.1,0],caption:'Four longitudinal banks packaged around one central shaft.'}
];
function fitFactor(){return camera.aspect<.85?1.85:camera.aspect<1.05?1.56:camera.aspect<1.35?1.28:1;}
function cameraGoal(p){const t=new THREE.Vector3(...p.target),v=new THREE.Vector3(...p.position).sub(t).multiplyScalar(fitFactor()).add(t);if(camera.aspect<.85&&(state.tour>=0||!$('#info').hidden)){t.y+=2.7;v.y+=2.7;v.sub(t).multiplyScalar(1.12).add(t);}return {v,t};}
function setCamera(id,instant=false){
  const p=presets.find(p=>p.id===id)||presets[0],{v,t}=cameraGoal(p);state.camera=p.id;
  scene.fog.density=.012/fitFactor();
  $('#camera-name').textContent=p.name;$('#camera-number').textContent=String(presets.indexOf(p)+1).padStart(2,'0');$('#view-caption').textContent=p.caption;
  $$('#camera-menu button').forEach(b=>b.classList.toggle('active',b.dataset.camera===p.id));
  if(instant||reduced){camera.position.copy(v);controls.target.copy(t);camera.lookAt(t);controls.update();transition=null;}
  else transition={from:camera.position.clone(),to:v,targetFrom:controls.target.clone(),targetTo:t,t:0,duration:2};
  controls.autoRotate=false;closeMenus();
}
function chooseCamera(id){
  stopTour();clearSelection();state.focus='all';state.exploded=id==='exploded';
  if(id==='core'){state.mode='ghost';state.focus='crank';}
  else if(id==='bank'){state.mode='ghost';state.focus='bank';}
  else if(id==='cutaway')state.mode='section';
  else if(id==='hero'||id==='front'||id==='exploded')state.mode='solid';
  setCamera(id);syncUI();
}
$('#camera-menu').innerHTML=presets.map((p,i)=>`<button data-camera="${p.id}">${p.name}<span>${String(i+1).padStart(2,'0')}</span></button>`).join('');
$$('#camera-menu button').forEach(b=>b.onclick=()=>chooseCamera(b.dataset.camera));
function closeMenus(){for(const name of ['camera','focus']){$(`#${name}-menu`).hidden=true;$(`#${name}-trigger`).setAttribute('aria-expanded','false');}}
for(const name of ['camera','focus'])$(`#${name}-trigger`).onclick=e=>{e.stopPropagation();const open=$(`#${name}-menu`).hidden;closeMenus();$(`#${name}-menu`).hidden=!open;$(`#${name}-trigger`).setAttribute('aria-expanded',String(open));};
document.addEventListener('click',e=>{if(!e.target.closest('.popover'))closeMenus();});
document.addEventListener('keydown',e=>{
  if(e.code==='Escape'){closeMenus();clearSelection();stopTour();}
  if(e.code==='Space'&&!['INPUT','BUTTON','SELECT'].includes(document.activeElement.tagName)){e.preventDefault();togglePlay();}
  if(e.code==='ArrowRight'&&state.tour>=0&&!e.target.closest('input'))tourStep(Math.min(4,state.tour+1));
});
function syncUI(){
  $$('#camera-menu button').forEach(b=>b.classList.toggle('active',b.dataset.camera===state.camera));
  $$('[data-mode]').forEach(b=>{b.classList.toggle('active',b.dataset.mode===state.mode);b.setAttribute('aria-pressed',b.dataset.mode===state.mode);});
  $('#explode').setAttribute('aria-pressed',state.exploded);$('#focus-trigger').classList.toggle('active',state.focus!=='all');
  $$('[data-focus]').forEach(b=>b.classList.toggle('active',b.dataset.focus===state.focus));
  $('#play').setAttribute('aria-label',state.exploded?'Reassemble and play':state.paused?'Play engine':'Pause engine');
  $('#play').innerHTML=state.paused||state.exploded?'<svg viewBox="0 0 20 20"><path d="m7 4 9 6-9 6Z" fill="currentColor" stroke="none"/></svg>':'<svg viewBox="0 0 20 20"><path d="M6 5v10M14 5v10"/></svg>';
  $('#rpm').value=state.rpm;$('#rpm-value').innerHTML=`${Math.round(state.rpm)} <span>RPM</span>`;
  $('#phase-study').hidden=!(state.tour===3||state.focus==='piston');$('#section-key').hidden=state.mode!=='section';
  $('#guided').setAttribute('aria-label',state.tour>=0?'Restart guided discovery':'Discover the mechanism');
  const mode=state.exploded?'ASSEMBLY STUDY':state.paused?'PAUSED':state.rpm<45?'SLOW STUDY':'RUNNING';
  $('#running-status').innerHTML=`${mode} <i></i> REAL-TIME MECHANISM`;
}
function togglePlay(){if(state.exploded){state.exploded=false;state.paused=false;state.mode='ghost';setCamera('cutaway');}else state.paused=!state.paused;syncUI();}
$('#play').onclick=togglePlay;
$('#rpm').oninput=e=>{state.rpm=Number(e.target.value);syncUI();};
$$('[data-mode]').forEach(b=>b.onclick=()=>{stopTour();state.mode=b.dataset.mode;state.focus='all';clearSelection();syncUI();});
$('#explode').onclick=()=>{stopTour();state.exploded=!state.exploded;state.focus='all';state.mode='solid';clearSelection();setCamera(state.exploded?'exploded':'hero');syncUI();};
function focus(which){
  stopTour();clearSelection();state.focus=which;state.exploded=false;
  if(which!=='all')state.mode='ghost';
  if(which==='crank')setCamera('core');else if(which==='bank'||which==='piston')setCamera('bank');else if(which==='opposed')setCamera('front');
  if(which==='piston')state.selected=engine.pistons[3];
  if(which==='all'){state.mode='solid';setCamera('hero');}
  if(state.selected)showInfo(state.selected);syncUI();closeMenus();
}
$$('[data-focus]').forEach(b=>b.onclick=()=>focus(b.dataset.focus));
$('#reset').onclick=()=>{stopTour();clearSelection();state.mode='solid';state.focus='all';state.exploded=false;state.paused=reduced;state.rpm=180;state.auto=!reduced;state.theta=.72;setCamera('hero');syncUI();};
function clearSelection(){const hadInfo=!$('#info').hidden;if(state.focus==='selectedbank')state.focus='all';state.selected=null;$('#info').hidden=true;if(hadInfo&&camera.aspect<.85)setCamera(state.camera);}
$('#close-info').onclick=()=>{clearSelection();syncUI();};
const descriptions={
  housing:'One of four longitudinal cylinder banks, set 90° from its neighbours. Its four pistons move toward and away from the common crankshaft.',
  head:'The cylinder head closes four combustion chambers. The simplified valvetrain cues follow a four-stroke cycle at half crankshaft speed.',
  manifold:'Four individual exhaust runners meet a single collector along each bank. Warm metal traces the engine’s fourfold symmetry.',
  crank:'All sixteen pistons act on one crankshaft. Four long crankpins carry four adjacent connecting rods each; the journals between the throws run in five main bearings.',
  case:'The split crankcase holds the main bearings and preserves alignment between all four banks. Ghost or section mode exposes the rotating assembly inside.',
  piston:'This piston follows an exact slider-crank constraint. The piston pin, connecting rod, and shared crankpin remain linked through every revolution.',
  rod:'A fixed-length connecting rod converts the piston’s straight-line travel into rotation. Each bank has its own narrow axial lane on the shared crankpin.',
  bearing:'Five stationary main bearings support the interrupted central journals between the four crank throws. Bronze bearing shells contrast with the steel shaft.',
  valve:'A simplified four-stroke valvetrain. Intake and exhaust valve cues follow the same 720° cycle as each piston’s educational firing phase.',
  accessory:'The flywheel and output flange rotate with the common crankshaft. Fixed oil plumbing and a compact accessory drive complete the outer assembly.'
};
function showInfo(p){$('#tour').hidden=true;$('#info').hidden=false;$('#info-kicker').textContent=p.bank>=0?`BANK ${BANK_NAMES[p.bank]} · COMPONENT STUDY`:'COMMON CRANKSHAFT SYSTEM';$('#info-title').textContent=p.name;$('#info-description').textContent=descriptions[p.kind]||'A component of the shared X-engine assembly.';$('#part-readout').textContent='';$('#study-part').hidden=false;if(camera.aspect<.85)setCamera(state.camera);}
$('#study-part').onclick=()=>{if(!state.selected)return;const p=state.selected;state.focus=p.kind==='crank'||p.kind==='bearing'?'crank':p.cylinder>=0?'piston':'selectedbank';state.mode='ghost';state.exploded=false;syncUI();};
$('#about').onclick=()=>{stopTour();state.selected=null;$('#info').hidden=false;$('#info-kicker').textContent='ABOUT THIS STUDY';$('#info-title').textContent='A rare architecture.';$('#info-description').textContent='Four banks of four cylinders share one crankshaft. This original X-16 is an interpretive mechanism, not a reconstruction of a production engine. Side-by-side rods and bank offsets are enlarged for clarity. RPM is the displayed crank speed; combustion and valve timing are illustrative.';$('#part-readout').textContent='Three.js r185 · authored geometry';$('#study-part').hidden=true;};
const tour=[
  {title:'An engine in four directions.',text:'Four cylinder banks surround a single axis. From the front, their 90° spacing creates the unmistakable X.',camera:'front',mode:'solid',focus:'all',rpm:110,duration:9},
  {title:'Four banks. Sixteen cylinders.',text:'The banks move outward just enough to reveal their organization: four parallel cylinders in each direction, surrounding a compact central case.',camera:'front',mode:'ghost',focus:'all',rpm:70,spread:.25,duration:10},
  {title:'Everything meets here.',text:'Four rods sit side by side on each shared crankpin. A single rotation determines every piston’s position. Follow the bronze-lit shaft through the centre.',camera:'cutaway',mode:'ghost',focus:'crank',rpm:28,duration:13},
  {title:'A coordinated heartbeat.',text:'Study bank A’s four strokes: power, exhaust, intake, compression. The warm pulse marks an illustrative firing event; all sixteen phases come from the same shaft angle.',camera:'cutaway',mode:'ghost',focus:'bank',rpm:18,duration:15},
  {title:'Complexity, in balance.',text:'The housings return and the four banks become one sculptural machine. Drag to explore, or open a component study to look closer.',camera:'hero',mode:'solid',focus:'all',rpm:180,duration:12}
];
$('#tour-progress').innerHTML=tour.map((_,i)=>`<button aria-label="Go to discovery step ${i+1}" data-step="${i}"></button>`).join('');
$$('[data-step]').forEach(b=>b.onclick=()=>tourStep(Number(b.dataset.step)));
function tourStep(i){
  const step=tour[i];state.tour=i;state.tourTime=0;state.mode=step.mode;state.focus=step.focus;state.rpm=step.rpm;state.exploded=false;state.paused=false;clearSelection();document.body.classList.add('is-touring');$('#tour').hidden=false;
  $('#tour-step').textContent=`DISCOVERY ${String(i+1).padStart(2,'0')} / 05`;$('#tour-title').textContent=step.title;$('#tour-description').textContent=step.text;$('#tour-next').textContent=i===4?'Explore freely ↗':'Continue →';$('#tour-back').disabled=i===0;$$('[data-step]').forEach(b=>b.classList.toggle('active',Number(b.dataset.step)===i));setCamera(step.camera);syncUI();
}
function stopTour(){const hadTour=state.tour>=0;state.tour=-1;state.tourTime=0;$('#tour').hidden=true;document.body.classList.remove('is-touring');$('#phase-study').hidden=state.focus!=='piston';if(hadTour&&camera.aspect<.85)setCamera(state.camera);}
$('#guided').onclick=()=>tourStep(0);$('#close-tour').onclick=()=>{stopTour();syncUI();};
$('#tour-next').onclick=()=>state.tour===4?stopTour():tourStep(state.tour+1);$('#tour-back').onclick=()=>tourStep(Math.max(0,state.tour-1));
const labelElements=BANK_NAMES.map(name=>{const el=document.createElement('div');el.className='bank-label';el.innerHTML=`<b>${name}</b><span>4 CYLINDERS</span>`;$('#bank-labels').appendChild(el);return el;});
const guide=new THREE.Group();scene.add(guide);
const lineMaterial=new THREE.LineBasicMaterial({color:0xb8a385,transparent:true,opacity:.28,depthTest:false});
for(const angle of CONFIG.bankAngles){const a=angle*Math.PI/180,pts=[1.5,4.82].map(r=>new THREE.Vector3(Math.sin(a)*r,Math.cos(a)*r,4.38));guide.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),lineMaterial));}
const arc=[];for(let i=0;i<=48;i++){const a=Math.PI/4+i/48*Math.PI/2;arc.push(new THREE.Vector3(Math.sin(a)*1.7,Math.cos(a)*1.7,4.38));}guide.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(arc),lineMaterial));
$('#phase-banks').innerHTML=BANK_NAMES.map((name,b)=>`<div class="phase-row"><span>${name}</span>${[0,1,2,3].map(j=>`<div class="phase-cell" id="phase-${b*4+j}" title="${name}${j+1}"></div>`).join('')}</div>`).join('');
const phaseCells=CYLINDERS.map((_,i)=>$(`#phase-${i}`));
const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2(),world=new THREE.Vector3();
let lastPointer={x:0,y:0},pointerDirty=false,pointerInside=false;
const canvas=renderer.domElement;canvas.setAttribute('aria-label','Orbit the X engine');canvas.tabIndex=0;
canvas.addEventListener('pointerdown',e=>{dragStart=[e.clientX,e.clientY];});
canvas.addEventListener('pointermove',e=>{lastPointer={x:e.clientX,y:e.clientY};pointerDirty=true;pointerInside=e.pointerType!=='touch';});
canvas.addEventListener('pointerleave',()=>{pointerInside=false;state.hovered=null;$('#hover-label').hidden=true;canvas.style.cursor='grab';});
function hit(x,y){
  pointer.set(x/innerWidth*2-1,-y/innerHeight*2+1);raycaster.setFromCamera(pointer,camera);
  return raycaster.intersectObjects(engine.pickables,false).find(h=>{const p=h.object.userData.part;if(p.kind==='fire'||p.opacity<.26||!p.group.visible)return false;if(state.section>.5&&exterior.has(p.kind)&&h.point.z>.65)return false;return true;})?.object.userData.part;
}
canvas.addEventListener('pointerup',e=>{if(dragStart&&Math.hypot(e.clientX-dragStart[0],e.clientY-dragStart[1])<5){const p=hit(e.clientX,e.clientY);if(p){stopTour();state.selected=p;showInfo(p);}else clearSelection();}dragStart=null;});
controls.addEventListener('start',()=>{transition=null;controls.autoRotate=false;state.auto=false;});
function focusWeight(p){
  if(state.focus==='all')return 1;
  if(state.focus==='crank')return ['crank','bearing'].includes(p.kind)?1:state.tour===2&&['rod','piston'].includes(p.kind)?.62:0;
  if(state.focus==='bank')return p.bank===0?1:['crank','bearing'].includes(p.kind)?.65:0;
  if(state.focus==='opposed')return p.bank===0||p.bank===2?1:['crank','bearing'].includes(p.kind)?.8:0;
  if(state.focus==='selectedbank')return p.bank===state.selected?.bank?1:0;
  if(state.focus==='piston')return p.cylinder===(state.selected?.cylinder??3)?1:p.kind==='crank'?.6:0;
  return 1;
}
function updateMaterials(dt){
  for(const p of engine.parts){
    if(p.kind==='fire'){const a=Math.max(state.reveal,state.section)*.31*engine.poses[p.cylinder].fire*focusWeight(p)*(1-state.explode);p.materials.forEach(m=>m.opacity=a);p.group.visible=a>.003;continue;}
    let opacity=1;const w=focusWeight(p),isExterior=exterior.has(p.kind);
    if(isExterior){const ghost=p.kind==='manifold'?.17:p.kind==='head'?.075:p.kind==='case'?.055:.105;opacity=THREE.MathUtils.lerp(1,ghost,state.reveal);}
    if(state.section>.01&&p.kind==='case'&&p.name==='Front timing cover')opacity*=1-state.section*.98;
    if(state.focus!=='all'&&w<1)opacity*=THREE.MathUtils.lerp(.045,1,w);
    p.opacity=THREE.MathUtils.damp(p.opacity,opacity,7,dt);p.group.visible=p.opacity>.012;
    const emphasis=state.selected===p?.68:state.hovered===p?.45:state.focus==='crank'&&p.kind==='crank'?.38:state.focus!=='all'&&w===1&&!isExterior?.17:0;
    p.emphasis=THREE.MathUtils.damp(p.emphasis||0,emphasis,9,dt);
    for(const m of p.materials){
      const translucent=p.opacity<.995;if(m.transparent!==translucent){m.transparent=translucent;m.needsUpdate=true;}m.opacity=p.opacity;m.depthWrite=!translucent;
      if(m.userData.baseColor)m.color.copy(m.userData.baseColor).lerp(highlight,p.emphasis);
      if(m.emissive){m.emissive.copy(highlight);m.emissiveIntensity=p.emphasis*.085;}
      const clipped=state.section>.02&&isExterior&&p.kind!=='manifold'&&state.explode<.02;
      if(Boolean(m.clippingPlanes?.length)!==clipped){m.clippingPlanes=clipped?[sectionPlane]:null;m.clipShadows=clipped;m.needsUpdate=true;}
    }
    p.meshes.forEach(m=>m.castShadow=p.opacity>.9);
  }
}
function updateLabels(){
  const visible=state.camera==='front'||state.explode>.1||state.tour===1;guide.visible=state.camera==='front'&&state.explode<.1;
  BANK_NAMES.forEach((_,b)=>{const a=CONFIG.bankAngles[b]*Math.PI/180,r=4.9+state.explode*3.2;world.set(Math.sin(a)*r,Math.cos(a)*r,2.75).applyMatrix4(engine.root.matrixWorld).project(camera);const el=labelElements[b],x=(world.x*.5+.5)*innerWidth,y=(-world.y*.5+.5)*innerHeight;el.style.left=`${x-20}px`;el.style.top=`${y}px`;el.style.opacity=visible&&x>20&&x<innerWidth-105&&y>135&&y<innerHeight-220?'1':'0';});
}
function updateReadouts(){
  if(state.selected?.cylinder>=0){const c=CYLINDERS[state.selected.cylinder],p=engine.poses[state.selected.cylinder];$('#part-readout').innerHTML=`<span>${c.id} · ${p.stroke}</span><span>${Math.round(wrap(state.theta,TAU*2)*180/Math.PI)}° / 720°</span>`;}
  if(!$('#phase-study').hidden){engine.poses.forEach((p,i)=>{phaseCells[i].style.background=p.fire>.07?`rgba(223,178,110,${.35+p.fire*.65})`:p.stroke==='Compression'?'#687b82':p.stroke==='Intake'?'#3c555f':'#2a383e';});$('#phase-angle').textContent=`${String(Math.round(wrap(state.theta,TAU*2)*180/Math.PI)).padStart(3,'0')}°`;}
}
window.addEventListener('resize',()=>setCamera(state.camera,true));document.addEventListener('visibilitychange',()=>{lastTime=performance.now();});
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();$('#error h2').textContent='The graphics session was interrupted';$('#error p').textContent='Reload the exhibit to restore the mechanism.';$('#error').hidden=false;});
function frame(now){
  requestAnimationFrame(frame);const rawDt=Math.max((now-lastTime)/1000,0),dt=Math.min(rawDt,.05);lastTime=now;if(document.hidden)return;
  state.speed=THREE.MathUtils.damp(state.speed,state.paused?0:state.rpm,5,dt);
  const explodeTarget=state.exploded?1:state.tour>=0?(tour[state.tour].spread||0):0;
  state.explode=THREE.MathUtils.damp(state.explode,explodeTarget,2.5,dt);if(explodeTarget===0&&state.explode<.006)state.explode=0;
  const allowMotion=state.explode===0&&explodeTarget===0;if(state.paused&&state.speed<.02)state.speed=0;
  if(allowMotion)state.theta=wrap(state.theta+state.speed/60*TAU*dt,TAU*2);
  state.reveal=THREE.MathUtils.damp(state.reveal,state.mode==='ghost'?1:0,3.2,dt);state.section=THREE.MathUtils.damp(state.section,state.mode==='section'?1:0,4,dt);sectionPlane.constant=THREE.MathUtils.lerp(6,.65,state.section);
  engine.update(state.theta,state.explode);
  const vigor=allowMotion&&!state.paused?Math.min(state.speed/500,1):0;engine.root.rotation.x=Math.sin(state.theta*2)*.0008*vigor;engine.root.rotation.y=Math.sin(state.theta*4+.6)*.0007*vigor;
  stage.stand.visible=state.explode<.07;stage.pedestal.position.y=-state.explode*3.6;stage.dust.rotation.y=now*.000001;updateMaterials(dt);
  if(transition){transition.t+=dt;const t=Math.min(transition.t/transition.duration,1),s=t*t*t*(t*(t*6-15)+10);camera.position.lerpVectors(transition.from,transition.to,s);controls.target.lerpVectors(transition.targetFrom,transition.targetTo,s);if(t===1)transition=null;}
  controls.autoRotate=state.auto&&!reduced&&!transition&&state.tour<0&&state.camera==='hero';controls.autoRotateSpeed=.12;controls.update(dt);updateLabels();
  if(pointerDirty&&pointerInside&&!dragStart){state.hovered=hit(lastPointer.x,lastPointer.y);$('#hover-label').hidden=!state.hovered;if(state.hovered){$('#hover-label').textContent=state.hovered.name;$('#hover-label').style.left=`${Math.min(lastPointer.x+17,innerWidth-225)}px`;$('#hover-label').style.top=`${lastPointer.y-34}px`;}canvas.style.cursor=state.hovered?'pointer':'grab';pointerDirty=false;}
  if(state.tour>=0&&!reduced){state.tourTime+=dt;if(state.tourTime>tour[state.tour].duration){if(state.tour<4)tourStep(state.tour+1);else stopTour();}}
  if(now-lastReadout>65){updateReadouts();lastReadout=now;}
  renderer.render(scene,camera);frames++;frameElapsed+=rawDt;
  if(frameElapsed>1){$('#viewport').dataset.renderState=JSON.stringify({revision:THREE.REVISION,mode:state.mode,focus:state.focus,exploded:state.exploded,spread:Number(state.explode.toFixed(4)),paused:state.paused,rpm:state.rpm,theta:Number(state.theta.toFixed(5)),camera:state.camera,tour:state.tour,drawCalls:renderer.info.render.calls,triangles:renderer.info.render.triangles,fps:Math.round(frames/frameElapsed),parts:engine.parts.length});frames=0;frameElapsed=0;}
}
setCamera('hero',true);state.auto=!reduced;syncUI();renderer.render(scene,camera);$('#loading').style.opacity=0;setTimeout(()=>$('#loading').hidden=true,750);requestAnimationFrame(frame);
registerStudyTool({state,presets,chooseCamera,focus,syncUI});
}

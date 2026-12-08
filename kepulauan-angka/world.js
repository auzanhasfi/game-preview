import * as T from './assets/three.module.js';

export const worlds = [
  { name:'Kebun Awan', sky:0x8bdbda, horizon:0xe5f6c9, fog:0xb6e8dd, soil:0x527e7a, soilDark:0x355e66, side:0x409b71, top:0x8dce64, trail:0xffd685, leaf:0x469a73, leafLight:0x7bd47a, accent:0xffbd6d },
  { name:'Lembah Prisma', sky:0xafb5ee, horizon:0xf2c8fb, fog:0xcfccf6, soil:0x66698b, soilDark:0x434868, side:0x7476b4, top:0xbab4eb, trail:0xeacdf3, leaf:0x787bcc, leafLight:0xc4a0f3, accent:0x82f8ed },
  { name:'Mercusuar Senja', sky:0xfaa88a, horizon:0xffdea2, fog:0xffcfb5, soil:0x9f6e72, soilDark:0x63536b, side:0xae755d, top:0xf0b76e, trail:0xffe0ad, leaf:0xd77964, leafLight:0xffad72, accent:0x86efe4 }
];

const box = new T.BoxGeometry(1,1,1);
const ball = new T.SphereGeometry(1,18,12);
const smallBall = new T.IcosahedronGeometry(1,1);
const spike = new T.ConeGeometry(1,1,6);
const shaft = new T.CylinderGeometry(1,1,1,14);
const towerWall = new T.CylinderGeometry(.92,1,1,12,1,true);
const crystal = new T.OctahedronGeometry(1);
const ring = new T.TorusGeometry(1,.082,10,36);
const sharedGeometry = new Set([box,ball,smallBall,spike,shaft,towerWall,crystal,ring]);
const materialCache = new Map();
const sharedMaterials = new Set();

function mat(color, glow=false) {
  const key = color + ':' + glow;
  if (!materialCache.has(key)) {
    const material=new T.MeshStandardMaterial({color,roughness:.74,emissive:glow ? color : 0x000000,emissiveIntensity:glow ? .35 : 0});
    materialCache.set(key,material);
    sharedMaterials.add(material);
  }
  return materialCache.get(key);
}

function mesh(parent,geo,color,x,y,z,sx=1,sy=sx,sz=sx,glow=false) {
  const item = new T.Mesh(geo,mat(color,glow));
  item.position.set(x,y,z);
  item.scale.set(sx,sy,sz);
  item.castShadow = true;
  item.receiveShadow = true;
  parent.add(item);
  return item;
}

function group(parent,x=0,y=0,z=0) {
  const item = new T.Group();
  item.position.set(x,y,z);
  parent.add(item);
  return item;
}

function random(seed) {
  return () => {
    seed = (Math.imul(seed,1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function slabGeometry(w,h,d,lower=1) {
  const cut=Math.min(w,d)*.15;
  const points=[[-w/2+cut,-d/2],[w/2-cut,-d/2],[w/2,-d/2+cut],[w/2,d/2-cut],[w/2-cut,d/2],[-w/2+cut,d/2],[-w/2,d/2-cut],[-w/2,-d/2+cut]];
  const verts=[];
  function triangle(a,b,c){verts.push(...a,...b,...c);}
  for(let i=0;i<8;i++){
    const [ax,az]=points[i];
    const [bx,bz]=points[(i+1)%8];
    const a=[ax,0,az], b=[bx,0,bz], c=[ax*lower,-h,az*lower], e=[bx*lower,-h,bz*lower];
    triangle([0,0,0],b,a);
    triangle(a,b,e);
    triangle(a,e,c);
    triangle([0,-h,0],c,e);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));
  geo.computeVertexNormals();
  return geo;
}

function slab(parent,color,x,y,z,w,h,d,lower) {
  return mesh(parent,slabGeometry(w,h,d,lower),color,x,y,z);
}

function tree(parent,x,y,z,s,p,kind=0) {
  const t=group(parent,x,y,z);
  t.scale.setScalar(s);
  if(kind===1){
    for(let i=0;i<4;i++){
      const gem=mesh(t,crystal,i===0?p.accent:p.leafLight,(i-1)*.28,.6+(i===1?.45:0),Math.sin(i)*.3,.36,1.05-i*.11,.37,true);
      gem.rotation.z=(i-1)*.26;
    }
    return;
  }
  mesh(t,shaft,0x8b694d,0,.56,0,.115,1.12,.115);
  for(let i=0;i<3;i++){
    const crown=mesh(t,smallBall,i===2?p.leafLight:p.leaf,Math.sin(i*5)*.27,1+i*.40,Math.cos(i*2)*.14, .82-i*.14,.66-i*.11,.78-i*.13);
    crown.rotation.y=i*2;
  }
}

function flower(parent,x,z,color,scale=1) {
  const f=group(parent,x,0,z);
  f.scale.setScalar(scale);
  mesh(f,shaft,0x567f56,0,.15,0,.033,.3,.033);
  for(let i=0;i<5;i++){
    const a=i*Math.PI*2/5;
    mesh(f,ball,color,Math.cos(a)*.13,.32,Math.sin(a)*.13,.095,.052,.095);
  }
  mesh(f,ball,0xffd467,0,.34,0,.09,.06,.09);
}

function island(parent,x,y,z,w,d,p,seed,decor=true) {
  const at=group(parent,x,y,z);
  slab(at,p.soilDark,0,-.98,0,w*.88,2.6,d*.85,.23);
  slab(at,p.soil,0,-.28,0,w*.98,1.3,d*.99,.77);
  slab(at,p.side,0,-.085,0,w+.17,.34,d+.17,.96);
  slab(at,p.top,0,0,0,w+.16,.105,d+.15,1);
  slab(at,p.trail,0,.013,0,w*.9,.055,Math.min(d*.54,2.8),1);
  const rng=random(seed);
  for(let i=0;i<w*1.35;i++){
    const xPos=(rng()-.5)*(w*.74);
    const sign=rng()>.53?1:-1;
    const zPos=sign*(d*.33 + rng()*d*.11);
    const rock=mesh(at,smallBall,i%3===0?p.side:p.leafLight,xPos,.07,zPos,.09+rng()*.19,.07+rng()*.19,.10+rng()*.18);
    rock.rotation.y=rng()*6;
    if(i%3===0)flower(at,xPos,zPos,i%2?p.accent:0xffeee2,.7+rng()*.4);
  }
  if(decor){
    for(let i=0;i<Math.min(3,Math.floor(w/2));i++){
      tree(at,(-.34+i*.32)*w,.02,-d*.34,.76+rng()*.6,p,p===worlds[1]?1:0);
    }
  }
  return at;
}

function panel(parent, words, background='#264e47', color='#ffebac') {
  const c=document.createElement('canvas');
  c.width=384; c.height=160;
  const ctx=c.getContext('2d');
  ctx.fillStyle=background;
  ctx.beginPath();ctx.roundRect(5,5,374,150,34);ctx.fill();
  ctx.strokeStyle=color;ctx.lineWidth=7;ctx.stroke();
  ctx.fillStyle=color;ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.font='900 '+(words.length>6?55:77)+'px system-ui';
  ctx.fillText(words,192,80,340);
  const tex=new T.CanvasTexture(c);
  tex.colorSpace=T.SRGBColorSpace;
  const sign=new T.Mesh(new T.PlaneGeometry(2.25,.94),new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,color:0xffffff}));
  parent.add(sign);
  return sign;
}

export function makeHero(parent) {
  const root=group(parent), pivot=group(root);
  const cream=0xffe4a6, fur=0xe98845, dark=0x864c36, teal=0x197d76, lens=0x97efda;
  mesh(pivot,ball,teal,0,.69,-.05,.37,.43,.29);
  mesh(pivot,ball,0xdf6a5e,0,.75,-.29,.29,.31,.16);
  mesh(pivot,ball,0xffaf70,0,.79,-.4,.21,.24,.1);
  mesh(pivot,ball,0xd15b47,0,.95,.004,.37,.12,.31);
  const flap=mesh(pivot,spike,0xd15b47,.19,.78,-.22,.14,.37,.1);
  flap.rotation.z=-.42;
  const head=group(pivot,0,1.23,.015);
  mesh(head,ball,fur,0,0,0,.48,.36,.37);
  for(const side of [-1,1]){
    const ear=mesh(head,ball,fur,side*.35,.31,-.035,.147,.39,.12);
    ear.rotation.z=-side*.42;
    const inner=mesh(head,ball,0xf9bca0,side*.35,.32,.052,.08,.30,.053);
    inner.rotation.z=-side*.42;
    mesh(head,ball,cream,side*.11,-.16,.304,.145,.095,.107);
    mesh(head,ball,0x234d4b,side*.219,.078,.31,.161,.14,.08);
    mesh(head,ball,lens,side*.215,.08,.37,.119,.102,.049);
    mesh(head,ball,0x223b36,side*.208,.08,.408,.032,.048,.018);
    mesh(head,ball,0xf9ffff,side*.208-.029,.107,.42,.021,.022,.012);
    mesh(head,ball,0xf2a575,side*.332,-.085,.258,.075,.044,.046);
  }
  mesh(head,box,0x234d4b,0,.085,.314,.16,.055,.073);
  mesh(head,ball,dark,0,-.095,.404,.07,.051,.045);
  const legs=[],arms=[];
  for(const side of [-1,1]){
    const leg=group(pivot,side*.18,.43,0);
    mesh(leg,ball,teal,0,-.156,0,.115,.20,.115);
    mesh(leg,ball,dark,0,-.33,.098,.17,.105,.24);
    legs.push(leg);
    const arm=group(pivot,side*.36,.80,0);
    arm.rotation.z=side*.22;
    mesh(arm,ball,fur,0,-.126,0,.115,.212,.11);
    mesh(arm,ball,cream,0,-.274,.019,.122,.112,.12);
    arms.push(arm);
  }
  const tail=mesh(pivot,ball,fur,.02,.44,-.36,.15,.19,.21);
  return {root,pivot,head,legs,arms,tail};
}

function arch(parent,x,y,z,wide,label,p,final=false) {
  const a=group(parent,x,y,z), door=group(a);
  const stone=final?0xe69962:0x356e68;
  for(const side of [-1,1]){
    mesh(a,box,p.soilDark,0,.23,side*wide,.99,.46,.74);
    mesh(a,shaft,stone,0,1.23,side*wide,.29,2.15,.29);
    mesh(a,box,0xecc282,0,2.18,side*wide,.66,.20,.66);
    mesh(a,crystal,p.accent,0,2.61,side*wide,.24,.36,.24,true);
  }
  mesh(a,box,stone,0,2.54,0,.47,.34,wide*2+.42);
  mesh(a,crystal,p.accent,0,2.97,0,.36,.53,.36,true);
  const plate=panel(a,label);
  plate.position.set(.06,3.72,.17);
  const barrier=new T.Mesh(new T.PlaneGeometry(wide*2,2.27),new T.MeshBasicMaterial({color:0x67fee1,side:T.DoubleSide,transparent:true,opacity:.26,depthWrite:false}));
  barrier.rotation.y=Math.PI/2;
  barrier.position.y=1.15;
  door.add(barrier);
  for(let i=1;i<7;i++){
    mesh(door,shaft,0x70eace,0,1.1,(i/7*2-1)*wide,.032,2.20,.032,true);
  }
  return {a,door};
}

function bridge(parent,left,right,z,p) {
  const steps=[];
  const n=8;
  for(let i=0;i<n;i++){
    const plank=group(parent,left+(i+.5)*(right-left)/n,0,z);
    slab(plank,i%2?p.accent:0xffdc98,0,0,0,(right-left)/n-.06,.23,2.45,.91);
    for(const side of [-1,1])mesh(plank,crystal,0x63e8cd,0,-.20,side*1.04,.108,.2,.108,true);
    steps.push(plank);
  }
  return steps;
}

function beacon(parent,x,z,p) {
  const at=group(parent,x,0,z);
  slab(at,p.soilDark,0,.16,0,2.8,.2,3.6,.91);
  slab(at,0xecc282,0,.47,0,2.3,.32,3.1,.89);
  const light=mesh(at,crystal,0xffd278,0,1.95,0,.63,1,.63,true);
  const halo=mesh(at,ring,0xffd278,0,1.43,0,1.07,1.07,1.07,true);
  halo.rotation.x=Math.PI/2;
  return {light,halo};
}

function lighthouse(parent,x,y,z) {
  const tower=group(parent,x,y,z);
  const pale=0xffd99a, red=0xc47058, dark=0x704a57;
  const base=mesh(tower,shaft,dark,0,.16,0,1.26,.35,1.26);
  base.rotation.y=Math.PI/12;
  for(let i=0;i<5;i++){
    const r=1-i*.062;
    mesh(tower,towerWall,i%2?red:pale,0,.76+i*.84,0,r,.86,r);
  }
  mesh(tower,shaft,dark,0,4.57,0,1.09,.23,1.09);
  mesh(tower,shaft,pale,0,4.78,0,.88,.19,.88);
  for(let i=0;i<6;i++){
    const a=i*Math.PI/3;
    mesh(tower,shaft,dark,Math.cos(a)*.67,5.25,Math.sin(a)*.67,.065,.85,.065);
  }
  mesh(tower,spike,red,0,6.05,0,.99,.85,.99);
  mesh(tower,ball,pale,0,6.53,0,.12);
  const lamp=mesh(tower,crystal,0xffbe66,0,5.23,0,.36,.58,.36);
  lamp.material=lamp.material.clone();

  const beam=group(tower,0,5.24,0);
  const beamMesh=new T.Mesh(new T.ConeGeometry(1.85,12,14,1,true),new T.MeshBasicMaterial({
    color:0xfff0b5,transparent:true,opacity:.16,side:T.DoubleSide,depthWrite:false,
    blending:T.AdditiveBlending
  }));
  beamMesh.position.x=6;beamMesh.rotation.z=Math.PI/2;beam.add(beamMesh);
  beam.visible=false;
  return {lamp,beam};
}

function atmosphere(parent,p,rng,intro) {
  const clouds=[], air=[];
  const puff=new T.MeshLambertMaterial({color:0xfffbec});
  for(let i=0;i<25;i++){
    const at=group(parent,(intro?-14:-15)+i*(intro?2.2:4.5),-5+rng()*10,-9-rng()*24);
    const scale=1+rng()*2.2;
    for(let j=0;j<4;j++){
      const c=new T.Mesh(ball,puff);
      c.position.set(j*.78,Math.sin(j*.95)*.4,Math.cos(j)*.41);
      c.scale.set(1.05,.44+.17*(j%2),.69);
      at.add(c);
    }
    at.scale.setScalar(scale);
    clouds.push({at,x:at.position.x,y:at.position.y,phase:rng()*6});
  }
  for(let i=0;i<36;i++){
    const at=mesh(parent,smallBall,i%2?0xffffbe:p.accent,-10+rng()*89,-3+rng()*10,-8+rng()*16,.035+rng()*.08);
    at.castShadow=false;
    air.push({at,y:at.position.y,phase:rng()*Math.PI*2});
  }
  return {clouds,air};
}

export function createWorld(scene,index,intro=false) {
  const p=worlds[index];
  const root=group(scene);
  const seed=random(index+14);
  const platforms=[], gates=[], gems=[], movers=[];
  const {clouds,air}=atmosphere(root,p,seed,intro);
  scene.fog=new T.Fog(p.fog,intro?22:24,intro?70:64);
  const sky=new T.Mesh(new T.SphereGeometry(140,26,16),new T.ShaderMaterial({
    uniforms:{top:{value:new T.Color(p.sky)},bottom:{value:new T.Color(p.horizon)}},
    vertexShader:'varying vec3 pos; void main(){pos=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader:'uniform vec3 top;uniform vec3 bottom;varying vec3 pos;void main(){gl_FragColor=vec4(mix(bottom,top,smoothstep(-.2,.33,normalize(pos).y)),1.0);\n#include <colorspace_fragment>\n}',
    side:T.BackSide,depthWrite:false,fog:false
  }));
  sky.renderOrder=-10;
  sky.position.x=24;
  root.add(sky);

  function platform(x,y,z,w,d,decorate=true) {
    const at=island(root,x,y,z,w,d,p,Math.floor(seed()*9999),decorate);
    const solid={x,y,z,w,d,at};
    platforms.push(solid);
    return solid;
  }
  function collect(x,y,z) {
    const item=group(root,x,y,z);
    mesh(item,crystal,0xffc85f,0,0,0,.23,.34,.23,true);
    mesh(item,crystal,0xfff0ae,0,.12,0,.1,.15,.10,true);
    gems.push({item,x,y,z,phase:seed()*6});
  }
  let finish,tower;
  if(intro){
    platform(4,-.1,.2,13,8);
    platform(12,1.21,-3,4.7,4.2);
    platform(17,2,-6.8,6,5.6);
    platform(4.5,2.7,-10,4,3.7);
    platform(-6,-1,-3,5,4.6);
    tree(root,8,0,-.9,1.55,p);
    tree(root,1.0,-.05,-2.5,1.43,p);
    tree(root,5.6,2.7,-10,1.26,p);
    arch(root,16.7,2,-6.8,1.47,'✦',p);
    for(let i=0;i<5;i++)collect(6.3+i*.82,.8+Math.sin(i*.49)*.96,-.9-i*.27);
    finish=beacon(root,18,-9,p);
  }else{
    platform(1,0,0,13,7);
    platform(11.9,.18,index===2?-1.1:0,5.4,4.4);
    platform(20,0,0,7.8,7);
    platform(32,0,0,8,6.6);
    const moving=platform(39.5,.42,index===0?1:0,4.2,4);
    if(index>0)movers.push({solid:moving,original:moving.z,amp:index===1?1.55:2,rate:index===1?1.43:1.74});
    platform(47,0,0,8,7.4);
    platform(59,0,0,8,8);
    const special=platform(60.8,.9,-3.35,4,1.5,false);
    finish=beacon(root,60,0,p);
    if(index===2)tower=lighthouse(root,60.2,special.y,-3.45);
    for(let i=0;i<8;i++){
      const far=island(root,4+i*9,-3+seed()*6,-12-seed()*9,3+seed()*4,3+seed()*3,p,30+i,true);
      far.scale.setScalar(.74+seed()*.43);
    }
    for(const [i,x,left,right,symbol] of [[0,21,23.75,28.13,['+','×','✦'][index]],[1,48,50.85,55.13,['−','÷','✦'][index]]]){
      const gate=arch(root,x,0,0,2.65,symbol,p,index===2);
      const planks=bridge(root,left,right,0,p);
      const width=right-left;
      const solid={x:(left+right)/2,y:0,z:0,w:width,d:2.45, enabled:false, bridge:true};
      platforms.push(solid);
      gates.push({...gate,planks,solid,x,index:i,open:0,solved:false});
    }
    for(const [x,y,z] of [[3,.66,0],[5,.66,0],[8.4,1.12,0],[11,.85,index===2?-1:0],[13,.85,0],[17.7,.66,1.5],[30,.65,0],[33,.65,0],[35.15,.75,0],[39.5,1.15,0],[44.8,.7,-1],[57,.7,0],[59,.7,0]])collect(x,y,z);
  }
  const hero=makeHero(root);
  return {root,p,platforms,gates,gems,movers,hero,finish,tower,clouds,air};
}

export function clearWorld(scene,world) {
  if(!world)return;
  world.root.traverse(item=>{
    if(item.geometry&&!sharedGeometry.has(item.geometry))item.geometry.dispose();
    if(item.material&&!sharedMaterials.has(item.material)){
      item.material.map?.dispose();
      item.material.dispose();
    }
  });
  scene.remove(world.root);
}

const particleShape=new T.IcosahedronGeometry(1,0);
export function makeParticles(scene,count) {
  const particles=[];
  for(let i=0;i<count;i++){
    const at=new T.Mesh(particleShape,new T.MeshBasicMaterial({color:0xffffff}));
    at.visible=false;
    scene.add(at);
    particles.push({at,life:0,v:new T.Vector3(),spin:0,size:.1});
  }
  return {
    clear(){for(const p of particles){p.life=0;p.at.visible=false;}},
    burst(x,y,z,color,count=18,power=1){
      for(const p of particles.filter(p=>p.life<=0).slice(0,count)){
        const a=Math.random()*Math.PI*2, speed=(.5+Math.random()*4)*power;
        p.life=.27+Math.random()*.55;p.size=.04+Math.random()*.10;p.spin=Math.random()*10;
        p.at.material.color.set(color);p.at.position.set(x,y,z);
        p.v.set(Math.cos(a)*speed,(.6+Math.random()*3.4)*power,Math.sin(a)*speed);p.at.visible=true;
      }
    },
    update(dt){
      for(const p of particles){
        if(p.life<=0)continue;
        p.life-=dt;p.at.visible=p.life>0;
        p.at.position.addScaledVector(p.v,dt);p.v.y-=dt*8;p.at.rotation.x+=p.spin*dt;
        p.at.scale.setScalar(p.size*Math.min(1,Math.max(0,p.life)*4));
      }
    }
  };
}

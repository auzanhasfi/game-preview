import * as THREE from 'three';
import {CONFIG,CYLINDERS,BANK_NAMES,solve} from './mechanism.js';
import {makeMaterials} from './materials.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const Y=new THREE.Vector3(0,1,0),Z=new THREE.Vector3(0,0,1);
const roundedCache=new Map();
function rounded(w,h,d,r=.1){
  const key=[w,h,d,r].join();if(roundedCache.has(key))return roundedCache.get(key);
  const x=-w/2,y=-h/2,s=new THREE.Shape();
  s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);
  const g=new THREE.ExtrudeGeometry(s,{depth:d-.06,bevelEnabled:true,bevelSegments:2,steps:1,bevelSize:.03,bevelThickness:.03,curveSegments:5});g.translate(0,0,-d/2+.03);roundedCache.set(key,g);return g;
}
export function createEngine(){
  const root=new THREE.Group(),mat=makeMaterials(),parts=[],pickables=[],banks=[],pistons=[],rods=[],flashes=[],internals=[],valves=[];
  const geo={cyl:new THREE.CylinderGeometry(1,1,1,40),bolt:new THREE.CylinderGeometry(1,1,1,6),ring:new THREE.TorusGeometry(1,.045,8,40),sphere:new THREE.SphereGeometry(1,16,12)};
  function part(name,kind,bank=-1,cylinder=-1){
    const group=new THREE.Group();group.userData={name,kind,bank,cylinder};root.add(group);
    const p={group,name,kind,bank,cylinder,meshes:[],opacity:1};parts.push(p);return p;
  }
  function mesh(p,g,m,pos=[0,0,0]){const o=new THREE.Mesh(g,m);o.position.set(...pos);o.castShadow=true;o.receiveShadow=true;o.userData.part=p;p.group.add(o);p.meshes.push(o);pickables.push(o);return o;}
  function box(p,w,h,d,pos,m=mat.cast,r=.1){return mesh(p,rounded(w,h,d,r),m,pos);}
  function cyl(p,r,h,pos,m=mat.steel,axis='y',segments=40){const o=mesh(p,segments===6?geo.bolt:geo.cyl,m,pos);o.scale.set(r,h,r);if(axis==='z')o.rotation.x=Math.PI/2;if(axis==='x')o.rotation.z=Math.PI/2;return o;}
  function torus(p,r,t,pos,m=mat.steel,axis='z',arc=Math.PI*2){const o=mesh(p,new THREE.TorusGeometry(r,t,8,40,arc),m,pos);if(axis==='y')o.rotation.x=Math.PI/2;return o;}
  function tube(p,points,r,m){const curve=new THREE.CatmullRomCurve3(points.map(v=>new THREE.Vector3(...v)));return mesh(p,new THREE.TubeGeometry(curve,32,r,10,false),m);}
  function bolt(p,pos,axis='y',r=.075){cyl(p,r,.065,pos,mat.steel,axis,6);}
  const sleeveCache=new Map();
  function sleeve(p,outer,inner,h,pos,m){const key=[outer,inner,h].join();if(!sleeveCache.has(key))sleeveCache.set(key,new THREE.LatheGeometry([new THREE.Vector2(inner,-h/2),new THREE.Vector2(outer,-h/2),new THREE.Vector2(outer,h/2),new THREE.Vector2(inner,h/2),new THREE.Vector2(inner,-h/2)],40));return mesh(p,sleeveCache.get(key),m,pos);}
  function deck(p,w,length,thickness,y,b,m){const s=new THREE.Shape();s.moveTo(-w/2,-length/2);s.lineTo(w/2,-length/2);s.lineTo(w/2,length/2);s.lineTo(-w/2,length/2);s.closePath();for(const z of CONFIG.stations){const hole=new THREE.Path();hole.absarc(0,-z-CONFIG.rodOffsets[b],.49,0,Math.PI*2,true);s.holes.push(hole);}const g=new THREE.ExtrudeGeometry(s,{depth:thickness,bevelEnabled:false,curveSegments:28});g.rotateX(-Math.PI/2);return mesh(p,g,m,[0,y-thickness/2,0]);}
  function orient(p,b){p.group.rotation.z=-CONFIG.bankAngles[b]*Math.PI/180;}
  function engraving(p,text,pos,width,height){
    if(typeof document==='undefined')return;
    const canvas=document.createElement('canvas');canvas.width=512;canvas.height=128;const c=canvas.getContext('2d');c.fillStyle='#bfa886';c.textAlign='center';c.textBaseline='middle';c.font='44px Georgia';c.fillText(text,256,62);
    const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;const m=new THREE.MeshBasicMaterial({map:texture,transparent:true,alphaTest:.15,color:0xffffff,depthWrite:false});mesh(p,new THREE.PlaneGeometry(width,height),m,pos);
  }
  const crank=part('Common crankshaft','crank');
  for(const [z,len] of [[-3.68,.79],[-1.64,.43],[0,.43],[1.64,.43],[3.67,.79]])cyl(crank,.235,len,[0,0,z],mat.steel,'z');
  CONFIG.stations.forEach((z,j)=>{
    const a=CONFIG.throws[j]*Math.PI/180,q=[Math.sin(a)*CONFIG.radius,Math.cos(a)*CONFIG.radius];
    cyl(crank,.205,1.03,[q[0],q[1],z],mat.steel,'z');
    for(const side of [-1,1]){
      const web=box(crank,.62,1.55,.18,[q[0]*.36,q[1]*.36,z+side*.58],mat.cast,.22);web.rotation.z=-a;
      const cw=cyl(crank,.64,.17,[-q[0]*.6,-q[1]*.6,z+side*.585],mat.edge,'z');cw.scale.y=.17;
      cyl(crank,.12,.193,[q[0]*.54,q[1]*.54,z+side*.58],mat.dark,'z');
    }
  });
  for(const z of [-3.35,-1.64,0,1.64,3.35]){cyl(crank,.3,.26,[0,0,z],mat.steel,'z');}
  const flywheel=part('Flywheel & output flange','accessory');
  cyl(flywheel,1.1,.24,[0,0,-3.83],mat.cast,'z');cyl(flywheel,.84,.29,[0,0,-3.83],mat.edge,'z');cyl(flywheel,.37,.45,[0,0,-3.87],mat.dark,'z');
  for(let i=0;i<60;i++){const a=i/60*Math.PI*2;const t=box(flywheel,.064,.14,.28,[Math.sin(a)*1.1,Math.cos(a)*1.1,-3.83],mat.steel,.02);t.rotation.z=-a;}
  for(let i=0;i<8;i++){const a=i/8*Math.PI*2;bolt(flywheel,[Math.sin(a)*.62,Math.cos(a)*.62,-4.01],'z',.085);}
  const casepart=part('Left crankcase half','case'),caseRight=part('Right crankcase half','case');
  // Open-ended, longitudinally ribbed case; reveals retain the original exterior envelope.
  for(const [p,start] of [[casepart,Math.PI],[caseRight,0]]){const shell=new THREE.CylinderGeometry(1.34,1.34,6.72,32,1,true,start,Math.PI);const sh=mesh(p,shell,mat.cast);sh.rotation.x=Math.PI/2;}
  for(let i=0;i<12;i++){const a=i/12*Math.PI*2;const rib=box(Math.sin(a)<0?casepart:caseRight,.09,.11,6.76,[1.36*Math.sin(a),1.36*Math.cos(a),0],mat.edge,.025);rib.rotation.z=-a;}
  const front=part('Front timing cover','case');
  const plate=new THREE.Shape();
  const points=[[-.85,1.65],[-1.65,.85],[-1.43,.3],[-1.43,-.3],[-1.65,-.85],[-.85,-1.65],[-.3,-1.43],[.3,-1.43],[.85,-1.65],[1.65,-.85],[1.43,-.3],[1.43,.3],[1.65,.85],[.85,1.65],[.3,1.43],[-.3,1.43]];
  points.forEach(([x,y],i)=>i?plate.lineTo(x,y):plate.moveTo(x,y));plate.closePath();
  const pg=new THREE.ExtrudeGeometry(plate,{depth:.15,bevelEnabled:true,bevelThickness:.05,bevelSize:.05,bevelSegments:3,curveSegments:12});
  mesh(front,pg,mat.cover,[0,0,3.4]);cyl(front,.87,.18,[0,0,3.61],mat.edge,'z');cyl(front,.77,.2,[0,0,3.64],mat.dark,'z');torus(front,.78,.025,[0,0,3.76],mat.brass);
  engraving(front,'X V I  /  1 6',[0,1.2,3.602],.84,.22);
  for(let i=0;i<12;i++){let a=i*Math.PI/6;bolt(front,[Math.sin(a)*.92,Math.cos(a)*.92,3.73],'z');}
  const rotor=part('Crankshaft output hub','crank');cyl(rotor,.47,.42,[0,0,3.77],mat.steel,'z');cyl(rotor,.21,.47,[0,0,3.77],mat.dark,'z');
  for(let i=0;i<6;i++){let a=i*Math.PI/3;bolt(rotor,[Math.sin(a)*.33,Math.cos(a)*.33,4.01],'z',.06);}
  for(let b=0;b<4;b++){
    const jacket=part(`Bank ${BANK_NAMES[b]} · cylinder block`,'housing',b);orient(jacket,b);
    const head=part(`Bank ${BANK_NAMES[b]} · cylinder head`,'head',b);orient(head,b);
    const manifold=part(`Bank ${BANK_NAMES[b]} · exhaust manifold`,'manifold',b);orient(manifold,b);
    const valve=part(`Bank ${BANK_NAMES[b]} · valvetrain`,'valve',b);orient(valve,b);internals.push(valve);
    deck(jacket,1.42,6.64,.21,1.48,b,mat.cast);
    deck(jacket,1.44,6.73,.17,3.91,b,mat.edge);
    box(head,1.4,.41,6.66,[0,4.17,0],mat.cover,.17);
    box(head,1.23,.07,6.43,[0,4.42,0],mat.edge,.13);
    box(head,.8,.085,5.99,[0,4.48,0],mat.cover,.13);
    engraving(head,`B A N K  ${BANK_NAMES[b]}`,[0,4.18,3.366],1.02,.23);
    for(let k=-2;k<=2;k++)box(head,.031,.025,5.78,[k*.13,4.534,0],mat.edge,.012);
    for(let side of [-1,1]){
      for(let z of [-3.03,-1.64,0,1.64,3.03]){bolt(head,[side*.54,4.455,z]);bolt(jacket,[side*.62,3.99,z]);}
      box(jacket,.13,2.19,.2,[side*.66,2.72,-3.27],mat.cast,.04);box(jacket,.13,2.19,.2,[side*.66,2.72,3.27],mat.cast,.04);
    }
    CONFIG.stations.forEach((z,j)=>{
      const zz=z+CONFIG.rodOffsets[b];
      sleeve(jacket,.606,.49,2.3,[0,2.71,zz],mat.cast);
      for(let k=0;k<12;k++)sleeve(jacket,.65,.49,.065,[0,1.72+k*.181,zz],k%4===0?mat.edge:mat.cast);
      for(let side of [-1,1]){cyl(jacket,.035,2.35,[side*.51,2.71,zz+.37],mat.steel);}
      // Four warm collector runners give every bank a designed outer silhouette.
      tube(manifold,[[.63,3.84,zz],[.94,3.73,zz],[1.1,3.19,zz+.07],[1.18,2.97,z+.3]],.13,mat.copper);
      box(manifold,.13,.34,.34,[.73,3.82,zz],mat.edge,.06);
      bolt(head,[0,4.57,z], 'y',.1);
      for(const x of [-.22,.22]){
        const poppet=part(`${x<0?'Intake':'Exhaust'} valve ${BANK_NAMES[b]}${j+1}`,'valve',b,b*4+j);orient(poppet,b);
        cyl(poppet,.145,.045,[x,3.97,zz],mat.steel);cyl(poppet,.028,.4,[x,4.16,zz],mat.steel);
        for(let k=0;k<5;k++)torus(poppet,.078,.014,[x,4.1+k*.04,zz],mat.brass,'y');
        valves.push({part:poppet,bank:b,cylinder:b*4+j,intake:x<0});
      }
    });
    tube(manifold,[[1.18,2.97,-2.55],[1.2,2.96,0],[1.2,2.94,2.4],[1.31,2.7,3.3],[1.39,2.56,3.45]],.18,mat.copper);
    torus(manifold,.186,.035,[1.39,2.56,3.45],mat.edge);
    cyl(valve,.07,6.17,[-.23,4.12,0],mat.steel,'z');cyl(valve,.07,6.17,[.23,4.12,0],mat.steel,'z');
    banks.push({jacket,head,manifold,valve});
  }
  CYLINDERS.forEach((c,i)=>{
    const piston=part(`Piston ${c.id}`,'piston',c.bank,i);piston.group.rotation.z=-c.angle;
    mesh(piston,new THREE.LatheGeometry([new THREE.Vector2(.39,-.295),new THREE.Vector2(.457,-.295),new THREE.Vector2(.457,.515),new THREE.Vector2(.39,.515),new THREE.Vector2(.39,-.295)],40),mat.piston);
    cyl(piston,.46,.095,[0,.56,0],mat.edge);
    for(const y of [.3,.4,.49])torus(piston,.461,.016,[0,y,0],mat.dark,'y');
    cyl(piston,.083,.93,[0,0,0],mat.steel,'z');
    // Inset crown and skirt reliefs give the moving parts recognizable detail.
    cyl(piston,.34,.011,[0,.612,0],mat.cast);
    for(const side of [-1,1])cyl(piston,.088,.015,[0,0,side*.466],mat.dark,'z');
    const rod=part(`Connecting rod ${c.id}`,'rod',c.bank,i);
    // Constant-length rod in its own axial lane; all four big ends share one crankpin.
    const rs=new THREE.Shape();rs.moveTo(-.12,.25);rs.lineTo(-.075,2.47);rs.lineTo(.075,2.47);rs.lineTo(.12,.25);rs.closePath();
    const rg=new THREE.ExtrudeGeometry(rs,{depth:.105,bevelEnabled:true,bevelThickness:.012,bevelSize:.012,bevelSegments:2});rg.translate(0,0,-.0525);
    mesh(rod,rg,mat.edge);box(rod,.043,1.93,.13,[0,1.31,0],mat.dark,.015);
    torus(rod,.265,.05,[0,0,0],mat.steel);torus(rod,.14,.045,[0,CONFIG.rodLength,0],mat.brass);
    for(const side of [-1,1])bolt(rod,[side*.245,-.155,.073],'z',.052);
    pistons.push(piston);rods.push(rod);
    const light=part(`Combustion ${c.id}`,'fire',c.bank,i);const fm=new THREE.MeshBasicMaterial({color:0xe9ad68,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending});
    const glow=cyl(light,.43,.1,[0,0,0],fm);glow.castShadow=false;light.group.rotation.z=-c.angle;flashes.push(light);
  });
  const bearings=part('Main bearing saddles','bearing');internals.push(bearings);
  const bearingWebs=part('Main bearing support webs','case');
  for(let z of [-3.35,-1.64,0,1.64,3.35]){
    torus(bearings,.34,.075,[0,0,z],mat.brass);
    for(const angle of CONFIG.bankAngles){const a=angle*Math.PI/180;const spoke=box(bearingWebs,.2,.99,.16,[Math.sin(a)*.83,Math.cos(a)*.83,z],mat.cast,.04);spoke.rotation.z=-a;}
  }
  const oil=part('Oil lines & accessory drive','accessory');
  tube(oil,[[-.9,.6,3.54],[-1.33,.9,3.55],[-1.37,1.27,3.37],[-1.29,1.36,1.4],[-1.26,1.32,-2.84]],.046,mat.brass);
  cyl(oil,.34,.49,[0,-1.34,3.53],mat.cast,'z');cyl(oil,.25,.52,[0,-1.34,3.53],mat.dark,'z');
  // Merge static detail within each semantic part and finish to bound draw-call cost.
  pickables.length=0;
  for(const p of parts){
    const buckets=new Map();for(const o of p.meshes){o.updateMatrix();const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(o.matrix);g.clearGroups();if(!buckets.has(o.material))buckets.set(o.material,[]);buckets.get(o.material).push(g);p.group.remove(o);}
    p.meshes=[];for(const [m,geometries] of buckets){const g=mergeGeometries(geometries,false);mesh(p,g,m);geometries.forEach(g=>g.dispose());}
  }
  // Each part owns its finish variants. Opacity and selection never mutate shared materials.
  for(const p of parts){const map=new Map();for(const m of p.meshes){if(!map.has(m.material)){const copy=m.material.clone();copy.onBeforeCompile=m.material.onBeforeCompile;copy.customProgramCacheKey=m.material.customProgramCacheKey;copy.userData.baseColor=copy.color.clone();map.set(m.material,copy);}m.material=map.get(m.material);}p.materials=[...map.values()];}
  let poses=solve(0);
  function update(theta,explode=0){
    poses=solve(theta);crank.group.rotation.z=-theta;rotor.group.rotation.z=-theta;flywheel.group.rotation.z=-theta;
    front.group.position.z=explode*3.7;casepart.group.position.set(-explode*2.25,0,-explode*.3);caseRight.group.position.set(explode*2.25,0,-explode*.3);flywheel.group.position.z=-explode*2;oil.group.position.z=explode*1.5;
    banks.forEach((b,i)=>{const a=CONFIG.bankAngles[i]*Math.PI/180;for(const [p,mult] of [[b.jacket,2.1],[b.head,3.6],[b.manifold,3.0],[b.valve,2.7]])p.group.position.set(Math.sin(a)*explode*mult,Math.cos(a)*explode*mult,0);});
    CYLINDERS.forEach((c,i)=>{const p=poses[i];pistons[i].group.position.set(p.x+c.dx*explode*.94,p.y+c.dy*explode*.94,c.z);rods[i].group.position.set(p.qx+c.dx*explode*.36,p.qy+c.dy*explode*.36,c.z);rods[i].group.rotation.z=-p.rodAngle;flashes[i].group.position.set(c.dx*(p.travel+.68+explode*.94),c.dy*(p.travel+.68+explode*.94),c.z);});
    valves.forEach(v=>{const p=poses[v.cylinder],c=CYLINDERS[v.cylinder],start=v.intake?Math.PI*2:Math.PI;const t=(p.cycle-start)/Math.PI;const lift=t>0&&t<1?Math.sin(t*Math.PI)**2*.14:0;const offset=explode*2.7-lift;v.part.group.position.set(c.dx*offset,c.dy*offset,0);});
  }
  update(0);
  return {root,parts,pickables,banks,pistons,rods,flashes,crank,update,get poses(){return poses;}};
}

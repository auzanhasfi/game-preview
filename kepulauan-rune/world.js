(() => {
  'use strict';

  const T = THREE;
  const V = (x, y, z) => new T.Vector3(x, y, z);
  const materials = new Map();
  const box = new T.BoxGeometry(1, 1, 1);
  const sphere = new T.IcosahedronGeometry(1, 1);
  const rock = new T.IcosahedronGeometry(1, 0);
  const gem = new T.OctahedronGeometry(1);
  const cylinder = new T.CylinderGeometry(.72, 1, 1, 7);
  const ring = new T.TorusGeometry(1, .038, 8, 48);
  const clamp = T.MathUtils.clamp;
  const sharedGeometry = new Set([box,sphere,rock,gem,cylinder,ring]);
  const palettes = {
    hub: {sky: 0x9cd9d2, haze: 0xc3e4c2, sun: 0xffefc1, soil: 0x666b55, grass: 0x7a9b4e, path: 0xb7aa7a, sea: 0x29a0a3, accent: 0x9dfff0},
    grove: {sky: 0xf2c895, haze: 0xf3d6a4, sun: 0xffdb91, soil: 0x775740, grass: 0x8a9744, path: 0xd2a673, sea: 0x318f83, accent: 0xffd46a},
    sky: {sky: 0x82afde, haze: 0xacd8ed, sun: 0xffe5b1, soil: 0x676d8b, grass: 0x72978d, path: 0x9eb8bd, sea: 0x719fd2, accent: 0x76efff},
    fort: {sky: 0x875671, haze: 0xb58179, sun: 0xffb176, soil: 0x564353, grass: 0x605665, path: 0x8d7575, sea: 0xdd5835, accent: 0xff9ed5}
  };
  const data = {
    hub: {title:'Plaza Ekspedisi', label:'PLAZA', description:'Dekati portal untuk berangkat.'},
    grove: {title:'Kebun Surya', label:'PANEN', description:'Panen buah dan isi altar matahari.', total:4, art:'grove'},
    sky: {title:'Jembatan Langit', label:'OBBY', description:'Lompati jurang dan aktifkan tiga segel.', total:3, art:'sky'},
    fort: {title:'Benteng Bara', label:'ARENA', description:'Lumpuhkan golem kristal dengan tongkat rune.', total:3, art:'fort'}
  };

  function material(color, glow = false) {
    const key = color + ':' + glow;
    if (!materials.has(key)) materials.set(key, new T.MeshStandardMaterial({
      color, roughness:.82, flatShading:true, emissive:glow ? color : 0, emissiveIntensity:glow ? .55 : 0
    }));
    return materials.get(key);
  }

  function mesh(parent, geometry, mat, x, y, z, w = 1, h = 1, d = 1, shadow = true) {
    const object = new T.Mesh(geometry, mat);
    object.position.set(x, y, z);
    object.scale.set(w, h, d);
    object.castShadow = shadow;
    object.receiveShadow = shadow;
    parent.add(object);
    return object;
  }

  function tileTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 128;
    const ctx = canvas.getContext('2d');
    let seed = 19;
    const random = () => ((seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296);
    ctx.fillStyle = '#fcf9ed';
    ctx.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 6800; i++) {
      ctx.fillStyle = random() > .48 ? '#ffffff42' : '#443a2b26';
      ctx.fillRect(random() * 128, random() * 128, 1 + random() * 2, 1 + random() * 2);
    }
    const texture = new T.CanvasTexture(canvas);
    texture.colorSpace = T.SRGBColorSpace;
    texture.wrapS = texture.wrapT = T.RepeatWrapping;
    return texture;
  }

  const terrainTexture = tileTexture();
  function label(parent, value, x, y, z, width = 4) {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 112;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#172822ee';
    ctx.strokeStyle = '#cbe595aa';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(3, 3, 506, 106, 20);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f1f9d9';
    ctx.font = '800 38px system-ui';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(value, 256, 57, 472);
    const texture = new T.CanvasTexture(canvas);
    texture.colorSpace = T.SRGBColorSpace;
    const sprite = new T.Sprite(new T.SpriteMaterial({ map:texture, depthWrite:false }));
    sprite.position.set(x, y, z);
    sprite.scale.set(width, width * .219, 1);
    parent.add(sprite);
    return sprite;
  }

  function makeAvatar(parent) {
    const group = new T.Group();
    group.name = 'Clawd';
    parent.add(group);
    const teal = material(0x287a7a), dark = material(0x25484e), bone = material(0xe5c79b);
    const leather = material(0x654638), orange = material(0xff804f), brass = material(0xffca71);
    const add = (g,m,x,y,z,w,h,d) => mesh(g,box,m,x,y,z,w,h,d);
    const body = new T.Group();
    group.add(body);
    body.position.y = 1.04;
    add(body,teal,0,.31,0,.81,.75,.49);
    add(body,bone,0,1.01,-.015,.64,.58,.57);
    add(body,dark,0,1.34,0,.72,.17,.69);
    add(body,teal,0,1.45,.04,.62,.15,.59);
    add(body,brass,0,1.32,-.32,.18,.12,.09);
    for (const side of [-1,1]) add(body,dark,side*.115,1.025,-.304,.053,.078,.035);
    add(body,orange,0,.73,0,.75,.15,.57);
    add(body,orange,.31,.55,.31,.16,.36,.09).rotation.z = -.24;
    add(body,leather,0,.34,.35,.64,.59,.27);
    add(body,bone,0,.53,.51,.53,.15,.07);
    add(body,brass,0,.3,.513,.14,.15,.065);
    add(body,dark,0,-.07,0,.83,.19,.52);
    const legs = [], arms = [];
    for (const side of [-1,1]) {
      const leg = new T.Group();
      leg.position.set(side*.21,1.01,0);
      group.add(leg);
      legs.push(leg);
      add(leg,dark,0,-.39,0,.34,.73,.34);
      add(leg,leather,0,-.89,-.055,.38,.24,.49);
      add(leg,bone,0,-.98,-.055,.39,.07,.5);
      const arm = new T.Group();
      arm.position.set(side*.53,.57,0);
      body.add(arm);
      arms.push(arm);
      add(arm,teal,0,-.21,0,.25,.51,.33);
      add(arm,bone,0,-.52,-.02,.24,.19,.27);
    }
    const tool = new T.Group();
    arms[1].add(tool);
    tool.position.set(.04,-.52,-.17);
    tool.rotation.x = -.18;
    add(tool,leather,0,.03,0,.1,.67,.1);
    mesh(tool,gem,material(0x8cfff1,true),0,.42,0,.15,.22,.15);
    tool.visible = false;
    return {group, body, arms, legs, tool};
  }

  // Keep the individually animated pieces and batch static scenery by material.
  function batchScenery(stage) {
    stage.updateMatrixWorld(true);
    const batches = new Map();
    stage.traverse((object)=>{
      if(!object.isMesh || object.isInstancedMesh ||
         !sharedGeometry.has(object.geometry) || Array.isArray(object.material)) return;
      for(let node=object;node!==stage;node=node.parent) if(node.userData.animated) return;
      const key=[object.geometry.id,object.material.id,object.castShadow,object.receiveShadow].join(':');
      if(!batches.has(key)) batches.set(key,[]);
      batches.get(key).push(object);
    });
    for(const group of batches.values()){
      if(group.length<3) continue;
      const first=group[0];
      const batch=new T.InstancedMesh(first.geometry,first.material,group.length);
      batch.castShadow=first.castShadow;
      batch.receiveShadow=first.receiveShadow;
      group.forEach((object,i)=>{
        batch.setMatrixAt(i,object.matrixWorld);
        object.removeFromParent();
      });
      batch.computeBoundingSphere();
      stage.add(batch);
    }
  }

  function createWorld(id, renderer) {
    const p = palettes[id], sc = new T.Scene();
    const sky = new T.Mesh(new T.SphereGeometry(171,32,18),new T.ShaderMaterial({
      side:T.BackSide,depthWrite:false,fog:false,
      uniforms:{
        top:{value:new T.Color(id==='fort'?0x572e60:id==='grove'?0x73abc0:0x4b9cdb)},
        horizon:{value:new T.Color(p.haze)},
        glow:{value:new T.Color(id==='fort'?0xffa08a:0xffefbf)}
      },
      vertexShader:`
        varying vec3 direction;
        void main() {
          direction = normalize(position);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0);
        }
      `,
      fragmentShader:`
        uniform vec3 top;
        uniform vec3 horizon;
        uniform vec3 glow;
        varying vec3 direction;
        void main() {
          vec3 dir = normalize(direction);
          float altitude = smoothstep(-.1,.67,dir.y);
          vec3 color = mix(horizon,top,altitude);
          float sun = max(0.0,dot(dir,normalize(vec3(-.45,.23,-1.0))));
          color = mix(color,glow,pow(sun,18.0)*.42 + pow(sun,350.0)*.24);
          gl_FragColor = vec4(color,1.0);
          #include <colorspace_fragment>
        }
      `
    }));
    sky.renderOrder=-10;
    sc.add(sky);
    sc.fog = new T.FogExp2(p.haze, id === 'fort' ? .012 : .009);
    const worldRoot = new T.Group();
    sc.add(worldRoot);
    const stage = new T.Group();
    worldRoot.add(stage);
    const world = {id, data:data[id], sc, stage, grounds:[], targets:[], motions:[], clouds:[], checkpoint:V(0,0,9)};
    let seed = 61114 + Object.keys(data).indexOf(id) * 40291;
    const rand = () => ((seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296);
    const between = (min,max) => min + (max-min)*rand();
    const pick = (list) => list[Math.floor(rand()*list.length)];

    sc.add(new T.HemisphereLight(id==='fort'?0xd8c7e9:0xdfedff, id === 'fort' ? 0x5b325d : 0x68766b, 1.93));
    const sun = new T.DirectionalLight(p.sun, 3.05);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024,1024);
    Object.assign(sun.shadow.camera,{left:-31,right:31,top:31,bottom:-31,near:1,far:120});
    sun.shadow.bias = -.0004;
    sun.shadow.normalBias = .035;
    sun.shadow.radius = 3;
    sc.add(sun, sun.target);
    world.sun = sun;
    world.sky = sky;

    function block(x,y,z,w,h,d,c, parent=stage, shadow=true) {
      return mesh(parent,box,material(c),x,y,z,w,h,d,shadow);
    }
    function land(x,z,w,d,y=0,depth=3,path=false) {
      const obj = block(x,y-depth/2,z,w,depth,d,p.soil);
      const tex = terrainTexture.clone();
      tex.repeat.set(w/5,d/5);
      tex.anisotropy = Math.min(4,renderer.capabilities.getMaxAnisotropy());
      tex.needsUpdate = true;
      const surface = new T.MeshStandardMaterial({map:tex,color:path ? p.path : p.grass,roughness:.91});
      const cap = mesh(stage,box,[material(p.soil),material(p.soil),surface,material(p.soil),material(p.soil),material(p.soil)],x,y-.13,z,w,.26,d);
      cap.castShadow = false;
      world.grounds.push({x,z,w,d,y});
      // Broken strata at the perimeter give the platforms a carved silhouette.
      for (let i = 0, count = Math.min(25, Math.ceil((w+d)/2.7)); i < count; i++) {
        const side = i % 2 === 0;
        const sign = i % 4 < 2 ? 1 : -1;
        const rx = x + (side ? sign*w*.49 : between(-w*.45,w*.45));
        const rz = z + (side ? between(-d*.45,d*.45) : sign*d*.49);
        const b = mesh(stage,rock,material(p.soil),rx,y-between(.8,depth*.85),rz,between(.5,1.7),between(.75,depth*.63),between(.5,1.8),false);
        b.rotation.y = rand()*6;
      }
      return obj;
    }
    function path(x,z,w,d,y=.035) {
      const nx = Math.max(1,Math.round(w/1.8));
      const nz = Math.max(1,Math.round(d/1.8));
      const colors = [new T.Color(p.path),new T.Color(p.path).multiplyScalar(.87),new T.Color(p.path).multiplyScalar(1.12)];
      const cells = colors.map(() => []);
      for (let i=0;i<nx;i++) for (let j=0;j<nz;j++) {
        pick(cells).push([x-w/2+(i+.5)*w/nx,y-.05,z-d/2+(j+.5)*d/nz]);
      }
      const transform = new T.Matrix4();
      cells.forEach((points,index) => {
        if (!points.length) return;
        const tiles = new T.InstancedMesh(box,material(colors[index].getHex()),points.length);
        points.forEach(([a,b,c],i) => {
          transform.makeScale(w/nx-.085,.1,d/nz-.085);
          transform.setPosition(a,b,c);
          tiles.setMatrixAt(i,transform);
        });
        tiles.receiveShadow = true;
        stage.add(tiles);
      });
    }
    function naturalRock(x,y,z,size,c=p.soil) {
      const r = mesh(stage,rock,material(c),x,y+.35*size,z,size,size*between(.54,1),size*.8);
      r.rotation.set(rand(),rand()*6,rand()*.5);
      return r;
    }
    function plant(x,y,z,size,kind='tree') {
      const g = new T.Group();
      g.position.set(x,y,z);
      g.rotation.y = rand()*6;
      g.scale.setScalar(size);
      stage.add(g);
      const trunk = material(pick([0x6b4b2d,0x735838,0x7f613a]));
      const leaf = material(pick(id==='grove' ? [0x659147,0x8eaf4e,0xa0aa5a] : [0x376f53,0x42895d,0x548d4d,0x698f52]));
      if (kind === 'palm') {
        for (let i=0;i<5;i++) {
          const bark = mesh(g,cylinder,trunk,i*.075,.39+i*.67,0,.23-i*.018,.75,.23-i*.018);
          bark.rotation.z = -.1 - i*.035;
        }
        for (let i=0;i<7;i++) {
          const arm = new T.Group();
          arm.rotation.y = i*6.28/7;
          arm.position.set(.34,3.43,0);
          g.add(arm);
          for (let j=0;j<3;j++) {
            const frond = mesh(arm,sphere,leaf,.45+j*.48,.12-Math.pow(j,2)*.13,0,.58,.095,.25-j*.04);
            frond.rotation.z = .28-j*.28;
          }
        }
      } else {
        const yTop = between(2,3.2);
        mesh(g,cylinder,trunk,0,yTop*.48,0,.22,yTop,.22);
        for (let i=0;i<5;i++) {
          const l = mesh(g,sphere,leaf,between(-.9,.9),yTop+between(-.12,.9),between(-.8,.8),between(.74,1.28),between(.65,1.13),between(.77,1.19));
          l.rotation.y = rand()*6;
        }
      }
      return g;
    }
    function details(x,z,w,d,y,count,clear=3) {
      for (let i=0;i<count;i++) {
        const xx=between(-w/2+.7,w/2-.7), zz=between(-d/2+.7,d/2-.7);
        if (Math.abs(xx)<clear) continue;
        const gx=x+xx,gz=z+zz;
        if(i%5===0) {
          if (id === 'fort') naturalRock(gx,y,gz,between(.65,2),0x644959);
          else plant(gx,y,gz,between(.63,1.12),i%2?'palm':'tree');
        } else if (i%3===0) naturalRock(gx,y,gz,between(.28,.72));
        else {
          const c=id==='fort' ? pick([0xef754b,0xe46a9c,0x8a516a]) : pick([0x82a34e,0xb9bd55,0x4b935e,0xf1b86d]);
          const sprout = mesh(stage,gem,material(c,id==='fort'),gx,y+.22,gz,.16,between(.2,.52),.16,false);
          sprout.rotation.z = between(-.55,.55);
        }
      }
    }
    function relic(x,y,z,color,large=false) {
      const core = mesh(stage,gem,material(color,true),x,y,z,large?.56:.29,large?.95:.48,large?.56:.29);
      const orbit = mesh(stage,ring,material(color,true),x,y,z,large?1.1:.59,large?1.1:.59,1,false);
      core.userData.animated=orbit.userData.animated=true;
      orbit.rotation.x = 1.18;
      world.motions.push((time)=>{
        core.rotation.set(.19+Math.sin(time*1.3)*.2,time*.9,.22);
        core.position.y=y+Math.sin(time*2+x)*.16;
        orbit.rotation.z=time*.7;
        orbit.rotation.y=Math.sin(time*.95)*.45;
      });
      return [core,orbit];
    }
    function target(kind,title,x,y,z,options={}) {
      const entry={kind,title,x,y,z,active:true,...options};
      world.targets.push(entry);
      return entry;
    }
    function beacon(x,y,z,title,color,kind='seal',options={}) {
      block(x,y+.12,z,2.25,.24,2.25,p.soil);
      block(x,y+.28,z,1.8,.12,1.8,p.path).rotation.y=Math.PI/4;
      const artwork=relic(x,y+1.08,z,color,true);
      const tag=label(stage,title,x,y+2.73,z,3.25);
      return target(kind,title,x,y,z,{artwork,tag,radius:2.9,...options});
    }
    function portal(x,y,z,title,to,color) {
      const bronze = id==='fort' ? 0x90706c : 0x8b8773;
      for (const side of [-1,1]) {
        block(x+side*2.08,y+.22,z,1.7,.44,1.7,bronze);
        for (let i=0;i<4;i++) block(x+side*2.0+(i===3?-side*.18:0),y+.88+i*.85,z,1.08,.79,1.04,i%2?bronze:p.path);
        block(x+side*1.96,y+2.35,z+.55,.16,1.45,.09,color);
      }
      block(x,y+4.16,z,4.6,.66,1.1,bronze);
      block(x,y+4.64,z,2.95,.35,.94,p.path);
      const line = mesh(stage,ring,material(color,true),x,y+2.19,z,1.48,1.78,1,false);
      line.userData.animated=true;
      const haze = new T.MeshBasicMaterial({color,transparent:true,opacity:.17,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide});
      const disc = mesh(stage,new T.CircleGeometry(1,48),haze,x,y+2.19,z-.1,1.44,1.75,1,false);
      relic(x,y+2.22,z+.1,color);
      world.motions.push((time)=>{line.rotation.z=Math.sin(time)*.15;disc.material.opacity=.17+Math.sin(time*1.6)*.065;});
      label(stage,title,x,y+5.27,z,4.4);
      target('portal',title,x,y,z,{to,radius:3.6});
    }
    function ocean() {
      const geom=new T.PlaneGeometry(380,380,66,66);
      geom.rotateX(-Math.PI/2);
      const surface=new T.MeshStandardMaterial({
        color:p.sea,roughness:id==='fort'?.62:.28,metalness:.2,flatShading:true,
        emissive:id==='fort'?0xef4523:0x002d36,emissiveIntensity:id==='fort'?.55:.16
      });
      const water=new T.Mesh(geom,surface);
      water.position.y = id==='sky'?-18:-4.5;
      sc.add(water);
      let last = 0;
      world.motions.push((time)=>{
        if(time-last<.09) return;
        last=time;
        const pts=geom.attributes.position;
        for(let i=0;i<pts.count;i++) pts.setY(i,Math.sin(pts.getX(i)*.17+time*1.25)*.24+Math.cos(pts.getZ(i)*.23-time)*.19);
        pts.needsUpdate=true;
        geom.computeVertexNormals();
      });
    }
    function falls(x,y,z,width,height) {
      const mat = new T.MeshBasicMaterial({color:0x9ffcf7,transparent:true,opacity:.58,depthWrite:false});
      mesh(stage,box,mat,x,y-height/2,z,width,height,.19,false);
      for(let i=0;i<10;i++) {
        const line=mesh(stage,box,new T.MeshBasicMaterial({color:0xe1ffff,transparent:true,opacity:.65,depthWrite:false}),x+between(-width*.48,width*.48),y,z+.14,.027,between(.35,1.2),.022,false);
        line.userData.animated=true;
        const phase=rand();
        world.motions.push((time)=>line.position.y=y-((phase+time*.81)%1)*height);
      }
      for(let i=0;i<5;i++) mesh(stage,sphere,material(0xbeefed),x+between(-width,width),y-height,z+between(-.5,.8),between(.35,.7),.19,.34,false);
    }
    function rimScenery() {
      for(let i=0;i<15;i++) {
        const side=i%2?-1:1;
        const x=side*between(27,67),z=between(-123,14);
        const h=between(5,19),w=between(3,11);
        const r=mesh(stage,rock,material(p.soil),x,-4,z,w,h,w*.62,false);
        r.rotation.y=rand()*6;
        mesh(stage,rock,material(p.grass),x,-3+h*.56,z,w*.62,h*.39,w*.43,false);
      }
      for(let i=0;i<15;i++) {
        const g=new T.Group();
        const x=between(-100,100), y=between(13,30), z=between(-130,-30);
        g.position.set(x,y,z);
        stage.add(g);
        for(let j=0;j<4;j++) mesh(g,sphere,material(id==='fort'?0xb77d84:0xf3f2d9),j*3,between(-.7,.7),between(-2,2),between(2.8,5.5),between(1,2),3,false);
        g.userData.animated=true;
        world.clouds.push({g,x,speed:between(.26,.73)});
      }
      const sunDisk = mesh(sc,new T.SphereGeometry(4,16,12),new T.MeshBasicMaterial({color:id==='fort'?0xffb094:0xfff1b6,fog:false}),-53,27,-120,1,1,1,false);
      sunDisk.renderOrder=-5;
    }
    function airship(){
      const ship=new T.Group();
      ship.userData.animated=true;
      stage.add(ship);
      const red=material(0xba674c),wood=material(0x805241),cloth=material(0xe5b173);
      mesh(ship,sphere,wood,0,0,0,3.5,.78,1.13,false);
      mesh(ship,sphere,red,0,.3,0,3.45,.45,1.16,false);
      for(const x of [-1.6,.8]){
        mesh(ship,cylinder,wood,x,1.66,0,.09,3.2,.09,false);
        const sail=mesh(ship,sphere,cloth,x+.45,2.3,0,.84,1.1,.23,false);
        sail.rotation.z=-.22;
      }
      mesh(ship,sphere,red,0,5.16,0,3.3,1.25,1.31,false);
      mesh(ship,sphere,cloth,0,5.21,0,2.55,1.3,1.34,false);
      for(const side of [-1,1]){
        const rope=mesh(ship,cylinder,wood,side*1.66,2.15,0,.035,4.3,.035,false);
        rope.rotation.z=side*.24;
      }
      world.motions.push((time)=>{
        ship.position.set(-20+Math.sin(time*.075)*7,10.4+Math.sin(time*.57)*.32,-51);
        ship.rotation.set(Math.sin(time*.49)*.045,-.42,Math.cos(time*.54)*.065);
      });
    }
    function flags(x,y,z,color) {
      mesh(stage,cylinder,material(0x4e4038),x,y+1.48,z,.075,2.96,.075);
      block(x+.38,y+2.38,z,.78,.68,.09,color);
      block(x+.38,y+2.38,z+.06,.25,.28,.06,0xf5dfa5).rotation.z=.78;
    }
    function fruit(x,y,z,index) {
      const colors=[0xffbb49,0xf35c70,0xff9948,0xafd456];
      const palette=colors[index];
      plant(x,y,z-.82,1.04,index%3===0?'palm':'tree');
      const g=new T.Group();
      stage.add(g);
      g.userData.animated=true;
      g.position.set(x,y+.95,z+.15);
      if(index===1) {
        mesh(g,sphere,material(palette,true),0,0,0,.44,.49,.4);
        for(let i=0;i<5;i++) {
          const a=i*Math.PI*2/5;
          const scale=mesh(g,gem,material(0xa6d857),Math.cos(a)*.35,.14,Math.sin(a)*.35,.13,.24,.13,false);
          scale.rotation.z=Math.cos(a)*.7;
        }
      } else if(index===2) {
        for(const a of [-1,1]) for(const b of [-1,1]) mesh(g,sphere,material(palette,true),a*.21,b*.19,0,.27,.27,.3);
      } else {
        mesh(g,sphere,material(palette,true),0,-.08,0,.43,.38,.38);
        mesh(g,sphere,material(palette),-.03,.2,0,.31,.35,.31);
      }
      mesh(g,gem,material(0x78c954),.12,.48,0,.2,.11,.13).rotation.z=.39;
      const tag=label(stage,['Pir Surya','Buah Naga','Jingga Bara','Apel Giok'][index],x,y+1.95,z+.12,2.75);
      target('fruit',['Pir Surya','Buah Naga','Jingga Bara','Apel Giok'][index],x,y,z+.15,{artwork:[g],tag,radius:2.7});
      world.motions.push((time)=>{g.rotation.y=time*.8+index;g.position.y=y+.96+.14*Math.sin(time*2+index);});
    }
    function golem(x,y,z,index) {
      const g=new T.Group();
      stage.add(g);
      g.userData.animated=true;
      const basalt=0x57536d, slate=0x706984, ember=0xff76ba;
      const torso=new T.Group();
      g.add(torso);
      block(0,1.31,0,1.41,1.08,.95,basalt,torso).rotation.z=.06;
      block(0,2.14,.02,.89,.58,.79,slate,torso);
      for(const side of [-1,1]){
        block(side*.49,.5,0,.57,.93,.63,basalt,g);
        block(side*.96,1.36,0,.48,.84,.52,slate,torso).rotation.z=side*.14;
        block(side*.93,.94,-.03,.55,.38,.55,basalt,torso);
        block(side*.21,2.19,-.389,.13,.075,.035,ember,torso);
      }
      const core=mesh(torso,gem,material(ember,true),0,1.42,-.54,.29,.34,.21);
      const tag=label(stage,'Golem '+(index+1),x,y+3,z,2.61);
      const e=target('golem','Golem '+(index+1),x,y,z,{artwork:[g],tag,radius:4.05,hits:0,needed:index===2?2:1});
      world.motions.push((time)=>{
        if(!e.active) return;
        e.x=x+Math.sin(time*.84+index)*1.65;
        e.z=z+Math.sin(time*.58+index)*.65;
        g.position.set(e.x,y,e.z);
        g.rotation.y=Math.sin(time*.52+index)*.62+Math.PI;
        torso.position.y=Math.sin(time*2.6+index)*.08;
        core.rotation.z=time;
        tag.position.set(e.x,y+3,e.z);
      });
      return e;
    }

    ocean();
    rimScenery();
    if (id==='hub') {
      land(0,0,35,36,0,4);
      path(0,3,5.4,23);
      path(0,-7,28,5.4);
      details(0,4,33,22,0,89,3.2);
      airship();
      for(const side of [-1,1]){
        for(let step=0;step<3;step++) block(side*13,-.26+step*.34,-16,6-step*.7,.65,2.9-step*.4,p.soil);
        for(let i=0;i<4;i++){
          const x=side*(4.5+i*2.4);
          block(x,.34,-15.5,2.1,.68,1.4,p.soil);
          block(x,.78,-15.5,2.28,.18,1.56,p.path);
        }
      }
      for(const x of [-13,13]) {
        plant(x,0,-13,1.26,'palm');
        naturalRock(x+1,0,-15,1.8);
        falls(x,0,-18,2.3,4.3);
      }
      for(const x of [-5.3,5.3]) flags(x,0,3,0xef9e65);
      portal(-10.5,0,-9,'Kebun Surya','grove',0xffcf75);
      portal(0,0,-13,'Jembatan Langit','sky',0x7ef9fa);
      portal(10.5,0,-9,'Benteng Bara','fort',0xff93cb);
      beacon(5,0,6.9,'Jurnal Rune',0xcfff81,'journal',{radius:2.2});
    } else if (id==='grove') {
      world.checkpoint.set(0,0,7);
      land(0,-5,30,38,0,4);
      path(0,-5,3.7,33);
      path(0,-9,21,3.2);
      details(0,-5,28,35,0,100,3.1);
      for(const [i,[x,z]] of [[-5,3],[6,-1],[-7,-11],[7,-16]].entries()) fruit(x,0,z,i);
      for(const x of [-11.5,11.5]){
        land(x,-19,5.8,7,.45,4.7,true);
        naturalRock(x,0,-16,2.2);
        falls(x,.4,-22.6,2.1,4.5);
      }
      beacon(0,0,-21,'Altar Matahari',p.accent,'altar');
      flags(-3,0,-19,0xffa248); flags(3,0,-19,0xffa248);
    } else if(id==='sky') {
      world.checkpoint.set(0,0,8);
      land(0,5,16,13,0,5);
      path(0,4,3.7,12);
      details(0,5,15,12,0,45,2.65);
      const platforms=[
        [0,-4,5,3.3,.32],[2,-9,5,3.6,.62],[0,-15.6,11,7,1],
        [-2,-22.8,5.5,3.7,1.32],[0,-28,5,3.55,1.64],[0,-35,11,7.3,2],
        [2,-42.2,5,3.5,2.33],[0,-47.5,5,3.7,2.65],[0,-55,14,8,3]
      ];
      platforms.forEach(([x,z,w,d,y],i)=>{
        land(x,z,w,d,y,2.8,true);
        path(x,z,w*.78,d*.8,y+.03);
        for(const side of [-1,1]){
          mesh(stage,gem,material(p.accent,true),x+side*(w*.5-.39),y+.28,z,.12,.25,.12,false);
          if(i%3===2){flags(x+side*w*.35,y,z-1.9,0x549fd9);falls(x+side*(w/2+.06),y,z+.7,.8,5);}
        }
        if(i%3===2) beacon(x,y,z,'Segel '+((i+1)/3),p.accent,'seal',{checkpoint:V(x,y,z+1.9)});
      });
    } else {
      world.checkpoint.set(0,0,10);
      land(0,-8,27,42,0,4.5,true);
      path(0,-6,4.1,34);
      details(0,-8,25,39,0,87,4);
      for(const side of [-1,1]) {
        const x=side*9;
        for(let i=0;i<4;i++) {
          const z=-5-i*5;
          block(x,1.15,z,2.4,2.3,2,p.soil);
          block(x,2.48,z,2.66,.36,2.18,p.path);
          if (i%2===0) flags(x,2.65,z,0xca5c88);
          if(i<3) block(x,1,-7.5-i*5,1.58,2,4.25,p.soil);
        }
        for(let i=0;i<3;i++) relic(side*11.9,1,2-i*8,0xff6ca9);
        block(side*4.9,2,-24.5,2.6,4,3.2,p.soil);
        block(side*4.9,4.3,-24.5,3.15,.62,3.42,p.path);
      }
      block(0,4.3,-24.5,9.5,.82,2.58,p.soil);
      [[-3,0],[4,-8],[0,-18]].forEach(([x,z],i)=>golem(x,0,z,i));
    }
    const motes = new Float32Array(125*3);
    for(let i=0;i<motes.length;i+=3){
      motes[i]=between(-25,25);motes[i+1]=between(.45,12);motes[i+2]=between(-65,16);
    }
    const pts=new T.BufferGeometry();
    pts.setAttribute('position',new T.Float32BufferAttribute(motes,3));
    const sparks=new T.Points(pts,new T.PointsMaterial({color:p.accent,size:.105,transparent:true,opacity:.62,depthWrite:false}));
    stage.add(sparks);
    world.motions.push((time)=>{sparks.position.y=Math.sin(time*.35)*.75;});
    batchScenery(stage);
    const avatar=makeAvatar(worldRoot);
    avatar.tool.visible=id==='fort';
    world.avatar=avatar;
    return world;
  }

  function releaseWorld(world){
    if(!world) return;
    const mats=new Set(materials.values());
    const released=new Set();
    world.sc.traverse((o)=>{
      const dispose=(asset)=>{if(asset&&!released.has(asset)){released.add(asset);asset.dispose();}};
      if(o.isInstancedMesh) o.dispose();
      if(o.geometry&&!sharedGeometry.has(o.geometry)) dispose(o.geometry);
      for(const m of o.material?[o.material].flat():[]){
        if(mats.has(m)) continue;
        if(m.map&&m.map!==terrainTexture) dispose(m.map);
        dispose(m);
      }
    });
    world.sun.shadow.dispose();
    world.sc.clear();
  }

  window.RuneWorld={data,createWorld,releaseWorld,clamp};
})();

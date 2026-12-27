// One shared crankshaft state drives all sixteen slider-crank assemblies.
export const TAU = Math.PI * 2;
export const CONFIG = Object.freeze({radius:0.68, rodLength:2.62, pistonRadius:0.46, bankAngles:[45,135,225,315], throws:[0,45,180,225], stations:[-2.46,-0.82,0.82,2.46], rodOffsets:[-0.27,-0.09,0.09,0.27]});
export const BANK_NAMES = ['A','B','C','D'];
const radians = v => v * Math.PI / 180;
export const wrap = (v,m=TAU) => ((v%m)+m)%m;
// Eight top-dead-centre positions per revolution, each shared by two cylinders.
// Opposite cycle assignments produce one illustrative firing event every 45° / 720°.
const usedTdc = new Map();
export const CYLINDERS = CONFIG.bankAngles.flatMap((a,bank)=>CONFIG.stations.map((z,station)=>{
  const angle=radians(a), phase=radians(CONFIG.throws[station]);
  const tdc=wrap(angle-phase); const key=Math.round(tdc*1e6);
  const cycle=usedTdc.get(key)||0;usedTdc.set(key,cycle+1);
  return Object.freeze({id:`${BANK_NAMES[bank]}${station+1}`,bank,station,angle,phase,z:z+CONFIG.rodOffsets[bank],dx:Math.sin(angle),dy:Math.cos(angle),firing:tdc+cycle*TAU});
}));
export const FIRING_ORDER = [...CYLINDERS].sort((a,b)=>a.firing-b.firing).map(c=>c.id);
export function solveCylinder(c,theta){
  const a=theta+c.phase;
  const qx=CONFIG.radius*Math.sin(a),qy=CONFIG.radius*Math.cos(a);
  const axial=qx*c.dx+qy*c.dy;
  const lateral=qx*c.dy-qy*c.dx;
  const travel=axial+Math.sqrt(CONFIG.rodLength**2-lateral**2);
  const x=travel*c.dx,y=travel*c.dy;
  const cycle=wrap(theta-c.firing,TAU*2);
  return {x,y,qx,qy,z:c.z,travel,rodAngle:Math.atan2(x-qx,y-qy),cycle,stroke:cycle<Math.PI?'Power':cycle<TAU?'Exhaust':cycle<TAU+Math.PI?'Intake':'Compression',fire:cycle<0.65?Math.sin(Math.min(1,cycle/0.09)*Math.PI/2)*Math.exp(-cycle*5):0};
}
export function solve(theta){return CYLINDERS.map(c=>solveCylinder(c,theta));}

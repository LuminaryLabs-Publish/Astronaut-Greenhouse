// One world specification for module walls, route openings, build markers and the bed registry.
export const G1={id:'g1',x:0,z:0,hx:5,hz:6,doors:{west:[3.9],east:[3.5,-4.35],north:[0],south:[0]}};
export const G2={id:'g2',x:-9,z:-4.2,hx:3.15,hz:3.45,doors:{south:[-9]}};
export const PAD={id:'build:g2',label:'Expansion pad',x:-9,z:.40,y:1.14};
export const PAD_REFUGE={minX:PAD.x-1.95,maxX:PAD.x+1.95,minZ:-.73,maxZ:PAD.z+1.9};
export const REFILL={id:'pump:g2',label:'Greenhouse 02 water hookup',x:-10.4,z:-2.06,y:1.56};
export const CLIMATE={id:'climate:g2',label:'Greenhouse 02 shade lever',x:-8.15,z:-5.95,y:1.52};
export const BUILD_COST=12, BODY_RADIUS=.28, DOOR_HALF=.95, WALL_HALF=.08;
const shift=(p,extra)=>({...p,...extra});
export function allPlots(c){
 return [...c.plots.map(p=>shift(p,{species:p.id,module:'g1'})),...c.plots.map((p,i)=>shift(p,{
  species:p.id,module:'g2',id:'g2:'+p.id,x:[-10.44,-7.55,-10.44][i],z:[-4.23,-4.23,-6.10][i]
 }))];
}
export const trayV=q=>({id:'upgrade:'+q.id,x:q.x+(q.module==='g2'?(q.x<G2.x?.86:-.82):-1),z:q.z+(q.module==='g2'?.78:-1.03),label:q.label+' bed',y:1.22});
export const inHouse=(s,g)=>Math.abs(s.x-g.x)<g.hx && Math.abs(s.z-g.z)<g.hz;
export const insideModule=s=>inHouse(s,G1)?'g1':s.modules?.g2&&inHouse(s,G2)?'g2':null;
const intervals=(lo,hi,doors)=>{
 let left=lo;const a=[];
 for(const d of [...doors].sort((a,b)=>a-b)){
  if(d-DOOR_HALF>left)a.push([left,d-DOOR_HALF]);left=d+DOOR_HALF;
 }
 if(left<hi)a.push([left,hi]);return a;
};
export function walls(g){
 const a=[];
 for(const [side,x] of [['west',g.x-g.hx],['east',g.x+g.hx]]){
  for(const [lo,hi] of intervals(g.z-g.hz,g.z+g.hz,g.doors[side]??[]))a.push({side,x,z:(lo+hi)/2,hx:WALL_HALF,hz:(hi-lo)/2});
 }
 for(const [side,z] of [['north',g.z-g.hz],['south',g.z+g.hz]]){
  for(const [lo,hi] of intervals(g.x-g.hx,g.x+g.hx,g.doors[side]??[]))a.push({side,x:(lo+hi)/2,z,hx:(hi-lo)/2,hz:WALL_HALF});
 }
 return a;
}
const W1=walls(G1),W2=walls(G2);
export const shellBoxes=s=>s.modules?.g2?[...W1,...W2]:W1;
const geom=(id,x,z,hx,hz)=>({id,x,z,hx,hz});
export function collisionBoxes(s,c){
 const props=[geom('market',-3.65,3.80,.86,.43),geom('still',-9.2,3.9,.55,.49),geom('reserve',-4,1.55,.35,.29),
  geom('pump',2.75,4.1,.36,.44),geom('cell',8.8,1.1,.67,.52),geom('climate',0,-4.45,.32,.3),
  geom('can:home',.35,3.45,.355,.30),geom('can:garden',-1.30,-.25,.355,.30),geom('loader',9.2,-5.52,.32,.35)];
 if(s.modules?.g2)props.push(geom(REFILL.id,REFILL.x,REFILL.z,.33,.36),geom(CLIMATE.id,CLIMATE.x,CLIMATE.z,.3,.3));
 for(const p of allPlots(c))if(p.module==='g1'||s.modules?.g2)props.push(geom(p.id,p.x,p.z,.51,.51));
 return [...shellBoxes(s),...props];
}
const collides=(x,z,w,r=BODY_RADIUS)=>Math.abs(x-w.x)<w.hx+r&&Math.abs(z-w.z)<w.hz+r;
export const blocked=(x,z,s,c,r=BODY_RADIUS)=>collisionBoxes(s,c).some(w=>collides(x,z,w,r));
export function move(s,c,dx,dz){
 const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
 const x=clamp(s.x+dx,c.bounds[0],c.bounds[1]),z=clamp(s.z+dz,c.bounds[2],c.bounds[3]);
 // Sweep in short steps, letting each independent axis slide along obstruction edges.
 const env=collisionBoxes(s,c),n=Math.max(1,Math.ceil(Math.hypot(x-s.x,z-s.z)/.10));
 const ix=(x-s.x)/n,iz=(z-s.z)/n;let px=s.x,pz=s.z;
 for(let i=0;i<n;i++){
  if(!env.some(w=>collides(px+ix,pz,w)))px+=ix;
  if(!env.some(w=>collides(px,pz+iz,w)))pz+=iz;
 }
 return {x:px,z:pz};
}
export function relocate(s,c){
 const env=collisionBoxes(s,c),valid=(x,z)=>x>=c.bounds[0]&&x<=c.bounds[1]&&z>=c.bounds[2]&&z<=c.bounds[3]&&!env.some(w=>collides(x,z,w));
 if(valid(s.x,s.z))return;
 const region=insideModule(s);
 for(let i=1;i<=24;i++)for(let j=0;j<32;j++){const a=j*Math.PI/16,d=.12*i,x=s.x+d*Math.cos(a),z=s.z+d*Math.sin(a);
  if(valid(x,z)&&insideModule({...s,x,z})===region){s.x=x;s.z=z;return;}
 }
 Object.assign(s,c.spawn);
}
function crosses(x,z,y,t,w){
 let lo=0,hi=1;
 for(const [o,d,low,high] of [[x,y-x,w.x-w.hx,w.x+w.hx],[z,t-z,w.z-w.hz,w.z+w.hz]]){
  if(Math.abs(d)<1e-9){if(o<low||o>high)return false;continue;}
  const a=(low-o)/d,b=(high-o)/d;lo=Math.max(lo,Math.min(a,b));hi=Math.min(hi,Math.max(a,b));if(lo>hi)return false;
 }
 return hi>.045&&lo<.96;
}
export function reachable(s,q,c){return Math.hypot(s.x-q.x,s.z-q.z)<=c.reach&&!shellBoxes(s).some(w=>crosses(s.x,s.z,q.x,q.z,w))}

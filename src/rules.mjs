export const SCHEMA=1;
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
export function initialize(c){
 return {schema:SCHEMA,tick:0,x:c.spawn.x,z:c.spawn.z,air:c.oxygen,water:0,cell:false,pump:false,mode:'sun',rescues:0,phase:'play',crops:Object.fromEntries(c.plots.map(p=>[p.id,{phase:'empty',growth:0,wet:0}])),notice:'Collect water at the Solar Still.'};
}
const inZone=(s,q)=>!!q&&s.x>=q.minX&&s.x<=q.maxX&&s.z>=q.minZ&&s.z<=q.maxZ;
export const inside=(s,c)=>inZone(s,c.shelter)||inZone(s,c.refuge);
export function storm(s,c){const d=s.tick%c.storm.period;return d>=c.storm.start&&d<c.storm.end;}
export const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export function description(s,c,q){
 const crop=s.crops[q.id]; if(crop){
  if(crop.phase==='empty')return 'Plant '+q.label;
  if(crop.phase==='ready')return 'Harvest '+q.label;
  if(crop.phase==='harvested')return q.label+' collected';
  if(crop.wet===0)return 'Water '+q.label;
  if(s.mode!==q.mode)return q.label+' needs '+q.mode;
  return q.label+' growing '+Math.floor(crop.growth*100/q.ripe)+'%';
 }
 return {still:'Fill watering can',cell:s.cell||s.pump?'Battery recovered':'Pick up battery',pump:s.pump?'Refill at pump':s.cell?'Connect battery':'Bring a battery',climate:'Switch to '+(s.mode==='sun'?'shade':'sun'),relay:'Send seed cultures'}[q.id];
}
export function nearby(s,c){return [...c.stations,...c.plots].filter(q=>dist(s,q)<=c.reach).sort((a,b)=>dist(s,a)-dist(s,b))[0]??null;}
export function setPosition(s,c,x,z){if(![x,z].every(Number.isFinite))return false;s.x=clamp(x,c.bounds[0],c.bounds[1]);s.z=clamp(z,c.bounds[2],c.bounds[3]);return true;}
export function interact(s,c,id){
 if(s.phase!=='play')return false;
 const q=[...c.stations,...c.plots].find(z=>z.id===id);
 if(!q||dist(s,q)>c.reach){s.notice='Move closer first.';return false;}
 const cap=s.pump?c.maxUpgradeCapacity:c.waterCapacity;
 switch(id){
 case 'still':s.water=Math.min(cap,s.water+3);s.notice='Water collected. Head back to the beds.';return true;
 case 'cell':if(s.cell||s.pump){s.notice='The battery is already recovered.';return false;}s.cell=true;s.notice='Battery found. Bring it to the pump.';return true;
 case 'pump':if(!s.pump&&!s.cell){s.notice='Find the battery at the east cache.';return false;}s.pump=true;s.cell=false;s.water=c.maxUpgradeCapacity;s.notice='Pump online. Refill here anytime.';return true;
 case 'climate':s.mode=s.mode==='sun'?'shade':'sun';s.notice='Greenhouse set to '+s.mode+'.';return true;
 case 'relay':if(!s.pump||!Object.values(s.crops).every(x=>x.phase==='harvested')){s.notice='Restore the pump and bring all three seed cultures.';return false;}s.phase='won';s.notice='Cultures sent. The next greenhouse is yours.';return true;
 }
 const p=s.crops[id];
 if(p.phase==='empty'){p.phase='growing';s.notice=q.label+' planted. Give it water.';return true;}
 if(p.phase==='ready'){p.phase='harvested';s.notice=q.label+' seed culture collected.';return true;}
 if(p.phase==='growing'&&p.wet===0&&s.water>0){p.wet=q.water;s.water--;s.notice=q.label+' watered. Grows in '+q.mode+'.';return true;}
 s.notice=p.phase==='harvested'?'Already collected.':p.wet===0?'The watering can is empty.':description(s,c,q);return false;
}
export function turn(s,c,input={}){
 if(s.phase!=='play')return;
 if(input.position)setPosition(s,c,input.position.x,input.position.z);
 else {const a=clamp(Number(input.dx)||0,-1,1),b=clamp(Number(input.dz)||0,-1,1),m=Math.max(1,Math.hypot(a,b));setPosition(s,c,s.x+a*c.speed/c.tickHz/m,s.z+b*c.speed/c.tickHz/m);}
 if(input.use)interact(s,c,input.use==='nearest'?nearby(s,c)?.id:input.use);
 if(s.phase!=='play')return;
 s.tick++;
 const sheltered=inside(s,c);
 s.air=clamp(s.air+(sheltered?c.airRecovery:-(storm(s,c)?c.stormAirUse:c.airUse)),0,c.oxygen);
 if(s.air===0){s.x=c.spawn.x;s.z=c.spawn.z;s.air=c.oxygen;s.water=Math.max(0,s.water-1);s.rescues++;s.notice='Rescue drone returned you safely. Your plants are okay.';}
 for(const q of c.plots){const p=s.crops[q.id];if(p.phase==='growing'&&p.wet>0&&s.mode===q.mode){p.wet--;p.growth++;if(p.growth>=q.ripe)p.phase='ready';}}
}
export function restore(saved,c){
 let s;try{s=typeof saved==='string'?JSON.parse(saved):saved;}catch{return null;}
 if(!s||s.schema!==SCHEMA||!['play','won'].includes(s.phase)||!['sun','shade'].includes(s.mode)||![s.tick,s.rescues,s.water].every(x=>Number.isSafeInteger(x)&&x>=0)||![s.x,s.z,s.air].every(Number.isFinite)||typeof s.cell!=='boolean'||typeof s.pump!=='boolean'||s.air<0||s.air>c.oxygen||s.water>(s.pump?c.maxUpgradeCapacity:c.waterCapacity))return null;
 const out=initialize(c); Object.assign(out,Object.fromEntries(['tick','air','water','cell','pump','mode','rescues','phase'].map(k=>[k,s[k]])));
 for(const q of c.plots){let p=s.crops?.[q.id];if(!p||!['empty','growing','ready','harvested'].includes(p.phase)||!Number.isInteger(p.growth)||!Number.isInteger(p.wet)||p.growth<0||p.growth>q.ripe||p.wet<0||p.wet>q.water||(['ready','harvested'].includes(p.phase)!==(p.growth===q.ripe)))return null;out.crops[q.id]={phase:p.phase,growth:p.growth,wet:p.wet};}
 if(out.phase==='won'&&(!out.pump||c.plots.some(d=>out.crops[d.id].phase!=='harvested')))return null;
 setPosition(out,c,s.x,s.z);out.notice=out.phase==='won'?'Cultures sent.':'Continue caring for the greenhouse.';return out;
}

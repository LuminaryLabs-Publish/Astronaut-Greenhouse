// Companion rules run inside the existing authoritative Nexus 10 Hz simulation.
import {initialize as original,restore as restoreOriginal,turn as originalTurn,interact as oldUse,dist} from './rules.mjs';
import {allPlots,G2,PAD,PAD_REFUGE,REFILL,CLIMATE,BUILD_COST,trayV,inHouse,reachable,move,relocate} from './layout.mjs';
export {allPlots,PAD,BUILD_COST,trayV} from './layout.mjs';
export const SPECIES=['bean','pepper','bloom'];
export const GROWTH_NAMES=['Seed','Germinating','Juvenile','Established','Expanding','In bud','Harvest-ready','Seed set'];
export const SALE={bean:5,pepper:7,bloom:9};
export const SHIP=2, FLIGHT=165, MAX_TIER=2, MAX_STOCK=999, CREDIT_LIMIT=9999999;
export const positions={
 market:{id:'market',label:'Crop market',x:-3.65,z:3.8,y:1.64},
 loader:{id:'loader',label:'Nursery freighter',x:9.2,z:-5.6,y:2.20},
 starter:{id:'starter',label:'Seed reserve',x:-4.0,z:1.55,y:1.25},
};
export const racks=[
 {id:'can:home',x:.35,z:3.45,label:'Watering can rack',y:1.0},
 {id:'can:garden',x:-1.30,z:-.25,label:'Garden rack',y:1.0},
];
const emptyBed=()=>({phase:'empty',growth:0,wet:0});
const moduleCrops=()=>Object.fromEntries(SPECIES.map(k=>['g2:'+k,emptyBed()]));
const moduleTiers=()=>Object.fromEntries(SPECIES.map(k=>['g2:'+k,0]));
const cropList=(s,c)=>allPlots(c).filter(q=>q.module==='g1'||s.modules.g2);
const map=n=>Object.fromEntries(SPECIES.map(k=>[k,n]));
const mark=(s,message)=>{s.notice=message;return true};
export function newGreenhouse(c){
 const s=original(c);
 return {...s,version:'cargo-017',coins:0,seeds:map(2),stock:map(0),tier:map(0),picked:map(0),canSlot:'can:home',
  launch:{mode:'dock',manifest:map(0),departed:0,missions:0,received:0},starterAt:0,sold:0,upgrades:0,modules:{g2:false,mode:'sun'},bedTier:moduleTiers(),buildPreview:false};
}
const validInt=(x,min,max)=>Number.isInteger(x)&&x>=min&&x<=max;
function statMap(x,max){return x&&SPECIES.every(k=>validInt(x[k],0,max));}
export function loadGreenhouse(data,c){
 let q;try{q=typeof data==='string'?JSON.parse(data):data}catch{return null}
 if(!q||q.version!=='cargo-017'||q.phase!=='play')return null;
 const s=restoreOriginal(q,c),l=q.launch;
 if(!s||!validInt(q.coins,0,CREDIT_LIMIT)||!statMap(q.seeds,MAX_STOCK)||!statMap(q.stock,MAX_STOCK)||!statMap(q.tier,MAX_TIER)||!statMap(q.picked,CREDIT_LIMIT))return null;
 if(!['carried',...racks.map(x=>x.id)].includes(q.canSlot)||!validInt(q.starterAt,0,s.tick+400)||!validInt(q.sold,0,CREDIT_LIMIT)||!validInt(q.upgrades,0,q.modules===undefined?6:12))return null;
 if(!l||!['dock','away','returned'].includes(l.mode)||!statMap(l.manifest,SHIP)||!validInt(l.departed,0,s.tick)||!validInt(l.missions,0,CREDIT_LIMIT)||!validInt(l.received,0,l.missions))return null;
 if(l.mode==='dock'&&l.missions!==l.received||l.mode!=='dock'&&(l.missions!==l.received+1||!SPECIES.every(k=>l.manifest[k]===SHIP)))return null;
 if(l.mode==='away'&&s.tick-l.departed>=FLIGHT||l.mode==='returned'&&s.tick-l.departed<FLIGHT)return null;
 const x={...newGreenhouse(c),...s};
 for(const k of SPECIES)if(x.crops[k].phase==='ready')x.crops[k].growthAge=validInt(q.crops?.[k]?.growthAge,0,200)?q.crops[k].growthAge:0;
 for(const k of ['seeds','stock','tier','picked'])x[k]=Object.fromEntries(SPECIES.map(id=>[id,q[k][id]]));
 Object.assign(x,{coins:q.coins,canSlot:q.canSlot,starterAt:q.starterAt,sold:q.sold,upgrades:q.upgrades,
  launch:{mode:l.mode,manifest:Object.fromEntries(SPECIES.map(k=>[k,l.manifest[k]])),departed:l.departed,missions:l.missions,received:l.received}});
 if(q.modules!==undefined){
  if(!q.modules||typeof q.modules.g2!=='boolean'||!['sun','shade'].includes(q.modules.mode)||!q.bedTier)return null;
  x.modules={g2:q.modules.g2,mode:q.modules.mode};
  for(const p of allPlots(c).filter(p=>p.module==='g2')){
   const t=q.bedTier[p.id];if(!validInt(t,0,MAX_TIER)||!x.modules.g2&&t!==0)return null;
   x.bedTier[p.id]=t;
   if(!x.modules.g2)continue;
   const v=q.crops?.[p.id];
   if(!v||!['empty','growing','ready','harvested'].includes(v.phase)||!validInt(v.growth,0,p.ripe)||!validInt(v.wet,0,p.water)||(['ready','harvested'].includes(v.phase)!==(v.growth===p.ripe)))return null;
   x.crops[p.id]={phase:v.phase,growth:v.growth,wet:v.wet};
   if(v.phase==='ready')x.crops[p.id].growthAge=validInt(v.growthAge,0,200)?v.growthAge:0;
  }
 }
 relocate(x,c);
 return x;
}
export const cap=(s,c)=>s.pump?c.maxUpgradeCapacity:c.waterCapacity;
const names=c=>Object.fromEntries(c.plots.map(p=>[p.id,p.label]));
export const levelCost=n=>n===0?5:14;
export const countCargo=s=>SPECIES.reduce((v,k)=>v+s.launch.manifest[k],0);
function offers(s,c){
 const n=names(c),a=[];const has=s.canSlot==='carried';
 const item=(q,action,detail='',y=1.56,extra={})=>{if(action)a.push({...q,action,detail,y,key:'E',...extra});};
 const stat=Object.fromEntries(c.stations.map(x=>[x.id,x]));
 item(stat.still,has&&s.water<cap(s,c)&&'Fill can',`Water ${s.water}/${cap(s,c)}`,1.95);
 item(stat.cell,!s.cell&&!s.pump&&'Pick up battery','Take it to the pump',1.42);
 item(stat.pump,s.cell&&!s.pump?'Install battery':s.pump&&has&&s.water<cap(s,c)&&'Refill can',s.pump?`Water ${s.water}/${cap(s,c)}`:'Refill inside the greenhouse',2.05);
 item(stat.climate,'Switch to '+(s.mode==='sun'?'shade':'sun'),`Currently ${s.mode}`,1.78);
 if(s.modules.g2){
  item(REFILL,s.pump&&has&&s.water<cap(s,c)&&'Refill can',`Water ${s.water}/${cap(s,c)}`,REFILL.y);
  item(CLIMATE,'Switch to '+(s.modules.mode==='sun'?'shade':'sun'),`Greenhouse 02 · ${s.modules.mode}`,CLIMATE.y);
 }else{
  const detail=s.buildPreview?(s.coins<BUILD_COST?`Need ${BUILD_COST-s.coins} more credits`:`Confirm · ${BUILD_COST} credits · have ${s.coins}`):`Greenhouse 02 · ${BUILD_COST} credits · have ${s.coins}`;
  item(PAD,s.buildPreview?(s.coins>=BUILD_COST?'Build greenhouse':'Close preview'):'Preview greenhouse',detail,PAD.y,{cost:BUILD_COST});
 }
 for(const p of cropList(s,c)){
  const q=s.crops[p.id], lev=(p.module==='g2'?s.bedTier:s.tier)[p.id];
  const active=q.phase==='ready'?'Harvest '+p.label:q.phase==='growing'&&!q.wet&&has&&s.water>0?'Water plant':(q.phase==='empty'||q.phase==='harvested')&&s.seeds[p.species]>0?'Plant seed':null;
  const info=q.phase==='ready'?`${3+lev} growable bundles`:q.phase==='growing'?`Needs ${p.mode} light`:`${s.seeds[p.species]} seeds available`;
  item(p,active,info,1.49,{crop:p.species});
  const cost=levelCost(lev);
  item(trayV(p),s.pump&&lev<MAX_TIER&&s.coins>=cost?'Upgrade bed':null,`${cost} credits · +1 bundle`,1.26,{cost,crop:p.species,bed:p.id,module:p.module});
 }
 // Preserve two bundles of each crop for the next manifest until that cargo is in the hold.
 const sale=SPECIES.filter(k=>s.stock[k]>(s.launch.mode==='dock'?SHIP-s.launch.manifest[k]:0)).sort((a,b)=>SALE[b]-SALE[a])[0];
 item(positions.market,sale?'Sell '+n[sale]:null,sale?`+${SALE[sale]} credits · have ${s.coins}`:'',1.67,{crop:sale});
 const stockless=SPECIES.some(k=>s.seeds[k]===0&&['empty','harvested'].includes(s.crops[k].phase));
 item(positions.starter,stockless&&s.tick>=s.starterAt?'Recover seeds':null,'Free emergency starter stock',1.19);
 const cargo=s.launch;
 if(cargo.mode==='dock'&&s.pump){
  const crop=SPECIES.find(k=>cargo.manifest[k]<SHIP&&s.stock[k]>0);
  if(crop)item(positions.loader,'Load '+n[crop],`${countCargo(s)}/6 bundles loaded`,2.72,{crop});
  else if(countCargo(s)===6)item(positions.loader,'Launch freighter','Full hold · seed exchange',2.72);
 }else if(cargo.mode==='returned')item(positions.loader,'Collect returned seeds','3 fresh seeds of each crop',2.51);
 for(const q of racks)if(has||s.canSlot===q.id)item({...q,label:has?q.label:'Watering can'},has?'Place can':'Pick up can',has?'Water stays in the can':s.pump?'Refill at the indoor pump':'Fill at the west solar still',1.06);
 return a;
}
export function activePrompt(s,c){
 return offers(s,c).filter(q=>reachable(s,q,c)).sort((a,b)=>dist(s,a)-dist(s,b)||a.id.localeCompare(b.id))[0]??null;
}
const inc=(x,by,cap=MAX_STOCK)=>Math.min(cap,x+by);
export function execute(s,c,id){
 if(id==='build:cancel'){if(!s.buildPreview)return false;s.buildPreview=false;return mark(s,'Greenhouse preview closed. No credits spent.');}
 const a=offers(s,c).find(x=>x.id===id&&reachable(s,x,c));
 if(!a)return false;
 if(id===PAD.id){
  if(!s.buildPreview){s.buildPreview=true;return mark(s,'Preview Greenhouse 02. Confirm at the pad to build.');}
  if(s.coins<BUILD_COST){s.buildPreview=false;return mark(s,'Preview closed. No credits spent.');}
  if(inHouse(s,G2))return mark(s,'Step outside the footprint before building.');
  s.coins-=BUILD_COST;s.modules.g2=true;s.buildPreview=false;
  Object.assign(s.crops,moduleCrops());
  return mark(s,'Greenhouse 02 is ready. Enter through its south door.');
 }
 if(id===REFILL.id){s.water=cap(s,c);return mark(s,'Can refilled from the shared water line.');}
 if(id===CLIMATE.id){s.modules.mode=s.modules.mode==='sun'?'shade':'sun';return mark(s,'Greenhouse 02 set to '+s.modules.mode+'.');}
 if(a.id.startsWith('can:')){s.canSlot=s.canSlot==='carried'?a.id:'carried';return mark(s,a.action==='Place can'?'Can placed on rack.':'Can picked up.');}
 if(a.id.startsWith('upgrade:')){
  s.coins-=a.cost;(a.module==='g2'?s.bedTier:s.tier)[a.bed]++;s.upgrades++;return mark(s,a.label+' upgraded. More yield and faster watered growth.');
 }
 if(id==='market'){s.stock[a.crop]--;s.coins=inc(s.coins,SALE[a.crop],CREDIT_LIMIT);s.sold=inc(s.sold,1,CREDIT_LIMIT);return mark(s,a.action+' complete.');}
 if(id==='starter'){
  for(const k of SPECIES)if(s.seeds[k]===0&&['empty','harvested'].includes(s.crops[k].phase))s.seeds[k]=1;
  s.starterAt=s.tick+300;return mark(s,'One reserve seed for each empty bed.');
 }
 if(id==='loader'){
  const l=s.launch;
  if(l.mode==='returned'){
   for(const k of SPECIES)s.seeds[k]=inc(s.seeds[k],3);
   l.mode='dock';l.received++;l.manifest=map(0);return mark(s,'Fresh seeds collected. Plant the next crop.');
  }
  if(a.crop){s.stock[a.crop]--;l.manifest[a.crop]++;return mark(s,`Loaded ${countCargo(s)} of 6 bundles.`);}
  l.mode='away';l.departed=s.tick;l.missions++;
  return mark(s,'Nursery freighter dispatched with six bundles.');
 }
 if(s.crops[id]){
  const p=s.crops[id],species=a.crop,tier=id.startsWith('g2:')?s.bedTier[id]:s.tier[id];
  if(p.phase==='empty'||p.phase==='harvested'){
   s.seeds[species]--;s.crops[id]={phase:'growing',growth:0,wet:0};
   return mark(s,a.label+' planted. Give it water.');
  }
  if(p.phase==='ready'){
   s.stock[species]=inc(s.stock[species],3+tier);s.picked[species]=inc(s.picked[species],1,CREDIT_LIMIT);p.phase='harvested';
   return mark(s,`Picked ${3+tier} bundles. Sell surplus or load the freighter.`);
  }
  if(id.startsWith('g2:')&&p.phase==='growing'&&!p.wet&&s.water>0){
   const q=allPlots(c).find(q=>q.id===id);p.wet=q.water;s.water--;return mark(s,q.label+' watered. Grows in '+q.mode+'.');
  }
 }
 return oldUse(s,c,id);
}
export function phaseIndex(s,q){
 const p=s.crops[q.id];if(!p)return 0;if(p.phase==='empty')return 0;
 if(p.phase==='harvested')return 0;
 if(p.phase==='ready')return 7+(p.growthAge>=26?1:0);
 return Math.min(6,Math.floor(p.growth*7/q.ripe)+1);
}
export function cargoTurn(s,c,cmd={}){
 const n=activePrompt(s,c);
 // Position is a QA-only harness input; the shipped player sends only movement axes and exact action IDs.
 const dx=Math.max(-1,Math.min(1,Number(cmd.dx)||0)),dz=Math.max(-1,Math.min(1,Number(cmd.dz)||0)),f=c.speed/c.tickHz/Math.max(1,Math.hypot(dx,dz));
 const position=cmd.position??move(s,c,dx*f,dz*f);
 const underPad=position.x>=PAD_REFUGE.minX&&position.x<=PAD_REFUGE.maxX&&position.z>=PAD_REFUGE.minZ&&position.z<=PAD_REFUGE.maxZ;
 const refuge=underPad?PAD_REFUGE:s.modules.g2&&inHouse(position,G2)?{minX:G2.x-G2.hx,maxX:G2.x+G2.hx,minZ:G2.z-G2.hz,maxZ:G2.z+G2.hz}:c.refuge;
 const cfg=refuge===c.refuge?c:{...c,refuge};
 originalTurn(s,cfg,{position});
 if(s.buildPreview&&dist(s,PAD)>c.reach+.6)s.buildPreview=false;
 if(cmd.use)execute(s,c,cmd.use==='nearest'?n?.id:cmd.use);
 for(const q of cropList(s,c)){
  const p=s.crops[q.id], t=(q.module==='g2'?s.bedTier:s.tier)[q.id],mode=q.module==='g2'?s.modules.mode:s.mode;
  if(q.module==='g2'&&p.phase==='growing'&&p.wet>0&&mode===q.mode){p.wet--;p.growth++;if(p.growth>=q.ripe)p.phase='ready';}
  if(p.phase==='ready'){p.growthAge=Math.min(200,(p.growthAge??0)+1);continue;}
  if(p.phase==='growing'&&t>0&&s.tick% (t===1?4:2)===0&&p.wet>0&&mode===q.mode){
   p.growth=Math.min(q.ripe,p.growth+1);
   if(p.growth===q.ripe){p.phase='ready';p.growthAge=0;}
  }
 }
 if(s.launch.mode==='away'&&s.tick-s.launch.departed>=FLIGHT){s.launch.mode='returned';s.notice='Freighter landed with fresh seed packs.';}
}

import {dist} from './rules.mjs';
export const racks=[
 {id:'home',x:.35,z:3.45,label:'Watering can rack'},
 {id:'garden',x:-1.6,z:-1.15,label:'Garden rack'},
];
export function restoreCan(save) {
 const k=save?.slot;
 return k==='carried'||racks.some(r=>r.id===k)?k:'home';
}
export function nextPrompt(s,cfg,slot) {
 if(s.phase==='won')return {id:'restart',x:9.2,z:-5.6,y:2.50,label:'Cultures sent!',action:'Play again',key:'R'};
 const has=slot==='carried',cap=s.pump?cfg.maxUpgradeCapacity:cfg.waterCapacity;
 const actions=[];
 const add=(q,action,detail='',y=1.66)=>{if(action)actions.push({...q,action,detail,y,key:'E'});};
 for(const q of cfg.stations) {
  const [a,d,y]=({
   still:[has&&s.water<cap&&'Fill can','',1.97],
   cell:[!s.cell&&!s.pump&&'Pick up','Bring it to the pump',1.40],
   pump:[(s.cell?'Install battery':s.pump&&has&&s.water<cap&&'Refill can'),'',2.05],
   climate:['Switch to '+(s.mode==='sun'?'shade':'sun'),'',1.81],
   relay:[s.pump&&Object.values(s.crops).every(p=>p.phase==='harvested')&&'Send cultures','',2.47],
  })[q.id];
  add(q,a,d,y);
 }
 for(const q of cfg.plots) {
  const p=s.crops[q.id];
  add(q,p.phase==='empty'?'Plant seed':p.phase==='ready'?'Harvest':p.phase==='growing'&&!p.wet&&has&&s.water>0?'Water plant':null);
 }
 for(const r of racks)if(has||r.id===slot) add({...r,id:'can:'+r.id,label:has?r.label:'Watering can'},has?'Place can':'Pick up',has?'Water stays in the can':'Fill it at the solar still',.94);
 return actions.filter(q=>dist(s,q)<=cfg.reach).sort((a,b)=>dist(s,a)-dist(s,b))[0]??null;
}

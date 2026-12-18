import test from 'node:test';
import A from 'node:assert/strict';
import fs from 'node:fs';
import {newGreenhouse,loadGreenhouse,cargoTurn,activePrompt,execute,positions,phaseIndex} from '../src/economy.mjs';
import {allPlots,BUILD_COST,PAD} from '../src/layout.mjs';
const c=JSON.parse(fs.readFileSync(new URL('../greenhouse.nexus',import.meta.url)));
const ticks=(s,n)=>{for(let i=0;i<n;i++)cargoTurn(s,c)};
const at=(s,p)=>{s.x=p.x;s.z=p.z};
test('composed lifecycle: first care, sales, upgrade, expansion, second-bed water, full launch, resume, collect, repeat',()=>{
 const s=newGreenhouse(c);
 const station=id=>c.stations.find(x=>x.id===id);
 const p=id=>allPlots(c).find(x=>x.id===id);
 const use=(id,point)=>{at(s,point);A(execute(s,c,id),id+' '+s.notice);};
 use('can:home',{x:.35,z:3.95});use('still',{x:-8.4,z:3.9});use('cell',{x:8,z:1.1});use('pump',{x:2.75,z:3.2});
 for(const id of ['bean','pepper','bloom']){
  if(id==='bloom')use('climate',{x:0,z:-3.8});
  const q=p(id),spot={x:q.x,z:q.z+.69};use(id,spot);A.equal(phaseIndex(s,q),1);use(id,spot);ticks(s,q.ripe+1);A(phaseIndex(s,q)>=7);use(id,spot);
 }
 for(let i=0;i<3;i++)use('market',{x:-3.65,z:3.0});
 A.equal(s.coins,21);use('upgrade:bean',{x:-4.1,z:-3.08});A.equal(s.tier.bean,1);A.equal(s.coins,16);
 use(PAD.id,PAD);A(!s.modules.g2);A(s.buildPreview);A.equal(s.coins,16);
 use('build:cancel',PAD);A(!s.buildPreview);A.equal(s.coins,16);
 use(PAD.id,PAD);use(PAD.id,PAD);A(s.modules.g2);A.equal(s.coins,16-BUILD_COST);
 A.equal(s.bedTier['g2:bean'],0);const other=p('g2:bean');use(other.id,other);use(other.id,other);ticks(s,116);A.equal(s.crops[other.id].phase,'ready');
 use(other.id,other);A.equal(s.stock.bean,5);
 const loader={x:8.55,z:-5.6};for(let i=0;i<6;i++)use('loader',loader);A.deepEqual(s.launch.manifest,{bean:2,pepper:2,bloom:2});
 use('loader',loader);ticks(s,28);
 const migrated=loadGreenhouse(JSON.stringify(s),c);A(migrated?.modules.g2);A.equal(migrated.launch.mode,'away');ticks(migrated,145);A.equal(migrated.launch.mode,'returned');
 const before={...migrated.seeds};at(migrated,loader);A(execute(migrated,c,'loader'));A.equal(migrated.launch.received,1);A.deepEqual(migrated.seeds,Object.fromEntries(Object.entries(before).map(([k,v])=>[k,v+3])));
 const again=loadGreenhouse(JSON.stringify(migrated),c);A.equal(again.launch.received,1);A.equal(again.tier.bean,1);A.equal(again.modules.g2,true);
 at(again,{x:other.x,z:other.z+.65});A(execute(again,c,other.id));A.equal(again.crops[other.id].phase,'growing');
});

test('open-air build preview remains breathable while considering the purchase',()=>{
 const s=newGreenhouse(c);s.x=PAD.x;s.z=PAD.z;s.tick=479;s.air=5;s.coins=12;
 A(execute(s,c,PAD.id));for(let i=0;i<55;i++)cargoTurn(s,c);
 A(s.buildPreview);A.equal(s.rescues,0);A.equal(s.air,100);A.equal(s.coins,12);
});

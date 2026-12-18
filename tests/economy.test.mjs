import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {newGreenhouse,loadGreenhouse,cargoTurn,execute,activePrompt,SPECIES,positions,trayV,countCargo,phaseIndex,FLIGHT} from '../src/economy.mjs';
const c=JSON.parse(readFileSync('greenhouse.nexus'));
const cfgs=Object.fromEntries([...c.stations,...c.plots,...Object.values(positions)].map(q=>[q.id,q]));
function at(s,k){const q=typeof k==='string'?cfgs[k]:k;Object.assign(s,{x:q.x,z:q.z});return s;}
function use(s,id){return execute(s,c,id);}
function tick(s,n){for(let i=0;i<n;i++)cargoTurn(s,c);}
function plant(s,k){at(s,k);assert(use(s,k));assert(use(s,k));}
test('real plant stages, growing in the correct climate, seed spent once, mature and seed-set',()=>{
 const s=newGreenhouse(c);s.canSlot='carried';s.water=3;
 plant(s,'bean');assert.equal(s.seeds.bean,1);assert(!use(s,'bean'));
 const read=[phaseIndex(s,cfgs.bean)];
 for(let i=0;i<147;i++){tick(s,1);read.push(phaseIndex(s,cfgs.bean));}
 assert.deepEqual([...new Set(read)],[1,2,3,4,5,6,7,8]);
 assert(use(s,'bean'));assert.equal(s.stock.bean,3);assert.equal(s.picked.bean,1);
 assert(use(s,'bean'));assert.equal(s.seeds.bean,0);assert.equal(s.stock.bean,3);
 assert(!use(s,'bean')||s.crops.bean.wet>0);
 const age=newGreenhouse(c);age.canSlot='carried';age.water=3;plant(age,'bloom');tick(age,180);
 assert.equal(age.crops.bloom.growth,0);
});
test('market reserves shipment cargo, paid upgrade increases yield, in-game credit conservation',()=>{
 const s=newGreenhouse(c);s.pump=true;s.canSlot='carried';s.water=5;s.stock.bean=3;
 at(s,'market');assert(use(s,'market'));assert.equal(s.coins,5);assert.equal(s.stock.bean,2);assert(!use(s,'market'));
 const r=trayV(cfgs.bean);at(s,r);assert(use(s,r.id));assert.equal(s.tier.bean,1);assert.equal(s.coins,0);assert(!use(s,r.id));
 plant(s,'bean');tick(s,102);assert.equal(s.crops.bean.phase,'ready');assert(use(s,'bean'));assert.equal(s.stock.bean,6);
});
test('rocket rejects partial manifest, departs full, returns exactly once and reload resumes the journey',()=>{
 const s=newGreenhouse(c);s.pump=true;at(s,'loader');assert(!use(s,'loader'));
 for(const k of SPECIES)s.stock[k]=2;
 for(let i=0;i<6;i++){assert(use(s,'loader'));assert.equal(countCargo(s),i+1);assert.equal(s.launch.mode,'dock');}
 assert.deepEqual(s.stock,{bean:0,pepper:0,bloom:0});
 assert(use(s,'loader'));assert.equal(s.launch.mode,'away');assert(!use(s,'loader'));tick(s,47);
 const v=loadGreenhouse(JSON.stringify(s),c);assert(v);assert.equal(v.launch.departed,s.launch.departed);tick(v,FLIGHT-48);
 assert.equal(v.launch.mode,'away');tick(v,1);assert.equal(v.launch.mode,'returned');
 assert(use(v,'loader'));assert.equal(v.launch.received,1);assert.equal(v.seeds.bean,5);
 assert(!use(v,'loader'));assert.equal(v.seeds.bean,5);
 for(const k of SPECIES)v.stock[k]=2;for(let i=0;i<7;i++)assert(use(v,'loader'));
 assert.equal(v.launch.missions,2);tick(v,FLIGHT);assert(use(v,'loader'));assert.equal(v.seeds.bean,8);
});
test('out-of-range actions and stale prompts cannot mutate; free seeds recover empty beds',()=>{
 const s=newGreenhouse(c);assert(!use(s,'market'));at(s,'still');assert(!use(s,'still'));
 s.seeds={bean:0,pepper:0,bloom:0};at(s,'starter');assert.equal(activePrompt(s,c)?.id,'starter');
 assert(use(s,'starter'));assert(!use(s,'starter'));assert.deepEqual(s.seeds,{bean:1,pepper:1,bloom:1});
 const invalid={...s,coins:-1};assert.equal(loadGreenhouse(invalid,c),null);
 const legacy={...s,version:'v1'};assert.equal(loadGreenhouse(legacy,c),null);
});

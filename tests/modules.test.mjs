import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {newGreenhouse as create,loadGreenhouse as restore,execute,cargoTurn,phaseIndex,trayV,positions} from '../src/economy.mjs';
import {allPlots,G1,G2,PAD,BUILD_COST,REFILL,CLIMATE,insideModule,collisionBoxes,reachable,blocked,move} from '../src/layout.mjs';
const c=JSON.parse(readFileSync('greenhouse.nexus'));
const at=(s,p)=>Object.assign(s,{x:p.x,z:p.z}), use=(s,k)=>execute(s,c,k), tick=(s,n)=>{for(let i=0;i<n;i++)cargoTurn(s,c);};
const make=(coins=BUILD_COST)=>{const s=create(c);s.coins=coins;at(s,PAD);return s};
const build=s=>{assert(use(s,PAD.id));assert(use(s,PAD.id));assert(s.modules.g2);return s};
test('preview is reversible, unaffordable placement never charges, confirming charges exactly once',()=>{
 const short=make(BUILD_COST-1);assert(use(short,PAD.id));assert(short.buildPreview);const old=short.coins;
 assert(use(short,PAD.id));assert(!short.buildPreview&&!short.modules.g2);assert.equal(short.coins,old);
 const s=make();assert(use(s,PAD.id));assert(use(s,'build:cancel'));assert.equal(s.coins,BUILD_COST);assert(!s.modules.g2);
 assert(use(s,PAD.id));at(s,{x:8,z:2});tick(s,1);assert(!s.buildPreview);assert(!use(s,PAD.id));
 at(s,PAD);build(s);assert.equal(s.coins,0);assert(!use(s,PAD.id));assert.equal(s.coins,0);
 assert.deepEqual(Object.keys(s.crops).sort(),['bean','bloom','g2:bean','g2:bloom','g2:pepper','pepper']);
});
test('first and second houses have independent climate, crop growth and tiers with shared water and seeds',()=>{
 const s=build(make());s.pump=true;s.canSlot='carried';s.coins=22;
 at(s,REFILL);assert(use(s,REFILL.id));assert.equal(s.water,5);
 const b=allPlots(c).find(q=>q.id==='g2:bean'); const u=trayV(b);
 at(s,u);assert(use(s,u.id));assert.equal(s.bedTier[b.id],1);assert.equal(s.tier.bean,0);
 at(s,b);assert(use(s,b.id));assert(use(s,b.id));assert.equal(s.seeds.bean,1);assert.equal(s.water,4);
 assert.equal(s.crops.bean.phase,'empty');assert(phaseIndex(s,b)>=1);
 at(s,CLIMATE);assert(use(s,CLIMATE.id));tick(s,6);assert.equal(s.crops[b.id].growth,0);assert.equal(s.mode,'sun');
 assert(use(s,CLIMATE.id));tick(s,104);assert.equal(s.crops[b.id].phase,'ready');
 at(s,b);assert(use(s,b.id));assert.equal(s.stock.bean,4);assert.equal(s.picked.bean,1);
});
test('legacy save gets default modules without losing stage, credits, inventory or freighter transaction',()=>{
 const q=create(c);
 for(const k of ['modules','bedTier','buildPreview'])delete q[k];
 q.coins=9;q.seeds.bean=7;q.stock.pepper=4;q.pump=true;q.water=4;q.tier.bean=1;q.upgrades=1;q.picked.pepper=3;q.tick=65;
 q.crops.bean={phase:'ready',growth:115,wet:9,growthAge:32};
 q.launch={mode:'away',manifest:{bean:2,pepper:2,bloom:2},departed:57,missions:1,received:0};
 const s=restore(JSON.stringify(q),c);
 for(const k of ['coins','tick','water','seeds','stock','tier','launch','picked','upgrades','crops'])assert.deepEqual(s[k],q[k],k);
 assert.deepEqual(s.modules,{g2:false,mode:'sun'});
 const e=build(make()); e.pump=true;const b=allPlots(c).find(q=>q.id==='g2:bloom');at(e,b);assert(use(e,b.id));
 const f=restore(JSON.stringify(e),c);assert.deepEqual(f.modules,e.modules);assert.deepEqual(f.crops,e.crops);assert.equal(f.coins,e.coins);
 assert.equal(insideModule(f),'g2');assert(!blocked(f.x,f.z,f,c));
 assert.equal(restore({...e,bedTier:{...e.bedTier,'g2:bloom':3}},c),null);
});
test('enclosed walls block walking and interaction; both doors and axis slide are reliable',()=>{
 const s=create(c);
 assert(blocked(5,0,s,c));assert(!blocked(5,3.5,s,c));assert(!blocked(-5,3.9,s,c));
 assert(!reachable({x:5.7,z:0,modules:s.modules},{x:4.5,z:0},c));
 const p=move({...s,x:4.40,z:0},c,1,0);assert(p.x<4.70);assert.equal(p.z,0);
 const east=move({...s,x:4.25,z:3.5},c,1.5,0);assert(east.x>5.5);
 const b=build(make());assert(blocked(G2.x-G2.hx,G2.z,b,c));assert(!blocked(G2.x,G2.z+G2.hz,b,c));
 const enter=move({...b,x:-9,z:.3},c,0,-2);assert.equal(insideModule({...b,...enter}),'g2');
 const exit=move({...b,...enter},c,0,2);assert.equal(insideModule({...b,...exit}),null);
 const sealed=move({...b,x:-8,z:G2.z-2.5},c,0,-1.5);assert(sealed.z>G2.z-G2.hz);
});
test('every required interaction has a walkable approach within reach once both modules are built',()=>{
 const s=build(make());
 const key=(x,z)=>x+','+z, step=.2, seen=new Set(), queue=[];
 const add=(x,z)=>{const k=key(x,z),wx=x*step,wz=z*step;
  if(seen.has(k)||wx<c.bounds[0]||wx>c.bounds[1]||wz<c.bounds[2]||wz>c.bounds[3]||blocked(wx,wz,s,c))return;
  seen.add(k);queue.push({i:x,j:z,x:wx,z:wz,modules:s.modules});};
 add(0,25);
 for(let i=0;i<queue.length;i++){const {i:x,j:z}=queue[i];add(x-1,z);add(x+1,z);add(x,z-1);add(x,z+1);}
 for(const q of [...c.stations,...allPlots(c),...allPlots(c).map(trayV),...Object.values(positions),REFILL,CLIMATE,PAD])
  assert(queue.some(p=>reachable(p,q,c)),q.id);
 assert(queue.some(p=>insideModule(p)==='g2'));
});

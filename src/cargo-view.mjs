import * as T from 'three';
import {SPECIES,positions,trayV,countCargo,FLIGHT,SHIP,SALE,cap,allPlots} from './economy.mjs';
export function soilTexture(seed=713) {
 const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),im=x.createImageData(256,256);
 const noise=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296};
 for(let j=0;j<256;j++)for(let i=0;i<256;i++){
  const h=Math.sin(i*Math.PI/32+3*Math.sin(j*Math.PI/32))*.22+Math.cos(j*Math.PI/64-i*Math.PI/32)*.14+(noise()-.5)*.7;
  const q=(j*256+i)*4;im.data[q]=162+h*29;im.data[q+1]=95+h*26;im.data[q+2]=70+h*21;im.data[q+3]=255;
 }
 x.putImageData(im,0,0);
 for(let i=0;i<1750;i++){const h=noise();x.fillStyle=h>.8?'rgba(255,179,115,.24)':'rgba(69,29,23,.20)';x.beginPath();x.ellipse(noise()*256,noise()*256,h*1.9+.28,h*.65+.14,h*5,0,Math.PI*2);x.fill();}
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(7,7);tex.anisotropy=8;return tex;
}
export function panel(world,p,{w=1.3,h=.57,y=.88,z=.16,yaw=.34}={}){
 const C=document.createElement('canvas');C.width=512;C.height=224;const g=C.getContext('2d'),tex=new T.CanvasTexture(C);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
 const q=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,toneMapped:false}));q.position.set(p.x,y,p.z+z);q.rotation.y=yaw;world.add(q);let key='';
 return (title,sub,light='#c7ebbc')=>{
  if(key===title+sub+light)return;key=title+sub+light;
  g.fillStyle='#1c2b28';g.fillRect(0,0,512,224);g.strokeStyle='#8b9271';g.lineWidth=8;g.strokeRect(10,10,492,204);
  g.fillStyle=light;g.fillRect(23,23,12,177);g.textBaseline='middle';g.font='bold 61px system-ui';g.fillText(title,51,85,422);
  g.fillStyle='#eee1c0';g.font='bold 37px system-ui';g.fillText(sub,51,156,422);tex.needsUpdate=true;
 };
}
export function cargoContents(s,progress){
 const mode=s.launch.mode,t=progress??(s.tick-s.launch.departed)/FLIGHT;
 return {outgoing:mode==='dock'||mode==='away'&&t<=.43,returning:mode==='returned'||mode==='away'&&t>.68};
}
export function makeCargoView({world,mesh,box,copy,plantAt,colors,cfg}){
 const palette=[0xb8e392,0xe59c6f,0xcb97e8];
 const terminal=positions.loader, px=terminal.x+1.27,pz=terminal.z-.37;
 const launchPad=new T.Group();world.add(launchPad);launchPad.position.set(px,0,pz);
 const pad=mesh(new T.CylinderGeometry(2.11,2.42,.26,56),0x53524c,0,.145,0,launchPad);
 pad.material=pad.material.clone();pad.material.metalness=.40;pad.material.roughness=.55;
 mesh(new T.CylinderGeometry(1.61,1.65,.12,52),0x374240,0,.297,0,launchPad);
 for(const r of [1.17,1.94]){
  const o=mesh(new T.TorusGeometry(r,.032,10,60),r>1.5?0xd6894a:0x77bcaa,0,.35,0,launchPad,true);o.rotation.x=-Math.PI/2;
 }
 const lamps=[];
 for(let i=0;i<12;i++){
  const a=Math.PI*2*i/12;const x=2.05*Math.cos(a),z=2.05*Math.sin(a);
  const lamp=box(x,.286,z,.23,.09,.10,0xe7b067,launchPad,true);lamp.rotation.y=-a;lamp.material=lamp.material.clone();lamps.push(lamp);
  const b=box(x*.9,.264,z*.90,.34,.05,.16,i%2===0?0xcc874d:0x242f30,launchPad);b.rotation.y=-a;
 }
 const tower=new T.Group();world.add(tower);tower.position.set(terminal.x,0,terminal.z+.08);
 box(0,.45,0,.65,.86,.69,0x31494b,tower);box(0,.891,0,.80,.114,.73,0xb6c5ae,tower);
 box(0,.67,.348,.37,.15,.018,0x8adaad,tower,true);
 box(-.18,.07,.07,1.78,.14,1.87,0x59716c,tower);
 for(const x of [-.99,.52])for(const z of [-.75,.87])box(x,1.28,z,.075,2.42,.075,0x3a514a,tower);
 const canopy=box(-.205,2.49,.055,1.81,.16,1.96,0x52756d,tower);
 canopy.material=canopy.material.clone();canopy.material.transparent=true;canopy.material.depthWrite=false;canopy.material.opacity=.42;
 box(-.205,2.37,.96,1.50,.05,.065,0xb1f5be,tower,true);
 const relaySign=panel(world,{x:terminal.x,z:terminal.z+.6},{w:1.35,h:.58,y:.99});
 const carrier=new T.Group();world.add(carrier);carrier.position.set(px,.35,pz);
 const hull=copy('nursery-freighter',0,0,0,1.23,carrier);
 const inserts=[],seedPacks=[];
 for(let row=0;row<3;row++){box(0,1.64+row*.55,1.28,1.32,.075,.72,0xbdbb9d,carrier);box(0,1.682+row*.55,1.593,1.28,.047,.044,0x526760,carrier);}
 for(let row=0;row<3;row++)for(let col=0;col<2;col++){
  const x=(col-.5)*.63,y=1.67+row*.55,z=1.44,k=SPECIES[row];
  const g=new T.Group();g.userData={cargoKind:"plant",crop:k,slot:col};carrier.add(g);g.position.set(x,y,z);
  box(0,.072,0,.42,.12,.40,0x7b5143,g);box(0,.135,0,.37,.045,.32,palette[row],g);
  const p=plantAt(k,7);p.position.set(0,.17,.007);p.scale.setScalar(.46);g.add(p);
  inserts.push({g,k,slot:col});
  const c=new T.Group();c.userData={cargoKind:"seed",crop:k,slot:col};carrier.add(c);c.position.set(x,y,z);
  box(0,.12,.00,.38,.23,.29,0xe6d5aa,c);box(0,.132,.156,.32,.11,.021,palette[row],c,true);
  box(0,.254,.02,.17,.03,.11,0x465d4a,c);
  seedPacks.push(c);
 }
 const glow=mesh(new T.SphereGeometry(.26,18,12),0xffcb73,0,-.08,0,carrier,true);
 glow.userData.flightGlow=true;
 const trailMat=new T.PointsMaterial({color:0xffbf83,transparent:true,opacity:0,size:.23,depthWrite:false});
 const xyz=new Float32Array(90*3);const buffer=new T.BufferGeometry();buffer.setAttribute('position',new T.BufferAttribute(xyz,3));const trail=new T.Points(buffer,trailMat);world.add(trail);trail.frustumCulled=false;
 const market=new T.Group(), marketCrate=new T.Group(),credit=new T.Group();world.add(market);market.position.set(positions.market.x,0,positions.market.z);
 box(0,.38,0,1.74,.72,.85,0x395451,market);
 box(0,.81,0,1.89,.17,.99,0xc1a87d,market);
 box(-.85,.905,0,.11,.104,.83,0xc98356,market);box(.85,.905,0,.11,.104,.83,0xc98356,market);
 for(let j=0;j<3;j++){
  const x=(j-1)*.49, k=SPECIES[j];box(x,.934,-.09,.39,.12,.49,palette[j],market);
  const sample=plantAt(k,4);sample.position.set(x,.995,-.08);sample.scale.setScalar(.29);market.add(sample);
  box(x,.48,.434,.21,.092,.025,palette[j],market,true);
 }
 market.add(marketCrate);marketCrate.position.set(.58,.85,.04);
 box(0,.085,0,.32,.14,.32,0x6b4737,marketCrate);
 box(0,.163,0,.285,.06,.265,0xaccd87,marketCrate);
 const token=mesh(new T.CylinderGeometry(.093,.093,.035,12),0xffc56f,0,0,0,credit);token.rotation.x=Math.PI/2;
 const inset=box(0,0,.020,.10,.032,.014,0x925c39,credit);
 market.add(credit);credit.position.set(-.69,.96,.30);credit.rotation.x=-.35;
 const marketSign=panel(world,{x:positions.market.x,z:positions.market.z+.45},{w:1.40,h:.6,y:.65,z:0});
 const reserve=new T.Group();world.add(reserve);reserve.position.set(positions.starter.x,0,positions.starter.z);
 box(0,.35,0,.69,.67,.52,0x576a53,reserve);box(0,.69,0,.75,.10,.57,0xdec399,reserve);
 for(const x of [-.21,0,.21])box(x,.77,0,.14,.066,.32,0xbb9960,reserve);
 let upgradePart; const visibleUpgrades=[];
 for(const q of allPlots(cfg)){
  const u=trayV(q), service=new T.Group();world.add(service);service.position.set(u.x,0,u.z);
  if(!upgradePart)upgradePart=service;box(0,.28,0,.35,.44,.36,0x536864,service);box(0,.535,0,.39,.08,.39,0xe2bd88,service);box(0,.42,.19,.108,.058,.025,0xaed086,service,true);
  const hose=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([new T.Vector3(u.x,.23,u.z),new T.Vector3(u.x+.2,.103,u.z+.13),new T.Vector3(q.x,.096,q.z-.43)]),14,.027,8,false),new T.MeshStandardMaterial({color:0x405a47,roughness:.67}));world.add(hose);
  const led=box(0,.42,.201,.13,.078,.025,0x7e9b81,service,true);led.material=led.material.clone();
  visibleUpgrades.push({q,service,hose,led});
 }
 const name=cfg.plots.map(x=>x.label);
 const down=(a,b,t)=>T.MathUtils.smoothstep(t,a,b);
 const returnSpin=new T.Vector3();
 function frame(s,now,phaseT,reduce) {
  const L=s.launch,pending=L.mode==='away',t=pending?Math.max(0,(s.tick-L.departed+phaseT)/FLIGHT):0;
  let dy=0, tilt=0, dx=0;
  if(pending){
   if(t<.39){const u=t/.39;dy=34*u*u;dx=1.8*u*u;tilt=-.13*u;}
   else if(t>.69){const u=(1-t)/.31;dy=34*u*u;dx=-1.7*u*u;tilt=.10*u;}
   else dy=34;
  }
  carrier.position.set(px+dx,.35+dy,pz);carrier.rotation.z=reduce?0:tilt;carrier.visible=dy<20;
  const {outgoing,returning}=cargoContents(s,t);
  for(const {g,k,slot} of inserts)g.visible=outgoing&&slot<L.manifest[k];
  for(const g of seedPacks)g.visible=returning;
  const fire=pending&&carrier.visible&&(t<.39||t>.69);
  glow.visible=fire;glow.scale.set(1+(reduce?0:.22*Math.sin(now*.023)),1.3+dy*.063,1);
  trail.visible=fire&&!reduce;trailMat.opacity=fire?.46*(1-Math.min(.65,dy/28)):0;
  if(trail.visible){
   for(let i=0;i<90;i++){
    const u=i/90,k=1.11+(now*.001+i*.13)%1.9;
    const a=i*2.399+now*.0007,r=.19+u*k*.48;
    xyz[i*3]=px+dx+Math.cos(a)*r;
    xyz[i*3+1]=Math.max(.30,dy+.1-u*(2.4+dy*.29));
    xyz[i*3+2]=pz+Math.sin(a)*r;
   }
   buffer.attributes.position.needsUpdate=true;
  }
  for(const [i,l] of lamps.entries())l.material.color.setHex(L.mode==='returned'?0xabfac5:pending&&((i+Math.floor(now/140))%3===0)?0xffd780:0xc67f50);
  relaySign(L.mode==='away'?'IN TRANSIT':L.mode==='returned'?'SEEDS HERE':'SEED FREIGHTER',L.mode==='away'?'Collect on return':L.mode==='returned'?'3 seeds per crop':countCargo(s)===6?'6 / 6 · ready to launch':countCargo(s)+' / 6 · '+(SPECIES.find(k=>L.manifest[k]<SHIP)==='bean'?'Mossbean':SPECIES.find(k=>L.manifest[k]<SHIP)==='pepper'?'Sunpepper':'Starbloom'));
  const sellable=SPECIES.reduce((sum,k)=>sum+Math.max(0,s.stock[k]-(L.mode==='dock'?SHIP-L.manifest[k]:0)),0);
  marketSign('CROP MARKET',s.coins+' cr · '+sellable+' surplus');
  for(const {q,service,hose,led} of visibleUpgrades){
   service.visible=hose.visible=q.module==='g1'||!!s.modules?.g2;
   const level=(q.module==='g1'?s.tier:s.bedTier)?.[q.id]??0;
   led.material.color.setHex([0x7e9b81,0xb6ed90,0xffcb74][level]);led.scale.y=.046+level*.022;
  }
  return {y:dy,t,active:fire,cargoMeshes:inserts.filter(x=>x.g.visible).length,seeds:seedPacks.filter(x=>x.visible).length};
 }
 return {frame,hull,carrier,px,pz,seedPacks,market,marketCrate,credit,upgradePart};
}

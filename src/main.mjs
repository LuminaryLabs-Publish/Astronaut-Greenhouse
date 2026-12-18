import {cameraMotion} from './camera-movement.mjs';
import {suitMotion} from './astronaut-motion.mjs';
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import {makeRuntime} from './nexus.mjs';
import {storm} from './rules.mjs';
import {speechBubble,barCutaway} from './spatial.mjs';
import {activePrompt,racks,phaseIndex,loadGreenhouse} from './economy.mjs';
import {makePresentation} from './menus.mjs';
import {buildGreenhouses} from './modules.mjs';
import {allPlots,insideModule,collisionBoxes,reachable} from './layout.mjs';
import {makeCargoView,soilTexture,panel} from './cargo-view.mjs';
const $=id=>document.getElementById(id);
const asset=path=>globalThis.__GREENHOUSE_FILES?.[path]??path;
const load=async path=>{const r=await fetch(asset(path));if(!r.ok)throw Error('Missing '+path);return r.json();};
const cfg=await load((await load('./game.nexus')).startScene);
const K='astronaut-greenhouse-expansion-021', OLD='astronaut-greenhouse-cargo-017', SETTINGS=K+'-settings', FRESH=K+'-fresh';
let saved=null;try{saved=localStorage.getItem(K)??(localStorage.getItem(FRESH)?null:localStorage.getItem(OLD));}catch{}
let settings={audio:65,reduce:matchMedia('(prefers-reduced-motion: reduce)').matches,smooth:65};
try{const d=JSON.parse(localStorage.getItem(SETTINGS));if(d&&typeof d==='object'){for(const k of ['audio','smooth'])if(Number.isInteger(d[k])&&d[k]>=0&&d[k]<=100)settings[k]=d[k];if(typeof d.reduce==='boolean')settings.reduce=d.reduce;}}catch{}
let saveFault=false,unreadable=!!saved&&!loadGreenhouse(saved,cfg),canWrite=!unreadable;const kv={write:state=>{if(!canWrite){saveFault=true;return false;}try{localStorage.setItem(K,JSON.stringify(state));saveFault=false;return true}catch{saveFault=true;return false}}};
const game=makeRuntime(cfg,saved);let s=game.state(),status='title',audio,returnMenu='title';
let hasSave=!!saved&&!unreadable,previousView=null,resumeFrame=false,menuDirty=true;
let selected=null;
const touchDevice=matchMedia('(pointer: coarse)').matches;
let reduce=settings.reduce;if(reduce)document.documentElement.dataset.reduce='true';
const world=new T.Scene();world.background=new T.Color(0xb98068);world.fog=new T.Fog(0xb98068,26,90);
const renderer=new T.WebGLRenderer({antialias:true,alpha:false});renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.16;$('world').append(renderer.domElement);
const camera=new T.PerspectiveCamera(42,innerWidth/innerHeight,.1,145);const focus=new T.Vector3(s.x,0,s.z);camera.position.copy(focus).add(new T.Vector3(8.6,16.4,16.2));camera.lookAt(focus);
const ambient=new T.HemisphereLight(0xffeee0,0x804d45,2.05);world.add(ambient);
const sun=new T.DirectionalLight(0xffe7b8,3.15);sun.position.set(10,19,-7);sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-18,right:18,bottom:-18,top:18,far:58});sun.shadow.mapSize.set(1536,1536);sun.shadow.normalBias=.025;world.add(sun);
const geom=new T.BoxGeometry(),S=new Map(),m=(color,lit=false)=>{const k=color+'/'+lit;if(!S.has(k))S.set(k,lit?new T.MeshBasicMaterial({color}):new T.MeshStandardMaterial({color,roughness:.8}));return S.get(k);};
function mesh(g,c,x,y,z,parent=world,lit=false){const o=new T.Mesh(g,m(c,lit));o.position.set(x,y,z);o.castShadow=!lit;o.receiveShadow=!lit;parent.add(o);return o;}
function box(x,y,z,w,h,d,c,p=world,lit=false){const o=mesh(geom,c,x,y,z,p,lit);o.scale.set(w,h,d);return o;}

const colors={cream:0xe0cfaf,terracotta:0xb4654a,dark:0x273b31,mint:0x83d49f,moss:0x496455,pale:0xc4dfb8,brass:0xf7b875};
const soil=new T.Mesh(new T.PlaneGeometry(110,96),new T.MeshStandardMaterial({map:soilTexture(),roughness:.94}));
soil.rotation.x=-Math.PI/2;soil.position.y=-.065;soil.receiveShadow=true;world.add(soil);
const rim=new T.DirectionalLight(0xa3d6e1,.84);rim.position.set(-9,6,10);world.add(rim);

let seed=86;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
for(let i=0;i<110;i++){let x=(rand()-.5)*77,z=(rand()-.5)*70;if(Math.abs(x)<15&&Math.abs(z)<14)continue;let r=mesh(new T.IcosahedronGeometry(.8,0),[0xa35141,0xc47d58,0x81564c][i%3],x,0,z);let a=.4+rand()*3;r.scale.set(a,Math.max(.32,rand()*a),a*.8);r.rotation.y=rand()*Math.PI;}
for(let i=0;i<18;i++){let a=i*Math.PI/9;let d=29+rand()*16;let h=mesh(new T.DodecahedronGeometry(1,0),i%2?0xb6745d:0x895849,Math.sin(a)*d,-.8,Math.cos(a)*d);h.scale.set(8+rand()*5,4+rand()*6,10+rand()*6);h.rotation.y=a;}
const campus=buildGreenhouses({world,box,colors,cfg});
const bars=campus.shells;
function track(ax,az,bx,bz){for(let i=0;i<10;i++){const p=(i+.5)/10,x=ax+(bx-ax)*p,z=az+(bz-az)*p;box(x,.013,z,.46,.034,.25,0xe8ac69);}}
track(-3.5,4.8,-9.2,3.9);track(-6.1,3.9,-8.9,.65);track(4.7,3.9,8.8,1.1);track(4.7,-4.2,9.2,-5.6);
const loader=new GLTFLoader();
const models={};
await Promise.all(['astronaut','solar-still','planter','mature-bean','mature-pepper','mature-bloom','nursery-freighter'].map(async k=>{const o=await loader.loadAsync(asset('./assets/'+k+'.glb'));models[k]=o.scene;}));
function copy(k,x,y,z,scale=1,parent=world){const o=models[k].clone();o.position.set(x,y,z);o.scale.setScalar(scale);o.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true;}});parent.add(o);return o;}
const player=new T.Group();world.add(player);const hero=copy('astronaut',0,0,0,1.15,player);hero.traverse(o=>{if(o.isMesh)o.castShadow=false;});const shadow=new T.Mesh(new T.CircleGeometry(.58,20),new T.MeshBasicMaterial({color:0x3c3022,transparent:true,opacity:.27,depthWrite:false}));shadow.rotation.x=-Math.PI/2;shadow.position.y=.019;player.add(shadow);
const icons=new Map(), interaction=speechBubble(world,icons);
const suit = suitMotion(hero);const gripOffset=new T.Vector3(0,-.05,-.165);let stepSpeed=0;
const carryCan=new T.Group();world.add(carryCan);
const canMat=0xaac9a2;
mesh(new T.CylinderGeometry(.155,.135,.26,24),canMat,0,.17,0,carryCan);
mesh(new T.CylinderGeometry(.105,.105,.025,24),0x32524b,0,.31,0,carryCan);
mesh(new T.TorusGeometry(.13,.025,10,24),canMat,-.12,.25,0,carryCan);
const spout=mesh(new T.CylinderGeometry(.038,.046,.29,12),canMat,.21,.25,0,carryCan);spout.rotation.z=-.93;
mesh(new T.SphereGeometry(.064,12,10),0xedbb74,.33,.34,0,carryCan);
for(const rack of racks){
 const g=new T.Group();g.position.set(rack.x,0,rack.z);world.add(g);
 box(0,.37,0,.57,.48,.48,colors.dark,g);
 box(0,.60,0,.73,.11,.58,colors.pale,g);
 box(0,.56,.30,.40,.07,.028,colors.brass,g,true);
}
const physicalParts={};
const carriedBattery=new T.Group();player.add(carriedBattery);carriedBattery.position.set(.27,.94,-.26);
box(0,0,0,.27,.35,.17,colors.dark,carriedBattery);box(0,.19,0,.29,.07,.18,colors.brass,carriedBattery);
let cachedBattery;
for (const q of cfg.stations){
 const qg=new T.Group();world.add(qg);qg.position.set(q.x,0,q.z);physicalParts[q.id]=qg;

 if(q.id==='still'){copy('solar-still',0,.055,0,1.38,qg);box(0,.26,-.3,1.15,.49,.84,colors.dark,qg);}
 else if(q.id==='cell'){box(0,.25,0,1.34,.49,1.04,colors.dark,qg);cachedBattery=new T.Group();qg.add(cachedBattery);box(0,.74,0,.65,.43,.52,colors.brass,cachedBattery);box(0,.76,.27,.30,.13,.03,0xffe5aa,cachedBattery,true);}
 else if(q.id==='pump'){box(0,.64,0,.71,1.15,.88,colors.moss,qg);mesh(new T.CylinderGeometry(.28,.34,.44,14),0xbbb585,.12,1.40,0,qg);box(0,.98,.47,.39,.13,.024,0xa9ebb1,qg,true);}
 else if(q.id==='climate'){box(0,.51,0,.63,1.05,.61,colors.dark,qg);box(.11,1.02,0,.26,.22,.30,colors.brass,qg);box(0,.81,.32,.32,.22,.025,0xe1d4a7,qg,true);}


}
const stageModels=Object.fromEntries(['bean','pepper','bloom'].map(k=>{
 const source=models['mature-'+k], map=new Map();
 source.traverse(x=>{const n=x.userData.stage;if(Number.isInteger(n)&&n>=1&&n<=8)map.set(n,x);});
 if(map.size!==8)throw Error('Eight authored models required for '+k);
 return [k,map];
}));
function plantAt(k,phase){
 const o=stageModels[k].get(phase).clone(true);
 o.position.set(0,0,0);o.traverse(x=>{if(x.isMesh){x.castShadow=true;x.receiveShadow=true;if(x.material)x.material.side=T.DoubleSide;}});
 return o;
}
const stageReceipts={};
const plants=allPlots(cfg).map(q=>{
 const pad=new T.Group();world.add(pad);pad.position.set(q.x,.12,q.z);
 copy('planter',0,0,0,1.2,pad);
 const nursery=new T.Group();nursery.position.set(0,.67,0);pad.add(nursery);
 const pot=mesh(new T.CylinderGeometry(.43,.40,.035,36),0x503a2b,0,-.012,0,nursery);
 const edge=mesh(new T.TorusGeometry(.476,.025,10,38),0x68847b,0,-.008,0,nursery);edge.rotation.x=-Math.PI/2;
 const parts=[];
 for(let stage=1;stage<=8;stage++){const o=plantAt(q.species??q.id,stage);o.visible=false;o.scale.setScalar(.88);nursery.add(o);parts.push(o);}
 return {q,parts,nursery,pad};
});
const freight=makeCargoView({world,mesh,box,copy,plantAt,colors,cfg});
let cargoFrame,spokenPrompt='';
const supplySign=panel(world,{x:-.8,z:5.55},{w:1.66,h:.70,y:.85,z:0,yaw:.10});
const nextChore=s=>s.canSlot!=='carried'&&Object.values(s.picked).every(n=>n===0)?['01  WATER CAN','Pick it up by the door']:!s.pump&&s.water===0&&Object.values(s.picked).every(n=>n===0)?['02  SOLAR STILL','Follow the west path']:!s.pump?['03  BATTERY','Restore the pump indoors']:!s.sold?['04  FIRST HARVEST','Sell surplus at the market']:!s.modules.g2?['EXPANSION PAD','Follow the marked path']:['MARS NURSERY','Grow · ship · replant'];

const present=makePresentation({renderer,copy,plantAt,freight});
for(const [k,o] of Object.entries({water:carryCan,market:freight.marketCrate,credit:freight.credit,climate:physicalParts.climate,still:physicalParts.still,pump:physicalParts.pump,rocket:freight.hull,seeds:freight.seedPacks[0],upgrade:freight.upgradePart,battery:carriedBattery,build:campus.second})){
 const img=present.icon(k,o);if(img)icons.set(k,img);
}
for(const k of ['bean','pepper','bloom']){
 const plant=present.icon(k,plantAt(k,7));if(plant)icons.set(k,plant);
 const packet=freight.seedPacks[['bean','pepper','bloom'].indexOf(k)*2];
 const seedIcon=present.icon('seed-'+k,packet);if(seedIcon)icons.set('seed-'+k,seedIcon);
}
function promptIcon(q){
 if(!q)return null;const species=q.crop??q.id.split(':').at(-1),act=q.action;
 let icon=act.includes('Plant seed')?'seed-'+species:q.id==='starter'?'seeds':q.id.startsWith('upgrade:')?'upgrade':q.id==='market'?'credit':q.id==='loader'?act.includes('Collect')?'seeds':act.includes('Load')?species:'rocket':act.includes('Harvest')?species:q.id.includes('climate')?'climate':q.id==='still'?'still':q.id.includes('pump')?'pump':/water|refill|can/i.test(q.id+' '+act)?'water':/build|preview/i.test(q.id+' '+act)?'build':q.id==='cell'?'battery':null;
 return {...q,icon};
}

const particles=new Float32Array(3*150);for(let i=0;i<150;i++){particles[i*3]=(rand()-.5)*34;particles[i*3+1]=.2+rand()*3.7;particles[i*3+2]=(rand()-.5)*26;}
const dustGeo=new T.BufferGeometry();dustGeo.setAttribute('position',new T.BufferAttribute(particles,3));const dust=new T.Points(dustGeo,new T.PointsMaterial({color:0xffcc8e,size:.052,transparent:true,opacity:.18}));world.add(dust);
const keys=new Set(),touch={right:0,forward:0,clear(){this.right=this.forward=0;}},moves={KeyW:'up',ArrowUp:'up',KeyS:'down',ArrowDown:'down',KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right'};let queued=null,jumpQueued=false;
function beep(ok){if(!audio||settings.audio===0)return; const n=audio.currentTime,g=audio.createGain(),o=audio.createOscillator();o.type='sine';o.frequency.setValueAtTime(ok?411:190,n);o.frequency.exponentialRampToValueAtTime(ok?625:157,n+.12);g.gain.setValueAtTime(.0001,n);g.gain.exponentialRampToValueAtTime(.045*settings.audio/100,n+.015);g.gain.exponentialRampToValueAtTime(.0001,n+.16);o.connect(g).connect(audio.destination);o.start(n);o.stop(n+.17);}
function playCue(mode){
 if(!audio||audio.state!=='running'||settings.audio===0)return;
 const freqs=mode==='away'?[146,220,293,392]:[392,494,587];
 for(const [i,f] of freqs.entries()){
  const now=audio.currentTime+.105*i, v=audio.createOscillator(),g=audio.createGain();
  v.type='sine';v.frequency.setValueAtTime(f,now);g.gain.setValueAtTime(.001,now);
  g.gain.exponentialRampToValueAtTime(.047*settings.audio/100,now+.014);g.gain.exponentialRampToValueAtTime(.001,now+.152);
  v.connect(g).connect(audio.destination);v.start(now);v.stop(now+.17);
 }
}
const show=(id,b)=>$(id).hidden=!b;
const button=(name,cb,primary=false)=>{const e=document.createElement('button');e.type='button';e.textContent=name;if(primary)e.className='primary';e.onclick=cb;$('menu-actions').append(e);return e};
function configField(label,type,value,change){const line=document.createElement('label'), input=document.createElement('input');line.textContent=label;line.append(input);input.type=type;if(type==='range'){input.min=0;input.max=100;input.value=value;}else input.checked=value;
 input.oninput=()=>{change(type==='range'?+input.value:input.checked);try{localStorage.setItem(SETTINGS,JSON.stringify(settings));}catch{}};
 $('menu-extra').append(line);
}
function detail(text){const p=document.createElement('p');p.textContent=text;$('menu-extra').append(p);}
function resume(){
 if(previousView){camera.position.copy(previousView.position);camera.quaternion.copy(previousView.rotation);look.copy(previousView.look);current.copy(previousView.current);viewZoom=previousView.zoom;previousView=null;resumeFrame=true;}
 dialog('play');
}
function dialog(stage){
 if(status==='play'&&stage==='pause')previousView={position:camera.position.clone(),rotation:camera.quaternion.clone(),look:look.clone(),current:current.clone(),zoom:viewZoom};
 status=stage;menuDirty=true;keys.clear();touch.clear();gesture=null;queued=null;jumpQueued=false;a=0;selected=null;interaction.update(null,camera,renderer,touchDevice);
 worldEl.inert=stage!=='play';show('menu-screen',stage!=='play');show('cargo-caption',stage==='pause'||returnMenu==='pause'&&(stage==='settings'||stage==='controls'));
 if(stage==='play'){worldEl.focus({preventScroll:true});return;}
 $('menu-actions').replaceChildren();$('menu-extra').replaceChildren();
 present.snapshot(s,cargoFrame?.t); const cargo=present.proof();
 $('cargo-caption').textContent=cargo.seedSlots?'Returned seed crates · ready to collect':cargo.mode==='away'&&!cargo.slots.length?'Freighter in transit':cargo.slots.length?cargo.slots.length+' / 6 loaded · '+['bean','pepper','bloom'].map((k,i)=>[cargo.slots.filter(x=>x===k).length,['Mossbean','Sunpepper','Starbloom'][i]].join(' ')).join(' · '):'Cargo bay empty · 0 / 6';
 $('menu-screen').dataset.orbitEntry=stage==='title'?'ready':'off';
 $('menu-screen').dataset.scene=stage==='title'||(stage!=='pause'&&returnMenu!=='pause')?'orbit':'cargo';
 $('menu-title').textContent={title:'Astronaut Greenhouse',pause:'Paused',settings:'Settings',controls:'Controls',reset:'Reset this save?'}[stage];
 $('menu-detail').textContent=stage==='title'?(unreadable?'This save could not be read and has not been changed.':'Make a little more room for life on Mars.'):stage==='pause'?'The nursery and freighter will wait.':stage==='reset'?'This sandbox save will restart; the older freighter save is kept.':'';
 function open(which){returnMenu=stage;dialog(which);}
 if(stage==='title'){
  if(unreadable)button('Play without saving',()=>{audioOn();orbitPlay()},true);
  else button(hasSave?'Continue':'Play',()=>{audioOn();orbitPlay()},true);
  button('Settings',()=>open('settings'));button('Controls',()=>open('controls'));
 }else if(stage==='pause'){
  button('Resume',resume,true);button('Settings',()=>open('settings'));button('Controls',()=>open('controls'));
  button('Save & Return to Title',()=>{if(kv.write(s)){hasSave=true;previousView=null;dialog('title');}else $('menu-detail').textContent='This browser could not save. Stay here or resume to protect this run.';});
 }else if(stage==='settings'){
  configField('Sound','range',settings.audio,v=>settings.audio=v);
  configField('Camera follow','range',settings.smooth,v=>settings.smooth=v);
  configField('Reduced motion','checkbox',settings.reduce,v=>{reduce=settings.reduce=v;document.documentElement.dataset.reduce=String(v);});
  button('Back',()=>dialog(returnMenu),true);
  if(returnMenu==='title'&&hasSave)button('Reset save…',()=>dialog('reset'));
 }else if(stage==='controls'){
  detail('Keyboard: WASD or arrows move. Space jumps. E uses the nearby object. Escape pauses or cancels a build preview.');
  detail('Touch: drag to walk, tap Jump to hop, tap the world bubble to act, and touch with two fingers to pause. You can also use the discreet pause button.');
  button('Back',()=>dialog(returnMenu),true);
 }else{
  button('Keep save',()=>dialog('settings'),true);
  button('Confirm reset',()=>{try{localStorage.setItem(FRESH,'yes');localStorage.removeItem(K);}catch{$('menu-detail').textContent='This browser did not allow a reset. The original run is still open.';return;}
    game.restart();s=game.state();hasSave=false;previousView=null;lastShip=s.launch.mode;dialog('title');});
 }
 show('menu-extra',$('menu-extra').children.length>0);
 $('menu-actions').firstElementChild?.focus({preventScroll:true});
}
function pause(){
 if(status==='play'){kv.write(s);dialog('pause');}
 else if(status==='pause')resume();
 else if(status==='settings'||status==='controls')dialog(returnMenu);
 else if(status==='reset')dialog('settings');
}
function audioOn(){if(!audio&&window.AudioContext)audio=new AudioContext();else if(audio?.state==='suspended')void audio.resume();}
const worldEl=$('world');worldEl.addEventListener('focus',()=>{});
addEventListener('keydown',e=>{
 if(status!=='play'&&e.code==='Tab'){
  const focusable=[...$('menu-screen').querySelectorAll('button, input')].filter(el=>el.getClientRects().length);
  const first=focusable[0],last=focusable.at(-1);
  if(first&&((e.shiftKey&&document.activeElement===first)||!focusable.includes(document.activeElement))){e.preventDefault();(e.shiftKey?last:first).focus();return;}
  if(last&&!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();return;}
 }
 if(e.code==='Escape'){e.preventDefault();if(!e.repeat){if(status==='play'&&s.buildPreview){queued='build:cancel';}else pause();}return;}
 if(status!=='play')return;
 if(moves[e.code]){e.preventDefault();keys.add(e.code);return;}
 if(e.code==='Space'){e.preventDefault();if(!e.repeat&&game.jump.canJump())jumpQueued=true;return;}
 if(e.code==='KeyE'){e.preventDefault();if(!e.repeat&&selected){audioOn();queued=selected.id;}}
});
addEventListener('keyup',e=>keys.delete(e.code));
addEventListener('blur',()=>{keys.clear();touch.clear();jumpQueued=false;if(status==='play')kv.write(s);});
let gesture=null;const cast=new T.Raycaster();
const canvas=renderer.domElement;
canvas.addEventListener('pointerdown',e=>{if(status!=='play')return;if(gesture){if(e.pointerType==='touch'){gesture=null;pause();}return;}worldEl.focus({preventScroll:true});canvas.setPointerCapture(e.pointerId);gesture={id:e.pointerId,x:e.clientX,y:e.clientY,drag:false,type:e.pointerType};});
canvas.addEventListener('pointermove',e=>{
 if(gesture?.id!==e.pointerId||gesture.type==='mouse'||status!=='play')return;
 const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;gesture.drag ||= Math.hypot(dx,dy)>10;touch.clear();if(!gesture.drag)return;
 const length=Math.hypot(dx,dy);
 touch.right=dx/length;touch.forward=-dy/length;
});
function stopPointer(e,act){if(gesture?.id!==e.pointerId)return;const old=gesture;gesture=null;touch.clear();if(!act||old.drag)return;
 const box=canvas.getBoundingClientRect();cast.setFromCamera(new T.Vector2((e.clientX-box.left)/box.width*2-1,1-(e.clientY-box.top)/box.height*2),camera);
 const hit=selected&&interaction.bubble.visible&&cast.intersectObject(interaction.bubble,false)[0];
 if(!hit||hit.uv.x<.035||hit.uv.x>.965||hit.uv.y<.20||hit.uv.y>.95)return;

 if(status==='play'){audioOn();queued=selected.id;}

}
canvas.addEventListener('pointerup',e=>stopPointer(e,true));canvas.addEventListener('pointercancel',e=>stopPointer(e,false));canvas.addEventListener('lostpointercapture',e=>stopPointer(e,false));
const active=d=>[...keys].some(x=>moves[x]===d);
const viewDirection=new T.Vector3();
function movement(){
 const keyRight=+active('right')-active('left'),keyForward=+active('up')-active('down');
 camera.getWorldDirection(viewDirection);
 return cameraMotion(keys.size?keyRight:touch.right,keys.size?keyForward:touch.forward,viewDirection.x,viewDirection.z);
}
const current=new T.Vector3(s.x,.08,s.z), target=new T.Vector3(), goal=new T.Vector3(),look=new T.Vector3(s.x,1,s.z), shift=new T.Vector3(7.5,15.2,15);let t0=performance.now(),a=0,yaw=0,lastNotice=s.notice,viewZoom=1,lastShip=s.launch.mode,shipCue=-1;
function draw(dt,now){
 supplySign(...nextChore(s));
 const st=storm(s,cfg);world.fog.color.lerp(new T.Color(st?0xca885e:0xb98068),.06);world.background.copy(world.fog.color);dust.material.opacity=st?.58:.16;dust.position.x=reduce?0:(now*.001*(st?1.4:.19))%4-2;
 const prevX=current.x,prevZ=current.z;target.set(s.x,.11,s.z);current.lerp(target,Math.min(1,dt*15));player.position.copy(current);if(dt)stepSpeed+=(Math.min(6,Math.hypot(current.x-prevX,current.z-prevZ)/dt)-stepSpeed)*(1-Math.exp(-dt*15));
 const hop=game.jump.pose(a/.1);const {dx,dz}=movement();const moving=dx||dz;
 if(moving){const nxt=Math.atan2(dx,dz)+Math.PI;const diff=Math.atan2(Math.sin(nxt-yaw),Math.cos(nxt-yaw));yaw+=diff*Math.min(1,dt*13);}
 const turn=Math.atan2(Math.sin(yaw-player.rotation.y),Math.cos(yaw-player.rotation.y));player.rotation.y=yaw;const held=!racks.some(r=>r.id===s.canSlot);suit.frame(dt,{speed:stepSpeed,groundOffset:current.y-hop.height,turn,holding:held,reduce,air:s.air,hop});shadow.material.opacity=.27-hop.height*.18;
 const close=selected=promptIcon(activePrompt(s,cfg));
 const promptLabel=close?close.label+'. '+close.action+'.':'';
 if(promptLabel!==spokenPrompt){spokenPrompt=promptLabel;if(close)$('action-accessible').textContent=promptLabel+' '+(close.detail??'');else $('action-accessible').textContent='';}
 const vicinity=Math.hypot(s.x-freight.px,s.z-freight.pz)<4.5;
 viewZoom=T.MathUtils.lerp(viewZoom,close?.id&&status==='play'?.76:1,Math.min(1,dt*2.8));
 cargoFrame=freight.frame(s,now,a/.1,reduce);
 const launchFocus=!insideModule(s)&&!reduce&&vicinity&&(cargoFrame.t>0&&cargoFrame.t<.28||cargoFrame.t>.82);
 const interior=!!insideModule(s);
 if(interior&&!launchFocus)shift.set(5.8,11.8,12.2);else shift.set(7.5,15.2,15);
 goal.set(launchFocus?s.x*.48+freight.px*.52:s.x,launchFocus?Math.min(5,2+cargoFrame.y*.34):1,launchFocus?s.z*.52+freight.pz*.48:s.z);
 look.lerp(goal,Math.min(1,dt*3.3));camera.position.lerp(goal.addScaledVector(shift,viewZoom),Math.min(1,dt*(1.4+settings.smooth*.019)));camera.lookAt(look);
 plants.forEach(({q,parts,nursery,pad})=>{
  pad.visible=!q.id.startsWith('g2:')||!!s.modules?.g2; if(!pad.visible)return;
  const idx=phaseIndex(s,q);stageReceipts[q.id]=idx;
  for(let k=0;k<8;k++){const o=parts[k];o.visible=idx===k+1;
   if(o.visible&&!reduce){o.rotation.z=Math.sin(now*.002+q.x)*.023;o.rotation.x=Math.cos(now*.0016+q.z)*.018;}}
 });
 const head=player.position.clone().add(new T.Vector3(0,1.69+hop.height,0));
 const tracked=[head,player.position.clone().add(new T.Vector3(0,1.02,0))];
 if(close)tracked.push(new T.Vector3(close.x,.64,close.z));
 campus.update(s,!!s.buildPreview);world.updateMatrixWorld(true);
 barCutaway(camera,bars,tracked,reduce?1:dt);
 const rack=racks.find(r=>r.id===s.canSlot);
 if(rack){carryCan.position.set(rack.x,.66,rack.z);carryCan.rotation.y=.25;}
 else{carryCan.position.copy(suit.grip.localToWorld(gripOffset.clone()));carryCan.rotation.y=yaw;}
 carriedBattery.visible=s.cell;cachedBattery.visible=!s.cell&&!s.pump;

 if(lastNotice!==s.notice){lastNotice=s.notice;$('accessible').textContent=s.notice;}
 interaction.update(selected,camera,renderer,touchDevice);
 renderer.render(world,camera);
}
// Release adapter: called from the game's existing frame loop, not a second RAF.
// Presentation changes only; the simulation stays at the same tick until handoff.
let orbitLanding=null, orbitLast=null;
const orbitEase=(a,b,x)=>{const p=Math.max(0,Math.min(1,(x-a)/(b-a)));return p*p*(3-2*p);};
function orbitPlay(){
 if(orbitLanding||status!=="title")return;
 if(reduce||matchMedia("(prefers-reduced-motion: reduce)").matches){orbitLast={reduced:true,frames:0};resume();return;}
 const root=$("menu-screen"),panel=root.querySelector(".menu-panel");
 const x=s.x,z=s.z;
 const near=insideModule(s)?[5.8,11.8,12.2]:[7.5,15.2,15];
 orbitLanding={t:0,frames:0,root,panel,srcFog:world.fog.far,srcFov:camera.fov,near,x,z};
 root.dataset.dive="active"; root.style.setProperty("--veil","1"); panel.inert=true;
 $("accessible").textContent="Descending to the greenhouse. Press Escape to skip.";
}
function orbitPose(d,p){
 const {root,near,x,z}=d;
 const dive=orbitEase(.22,1,p), tilt=orbitEase(.49,1,p);
 const altitude=near[1]+(94-near[1])*Math.pow(1-dive,2.45);
 const targetY=1+.9*(1-dive);
 camera.position.set(x+near[0]*tilt,targetY+altitude,z+1.2+(near[2]-1.2)*tilt);
 camera.fov=d.srcFov-4*(1-dive);camera.updateProjectionMatrix();
 look.set(x,targetY,z);camera.lookAt(look);
 world.fog.far=d.srcFog+35*(1-dive);
 const zoom=1+7.2*orbitEase(0,.63,p);
 const planetStart=innerWidth/innerHeight<.95?0:-(innerWidth*.185);
 root.style.setProperty("--recenter",planetStart*orbitEase(0,.56,p)+"px");
 root.style.setProperty("--magnify",String(zoom));
 root.style.setProperty("--veil",String(1-orbitEase(.27,.66,p)));
 root.style.setProperty("--shade",String(1-orbitEase(0,.22,p)));
 $("orbit-haze").style.setProperty("--haze",String(.29*orbitEase(.17,.39,p)*(1-orbitEase(.43,.69,p))));
}
function orbitFinish(){
 const d=orbitLanding;if(!d)return;
 orbitPose(d,1);world.fog.far=d.srcFog;camera.fov=d.srcFov;camera.updateProjectionMatrix();
 renderer.render(world,camera);
 orbitLast={frames:d.frames,presentationSeconds:d.t,reduced:false};
 orbitLanding=null; delete d.root.dataset.dive;d.panel.inert=false;
 for(const x of ["--recenter","--magnify","--veil","--shade","--haze"])d.root.style.removeProperty(x);
 $("accessible").textContent="";
 resume();
}
function orbitStep(wall){
 const d=orbitLanding;if(!d)return false;
 d.t+=Math.min(.07,wall);d.frames++;
 const p=Math.min(1,d.t/2.85);
 orbitPose(d,p);renderer.render(world,camera);
 if(p>=1)orbitFinish();
 return true;
}
addEventListener("keydown",e=>{if(orbitLanding&&e.code==="Escape"){e.preventDefault();e.stopImmediatePropagation();orbitFinish();}},true);

$("orbit-disc-start").onclick=()=>{audioOn();orbitPlay()};
$("orbit-disc-start").onclick=()=>{audioOn();orbitPlay()};
function frame(now){const wall=Math.max(0,(now-t0)/1000),dt=Math.min(.08,wall);t0=now;
 if(orbitStep(wall)){requestAnimationFrame(frame);return;}
 if(status==='play'){a+=Math.min(.38,wall);while(a>=.1){a-=.1;const cmd=movement();if(jumpQueued){cmd.jump=true;jumpQueued=false;}if(queued){const target=activePrompt(s,cfg);if(target?.id===queued||queued==='build:cancel'){cmd.use=queued;beep(true);}queued=null;}
 s=game.advance(cmd);if(cmd.use)suit.reach();if(s.tick%8===0||cmd.use||s.launch.mode!==lastShip)kv.write(s);
 if(s.launch.mode!==lastShip){renderer.shadowMap.needsUpdate=true;const result=s.launch.mode;if(result==='away'||result==='returned')playCue(result);lastShip=result;}
 }}
 if(status==='play'){if(resumeFrame){renderer.render(world,camera);resumeFrame=false;}else draw(dt,now);}else if(menuDirty){if(status==='pause'||returnMenu==='pause'&&status!=='title')present.draw();else renderer.render(world,camera);menuDirty=false;}
 requestAnimationFrame(frame);
}
if(new URLSearchParams(location.search).get('test')==='1')window.__gh={read:()=>structuredClone(s),engine:()=>({ticks:game.ticks(),kit:game.engine.kits.some(x=>x.id==='astronaut-greenhouse-cargo-rules')}),ready:true,jump:()=>({sim:game.jump.pose(),visible:hero.position.y+current.y}),movement:()=>movement(),suit:()=>suit.proof(),orbit:()=>orbitLanding?{frames:orbitLanding.frames,time:orbitLanding.t,altitude:camera.position.y}:orbitLast,collision:()=>collisionBoxes(s,cfg),reachable:(x,z,q)=>reachable({...s,x,z},q,cfg),camera:()=>({at:camera.position.toArray(),rotation:camera.quaternion.toArray()}),pauseProof:()=>present.proof(),saveFault:()=>saveFault,stage:()=>status,panels:()=>({count:Number(interaction.bubble.visible),hud:document.querySelectorAll('header,#hud,#tags,#hint,#touch,#modal,#wash').length}),prompt:()=>selected?{id:selected.id,action:selected.action}:null,models:()=>({...stageReceipts}),freight:()=>cargoFrame,carry:()=>s.canSlot,screen(id){if(selected?.id!==id||!interaction.bubble.visible)return null;const p=interaction.bubble.getWorldPosition(new T.Vector3()).project(camera);return {x:(p.x+1)*innerWidth/2,y:(1-p.y)*innerHeight/2};}};
addEventListener('resize',()=>{menuDirty=true;camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
campus.update(s,false);
draw(0,0);
const pauseTap=document.createElement('button');pauseTap.id='pause-touch';pauseTap.setAttribute('aria-label','Pause game');pauseTap.textContent='Ⅱ';pauseTap.onclick=pause;document.body.append(pauseTap);
const jumpTap=document.createElement('button');jumpTap.id='jump-touch';jumpTap.type='button';jumpTap.textContent='Jump';
jumpTap.addEventListener('pointerdown',e=>e.stopPropagation());
jumpTap.onclick=()=>{if(status==='play'&&game.jump.canJump()){jumpQueued=true;worldEl.focus({preventScroll:true});}};
document.body.append(jumpTap);
dialog('title');requestAnimationFrame(frame);

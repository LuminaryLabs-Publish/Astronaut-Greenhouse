import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import {makeRuntime} from './nexus.mjs';
import {nearby,inside,storm,description} from './rules.mjs';
const $=id=>document.getElementById(id);
const asset=path=>globalThis.__GREENHOUSE_FILES?.[path]??path;
const load=async path=>{const r=await fetch(asset(path));if(!r.ok)throw Error('Missing '+path);return r.json();};
const cfg=await load((await load('./game.nexus')).startScene);
const K='astronaut-greenhouse-v1'; const kv={read:()=>{try{return localStorage.getItem(K)}catch{return null}},write:s=>{try{localStorage.setItem(K,JSON.stringify(s))}catch{}}};
const game=makeRuntime(cfg,kv.read());let s=game.state(),status='intro',audio;
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;if(reduce)document.documentElement.dataset.reduce='true';
const world=new T.Scene();world.background=new T.Color(0xb98068);world.fog=new T.Fog(0xb98068,26,90);
const renderer=new T.WebGLRenderer({antialias:true,alpha:false});renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.32;$('world').append(renderer.domElement);
const camera=new T.PerspectiveCamera(42,innerWidth/innerHeight,.1,145);const focus=new T.Vector3(s.x,0,s.z);camera.position.copy(focus).add(new T.Vector3(8.6,16.4,16.2));camera.lookAt(focus);
const ambient=new T.HemisphereLight(0xffedcf,0x583926,2.55);world.add(ambient);
const sun=new T.DirectionalLight(0xffeab9,2.5);sun.position.set(10,19,-7);sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-18,right:18,bottom:-18,top:18,far:58});sun.shadow.mapSize.set(1024,1024);sun.shadow.normalBias=.025;world.add(sun);
const geom=new T.BoxGeometry(),S=new Map(),m=(color,lit=false)=>{const k=color+'/'+lit;if(!S.has(k))S.set(k,lit?new T.MeshBasicMaterial({color}):new T.MeshStandardMaterial({color,roughness:.8}));return S.get(k);};
function mesh(g,c,x,y,z,parent=world,lit=false){const o=new T.Mesh(g,m(c,lit));o.position.set(x,y,z);o.castShadow=!lit;o.receiveShadow=!lit;parent.add(o);return o;}
function box(x,y,z,w,h,d,c,p=world,lit=false){const o=mesh(geom,c,x,y,z,p,lit);o.scale.set(w,h,d);return o;}
const colors={cream:0xe0cfaf,terracotta:0xb4654a,dark:0x273b31,mint:0x83d49f,moss:0x496455,pale:0xc4dfb8,brass:0xf7b875};
box(0,-.57,0,110,.98,96,0xb76a50);
let seed=86;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
for(let i=0;i<110;i++){let x=(rand()-.5)*77,z=(rand()-.5)*70;if(Math.abs(x)<15&&Math.abs(z)<14)continue;let r=mesh(new T.IcosahedronGeometry(.8,0),[0xa35141,0xc47d58,0x81564c][i%3],x,0,z);let a=.4+rand()*3;r.scale.set(a,Math.max(.32,rand()*a),a*.8);r.rotation.y=rand()*Math.PI;}
for(let i=0;i<18;i++){let a=i*Math.PI/9;let d=29+rand()*16;let h=mesh(new T.DodecahedronGeometry(1,0),i%2?0xb6745d:0x895849,Math.sin(a)*d,-.8,Math.cos(a)*d);h.scale.set(8+rand()*5,4+rand()*6,10+rand()*6);h.rotation.y=a;}
box(0,.02,0,10.8,.15,12.5,0x777567);
for (let x=-4.9;x<=5;x+=.95)for (let z=-5.65;z<=5.9;z+=.96){box(x,.107,z,.91,.035,.91,((Math.round(x)+Math.round(z))&1)?0x8d8f73:0x9c9b7b);}
function bar(a,b,c,r=.045){let v=new T.Vector3(a[0],a[1],a[2]),w=new T.Vector3(b[0],b[1],b[2]),mid=v.clone().lerp(w,.5);let o=mesh(new T.CylinderGeometry(r,r,v.distanceTo(w),8),c,mid.x,mid.y,mid.z);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),w.sub(v).normalize());return o;}
const glass=new T.MeshPhongMaterial({color:0xb5d7ad,opacity:.12,transparent:true,side:T.DoubleSide,depthWrite:false});
for(let z=-6;z<=6;z+=2){let pts=[[-5,.12,z],[-5,2.55,z],[-3.2,4.25,z],[0,4.75,z],[3.2,4.25,z],[5,2.55,z],[5,.12,z]];
 for(let j=0;j<pts.length-1;j++){bar(pts[j],pts[j+1],colors.dark,.062);if(z<6&&j!==0&&j<5){const a=pts[j],b=pts[j+1];let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([...a,...b,b[0],b[1],z+2,...a,b[0],b[1],z+2,a[0],a[1],z+2],3));g.computeVertexNormals();const o=new T.Mesh(g,glass);world.add(o);}}
}
for(const x of [-5,-3.2,0,3.2,5]){const y=Math.abs(x)===5?2.55:x===0?4.75:4.25;bar([x,y,-6],[x,y,6],colors.dark);}
for(const x of [-4.55,4.55])for(let z=-4.6;z<5.6;z+=1.14){box(x,.38,z,.67,.64,.82,colors.moss);box(x,.74,z,.76,.09,.88,colors.pale);box(x,.66,z+.43,.27,.13,.019,colors.mint,world,true);}
function track(ax,az,bx,bz){for(let i=0;i<10;i++){const p=(i+.5)/10,x=ax+(bx-ax)*p,z=az+(bz-az)*p;box(x,.013,z,.46,.034,.25,0xe8ac69);}}
track(-3.5,4.8,-9.2,3.9);track(4.7,3.9,8.8,1.1);track(4.7,-4.2,9.2,-5.6);
const loader=new GLTFLoader();
const models={};
await Promise.all(['astronaut','solar-still','planter','sprout'].map(async k=>{const o=await loader.loadAsync(asset('./assets/'+k+'.glb'));models[k]=o.scene;}));
function copy(k,x,y,z,scale=1,parent=world){const o=models[k].clone();o.position.set(x,y,z);o.scale.setScalar(scale);o.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true;}});parent.add(o);return o;}
const player=new T.Group();world.add(player);const hero=copy('astronaut',0,0,0,1.15,player);hero.traverse(o=>{if(o.isMesh)o.castShadow=false;});const shadow=new T.Mesh(new T.CircleGeometry(.58,20),new T.MeshBasicMaterial({color:0x3c3022,transparent:true,opacity:.27,depthWrite:false}));shadow.rotation.x=-Math.PI/2;shadow.position.y=.019;player.add(shadow);
const marks=[];const stations=[];
const stationRing=new T.RingGeometry(.84,1.02,48);
function tag(q){const l=document.createElement('span');l.dataset.id=q.id;l.textContent=q.label;$('tags').append(l);marks.push({q,l});}
for (const q of cfg.stations){
 const qg=new T.Group();world.add(qg);qg.position.set(q.x,0,q.z);
 const ring=mesh(stationRing,0xe5b574,0,.036,0,qg,true);ring.rotation.x=-Math.PI/2;
 if(q.id==='still'){copy('solar-still',0,.055,0,1.38,qg);box(0,.26,-.3,1.15,.49,.84,colors.dark,qg);}
 else if(q.id==='cell'){box(0,.37,0,1.41,.72,1.12,colors.dark,qg);box(0,.8,0,1.48,.18,1.22,colors.brass,qg);box(0,.50,.58,.39,.17,.03,0xffe5aa,qg,true);}
 else if(q.id==='pump'){box(0,.64,0,.71,1.15,.88,colors.moss,qg);mesh(new T.CylinderGeometry(.28,.34,.44,14),0xbbb585,.12,1.40,0,qg);box(0,.98,.47,.39,.13,.024,0xa9ebb1,qg,true);}
 else if(q.id==='climate'){box(0,.51,0,.63,1.05,.61,colors.dark,qg);box(.11,1.02,0,.26,.22,.30,colors.brass,qg);box(0,.81,.32,.32,.22,.025,0xe1d4a7,qg,true);}
 else {box(0,.66,0,1.25,1.32,.79,colors.dark,qg);const dishes=mesh(new T.SphereGeometry(.66,22,12,0,Math.PI*2,0,Math.PI*.48),0xc8bfa7,0,1.46,0,qg);dishes.rotation.z=.45;mesh(new T.SphereGeometry(.12,12,8),0xffd194,0,1.84,0,qg,true);}
 stations.push({q,qg,ring});tag(q);
}
const plants=cfg.plots.map(q=>{
 const pad=new T.Group();world.add(pad);pad.position.set(q.x,.12,q.z);
 copy('planter',0,0,0,1.2,pad);
 const p=copy('sprout',0,.69,0,.4,pad);const c=new T.Color(q.color);
 p.traverse(o=>{if(o.isMesh&&/leaf|flower/i.test(o.name)){o.material=o.material.clone();o.material.color.lerp(c,.52);}});
 const dormant=mesh(new T.IcosahedronGeometry(.15,0),0xab5745,0,.72,0,pad);dormant.scale.set(1.5,.35,1);tag(q);
 return {q,p,dormant};
});
const particles=new Float32Array(3*150);for(let i=0;i<150;i++){particles[i*3]=(rand()-.5)*34;particles[i*3+1]=.2+rand()*3.7;particles[i*3+2]=(rand()-.5)*26;}
const dustGeo=new T.BufferGeometry();dustGeo.setAttribute('position',new T.BufferAttribute(particles,3));const dust=new T.Points(dustGeo,new T.PointsMaterial({color:0xffcc8e,size:.052,transparent:true,opacity:.18}));world.add(dust); 
const keys=new Set(),touch=new Set(),moves={KeyW:'up',ArrowUp:'up',KeyS:'down',ArrowDown:'down',KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right'};let queued=false;
function beep(ok){if(!audio)return; const n=audio.currentTime,g=audio.createGain(),o=audio.createOscillator();o.type='sine';o.frequency.setValueAtTime(ok?411:190,n);o.frequency.exponentialRampToValueAtTime(ok?625:157,n+.12);g.gain.setValueAtTime(.0001,n);g.gain.exponentialRampToValueAtTime(.045,n+.015);g.gain.exponentialRampToValueAtTime(.0001,n+.16);o.connect(g).connect(audio.destination);o.start(n);o.stop(n+.17);}
function dialog(stage){status=stage;keys.clear();touch.clear();queued=false;$('modal').hidden=stage==='play';
 if(stage==='play'){if(!audio&&window.AudioContext)audio=new AudioContext();else if(audio?.state==='suspended')void audio.resume();return;}
 $('newgame').hidden=stage==='intro'&&!s.tick||stage==='win';
 $('start').textContent=stage==='win'?'Play again':s.tick?'Continue rescue':'Begin rescue';
 $('eyebrow').textContent=stage==='win'?'MISSION COMPLETE':stage==='pause'?'MISSION PAUSED':'LUMINARY LABS • MARS 01';
 $('title').textContent=stage==='win'?'Cultures sent!':stage==='pause'?'Take a breath':'Astronaut Greenhouse';
 $('summary').textContent=stage==='win'?('Greenhouse restored in '+Math.floor(s.tick/10)+' seconds'+(s.rescues?' with '+s.rescues+' rescue drops.':'. No rescue drops.')):stage==='pause'?'Progress is saved on this device.':'One last drop brought a plant back to life. Now rescue three seed cultures and send them to the next greenhouse.';
}
function restart(){game.restart();s=game.state();kv.write(s);dialog('play');}
$('start').onclick=()=>s.phase==='won'?restart():dialog('play');$('newgame').onclick=restart;
$('pause').onclick=()=>{if(status==='play'){kv.write(s);dialog('pause');}};
$('interact').onclick=()=>{if(status==='play')queued=true;};
addEventListener('keydown',e=>{if(moves[e.code]||['KeyE','Space','Escape'].includes(e.code)) {
 if(e.target instanceof HTMLButtonElement&&e.code==='Space')return;e.preventDefault();
 if(moves[e.code])keys.add(e.code);
 if(!e.repeat&&status==='play'&&['KeyE','Space'].includes(e.code))queued=true;
 if(!e.repeat&&e.code==='Escape'){if(status==='play')$('pause').click();else if(status==='pause')dialog('play');}
}});
addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',()=>{keys.clear();touch.clear();kv.write(s);});
for(const b of document.querySelectorAll('#touch button')){const name=b.dataset.move;b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);touch.add(name);};b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>touch.delete(name);}
const active=d=>touch.has(d)||[...keys].some(x=>moves[x]===d);
const info=()=>{const vals=Object.values(s.crops);const n=vals.filter(p=>p.phase==='harvested').length;
 if(s.phase==='won')return 'Seed cultures delivered';
 if(n===3&&!s.pump)return 'Restore the irrigation pump';
 if(n===3)return 'Send cultures from the Seed Relay';
 if(s.cell)return 'Connect the battery to the pump';
 if(s.water===0&&!(vals.some(p=>p.phase==='ready'||p.wet>0&&p.phase==='growing')))return s.pump?'Refill at the pump':'Find the solar still';
 if(vals.some(p=>p.phase==='ready'))return 'Harvest glowing plants';
 if(n===2&&s.mode!=='shade')return 'Switch the shade lever';
 if(!s.pump&&vals.some(p=>p.phase==='growing'&&p.wet>0))return 'Recover the battery while plants grow';
 if(n===2)return 'Grow the Starbloom in shade';
 return 'Plant, water, and grow your seeds';
};
const current=new T.Vector3(s.x,.08,s.z), target=new T.Vector3(), goal=new T.Vector3(),look=new T.Vector3(), shift=new T.Vector3(7.5,15.2,15);let t0=performance.now(),a=0,yaw=0,lastNotice='',f=0;
function draw(dt,now){
 const st=storm(s,cfg);world.fog.color.lerp(new T.Color(st?0xca885e:0xb98068),.06);world.background.copy(world.fog.color);dust.material.opacity=st?.58:.16;dust.position.x=(now*.001*(st?1.4:.19))%4-2;
 if(st&&!reduce){$('wash').style.opacity='.5';}else $('wash').style.opacity='0';
 target.set(s.x,.11,s.z);current.lerp(target,Math.min(1,dt*15));player.position.copy(current);
 const dx=+active('right')-active('left'),dz=+active('down')-active('up');const moving=dx||dz;
 if(moving){const nxt=Math.atan2(dx,dz)+Math.PI;const diff=Math.atan2(Math.sin(nxt-yaw),Math.cos(nxt-yaw));yaw+=diff*Math.min(1,dt*13);}
 player.rotation.y=yaw;hero.position.y=moving&&!reduce?Math.sin(now*.015)*.038:0;
 goal.set(s.x,1,s.z);look.lerp(goal,Math.min(1,dt*3.3));camera.position.lerp(goal.add(shift),Math.min(1,dt*2.65));camera.lookAt(look);
 plants.forEach(({q,p,dormant})=>{const v=s.crops[q.id];const grown=v.phase==='ready'||v.phase==='harvested';const k=.23+.73*(v.growth/q.ripe);p.scale.lerp(new T.Vector3(k,k,k),.12);p.visible=v.phase!=='empty'&&v.phase!=='harvested';dormant.visible=v.phase==='empty';if(grown&&!reduce)p.rotation.y=.15*Math.sin(now*.0018+q.x);});
 const close=nearby(s,cfg);
 if(f++%3===0){marks.forEach(({q,l})=>{const v=new T.Vector3(q.x,q.id==='relay'?2.15:cfg.plots.includes(q)?1.69:1.73,q.z).project(camera);l.style.left=(v.x*.5+.5)*innerWidth+'px';l.style.top=(.5-v.y*.5)*innerHeight+'px';l.hidden=v.z<0||v.z>1||v.y>.73;l.classList.toggle('hot',q.id===close?.id);});
 $('air').value=s.air;$('airtext').textContent=Math.ceil(s.air)+'%';$('water').textContent=s.water+' / '+(s.pump?cfg.maxUpgradeCapacity:cfg.waterCapacity);
 $('cultures').textContent=Object.values(s.crops).filter(x=>x.phase==='harvested').length+' / 3';$('climate').textContent=s.mode==='sun'?'☀ SUN MODE':'◐ SHADE MODE';$('weather').textContent=st?(inside(s,cfg)?'DUST STORM • SAFE INSIDE':'DUST STORM • HEAD INSIDE'):(s.tick%cfg.storm.period>=cfg.storm.start-80?'DUST STORM APPROACHING':'CLEAR OUTSIDE');$('goal').textContent=info();
 $('interact').hidden=!close||status!=='play';if(close)$('interact').querySelector('span').textContent=description(s,cfg,close);
 if(lastNotice!==s.notice){lastNotice=s.notice;$('notice').textContent=s.notice;}
 }
 renderer.render(world,camera);
}
function frame(now){const wall=Math.max(0,(now-t0)/1000),dt=Math.min(.08,wall);t0=now;
 if(status==='play'){a+=Math.min(.38,wall);while(a>=.1){a-=.1;const cmd={dx:+active('right')-active('left'),dz:+active('down')-active('up')};if(queued){cmd.use='nearest';queued=false;beep(!!nearby(s,cfg));} s=game.advance(cmd);if(s.tick%10===0||cmd.use)kv.write(s);if(s.phase==='won'){kv.write(s);dialog('win');a=0;break;}}}
 draw(dt,now);requestAnimationFrame(frame);
}
if(new URLSearchParams(location.search).get('test')==='1')window.__gh={read:()=>structuredClone(s),engine:()=>({ticks:game.ticks(),kit:game.engine.kits.some(x=>x.id==='astronaut-greenhouse-rules')}),ready:true};
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
dialog(s.phase==='won'?'win':'intro');requestAnimationFrame(frame);

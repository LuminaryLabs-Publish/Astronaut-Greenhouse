import {suitMotion} from './astronaut-motion.mjs';
import * as T from 'three';
import {cargoContents} from './cargo-view.mjs';
const titles={bean:'Mossbean',pepper:'Sunpepper',bloom:'Starbloom'};
export function makePresentation({renderer,copy,plantAt,freight,controlIcon}){
 const stage=new T.Scene(); stage.background=new T.Color(0x52342a);stage.fog=new T.Fog(0x52342a,11,29);
 stage.add(new T.HemisphereLight(0xffe9cd,0x765a69,2.55));
 const key=new T.DirectionalLight(0xffc38a,3.2);key.position.set(-3,6,5);stage.add(key);
 const rim=new T.DirectionalLight(0x9dd9f4,2.0);rim.position.set(4,4,-4);stage.add(rim);
 const deck=new T.Mesh(new T.CylinderGeometry(4.6,4.72,.12,64),new T.MeshStandardMaterial({color:0x574c40,roughness:.84}));
 deck.position.y=-.085;stage.add(deck);
 for(const [radius,color] of [[3.7,0xb58054],[4.45,0x806b55]]){
  const ring=new T.Mesh(new T.TorusGeometry(radius,.017,6,96),new T.MeshBasicMaterial({color}));ring.rotation.x=-Math.PI/2;ring.position.y=-.021;stage.add(ring);
 }
 const c=new T.PerspectiveCamera(38,1,.05,55);
 const astro=new T.Group();stage.add(astro);astro.position.set(-1.73,0,.58);astro.rotation.y=Math.PI+.35;
 const suit=copy('astronaut',0,0,0,1.34,astro);suitMotion(suit,1.34).frame(0,{groundOffset:0,reduce:true});
 const preview=new T.Group();stage.add(preview);preview.position.set(.82,.05,-.34);preview.rotation.y=.02;
 const cargo=freight.carrier.clone(true);cargo.position.set(0,0,0);cargo.rotation.set(0,0,0);cargo.visible=true;
 preview.add(cargo);
 const slots=[];cargo.traverse(o=>{if(o.userData.cargoKind)slots.push(o);if(o.userData.flightGlow)o.visible=false});
 let facts={slots:[],mode:'dock'};
 function snapshot(s,progress){
  const l=s.launch;const {outgoing,returning}=cargoContents(s,progress);
  for(const o of slots){const {cargoKind,crop,slot}=o.userData;o.visible=cargoKind==='seed'?returning:outgoing&&slot<l.manifest[crop];}
  facts={tick:s.tick,mode:l.mode,slots:slots.filter(o=>o.visible&&o.userData.cargoKind==='plant').map(o=>o.userData.crop),seedSlots:slots.filter(o=>o.visible&&o.userData.cargoKind==='seed').length,manifest:{...l.manifest}};
 }
 function draw(){
  const a=innerWidth/innerHeight; c.aspect=a;c.clearViewOffset();
  const tall=a<.95, middle=a<1.25&&!tall;
  c.fov=tall?43:middle?41:39;c.position.set(tall?.72:1.65,tall?3.85:3.9,tall?15.0:11.7);c.lookAt(tall?-.36:0,2.02,.05);
  c.filmOffset=tall?0:-(middle?5.0:7.0);
  if(tall)c.setViewOffset(innerWidth,innerHeight,0,Math.round(innerHeight*.13),innerWidth,innerHeight);
  c.updateProjectionMatrix();renderer.render(stage,c);
 }
 const iconScene=new T.Scene();iconScene.add(new T.HemisphereLight(0xffebcf,0x6a8380,2.9));const il=new T.DirectionalLight(0xffffff,3);il.position.set(2,4,5);iconScene.add(il);
 const ic=new T.OrthographicCamera(-1,1,1,-1,.01,60);ic.position.set(3,2.5,5);ic.lookAt(0,0,0);
 const iconKeys=new Map();
 function icon(k,object){
  if(!object)return;
  const model=object.clone(true);model.position.set(0,0,0);model.rotation.set(0,0,0);model.visible=true;
  const bounds=new T.Box3().setFromObject(model),size=bounds.getSize(new T.Vector3());if(bounds.isEmpty())return;
  const display=new T.Group();const center=bounds.getCenter(new T.Vector3());display.add(model);model.position.sub(center);
  display.scale.setScalar(1.42/Math.max(size.x,size.y,size.z,.001));iconScene.add(display);
  const [width,height]=renderer.getSize(new T.Vector2()).toArray(), prior=renderer.getPixelRatio();const color=renderer.getClearColor(new T.Color()),alpha=renderer.getClearAlpha();
  renderer.setClearColor(0x24332c,1);renderer.setPixelRatio(1);renderer.setSize(128,128,false);renderer.render(iconScene,ic);
  const c=document.createElement('canvas');c.width=c.height=128;c.getContext('2d').drawImage(renderer.domElement,0,0);iconKeys.set(k,c);
  renderer.setClearColor(color,alpha);renderer.setPixelRatio(prior);renderer.setSize(width,height,false);iconScene.remove(display);return c;
 }
 return {snapshot,draw,icon,iconKeys,proof:()=>facts};
}

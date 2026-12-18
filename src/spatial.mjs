import * as T from 'three';
// The only visible prompt is rendered in 3D and anchored to the selected target.
export function speechBubble(world,icons=new Map()){
 const c=document.createElement('canvas');c.width=640;c.height=300;
 const g=c.getContext('2d'),tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
 const bubble=new T.Mesh(new T.PlaneGeometry(2.8,1.31),new T.MeshBasicMaterial({
  map:tex,transparent:true,alphaTest:.025,depthWrite:false,depthTest:false,toneMapped:false
 }));
 bubble.name='Contextual interaction speech bubble';bubble.renderOrder=30;
 bubble.visible=false;world.add(bubble);
 let before='';
 const round=(x,y,w,h,r)=>{g.beginPath();g.roundRect(x,y,w,h,r);};
 function update(q,camera,renderer,touch){
  bubble.visible=!!q;if(!q)return;
  const pic=icons.get(q.icon);
  const fontKey=[q.label,q.action,q.detail,q.key,touch,!!pic].join('|');
  if(before!==fontKey){
   before=fontKey;g.clearRect(0,0,640,300);
   g.fillStyle='rgba(35,38,30,.26)';round(24,26,592,226,57);g.fill();
   g.fillStyle='#fff4d9';g.strokeStyle='#382f25';g.lineWidth=7;
   g.beginPath();g.moveTo(275,222);g.lineTo(347,222);g.lineTo(316,279);g.closePath();g.fill();g.stroke();
   round(21,15,598,226,55);g.fill();g.stroke();
   g.textAlign='center';g.textBaseline='middle';g.fillStyle='#302a21';g.font='700 48px system-ui';g.fillText(q.label,320,67,540);
   if(pic){g.save();round(39,102,87,87,16);g.clip();g.drawImage(pic,39,102,87,87);g.restore();}
   g.fillStyle='#285143';round(pic?142:102,108,pic?442:436,79,32);g.fill();
   g.fillStyle='#fff6df';g.font='700 42px system-ui';g.fillText((touch?'':q.key+'  ·  ')+q.action,pic?363:320,148,399);
   if(q.detail){g.fillStyle='#46392d';g.font='600 28px system-ui';g.fillText(q.detail,320,214,545);}
   tex.needsUpdate=true;
  }
  bubble.position.set(q.x,q.y+.58,q.z);
  bubble.quaternion.copy(camera.quaternion);
  const box=renderer.domElement.getBoundingClientRect(),d=bubble.position.distanceTo(camera.position);
  const unit=2*d*Math.tan(T.MathUtils.degToRad(camera.fov*.5))/Math.max(box.height,1);
  bubble.scale.setScalar(unit*Math.min(190,Math.max(146,box.width*.42))/2.8);
  // Keep the tail attached as the plate grows/shrinks for different viewports.
  bubble.position.add(new T.Vector3(0,.56*bubble.scale.x,0).applyQuaternion(camera.quaternion));
  bubble.position.y-=.58;
  bubble.updateMatrixWorld();
 }
 return {bubble,update};
}
export function barCutaway(camera,bars,points,dt){
 const ray=new T.Raycaster();
 const chosen=new Set();
 const visible=o=>{for(let v=o;v;v=v.parent)if(!v.visible)return false;return true};
 const occluders=bars.filter(visible);
 for(const p of points){
  const v=p.clone().sub(camera.position);const d=v.length();if(d<.3)continue;
  ray.set(camera.position,v.normalize());ray.far=d-.22;
  for(const h of ray.intersectObjects(occluders,false))chosen.add(h.object);
 }
 for(const o of bars){const wanted=chosen.has(o)?(o.userData.cutOpacity??.18):(o.userData.normalOpacity??1);
 o.material.opacity=T.MathUtils.lerp(o.material.opacity,wanted,Math.min(1,dt*(wanted<1?16:5)));
 o.material.depthWrite=o.material.opacity>.92&&(o.userData.normalOpacity??1)>.92;}
}

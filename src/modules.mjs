import * as T from 'three';
import {G1,G2,PAD,REFILL,CLIMATE,walls,collisionBoxes,allPlots,trayV} from './layout.mjs';
export function buildGreenhouses({world,box,colors,cfg}){
 const shells=[],ghost=new T.Group();world.add(ghost);
 const build=(d,parent=world,preview=false)=>{
  const root=new T.Group();parent.add(root);
  const paint=(x,y,z,w,h,zSize,c,fade=false,lit=false)=>{
   const o=box(x,y,z,w,h,zSize,c,root,lit);
   if(preview||fade){
    o.material=o.material.clone();o.material.transparent=true;o.material.opacity=preview?.25:1;
    if(preview){o.material.depthWrite=false;o.castShadow=false;o.receiveShadow=false;}
    else shells.push(o);
   }
   return o;
  };
  const truss=(ax,ay,az,bx,by,bz,col,r=.1,fade=true)=>{
   const a=new T.Vector3(ax,ay,az),b=new T.Vector3(bx,by,bz),p=a.clone().lerp(b,.5),v=b.sub(a);
   const o=paint(p.x,p.y,p.z,r,v.length(),r,col,fade);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return o;
  };
  const x=d.x,z=d.z,g=d.hx,l=d.hz,bottom=.94,eave=2.72,peak=d.id==='g1'?4.78:3.82;
  const slate=preview?0x78d6ac:0x57736a,lime=preview?0x93f2cc:0x94d5ad,stone=preview?0x76c79e:0x85816c;
  paint(x,.022,z,g*2+.42,.15,l*2+.27,stone);
  if(!preview){
   const geom=new T.BoxGeometry(.90,.036,.90);
   const mat=new T.MeshStandardMaterial({color:0xffffff,roughness:.87});
   const nx=Math.floor((g*2)/.94),nz=Math.floor((l*2)/.94);
   const tiles=new T.InstancedMesh(geom,mat,nx*nz);
   const o=new T.Object3D();let n=0;
   for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
    o.position.set(x+(i-(nx-1)/2)*.94,.105,z+(j-(nz-1)/2)*.94);o.updateMatrix();tiles.setMatrixAt(n,o.matrix);tiles.setColorAt(n++,new T.Color((i+j)%2?0x8b8e75:0x9c9d80));
   }
   tiles.receiveShadow=true;root.add(tiles);
  }
  for(const q of walls(d)){
   const across=q.hx>q.hz, wx=q.hx*2,wz=q.hz*2;
   paint(q.x,.51,q.z,wx,.85,wz,slate,true);
   paint(q.x,bottom,q.z,wx+.035,.094,wz+.035,lime,true);
   const pane=paint(q.x,(bottom+eave)/2,q.z,Math.max(.06,wx-.035),(eave-bottom)-.05,Math.max(.06,wz-.035),0xa6cbad,true);
   pane.userData.normalOpacity=preview?.22:.18;pane.userData.cutOpacity=.025;pane.material.opacity=pane.userData.normalOpacity;pane.material.depthWrite=false;pane.castShadow=false;
   paint(q.x,eave,q.z,wx+.085,.10,wz+.085,slate,true);
   const count=Math.max(1,Math.ceil((across?wx:wz)/2.1));
   for(let j=0;j<=count;j++){const k=j/count*2-1;paint(q.x+(across?k*q.hx:0),1.47,q.z+(across?0:k*q.hz),.112,2.65,.112,slate,true);}
  }
  for(const [side,doors] of Object.entries(d.doors))for(const pos of doors){
   const vertical=side==='west'||side==='east', edge=vertical?x+(side==='west'?-g:g):z+(side==='north'?-l:l);
   const X=vertical?edge:pos,Z=vertical?pos:edge;
   for(const k of [-1,1]){
    paint(X+(vertical?0:k*.98),1.25,Z+(vertical?k*.98:0),.17,2.44,.17,stone,true);
    paint(X+(vertical?0:k*.99),1.49,Z+(vertical?k*.99:0),.183,.75,.183,lime,true,true);
   }
   paint(X,2.52,Z,vertical?.27:1.97,.21,vertical?1.97:.27,slate,true);
   paint(X,.096,Z,vertical?.59:1.87,.048,vertical?1.87:.59,stone);
  }
  const sections=Math.ceil((l*2)/2.3);
  for(let i=0;i<=sections;i++){
   const at=z-l+i*(l*2)/sections;
   truss(x-g,eave,at,x,peak,at,slate,.115);
   truss(x+g,eave,at,x,peak,at,slate,.115);
   if(i===sections)break;
   const next=z-l+(i+1)*(l*2)/sections;
   for(const k of [-1,1]){
    const o=paint(x+k*g/2,(eave+peak)/2,(at+next)/2,Math.hypot(g,peak-eave),.062,next-at,0xb8dcb0,true);
    o.rotation.z=-k*Math.atan2(peak-eave,g);
    o.userData.normalOpacity=preview?.22:.19;o.userData.cutOpacity=.025;o.material.opacity=o.userData.normalOpacity;o.material.depthWrite=false;o.castShadow=false;
   }
  }
  truss(x,peak,z-l,x,peak,z+l,slate,.12);
  // Close north/south gables all the way to the ridge, without filling door apertures below the eave.
  for(const side of [-1,1]){
   const zz=z+side*l, verts=[x-g,eave,zz,x+g,eave,zz,x,peak,zz];
   const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(verts,3));geom.computeVertexNormals();
   const alpha=preview?.22:.22;
   const mat=new T.MeshStandardMaterial({color:0x99c3a5,roughness:.6,side:T.DoubleSide,opacity:alpha,transparent:true,depthWrite:false});
   const window=new T.Mesh(geom,mat);window.userData.normalOpacity=alpha;window.userData.cutOpacity=.025;root.add(window);
   if(!preview)shells.push(window);
   truss(x-g,eave,zz,x+g,eave,zz,slate,.11);
   truss(x,eave,zz,x,peak,zz,slate,.082);
  }
  if(d.id==='g2'&&!preview){
   paint(REFILL.x,.47,REFILL.z,.67,.84,.71,slate);
   paint(REFILL.x,.89,REFILL.z,.60,.16,.65,lime);
   paint(CLIMATE.x,.47,CLIMATE.z,.55,.89,.60,slate);
   paint(CLIMATE.x+.07,1.01,CLIMATE.z,.29,.19,.30,0xd9a372);
   paint(x-g+.17,.21,z+.72,.16,.15,l*1.29,0x75ad97);
   for(const q of allPlots(cfg).filter(x=>x.module==='g2')){
    const v=trayV(q);
    paint(v.x,.29,v.z,.35,.44,.36,0x536864);
    paint(v.x,.535,v.z,.39,.08,.39,0xe2bd88);
    paint(v.x,.42,v.z+.19,.108,.058,.025,0xaed086,false,true);
   }
  }
  return root;
 };
 build(G1);const second=build(G2);build(G2,ghost,true);ghost.visible=false;second.visible=false;
 ghost.traverse(o=>{o.userData.preview=true;});
 const markers=new T.Group();world.add(markers);
 // A visibly roofed, collider-free console refuge protects the player while pricing the module.
 const canopy=new T.Group();world.add(canopy);
 for(const dx of [-1.92,1.92])box(PAD.x+dx,1.31,PAD.z+.68,.10,2.60,.10,0x52746c,canopy);
 box(PAD.x,2.61,PAD.z+.43,3.92,.13,2.98,0x52746c,canopy).material= new T.MeshStandardMaterial({color:0x88b8a7,roughness:.65,opacity:.37,transparent:true,depthWrite:false});
 box(PAD.x,2.51,PAD.z+1.83,3.87,.06,.08,0xabe5bd,canopy,true);

 for(const x of [-1.4,-.7,0,.7,1.4])box(PAD.x+x,.016,PAD.z,.45,.035,.19,0x7ac9b0,markers,true);
 const pole=box(PAD.x-1.49,.54,PAD.z-.10,.11,1.07,.11,colors.dark,markers);
 box(PAD.x-1.38,1.12,PAD.z-.10,.61,.21,.15,colors.brass,markers,true);
 const canvas=Object.assign(document.createElement('canvas'),{width:360,height:94});
 const ctx=canvas.getContext('2d');ctx.fillStyle='#29362b';ctx.fillRect(0,0,360,94);ctx.strokeStyle='#b2d4a5';ctx.lineWidth=6;ctx.strokeRect(8,8,344,78);ctx.fillStyle='#eaf0cc';ctx.font='700 29px system-ui';ctx.textAlign='center';ctx.fillText('GREENHOUSE 02',180,58);
 const signMap=new T.CanvasTexture(canvas);signMap.colorSpace=T.SRGBColorSpace;
 const sign=new T.Mesh(new T.PlaneGeometry(1.30,.31),new T.MeshBasicMaterial({map:signMap,transparent:false}));sign.position.set(G2.x,2.65,G2.z+G2.hz+.145);second.add(sign);
 function update(s,preview=s.buildPreview===true){
  second.visible=s.modules?.g2===true;markers.visible=!second.visible;ghost.visible=!second.visible&&preview;
 }
 return {shells:shells.filter(o=>!o.userData.preview),update,obstacles:s=>collisionBoxes(s,cfg),second,ghost,markers};
}

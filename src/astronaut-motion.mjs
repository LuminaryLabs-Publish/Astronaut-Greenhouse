// Suit pivots are authored in Blender; the runtime drives them without altering simulation.
const TAU=Math.PI*2, clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), mix=(a,b,t)=>a+(b-a)*t;
const smooth=p=>p*p*(3-2*p);
export const jointLengths=[.347,.326];
export function ankleTarget(cycle,blend){
 const stance=.60, t=cycle<stance?cycle/stance:(cycle-stance)/(1-stance);
 const reach=.235*blend;
 if(cycle<stance)return {forward:mix(reach,-reach,t),lift:0,roll:0,swing:false};
 return {forward:mix(-reach,reach,smooth(t)),lift:Math.sin(Math.PI*t)*.145*blend,roll:Math.sin(TAU*t)*.12*blend,swing:true};
}
export function solveLeg(forward,down){
 const [a,b]=jointLengths;
 const r=clamp(Math.hypot(forward,down),.075,a+b-.0002);
 const aim=Math.atan2(forward,down);
 const hip=aim+Math.acos(clamp((a*a+r*r-b*b)/(2*a*r),-1,1));
 const knee=-Math.acos(clamp((r*r-a*a-b*b)/(2*a*b),-1,1));
 return {hip,knee,ankle:-(hip+knee),achievedDown:Math.cos(hip)*a+Math.cos(hip+knee)*b};
}
export function swingEasing(t){return t<.42?smooth(t/.42):1-smooth((t-.42)/.58);}
export function suitMotion(model,worldScale=1.15){
 const needed=['Torso','Helmet',...['L','R'].flatMap(k=>['Shoulder_','Elbow_','Wrist_','Hip_','Knee_','Ankle_'].map(n=>n+k))];
 const bones=Object.fromEntries(needed.map(n=>[n,model.getObjectByName(n)]));
 for(const n of needed)if(!bones[n])throw Error('Suit rig missing '+n);
 for(const k of ['L','R']){
  for(const [a,b] of [['Shoulder_','Elbow_'],['Elbow_','Wrist_'],['Hip_','Knee_'],['Knee_','Ankle_']])
   if(bones[b+k].parent!==bones[a+k])throw Error('Detached suit pivot '+b+k);
 }
 const status=model.getObjectByName('Suit_status_light')??model.getObjectByName('Suit status light');
 if(status?.material)status.material=status.material.clone();
 let time=0,phase=0,blend=0,reach=1,twist=0,last=null;
 function frame(dt,{speed=0,groundOffset=.11,turn=0,holding=false,reduce=false,air=100,hop={airborne:false,height:0,progress:0}}={}){
  dt=clamp(dt,0,.08);
  if(!reduce)time+=dt;
  const target=reduce||hop.airborne?0:clamp(speed/2.8,0,1);
  blend+=(target-blend)*(1-Math.exp(-dt*14));
  const strength=reduce||hop.airborne?0:blend;
  if(strength>.015)phase=(phase+dt*mix(.61,2.34,clamp(speed/4.4,0,1)))%1;
  if(dt&&reach<1)reach=Math.min(1,reach+dt/.59);
  const act=reduce?0:swingEasing(reach);
  twist+=(turn-twist)*(1-Math.exp(-dt*15));
  const breathe=reduce?0:Math.sin(time*2.13)*.004;
  const lower=.059*strength+.011*strength*Math.cos(phase*TAU*2);
  model.position.y=-groundOffset-lower*worldScale;
  bones.Torso.position.y=.79+breathe;
  bones.Torso.rotation.y=strength*Math.sin(phase*TAU)*.087;
  bones.Torso.rotation.x=-strength*.075-act*.09;
  bones.Torso.rotation.z=strength*Math.cos(phase*TAU)*.029;
  bones.Helmet.rotation.y=reduce?0:Math.sin(time*.81)*.052+clamp(twist*.095,-.15,.15);
  bones.Helmet.rotation.x=reduce?0:.023*Math.sin(time*1.04)+act*.12;
  const proof=[];
  for(const [i,k] of ['L','R'].entries()){
   const side=i?1:-1,t=(phase+i*.5)%1,q=ankleTarget(t,strength);
   const state=solveLeg(q.forward,.754-lower-.083-q.lift);
   const hip=bones['Hip_'+k],knee=bones['Knee_'+k],ankle=bones['Ankle_'+k];
   const tuck=!reduce&&hop.airborne?Math.sin(Math.PI*hop.progress)*(.87-i*.13):0;
   hip.rotation.x=state.hip+.55*tuck;knee.rotation.x=state.knee-tuck;ankle.rotation.x=state.ankle+q.roll+.22*tuck;
   const shoulder=bones['Shoulder_'+k],elbow=bones['Elbow_'+k],wrist=bones['Wrist_'+k];
   shoulder.rotation.z=side*.135+side*.035*strength;
   const armSwing=-q.forward*1.85;
   shoulder.rotation.x=i?armSwing+act*1.02:holding?.38+armSwing*.22:armSwing-act*.18;
   elbow.rotation.x=i?.16+.29*strength+act*.45:holding?.94:.12+.30*strength;
   wrist.rotation.y=side*.12;wrist.rotation.x=i?-act*.17:holding?-.32:0;
   proof.push({side:k,...q,knee:state.knee,sole:(.754-lower-state.achievedDown-.083)*worldScale});
  }
  if(status?.material){
   status.material.color.setHex(air<30?0xfaa15f:0x98e5c6);
   status.material.emissive?.setHex(air<30?0x482009:0x164c3d);
  }
  last={speed,strength,reach:act,phase,holding,reduce,feet:proof};
 }
 return {frame,reach(){reach=0},grip:bones.Wrist_L,proof:()=>last};
}

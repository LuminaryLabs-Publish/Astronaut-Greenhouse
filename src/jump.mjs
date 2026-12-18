// A short Mars hop. Wall and prop blocking stay on the established ground plane.
export const JUMP_SECONDS=.7, JUMP_APEX=.4;
export const GROUND={height:0,progress:0,airborne:false};
export function sampleArc(time){
 if(time<0||time>=JUMP_SECONDS)return GROUND;
 const p=time/JUMP_SECONDS;
 return {height:4*JUMP_APEX*p*(1-p),progress:p,airborne:true};
}
export function createJump(){
 let now=-1,previous=-1;
 return {
  advance(pressed,dt){
   previous=now;
   if(now<0&&pressed)previous=now=0;
   if(now>=0)now=Math.min(JUMP_SECONDS,now+dt);
   if(previous>=JUMP_SECONDS&&now>=JUMP_SECONDS)previous=now=-1;
  },
  // Accept a new press once fully landed, even if it arrives on the next fixed tick.
  canJump:()=>now<0||now>=JUMP_SECONDS,
  reset(){previous=now=-1;},
  pose(alpha=1){
   if(previous<0||now<0)return GROUND;
   return sampleArc(previous+(now-previous)*Math.min(1,Math.max(0,alpha)));
  }
 };
}

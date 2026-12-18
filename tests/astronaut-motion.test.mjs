import {test} from 'node:test';import A from 'node:assert/strict';
import {solveLeg,ankleTarget,jointLengths,swingEasing} from '../src/astronaut-motion.mjs';
test('Planted boots solve to the ground while their articulated knees bend forward',()=>{
const [a,b]=jointLengths;
for(let i=0;i<201;i++)for(const s of [0,.25,.5,.75,1]){
const t=i/201,q=ankleTarget(t,s),lower=(.059+.011*Math.cos(t*Math.PI*4))*s,d=.754-lower-.083-q.lift;
const p=solveLeg(q.forward,d),actual=Math.sin(p.hip)*a+Math.sin(p.hip+p.knee)*b;
A.ok(p.knee<=0&&[p.hip,p.knee,p.ankle].every(Number.isFinite));
A.ok(Math.abs(p.achievedDown-d)<.003);
A.ok(Math.abs(actual-q.forward)<.003);
if(!q.swing)A.equal(q.lift,0);
}
});
test('Swing crosses into stance continuously and reach returns to idle',()=>{
const a=ankleTarget(.6-1e-5,1),b=ankleTarget(.6,1);A.ok(Math.abs(a.forward-b.forward)<.001);
A.equal(swingEasing(0),0);A.equal(swingEasing(.42),1);A.equal(swingEasing(1),0);
});

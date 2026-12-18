import {test} from 'node:test';import assert from 'node:assert/strict';
import {cameraMotion} from '../src/camera-movement.mjs';
const eps=1e-9;
test('At four yaw angles Right moves right across the screen, Left reverses, and Up follows camera-forward',()=>{
 for(const [fx,fz] of [[0,-1],[1,0],[0,1],[-.45,-.89]]){
  const l=Math.hypot(fx,fz);
  const r=cameraMotion(1,0,fx,fz),rev=cameraMotion(-1,0,fx,fz),f=cameraMotion(0,1,fx,fz);
  assert.ok(Math.abs(r.dx*fx+r.dz*fz)<eps);
  assert.ok(Math.abs(r.dx+rev.dx)<eps&&Math.abs(r.dz+rev.dz)<eps);
  assert.ok(Math.abs(r.dx+fz/l)<eps&&Math.abs(r.dz-fx/l)<eps);
  assert.ok(Math.abs(f.dx-fx/l)<eps&&Math.abs(f.dz-fz/l)<eps);
 }
});
test('Diagonal keyboard is normalized and touch preserves arbitrary swipe angles',()=>{
 for(const [right,forward] of [[1,1],[.8,.6],[-1,0],[0,0]]){
  const r=cameraMotion(right,forward,-.46,-.83);
  assert.ok(Math.abs(Math.hypot(r.dx,r.dz)-Math.min(1,Math.hypot(right,forward)))<eps);
 }
 assert.deepEqual(cameraMotion(1,0,0,0),{dx:1,dz:0});
});

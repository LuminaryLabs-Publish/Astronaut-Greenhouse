import {test} from 'node:test';import A from 'node:assert/strict';
import {JUMP_APEX,JUMP_SECONDS,sampleArc,createJump} from '../src/jump.mjs';
test('Hop takes off, reaches 40 centimetres, and lands after 0.7 seconds',()=>{
 A.ok(sampleArc(.1).height>0);A.equal(sampleArc(JUMP_SECONDS/2).height,JUMP_APEX);A.equal(sampleArc(JUMP_SECONDS).height,0);
 const j=createJump();j.advance(true,.1);A.ok(j.pose(.5).height>0);A.equal(j.canJump(),false);
 for(let i=0;i<8;i++)j.advance(false,.1);
 A.equal(j.pose().height,0);A.equal(j.canJump(),true);
});
test('Airborne input cannot restart the arc; resetting on reload or rescue grounds the astronaut',()=>{
 const j=createJump();j.advance(true,.1);const initial=j.pose().progress;
 j.advance(true,.1);A.ok(j.pose().progress>initial);
 j.reset();A.equal(j.pose().airborne,false);A.equal(j.canJump(),true);
});

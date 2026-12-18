import {createJump} from './jump.mjs';
import {createEngine,defineRuntimeKit} from 'nexusengine';
import {newGreenhouse as initialize,loadGreenhouse as restore,cargoTurn as turn} from './economy.mjs';
export function makeRuntime(config,loaded){
 let state=restore(loaded,config)??initialize(config),input={},ticks=0;const jump=createJump();
 let kit=defineRuntimeKit({id:'astronaut-greenhouse-cargo-rules',systems:[{phase:'simulate',name:'advanceGreenhouse',system(){const rescues=state.rescues;turn(state,config,input);if(state.rescues!==rescues)jump.reset();else{if(input.jump&&jump.canJump())jump.reset();jump.advance(!!input.jump,1/config.tickHz);}ticks++;input={};}}]});
 const engine=createEngine({kits:[kit],tick:{maxDelta:1/config.tickHz}});
 return {engine,jump, state:()=>state, advance(cmd={}){input=cmd;engine.tick(1/config.tickHz);return state;},restart(){state=initialize(config);jump.reset();input={};},ticks:()=>ticks};
}

import {createEngine,defineRuntimeKit} from 'nexusengine';
import {initialize,restore,turn} from './rules.mjs';
export function makeRuntime(config,loaded){
 let state=restore(loaded,config)??initialize(config),input={},ticks=0;
 let kit=defineRuntimeKit({id:'astronaut-greenhouse-rules',systems:[{phase:'simulate',name:'advanceGreenhouse',system(){turn(state,config,input);ticks++; input={};}}]});
 const engine=createEngine({kits:[kit],tick:{maxDelta:1/config.tickHz}});
 return {engine, state:()=>state, advance(cmd={}){input=cmd;engine.tick(1/config.tickHz);return state;},restart(){state=initialize(config); input={};},ticks:()=>ticks};
}

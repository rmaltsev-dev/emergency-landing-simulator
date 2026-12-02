import {flightData,numericCSV,missionEvents,drawGraph,GRAPH_GROUPS} from "./mission-instruments.mjs";
import {simulate} from "./mission-engine.mjs";
import {WORLDS} from "./mission-worlds.mjs";
const verifyInstrument=(ok,msg)=>{if(!ok)throw Error(msg)};
const r=simulate({packageId:"A",g:1.62,burns:[{start:2,duration:2,throttle:.5,angle:90}]});
const rows=flightData(r),first=rows[0],last=rows.at(-1);
verifyInstrument(first.kineticJ===8360000,"initial KE");
verifyInstrument(first.potentialJ===4180*1.62*2000,"initial PE");
verifyInstrument(last.altitudeM===0&&last.potentialJ===0,"ground PE");
verifyInstrument(rows.every((p,i)=>!i||p.timeS>=rows[i-1].timeS),"ordered samples");
verifyInstrument(numericCSV([{v:-60,phase:"approach"}]).includes("\r\n-60,"),"signed numeric CSV");
verifyInstrument(missionEvents(r).some(e=>e.type==="burn command started")&&missionEvents(r).some(e=>e.type==="touchdown"),"events");
verifyInstrument(flightData({}).length===0,"no history");
const e=simulate({packageId:"E",g:WORLDS.find(w=>w.name==="Moon").g,burns:[{start:19.900526723756624,duration:10.2002708239081,angle:100.4215844559717,throttle:1}],craneAt:15});
verifyInstrument(flightData(e).some(p=>p.phase==="departure"&&p.thrustN===50000&&p.kineticJ===null),"separated stage telemetry");
const mock={width:760,height:310,getContext:()=>new Proxy({}, {get:(o,k)=>o[k]??(()=>{})})};
for(const key of Object.keys(GRAPH_GROUPS)){drawGraph(mock,rows,key,missionEvents(r));drawGraph(mock,[],key)}
console.log({instrumentChecks:8,chartGroups:Object.keys(GRAPH_GROUPS).length,samples:rows.length,events:missionEvents(r).length});

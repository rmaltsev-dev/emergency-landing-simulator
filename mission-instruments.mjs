import {localAtmosphere} from "./mission-atmospheres.mjs";
export const GRAPH_GROUPS={
 altitude:{unit:"m",series:[["altitudeM","Altitude"]]},
 velocity:{unit:"m/s",series:[["verticalMps","Vertical"],["horizontalMps","Horizontal"]]},
 crew:{unit:"g",series:[["crewG","Sampled crew support"],["targetG","Design target"],["limitG","Classroom limit"]]},
 fuel:{unit:"kg",series:[["fuelKg","Fuel remaining"]]},
 thrust:{unit:"N",series:[["thrustN","Engine thrust"],["dragN","Drag magnitude"],["tensionN","Tether tension"]]},
 energy:{unit:"J",series:[["kineticJ","Kinetic"],["potentialJ","Potential"],["mechanicalJ","Total mechanical"]]},
 pressure:{unit:"Pa",series:[["staticPa","Static pressure"]]},
 dynamic:{unit:"Pa",series:[["dynamicPa","Dynamic pressure"]]}
};
const n=v=>Number.isFinite(v)?v:null;
export function flightData(r){
 if(!r.history)return [];
 return r.history.map(p=>{
 const separated=p.phase==="lowering"||p.phase==="departure";
 const mass=separated?null:r.initialMass-800+p.fuel;
 const air=localAtmosphere(r.atmosphere,r.g,p.y,p.vx,p.vy);
 const kineticJ=mass===null?null:.5*mass*(p.vx**2+p.vy**2),potentialJ=mass===null?null:mass*r.g*p.y;
 return {timeS:p.t,phase:p.phase??"approach",altitudeM:p.y,horizontalPositionM:p.x,verticalMps:p.vy,horizontalMps:p.vx,massKg:mass,fuelKg:p.fuel,thrustN:n(p.thrust),dragN:n(p.dragN),tensionN:n(p.tension),crewG:n(p.crewG),targetG:4,limitG:8,kineticJ,potentialJ,mechanicalJ:mass===null?null:kineticJ+potentialJ,staticPa:n(air.pressurePa),dynamicPa:separated?null:n(air.dynamicPressure),densityKgM3:n(air.density)};
 });
}
export function missionEvents(r){return [...(r.events??[])].sort((a,b)=>a.t-b.t)}
export function crewTimeline(r){
 const history=r.history??[];if(!history.length)return [];
 const end=history.at(-1).t,events=[{t:0,type:"Mission start"}];let burn=0,open=false;
 for(const e of missionEvents(r)){
 if(e.t<0||e.t>end+1e-8)continue;
 let label=e.type;
 if(e.type==="burn command started"){burn++;open=true;label="Burn "+burn+" command start";}
 if(e.type==="burn command ended"){open=false;label="Burn "+burn+" command end";}
 if(e.type==="fuel exhausted"){label="Fuel exhausted — thrust stops";open=false;}
 if(e.type==="touchdown")label="Touchdown";
 events.push({t:e.t,type:label});
 }
 if(open)events.push({t:end,type:"Burn "+burn+" command interrupted by mission end"});
 events.push({t:end,type:"Mission end"});
 const grouped=[];for(const e of events.sort((a,b)=>a.t-b.t)){const last=grouped.at(-1);if(last&&Math.abs(last.t-e.t)<1e-7)last.labels.push(e.type);else grouped.push({t:e.t,labels:[e.type]});}
 return grouped.map((e,i)=>({...e,tag:String(i+1)}));
}
export function numericCSV(rows){if(!rows.length)return "";const keys=Object.keys(rows[0]);const cell=v=>typeof v==="number"?(Number.isFinite(v)?String(v):""):'"'+String(v??"").replace(/^[=+@-]/,"'$&").replace(/"/g,'""')+'"';return [keys.join(","),...rows.map(r=>keys.map(k=>cell(r[k])).join(","))].join("\r\n")}
export function drawGraph(canvas,rows,key,events=[]){
 const ctx=canvas.getContext("2d"),W=canvas.width,H=canvas.height,group=GRAPH_GROUPS[key],L=88,R=W-22,T=events.some(e=>e.tag)?54:25,B=H-45;
 ctx.clearRect(0,0,W,H);ctx.fillStyle="#081925";ctx.fillRect(0,0,W,H);ctx.font="13px system-ui";ctx.fillStyle="#b4c8d4";
 if(!rows.length){ctx.fillText("No flight history for this trial.",20,35);return}
 const vals=rows.flatMap(r=>group.series.map(([k])=>r[k]).filter(Number.isFinite));
 if(!vals.length){ctx.fillText("Quantity not evaluated.",20,35);return}
 let lo=Math.min(0,...vals),hi=Math.max(0,...vals);if(hi===lo)hi=lo+1;
 const end=Math.max(1,rows.at(-1).timeS),X=t=>L+(R-L)*t/end,Y=v=>B-(B-T)*(v-lo)/(hi-lo);
 const fmt=v=>Math.abs(v)>=10000?v.toExponential(1):Number(v.toPrecision(3)).toString();
 for(let i=0;i<=4;i++){const y=T+(B-T)*i/4,v=hi-(hi-lo)*i/4;ctx.strokeStyle="#365363";ctx.beginPath();ctx.moveTo(L,y);ctx.lineTo(R,y);ctx.stroke();ctx.fillStyle="#b4c8d4";ctx.textAlign="right";ctx.fillText(fmt(v),L-8,y+4);const x=L+(R-L)*i/4;ctx.textAlign="center";ctx.fillText(fmt(end*i/4),x,B+19)}
 ctx.textAlign="left";ctx.fillText(group.unit,8,15);ctx.textAlign="center";ctx.fillText("Time (s)",(L+R)/2,H-7);
 ctx.setLineDash([3,5]);ctx.strokeStyle="#70838d";for(const e of events){if(!Number.isFinite(e.t)||e.t>end)continue;ctx.beginPath();ctx.moveTo(X(e.t),T);ctx.lineTo(X(e.t),B);ctx.stroke()}ctx.setLineDash([]);
 const colors=["#50e0ca","#ffc26b","#ff8f77"];
 group.series.forEach(([k],i)=>{ctx.strokeStyle=colors[i];ctx.lineWidth=2;ctx.setLineDash(k==="targetG"||k==="limitG"?[6,4]:[]);ctx.beginPath();let pen=false;for(const r of rows){if(!Number.isFinite(r[k])){pen=false;continue}const x=X(r.timeS),y=Y(r[k]);if(pen)ctx.lineTo(x,y);else ctx.moveTo(x,y);pen=true}ctx.stroke()});ctx.setLineDash([]);
 if(events.some(e=>e.tag)){
  const lanes=[-Infinity,-Infinity,-Infinity];ctx.font="bold 11px system-ui";ctx.textAlign="center";
  for(const e of events){if(!e.tag||!Number.isFinite(e.t))continue;const x=X(e.t),w=18+6*Math.max(0,e.tag.length-1);let lane=lanes.findIndex(last=>x-last>w+4);if(lane<0)lane=lanes.indexOf(Math.min(...lanes));const tx=Math.max(L+w/2,Math.min(R-w/2,x)),ty=5+lane*15;lanes[lane]=tx;ctx.strokeStyle="#9db3bf";ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(tx,ty+14);ctx.lineTo(x,T);ctx.stroke();ctx.fillStyle="#365363";ctx.fillRect(tx-w/2,ty,w,14);ctx.fillStyle="#f1f5f9";ctx.fillText(e.tag,tx,ty+11);}
 }
}

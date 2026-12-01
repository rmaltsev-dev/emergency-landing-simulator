import {EARTH,WORLDS} from "./mission-worlds.mjs";
import {ENVIRONMENT_EVIDENCE,referenceProfile,researchScenario,missionFeasibility,localAtmosphere} from "./mission-atmospheres.mjs";
import {simulate,PACKAGES} from "./mission-engine.mjs";
import {assessEnvironment} from "./mission-environment.mjs";
import {assessThermal} from "./mission-thermal.mjs";
import {assessEquipment} from "./mission-equipment.mjs";
const assert=(x,m)=>{if(!x)throw Error(m)};
let runs=0,alternative=0,profiles=0,landings=0,nonTouchdown=0;
for(const w of [EARTH,...WORLDS]){
 const evidence=ENVIRONMENT_EVIDENCE[w.name],reference=referenceProfile(w.name,w.g);
 assert(evidence?.source,w.name+" missing source");
 const cases=[["vacuum",null],...([["preset",reference],...["thin","dense"].map(m=>[m,researchScenario(w.name,m,w.g)])].filter(x=>x[1]))];
 for(const [mode,p] of cases){
  if(p){profiles++;assert(Math.abs(localAtmosphere(p,w.g,0,0,0).pressurePa-p.pressurePa)<1e-6*Math.max(1,p.pressurePa),w.name+" pressure");}
  for(const id of Object.keys(PACKAGES)){
   const atmosphere=p?{...p,cdArea:12,windX:0,...(PACKAGES[id].chute?{chuteAt:1000,chuteCd:1.5}:{})}:null;
   const r=simulate({packageId:id,g:w.g,surface:w.surface,atmosphere,dt:.05});
   runs++;
   const f=missionFeasibility(w);
   if(f.kind==="alternative"){assert(r.status==="alternative mission required",w.name+" invented surface");alternative++;continue;}
   assert(Number.isFinite(r.t)&&Number.isFinite(r.fuel)&&r.fuel>=0&&r.fuel<=800,w.name+" invalid flight");
   const e=assessEnvironment({world:w.name,mode,evidence,reference,result:r});
   const thermal=assessThermal({result:r,profile:mode==="vacuum"?reference:atmosphere});
   const equip=assessEquipment({result:r,environment:e,thermal});
   assert(e.status&&equip.components.length>=3,w.name+" missing outcomes");
   if(thermal.energyResidual!=null)assert(Number.isFinite(thermal.energyResidual)&&Math.abs(thermal.energyResidual)<.1,w.name+" thermal balance");
   if(r.y===0){assert(Number.isFinite(r.impactKE)&&r.impactKE>=0,w.name+" impact");landings++}else nonTouchdown++;
  }
 }
}
console.log({runs,alternative,profiles,landings,nonTouchdown});

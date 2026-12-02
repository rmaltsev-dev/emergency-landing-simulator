import {simulate} from "./mission-engine.mjs";
import {WORLDS} from "./mission-worlds.mjs";
import {referenceProfile} from "./mission-atmospheres.mjs";
import {requiredProtection,progressiveSensitivity} from "./mission-protection.mjs";
const refCheck=(ok,msg)=>{if(!ok)throw Error(msg)};
const moonG=WORLDS.find(w=>w.name==="Moon").g;
const referenceBurns={A:[20.5566773101478,8.92030119124313,100.60393229040679],B:[20.29643046997751,9.472083587679387,100.55823837432165],C:[20.470047261569068,9.103696618932625,100.58872244964326],D:[20.51337709426891,9.011932756531301,100.59633004417208],E:[19.900526723756624,10.2002708239081,100.4215844559717]};
for(const [id,[start,duration,angle]] of Object.entries(referenceBurns)){
 const r=simulate({packageId:id,g:moonG,burns:[{start,duration,angle,throttle:1}],airbagAt:1000,craneAt:15});
 refCheck(r.y===0&&r.fuel>=80,id+" touchdown and reserve");
 refCheck(r.horizontalSpeed<.01&&r.verticalSpeed<1.01,id+" low approach speeds");
 if(id==="B")refCheck(Number.isFinite(r.assessedG)&&r.capsuleEstimate.stroke===.10&&r.protection.targetStroke>0,"B estimated required load");
 else refCheck(r.assessedG<=4&&!r.hardware?.failed&&!r.contact?.failed,id+" load and capacity");
 if(id==="E")refCheck(r.crane?.cleared&&r.crane?.released,"integrated crane");
 console.log({id,status:r.status,fuel:r.fuel,load:r.assessedG,requiredStroke:r.protection?.targetStroke});
}
const titanWorld=WORLDS.find(w=>w.name==="Titan"),titanProfile=referenceProfile("Titan",titanWorld.g);
const passive=simulate({packageId:"F",g:titanWorld.g,atmosphere:{...titanProfile,cdArea:12,chuteAt:1500,chuteCd:1.5}});
refCheck(passive.y===0&&passive.assessedG<=4&&passive.integrity===1&&!passive.hardware.failed&&!passive.contact.failed,"F passive");
const p=progressiveSensitivity({mass:4000,g:1.62,verticalSpeed:5,stroke:.6,forceLimit:300000});
refCheck(Math.abs(.5*(p.peakForce-6480)*p.compression-50000)<1e-6,"progressive work");
refCheck(requiredProtection({mass:4000,g:40,verticalSpeed:1,horizontalSpeed:0}).targetStroke===null,"gravity exceeds target");
console.log({id:"F",status:passive.status,load:passive.assessedG,fuel:passive.fuel});

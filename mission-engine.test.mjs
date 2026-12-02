import {simulate,BASE,PACKAGES} from "./mission-engine.mjs";

const near=(a,b,tol)=>{if(Math.abs(a-b)>tol)throw Error(a+" != "+b)};
const assert=(v,m)=>{if(!v)throw Error(m)};
const a=simulate({packageId:"A",g:0.62});
near(a.verticalSpeed,Math.sqrt(60**2+2*.62*2000),1e-6);
near(a.horizontalSpeed,20,1e-9);near(a.fuel,800,1e-9);near(a.initialMass,4180,1e-9);
near(a.averageCrewG,(a.verticalSpeed**2/(2*.6)+.62)/9.81,1e-7);
const b=simulate({packageId:"C",g:0.62,burns:[{start:0,duration:2,throttle:.5,angle:90}]});
near(b.fuel,800-50000*.5*2/(300*9.81),1e-6);
assert(b.verticalSpeed<a.verticalSpeed,"Braking should reduce vertical impact speed");
assert(Number.isFinite(simulate({packageId:"B",g:3.71}).averageCrewG),"B required average load using assumed deformation");
assert(simulate({packageId:"A",g:24.8,surface:"none"}).status==="alternative mission required","No surface");
let rejected=false;try{simulate({packageId:"F",g:3.71,burns:[{start:0,duration:1,throttle:1,angle:90}]})}catch(e){rejected=true}assert(rejected,"F burn rejected");
const c=simulate({packageId:"C",g:9.81,burns:[{start:0,duration:100,throttle:1,angle:90}]});assert(c.fuel>=0&&c.finalMass>=3460,"No negative fuel");
console.log({tests:"7 checks passed",plutoNoBurn:a.verticalSpeed,plutoBurn:b.verticalSpeed,remainingFuel:b.fuel});

import {WORLDS} from "./mission-worlds.mjs";
let checks=0;
const verify=(ok,label)=>{assert(ok,label);checks++};
const selected=WORLDS.filter(w=>w.surface==="solid"||w.surface==="hypothetical"), summaries=[];
for(const w of selected){
 const free=simulate({packageId:"A",g:w.g,surface:w.surface});
 verify(Math.abs(free.verticalSpeed-Math.sqrt(60**2+2*w.g*2000))<1e-6,w.name+" vacuum analytic");
 verify(free.status==="exceeds modeled load limit",w.name+" unbraked load");
 verify(free.horizontalSpeed===20,w.name+" horizontal conservation");
 summaries.push({world:w.name,vacuumSpeed:free.verticalSpeed.toFixed(2),crewG:free.averageCrewG.toFixed(2)});
}
for(const [id,p] of Object.entries(PACKAGES)){
 const a=simulate({packageId:id,g:1.62});
 verify(a.initialMass===4000+p.mass,id+" mass");
 verify(a.fuel===800,id+" unpowered fuel");
}
const rocket=simulate({packageId:"A",g:1.62,burns:[{start:0,duration:2,throttle:1,angle:90}]});
const sample=rocket.history.find(p=>Math.abs(p.t-2)<.2);
const exact=-60-1.62*sample.t+BASE.isp*BASE.g0*Math.log(4180/(4180-BASE.thrust/(BASE.isp*BASE.g0)*sample.t));
verify(Math.abs(sample.vy-exact)<1e-4,"rocket equation");
const atmosphere={rho0:5.3,scaleHeight:20000,cdArea:12,chuteAt:1500,chuteCd:1.5};
const titan=selected.find(w=>w.name==="Titan");
const drag=simulate({packageId:"F",g:titan.g,atmosphere});
const dragFine=simulate({packageId:"F",g:titan.g,atmosphere,dt:.01});
verify(drag.verticalSpeed<simulate({packageId:"F",g:titan.g}).verticalSpeed,"drag reduces impact speed");
verify(Math.abs(drag.verticalSpeed-dragFine.verticalSpeed)<.1,"drag timestep convergence");
verify(drag.fuel===800,"passive package fuel");
let overlap=false;try{simulate({packageId:"A",g:1.62,burns:[{start:0,duration:2,throttle:1,angle:90},{start:1,duration:2,throttle:1,angle:90}]})}catch(e){overlap=true}
verify(overlap,"overlapping burns rejected");
verify(simulate({packageId:"E",g:1.62}).capsuleEstimate.stroke===.10,"Uncontrolled sky crane contact estimate");
console.log({additionalChecks:checks,summaries,titanIllustrative:{speed:drag.verticalSpeed,crewG:drag.averageCrewG,time:drag.t,dtDifference:Math.abs(drag.verticalSpeed-dragFine.verticalSpeed)}});

import {ATMOSPHERES,CHUTE_RULE} from "./mission-atmospheres.mjs";
const chuteTrial=(world,g,alt,windX=0)=>simulate({packageId:"F",g,atmosphere:{...ATMOSPHERES[world],cdArea:12,chuteAt:alt,chuteCd:1.5,windX}});
const earth=chuteTrial("Earth",9.81,2000);
assert(earth.deployment&&earth.history.some(p=>p.chuteState==="inflating"),"Earth inflation");
assert(earth.history.some(p=>p.chuteState==="open"),"Earth opens");
const titanEarly=chuteTrial("Titan",1.35,2000);
assert(titanEarly.integrity===0&&titanEarly.chuteState==="torn","Titan early tear");
const titanLate=chuteTrial("Titan",1.35,1500);
assert(titanLate.integrity>0,"Titan later deployment");
const wind=chuteTrial("Earth",9.81,2000,-90);
assert(wind.integrity===0,"High relative wind tears canopy");
const noAir=simulate({packageId:"F",g:1.62});
assert(!noAir.deployment,"No parachute in vacuum");
console.log({chuteChecks:6,earth:earth.chuteState,titanEarly:titanEarly.chuteState,titanLate:titanLate.chuteState,wind:wind.chuteState});

assert(earth.peakOpeningG>0&&earth.peakOpeningG<=earth.peakFlightG+1e-9,"Opening load captured");
assert(titanEarly.events.some(e=>e.type==="canopy failure"&&Number.isFinite(e.crewGBefore)&&Number.isFinite(e.crewLoadChangeG)),"Failure load captured");
const impact=simulate({packageId:"A",g:1.62});
near(impact.averageGroundSupportForce,impact.finalMass*(impact.netDecel+1.62),1e-6);
near(impact.verticalImpulse,impact.finalMass*impact.verticalSpeed,1e-6);
near(impact.verticalStoppingTime,2*.6/impact.verticalSpeed,1e-9);
console.log({crewChecks:5,earthOpeningG:earth.peakOpeningG,earthImpactG:earth.averageCrewG,titanFailure:titanEarly.events,titanImpactG:titanEarly.averageCrewG});

import {assessImpact} from "./mission-impact.mjs";
const legOk=assessImpact({packageId:"A",mass:4180,g:1.62,verticalSpeed:2,horizontalSpeed:0});
assert(!legOk.failed&&legOk.residualSpeed===0,"Leg low energy");
const legFail=assessImpact({packageId:"A",mass:4180,g:1.62,verticalSpeed:30,horizontalSpeed:0});
assert(legFail.failed&&legFail.residualSpeed>0&&legFail.postBottomingLoad===null,"Leg capacity");
const bagLate=simulate({packageId:"C",g:1.62,airbagAt:0});
assert(bagLate.hardware.failed&&bagLate.bagInflation===0,"Late airbag");
const bagEarly=simulate({packageId:"C",g:1.62,airbagAt:1000});
assert(bagEarly.bagInflation===1,"Early airbag");
const crushFail=assessImpact({packageId:"D",mass:4220,g:3.71,verticalSpeed:20,horizontalSpeed:0});
assert(crushFail.failed&&crushFail.residualEnergy>0,"Crush capacity");
assert(assessImpact({packageId:"B",mass:4420,g:3.71,verticalSpeed:2,horizontalSpeed:0})===null,"No invented B stroke");
console.log({hardwareChecks:6,legFail,bagLate:bagLate.hardware,crushFail});

assert(bagLate.averageCrewG===null,"Uninflated bag cannot provide fictional stopping distance");
const partial=simulate({packageId:"C",g:1.62,airbagAt:50});
assert(partial.bagInflation>0&&partial.bagInflation<1,"Partial inflation scenario");
assert(partial.hardware.failed&&partial.hardware.residualEnergy>0,"Partial inflation cannot absorb this impact");
const weak=assessImpact({packageId:"C",mass:4260,g:9.81,verticalSpeed:2,horizontalSpeed:0,bagInflation:.1});
assert(weak.residualEnergy>weak.verticalEnergy,"Gravity adds energy when support is below weight");
console.log({consistencyChecks:4,partialInflation:partial.bagInflation,partialRequiredG:partial.averageCrewG});

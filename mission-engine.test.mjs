import {simulate} from "./mission-engine.mjs";

const near=(a,b,tol)=>{if(Math.abs(a-b)>tol)throw Error(a+" != "+b)};
const assert=(v,m)=>{if(!v)throw Error(m)};
const a=simulate({packageId:"A",g:0.62});
near(a.verticalSpeed,Math.sqrt(60**2+2*.62*2000),1e-6);
near(a.horizontalSpeed,20,1e-9);near(a.fuel,800,1e-9);near(a.initialMass,4180,1e-9);
near(a.averageCrewG,(a.verticalSpeed**2/(2*.6)+.62)/9.81,1e-7);
const b=simulate({packageId:"C",g:0.62,burns:[{start:0,duration:2,throttle:.5,angle:90}]});
near(b.fuel,800-50000*.5*2/(300*9.81),1e-6);
assert(b.verticalSpeed<a.verticalSpeed,"Braking should reduce vertical impact speed");
assert(simulate({packageId:"B",g:3.71}).averageCrewG===null,"Unknown crush must not invent crew load");
assert(simulate({packageId:"A",g:24.8,surface:"none"}).status==="alternative mission required","No surface");
let rejected=false;try{simulate({packageId:"F",g:3.71,burns:[{start:0,duration:1,throttle:1,angle:90}]})}catch(e){rejected=true}assert(rejected,"F burn rejected");
const c=simulate({packageId:"C",g:9.81,burns:[{start:0,duration:100,throttle:1,angle:90}]});assert(c.fuel>=0&&c.finalMass>=3460,"No negative fuel");
console.log({tests:"7 checks passed",plutoNoBurn:a.verticalSpeed,plutoBurn:b.verticalSpeed,remainingFuel:b.fuel});

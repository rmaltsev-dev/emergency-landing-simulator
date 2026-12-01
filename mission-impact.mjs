// Fictional classroom hardware ratings, not certified specifications.
export const IMPACT_HARDWARE=Object.freeze({
 A:{name:"Landing legs",stroke:.6,maxForce:300000,failure:"legs buckled"},
 C:{name:"Airbags",stroke:1.5,maxForce:180000,failure:"airbags bottomed out / rupture risk",inflationTime:1},
 D:{name:"Crush structure",stroke:.8,maxForce:220000,failure:"crush structure bottomed out"},
 F:{name:"Capsule crush structure",stroke:.8,maxForce:220000,failure:"capsule crush structure bottomed out"}
});
export function assessImpact({packageId,mass,g,verticalSpeed,horizontalSpeed,bagInflation=1}){
 const hw=IMPACT_HARDWARE[packageId];if(!hw)return null;
 const fraction=packageId==="C"?Math.max(0,Math.min(1,bagInflation)):1;
 const stroke=hw.stroke*fraction,forceLimit=hw.maxForce*fraction;
 const ke=.5*mass*verticalSpeed**2,weight=mass*g;
 const maxNetWork=Math.max(0,forceLimit-weight)*stroke;
 const residualEnergy=Math.max(0,ke-(forceLimit-weight)*stroke);
 const failed=stroke<=0||forceLimit<=weight||residualEnergy>1e-6;
 const requiredForce=stroke>0?weight+ke/stroke:null;
 return {name:hw.name,state:failed?(fraction===0?"airbags not inflated":hw.failure):"within provisional capacity",failed,stroke,forceLimit,requiredForce,verticalEnergy:ke,netEnergyCapacity:maxNetWork,residualEnergy,residualSpeed:Math.sqrt(2*residualEnergy/mass),bagInflation:packageId==="C"?fraction:null,horizontalSpeed,modeledSupportForce:failed?forceLimit:requiredForce,postBottomingLoad:null};
}

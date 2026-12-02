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

// Sequential constant-support-force contact. All strokes and capacities are classroom assumptions.
// Vertical work and horizontal friction are accounted independently with simultaneous timing.
export function sequentialImpact({packageId,mass,g,verticalSpeed,horizontalSpeed,contactSpec,g0=9.81}){
 const hw=IMPACT_HARDWARE[packageId],weight=mass*g,initialV=verticalSpeed,initialH=horizontalSpeed;
 let v=initialV,u=initialH,elapsed=0,slide=0,compression=0,work=0,frictionWork=0,peakG=0,peakLateral=0,failed=false,above8=0,above4=0;
 const stages=[];
 function stage(name,stroke,normal){
  const a=normal/mass-g,vin=v,uin=u;
  const out=Math.sqrt(Math.max(0,v*v-2*a*stroke));
  const duration=vin+out>0?2*stroke/(vin+out):0;
  const lateral=contactSpec.mu*normal,ax=lateral/mass;
  const moving=ax>0?Math.min(duration,u/ax):duration;
  const dx=u*moving-.5*ax*moving*moving;
  u=Math.max(0,u-ax*moving);v=out;
  const load=Math.hypot(normal,uin>0&&moving>0?lateral:0)/(mass*g0);
  const verticalG=normal/(mass*g0);
  peakG=Math.max(peakG,load);peakLateral=Math.max(peakLateral,moving>0?lateral:0);
  above8+=(verticalG>8?duration:load>8?moving:0);above4+=(verticalG>4?duration:load>4?moving:0);
  stages.push({name,start:elapsed,end:elapsed+duration,duration,stroke,entrySpeed:vin,exitSpeed:v,entryHorizontal:uin,exitHorizontal:u,supportN:normal,crewG:load,verticalG,lateralDuration:moving,absorbedJ:normal*stroke,frictionJ:lateral*dx});
  elapsed+=duration;slide+=dx;compression+=stroke;work+=normal*stroke;frictionWork+=lateral*dx;
 }
 if(hw&&packageId!=="C"){
  const required=weight+.5*mass*v*v/hw.stroke;
  failed=required>hw.maxForce;
  if(v>0||failed)stage(hw.name,hw.stroke,Math.min(required,hw.maxForce));
 }
 const residualSpeed=v;
 if(!hw||failed){if(v>0)stage("Capsule deformation",.10,weight+mass*v*v/(2*.10));}
 const residualHorizontalSpeed=u,postCompressionSlide=u*u/(2*contactSpec.mu*g);
 if(u>0){const duration=u/(contactSpec.mu*g),lateral=contactSpec.mu*weight,load=Math.hypot(weight,lateral)/(mass*g0);stages.push({name:"Surface sliding",start:elapsed,end:elapsed+duration,duration,stroke:0,entrySpeed:0,exitSpeed:0,entryHorizontal:u,exitHorizontal:0,supportN:weight,crewG:load,absorbedJ:0,frictionJ:lateral*postCompressionSlide});peakG=Math.max(peakG,load);peakLateral=Math.max(peakLateral,lateral);if(load>8)above8+=duration;if(load>4)above4+=duration;elapsed+=duration;slide+=postCompressionSlide;frictionWork+=lateral*postCompressionSlide;u=0;}
 const lateralExceeded=peakLateral>contactSpec.maxLateralN,travelExceeded=slide>contactSpec.maxSlideM;
 return {stages,failed,residualSpeed,peakG,peakLateral,compression,elapsed,above8,above4,verticalWork:work,frictionWork,verticalResidualJ:.5*mass*initialV**2+weight*compression-work-.5*mass*v*v,horizontalResidualJ:.5*mass*initialH**2-frictionWork-.5*mass*u*u,slideDistance:slide,postCompressionSlide,residualHorizontalSpeed,lateralExceeded,travelExceeded,finalVerticalSpeed:v,finalHorizontalSpeed:u};
}

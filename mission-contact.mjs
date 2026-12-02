// Flat-surface Coulomb sliding sensitivity model. Fictional lateral equipment ratings.
// Vertical compression is constant average deceleration; no tip-over, rebound or terrain collision.
export const CONTACT=Object.freeze({
 B:{mu:.30,maxLateralN:60000,maxSlideM:5},
 E:{mu:.30,maxLateralN:60000,maxSlideM:5},
 A:{mu:.45,maxLateralN:90000,maxSlideM:5},
 C:{mu:.30,maxLateralN:60000,maxSlideM:20},
 D:{mu:.40,maxLateralN:100000,maxSlideM:10},
 F:{mu:.35,maxLateralN:100000,maxSlideM:15}
});
export function assessHorizontal({packageId,mass,g,verticalSpeed,horizontalSpeed,hardware,g0=9.81,muOverride=null}){
 const spec=CONTACT[packageId],v=Math.abs(horizontalSpeed),energy=.5*mass*v*v;
 const base={horizontalEnergy:energy,horizontalImpulse:mass*v};
 if(!spec||!hardware||hardware.failed||hardware.stroke<=0)return {...base,status:"contact unresolved",combinedG:null,slideDistance:null,failed:null,reason:"Vertical contact capacity or geometry unresolved; no post-failure loads invented."};
 const mu=muOverride??spec.mu;
 if(!Number.isFinite(mu)||mu<0||mu>1)throw Error("Invalid friction coefficient");
 const az=verticalSpeed**2/(2*hardware.stroke),tz=verticalSpeed>0?verticalSpeed/az:0;
 const normal=mass*(g+az),a1=mu*normal/mass,a2=mu*g;
 const t1=a1>0?Math.min(tz,v/a1):tz;
 const v1=Math.max(0,v-a1*t1),d1=v*t1-.5*a1*t1*t1;
 const t2=v1===0?0:a2>0?v1/a2:null,d2=v1===0?0:a2>0?v1*v1/(2*a2):null;
 const slideDistance=d2===null?null:d1+d2;
 const lateralForce=Math.max(v>0&&tz>0?mu*normal:0,v1>0?mu*mass*g:0);
 const combinedG=Math.max(tz>0?Math.hypot(g+az,v>0?a1:0)/g0:0,Math.hypot(g,v1>0?a2:0)/g0);
 const lateralExceeded=lateralForce>spec.maxLateralN;
 const travelExceeded=slideDistance===null||slideDistance>spec.maxSlideM;
 return {...base,mu,spec,normalForce:normal,peakAverageLateralForce:lateralForce,combinedG,combinedForcePerCrew:100*g0*combinedG,compressionTime:tz,overlapTime:v>0?t1:0,slideDistance,stopTime:t2===null?null:t1+t2,compressionSlide:d1,postCompressionSlide:d2,residualHorizontalSpeed:v1,frictionWork:slideDistance===null?null:mass*a1*d1+mass*a2*d2,lateralExceeded,travelExceeded,failed:lateralExceeded||travelExceeded,status:lateralExceeded?"lateral equipment capacity exceeded":travelExceeded?"slide distance exceeds design allowance":v>0.1?"modeled sliding within allowance":"negligible horizontal motion",reason:"Required average contact loads and ideal stopping distance assuming intact hardware; actual post-failure motion and peak shock unknown."};
}

// Assumed upright rigid-body geometry (m). Radius of gyration about COM in pitch.
export const STABILITY_GEOMETRY=Object.freeze({
 A:{halfWidth:1.5,comHeight:2.0,radiusGyration:1.5},
 B:{halfWidth:.65,comHeight:2.4,radiusGyration:1.4},
 C:{halfWidth:1.8,comHeight:1.5,radiusGyration:1.4},
 D:{halfWidth:.85,comHeight:2.4,radiusGyration:1.5},
 E:{halfWidth:.65,comHeight:2.4,radiusGyration:1.4},
 F:{halfWidth:1.2,comHeight:1.5,radiusGyration:1.3}
});
// Conditional sticking-edge pivot approximation after vertical compression.
// Flat sliding does not imply a snag; only consider pivot if friction can overcome restoring moment.
export function assessStability({packageId,mass,g,horizontalSpeed,contact,hardwareFailed=false}){
 const geom=STABILITY_GEOMETRY[packageId],spec=CONTACT[packageId],{halfWidth:b,comHeight:h,radiusGyration:k}=geom;
 const u=Math.max(0,contact.residualHorizontalSpeed??horizontalSpeed);
 const radius=Math.hypot(b,h),inertia=mass*(k*k+radius*radius);
 const barrier=mass*g*(radius-h),angularMomentum=mass*h*u,rotationEnergy=angularMomentum**2/(2*inertia);
 const momentRatio=spec.mu*h/b,edgePossible=momentRatio>=1;
 const tipped=!hardwareFailed&&edgePossible&&rotationEnergy>barrier&&u>0;
 return {geometry:geom,entrySpeed:u,momentRatio,edgePossible,barrierJ:barrier,rotationEnergyJ:rotationEnergy,tipped,tipAngleDeg:Math.atan2(b,h)*180/Math.PI,angularSpeed:tipped?Math.sqrt(2*(rotationEnergy-barrier)/inertia):0,status:hardwareFailed?"equipment already failed":tipped?"tip-over predicted under sticking-edge assumption":edgePossible?"restoring energy barrier not crossed":"sliding favored over tipping",basis:"Rigid upright body; conditional sticking-edge pivot after compression. No terrain snag, attitude dynamics or subsequent side-impact load resolved."};
}
// Ballistic secondary airbag hops; instantaneous inelastic contacts with Coulomb impulse.
// First compression is handled by gas spring model; subsequent contacts use same restitution.
export function assessHops({mass,g,verticalSpeed,horizontalSpeed,restitution=.25,mu=.30}){
 let v=verticalSpeed,u=horizontalSpeed,t=0,x=0,loss=0;const hops=[];
 for(let i=0;i<20&&v>.02;i++){
  const impulse=mass*(1+restitution)*v,afterU=Math.max(0,u-mu*impulse/mass),up=restitution*v;
  loss+=.5*mass*(v*v-up*up+u*u-afterU*afterU);
  const duration=2*up/g,height=up*up/(2*g);
  hops.push({number:i+1,start:t,duration,height,upSpeed:up,horizontalSpeed:afterU,startX:x,endX:x+afterU*duration});
  t+=duration;x+=afterU*duration;v=up;u=afterU;
 }
 return {hops,elapsed:t,distance:x,residualHorizontalSpeed:u,residualVerticalSpeed:v,dissipatedJ:loss,energyResidualJ:.5*mass*(verticalSpeed**2+horizontalSpeed**2)-loss-.5*mass*(v*v+u*u),basis:"Instantaneous restitution and friction impulse; ballistic hops, no gas venting or rolling resistance."};
}

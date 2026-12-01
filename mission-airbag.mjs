// Effective sealed gas spring during first compression; empirical energy loss on unloading.
// Fictional assembly specifications; not a pressure vessel or vent-flow qualification model.
export const AIRBAG=Object.freeze({areaM2:4,gasHeightM:3,strokeM:1.5,initialGaugePa:10000,gamma:1.4,maxForceN:180000,restitution:.25});
export function assessAirbag({mass,g,verticalSpeed,horizontalSpeed=0,bagInflation=1,ambientPa=0,settings=AIRBAG}){
 const s=settings,f=Math.max(0,Math.min(1,bagInflation)),v=Math.max(0,verticalSpeed),ke=.5*mass*v*v,weight=mass*g;
 const area=s.areaM2*f,height=s.gasHeightM*f,stroke=s.strokeM*f,forceLimit=s.maxForceN*f;
 const base={name:"Airbags",bagInflation:f,stroke,forceLimit,verticalEnergy:ke,horizontalSpeed,ambientPa,settings:s,postBottomingLoad:null};
 if(!f)return {...base,state:"airbags not inflated",failed:true,requiredForce:null,modeledSupportForce:null,netEnergyCapacity:0,residualEnergy:ke,residualSpeed:v,peakForce:null,peakGaugePa:null,compression:null,reboundSpeed:null};
 const p0=ambientPa+s.initialGaugePa,V0=area*height;
 const pressure=x=>p0*(height/(height-x))**s.gamma;
 const force=x=>area*(pressure(x)-ambientPa);
 const work=x=>p0*V0/(s.gamma-1)*((height/(height-x))**(s.gamma-1)-1)-ambientPa*area*x;
 const net=x=>work(x)-weight*x;
 const root=(fn,target,hi)=>{let lo=0;for(let i=0;i<64;i++){const mid=(lo+hi)/2;if(fn(mid)<target)lo=mid;else hi=mid}return (lo+hi)/2};
 const limit=force(stroke)>forceLimit?root(force,forceLimit,stroke):stroke;
 const capacity=Math.max(0,net(limit));
 const failed=forceLimit<=weight||net(limit)<ke-1e-7;
 const x=failed?limit:ke===0&&force(0)>=weight?0:root(net,ke,limit);
 const residual=failed?Math.max(0,ke-net(x)):0;
 const peakForce=force(x),avgForce=x>0?work(x)/x:force(0);
 const reboundSpeed=failed?null:s.restitution*v;
 return {...base,state:failed?(limit<stroke?"airbag force limit exceeded / rupture risk":"airbags bottomed out"):"first compression within provisional capacity",failed,usableStroke:limit,compression:x,initialAbsolutePa:p0,peakAbsolutePa:pressure(x),peakGaugePa:pressure(x)-ambientPa,peakForce,requiredForce:stroke>0?weight+ke/stroke:null,modeledSupportForce:avgForce,netEnergyCapacity:capacity,residualEnergy:residual,residualSpeed:Math.sqrt(2*residual/mass),gasWork:work(x),reboundSpeed,reboundEnergy:failed?null:.5*mass*reboundSpeed**2,dissipatedEnergy:failed?null:ke-.5*mass*reboundSpeed**2,reboundHeight:failed?null:reboundSpeed**2/(2*g),limitations:["Effective piston geometry; pressure follows adiabatic compression, with fixed initial gauge pressure at contact.","Empirical restitution represents net unloading losses; no actual vent mass flow, rolling, puncture or subsequent bounce trajectory.","Ambient pressure is the selected trajectory atmosphere; temperature and regulator capacity unresolved."]};
}

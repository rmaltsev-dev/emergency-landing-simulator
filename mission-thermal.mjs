// Terminal-descent thermal sensitivity model, NOT an entry or material qualification solver.
// All hardware coefficients below are fictional classroom assumptions.
export const THERMAL=Object.freeze({initialK:293.15,area:12,hullCapacity:300000,shieldCapacity:240000,shieldConductance:60,hullScreenMinK:180,hullScreenMaxK:400,shieldScreenMaxK:900,emissivity:.8,sigma:5.670374419e-8});
export function assessThermal({result,profile=null,radiativeK=null,settings=THERMAL}){
 const s=settings,shielded=["B","F"].includes(result.packageId),history=result.history??[];
 const ambient=profile?.tempK??null;
 if(history.length<2||(!Number.isFinite(ambient)&&!Number.isFinite(radiativeK)))return {status:"thermal conditions unresolved",shielded,limitations:["No supported thermal boundary conditions or flight history."]};
 let hull=s.initialK,shield=s.initialK,peakHull=hull,minHull=hull,peakShield=shield,convEnergy=0,ramEnergy=0,radEnergy=0,transferEnergy=0,firstLimit=null;
 const trace=[{t:history[0].t,hullK:hull,shieldK:shielded?shield:null}];
 for(let i=1;i<history.length;i++){
  const a=history[i-1],b=history[i],duration=b.t-a.t;if(duration<=0)continue;
  const n=Math.ceil(duration/.05),dt=duration/n;
  for(let j=0;j<n;j++){
   const u=(j+.5)/n,y=a.y+(b.y-a.y)*u,vx=a.vx+(b.vx-a.vx)*u,vy=a.vy+(b.vy-a.vy)*u;
   const v=Math.hypot(vx-(profile?.windX??0),vy),rho=profile?profile.rho0*Math.exp(-Math.max(0,y)/profile.scaleHeight):0;
   // Low-speed forced convection sensitivity correlation; not validated for any specific geometry.
   const h=Number.isFinite(ambient)&&rho>0?5*Math.sqrt(rho/1.225)*Math.sqrt(v/10):0;
   const cp=profile?.molarMass?3.5*8.314462618/profile.molarMass:1000;
   const recovery=.85*v*v/(2*cp);
   const outer=shielded?shield:hull;
   const qc=h*s.area*((ambient??outer)-outer),qr=h*s.area*recovery;
   const qrad=Number.isFinite(radiativeK)?s.emissivity*s.sigma*s.area*(radiativeK**4-outer**4):0;
   const qtransfer=shielded?s.shieldConductance*(shield-hull):0;
   if(shielded){shield+=(qc+qr+qrad-qtransfer)*dt/s.shieldCapacity;hull+=qtransfer*dt/s.hullCapacity;}
   else hull+=(qc+qr+qrad)*dt/s.hullCapacity;
   convEnergy+=qc*dt;ramEnergy+=qr*dt;radEnergy+=qrad*dt;transferEnergy+=qtransfer*dt;
   peakHull=Math.max(peakHull,hull);minHull=Math.min(minHull,hull);peakShield=Math.max(peakShield,shield);
   if(!firstLimit&&(hull<s.hullScreenMinK||hull>s.hullScreenMaxK||(shielded&&shield>s.shieldScreenMaxK)))firstLimit={t:a.t+(j+1)*dt,hullK:hull,shieldK:shielded?shield:null};
  }
  trace.push({t:b.t,hullK:hull,shieldK:shielded?shield:null});
 }
 return {status:firstLimit?"provisional thermal limit exceeded":"conditional thermal estimate",shielded,ambientK:ambient,radiativeK,finalHullK:hull,peakHullK:peakHull,minHullK:minHull,finalShieldK:shielded?shield:null,peakShieldK:shielded?peakShield:null,convEnergy,ramEnergy,radEnergy,transferEnergy,firstLimit,trace,settings:s,energyResidual:s.hullCapacity*(hull-s.initialK)+(shielded?s.shieldCapacity*(shield-s.initialK):0)-convEnergy-ramEnergy-radEnergy,limitations:["Fictional lumped heat capacities, conductance and convection correlation; no material failure or cabin temperature prediction.","Radiation omitted unless an explicit effective radiative temperature is supplied; sunlight, terrain radiation and engine heating not resolved.","Terminal descent only; no hypersonic shock heating, ablation, or post-landing thermal soak.","Equipment-specific temperature ratings are not established."]};
}

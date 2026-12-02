/* Mission Readiness v3 — classroom final-descent model, draft.
   SI units. Local flat surface, constant gravity, stationary atmosphere.
   No certified hardware, injury, terrain, or entry-heating model. */
import {requiredProtection,progressiveSensitivity} from "./mission-protection.mjs";
import {lowerCrane,CRANE} from "./mission-crane.mjs";
import {assessAirbag} from "./mission-airbag.mjs";
import {assessHorizontal,CONTACT,assessStability,assessHops} from "./mission-contact.mjs";
import {assessImpact,IMPACT_HARDWARE,sequentialImpact} from "./mission-impact.mjs";
import {CHUTE_RULE} from "./mission-atmospheres.mjs";
export const BASE = Object.freeze({dry:3200,fuel:800,reserve:80,thrust:50000,isp:300,g0:9.81,altitude:2000,vx:20,vy:-60,targetG:4,limitG:8});
export const PACKAGES = Object.freeze({
 A:{name:"Powered descent + legs",mass:180,crush:0.6,powered:true,chute:false},
 B:{name:"Shield + parachute + rockets",mass:420,crush:null,powered:true,chute:true},
 C:{name:"Rockets + airbags",mass:260,crush:1.5,powered:true,chute:false},
 D:{name:"Rockets + crush structure",mass:220,crush:0.8,powered:true,chute:false},
 E:{name:"Sky crane",mass:700,crush:null,powered:true,chute:false},
 F:{name:"Capsule + parachute + crush",mass:640,crush:0.8,powered:false,chute:true}
});
const finite=(n)=>typeof n==="number"&&Number.isFinite(n);
function requireValue(ok,message){if(!ok)throw new Error(message)}
export function simulate({packageId,g,surface="solid",atmosphere=null,burns=[],airbagAt=100,craneAt=10,dt=0.02,maxTime=1200}){
 const p=PACKAGES[packageId];
 requireValue(p,"Unknown landing package");
 requireValue(finite(g)&&g>0,"Positive local gravity required");
 requireValue(finite(dt)&&dt>0&&dt<=0.05&&finite(maxTime)&&maxTime>0&&maxTime<=1800,"Invalid integration settings");
 if(surface!=="solid"&&surface!=="hypothetical")return {status:"alternative mission required",packageId,surface};
 if(atmosphere){
  requireValue(finite(atmosphere.rho0)&&atmosphere.rho0>=0&&finite(atmosphere.scaleHeight)&&atmosphere.scaleHeight>0,"Invalid atmospheric assumptions");
  requireValue(atmosphere.windX==null||(finite(atmosphere.windX)&&Math.abs(atmosphere.windX)<=100),"Invalid horizontal wind");
  requireValue(finite(atmosphere.cdArea)&&atmosphere.cdArea>=0,"Provide assumed body drag coefficient × area");
  if(atmosphere.chuteAt!=null)requireValue(p.chute&&finite(atmosphere.chuteAt)&&atmosphere.chuteAt>=0&&atmosphere.chuteAt<=BASE.altitude&&finite(atmosphere.chuteCd)&&atmosphere.chuteCd>0&&atmosphere.rho0>0,"Invalid parachute assumptions");
 }
 const commands=burns.map(b=>({...b})).sort((a,b)=>a.start-b.start);
 for(let i=0;i<commands.length;i++){
  const b=commands[i];
  requireValue(p.powered&&[b.start,b.duration,b.throttle,b.angle].every(finite)&&b.start>=0&&b.duration>0&&b.throttle>=0&&b.throttle<=1,"Invalid burn or package has no powered braking");
  requireValue(!i||b.start>=commands[i-1].start+commands[i-1].duration,"Overlapping burns are not allowed");
 }
 requireValue(packageId!=="C"||(finite(airbagAt)&&airbagAt>=0&&airbagAt<=BASE.altitude),"Invalid airbag deployment altitude");
 requireValue(packageId!=="E"||(finite(craneAt)&&craneAt>=1&&craneAt<=CRANE.maxLength),"Invalid sky crane capture altitude");
 const dry=BASE.dry+p.mass;
 let t=0,x=0,y=BASE.altitude,vx=BASE.vx,vy=BASE.vy,fuel=BASE.fuel,peakFlightG=0,chute=false,displayThrust=0,displayAngle=90,chuteRequested=false,deployment=null,chuteState="stowed",inflation=0,integrity=1,peakChuteForce=0,events=[],crewG=0,peakOpeningG=null,peakFailureG=null,peakUnloadingG=null,timeAbove4g=0,timeAbove8g=0,firstOverLimit=null,bagStart=null,bagInflation=0;
 let crane=null,displayDrag=null,lastBurn=null;
 const burnExecution=commands.map((b,i)=>({number:i+1,...b,actualStart:null,actualEnd:null,poweredSeconds:0,fuelUsed:0}));
 const history=[], sample=()=>history.push({t,x,y,vx,vy,fuel,crewG,bagInflation,chute,chuteState,inflation,integrity,thrust:displayThrust,dragN:displayDrag,angle:displayAngle,phase:"approach"});
 sample();
 const boundaries=commands.flatMap(b=>[b.start,b.start+b.duration]).sort((a,b)=>a-b);
 while(t<maxTime-1e-9&&y>0&&y<20000){
  if(packageId==="E"&&y<=craneAt&&y>=1&&Math.abs(vx)<=CRANE.approachTolerance&&Math.abs(vy)<=CRANE.approachTolerance&&Math.abs(atmosphere?.windX??0)<1e-9){
   sample();crane=lowerCrane({g,fuel,altitude:y,vx,vy,base:BASE,windX:atmosphere?.windX??0});
   const start=t,origin=x;
   for(const point of crane.history.slice(1))history.push({...point,t:start+point.t,x:origin,vx:0,stageX:origin+point.stageX});
   events.push({t:start,type:"sky crane capture"},...crane.events.map(e=>({...e,t:start+e.t})));
   t+=crane.t;fuel=crane.fuel;y=Math.max(0,crane.payloadAltitude);vx=0;vy=crane.released?0:crane.history.at(-1)?.vy??0;peakFlightG=Math.max(peakFlightG,crane.peakCrewG);for(let i=1;i<crane.history.length;i++){const p=crane.history[i],h=p.t-crane.history[i-1].t;if(p.crewG>BASE.targetG)timeAbove4g+=h;if(p.crewG>BASE.limitG){timeAbove8g+=h;if(firstOverLimit===null)firstOverLimit={t:start+crane.history[i-1].t,phase:p.phase,g:p.crewG};}}
   break;
  }
  let h=Math.min(dt,maxTime-t);
  for(const edge of boundaries)if(edge>t+1e-9){h=Math.min(h,edge-t);break}
  const b=commands.find(b=>t+1e-9>=b.start&&t+1e-9<b.start+b.duration);
  let thrust=b&&fuel>1e-9?BASE.thrust*b.throttle:0;
  if(b!==lastBurn){if(lastBurn)events.push({t,type:"burn command ended",burnNumber:commands.indexOf(lastBurn)+1});if(b)events.push({t,type:"burn command started",burnNumber:commands.indexOf(b)+1,throttle:b.throttle,angle:b.angle});lastBurn=b;}
  displayThrust=thrust;displayAngle=b?.angle??90;
  const rate=thrust/(BASE.isp*BASE.g0);
  if(rate>0)h=Math.min(h,fuel/rate);
  const mass=dry+fuel-rate*h/2;
  const relX=vx-(atmosphere?.windX??0),relY=vy;
  const speed=Math.hypot(relX,relY);
  const rho=atmosphere?atmosphere.rho0*Math.exp(-y/atmosphere.scaleHeight):0;
  const q=0.5*rho*speed*speed;
  if(!chuteRequested&&atmosphere?.chuteAt!=null&&y<=atmosphere.chuteAt&&vy<0){
   chuteRequested=true;deployment={t,altitude:y,speed,dynamicPressure:q};chuteState="inflating";events.push({t,type:"deployment initiated",q});
  }
  const a=(b?.angle||0)*Math.PI/180;
  const proper=(canopyForce)=>{const drag=q*(atmosphere?.cdArea??0)+canopyForce;return [(thrust*Math.cos(a)-(speed?drag*relX/speed:0))/mass,(thrust*Math.sin(a)-(speed?drag*relY/speed:0))/mass]};
  let failureEvent=null;
  if(chuteRequested&&integrity>0){
   inflation=Math.min(1,(t-deployment.t+h/2)/CHUTE_RULE.inflationTime);
   const openingForce=q*CHUTE_RULE.area*atmosphere.chuteCd*inflation*integrity;
   peakChuteForce=Math.max(peakChuteForce,openingForce);
   if(q>=CHUTE_RULE.failurePressure||openingForce>=CHUTE_RULE.failureForce){integrity=0;chuteState="torn";failureEvent={t,type:"canopy failure",q,force:openingForce};}
   else if(integrity===1&&(q>=CHUTE_RULE.damagePressure||openingForce>=CHUTE_RULE.damageForce)){integrity=.5;failureEvent={t,type:"partial canopy damage",q,force:openingForce};}
   if(integrity>0)chuteState=integrity<1?"damaged":inflation>=1?"open":"inflating";
  }
  chute=chuteRequested&&integrity>0;
  const cdArea=atmosphere?(atmosphere.cdArea+(chute?CHUTE_RULE.area*atmosphere.chuteCd*inflation*integrity:0)):0;
  const drag=q*cdArea;displayDrag=drag;
  const px=(thrust*Math.cos(a)-(speed?drag*relX/speed:0))/mass;
  const py=(thrust*Math.sin(a)-(speed?drag*relY/speed:0))/mass;
  const ax=px,ay=py-g;
  let ny=y+vy*h+0.5*ay*h*h;
  if(ny<=0){
   // Locate the surface crossing within the current constant-acceleration step.
   let lo=0,hi=h;
   for(let i=0;i<35;i++){let mid=(lo+hi)/2;if(y+vy*mid+0.5*ay*mid*mid>0)lo=mid;else hi=mid}
   h=hi;ny=0;
  }
  crewG=Math.hypot(px,py)/BASE.g0;
  if(chuteRequested&&t-deployment.t<CHUTE_RULE.inflationTime&&integrity>0)peakOpeningG=Math.max(peakOpeningG??0,crewG);
  if(failureEvent){
   const before=proper(failureEvent.force),beforeG=Math.hypot(...before)/BASE.g0;
   const changeG=Math.hypot(before[0]-px,before[1]-py)/BASE.g0;
   Object.assign(failureEvent,{crewGBefore:beforeG,crewGAfter:crewG,crewLoadChangeG:changeG,forcePerCrewBefore:100*BASE.g0*beforeG,forcePerCrewAfter:100*BASE.g0*crewG});
   events.push(failureEvent);peakFailureG=Math.max(peakFailureG??0,beforeG);peakUnloadingG=Math.max(peakUnloadingG??0,changeG);
   if(t-deployment.t<CHUTE_RULE.inflationTime)peakOpeningG=Math.max(peakOpeningG??0,beforeG);
   if(beforeG>BASE.limitG&&firstOverLimit===null)firstOverLimit={t,phase:"canopy damage/failure transient estimate",g:beforeG};
  }
  peakFlightG=Math.max(peakFlightG,crewG);
  if(crewG>BASE.targetG)timeAbove4g+=h;
  if(crewG>BASE.limitG){timeAbove8g+=h;if(firstOverLimit===null)firstOverLimit={t,phase:chuteRequested&&t-deployment.t<CHUTE_RULE.inflationTime?"canopy opening":"descent",g:crewG};}
  if(packageId==="C"&&bagStart===null&&y<=airbagAt&&vy<0){bagStart=t;events.push({t,type:"airbag inflation initiated"});}
  if(bagStart!==null)bagInflation=Math.min(1,(t+h-bagStart)/IMPACT_HARDWARE.C.inflationTime);
  if(b&&thrust>0){const e=burnExecution[commands.indexOf(b)];e.actualStart??=t;e.actualEnd=t+h;e.poweredSeconds+=h;e.fuelUsed+=rate*h;}
  x+=vx*h+0.5*ax*h*h;y=ny;vx+=ax*h;vy+=ay*h;fuel=Math.max(0,fuel-rate*h);t+=h;if(rate>0&&fuel<=1e-9&&!events.some(e=>e.type==="fuel exhausted"))events.push({t,type:"fuel exhausted"});
  if(t-history[history.length-1].t>=0.2||y===0)sample();
 }
 if(history[history.length-1].t!==t)sample();
 const common={packageId,g,surface,atmosphere,airbagAt,craneAt,crane,bagInflation,burns:commands,burnExecution,dt,t,x,y,vx,vy,fuel,initialMass:dry+BASE.fuel,finalMass:dry+fuel,peakFlightG,peakOpeningG,peakFailureG,peakUnloadingG,timeAbove4g,timeAbove8g,firstOverLimit,history,chuteRequested,deployment,chuteState,inflation,integrity,peakChuteForce,events,reserveMet:fuel>=BASE.reserve};
 if(crane&&!crane.released&&Number.isFinite(crane.impactVy)){
  const mass=crane.impactMass,verticalSpeed=Math.abs(crane.impactVy),horizontalSpeed=Math.abs(crane.impactVx),sequence=sequentialImpact({packageId:"E",mass,g,verticalSpeed,horizontalSpeed,contactSpec:CONTACT.E});
  return {...common,finalMass:mass,status:crane.status,verticalSpeed,horizontalSpeed,impactKE:.5*mass*(verticalSpeed**2+horizontalSpeed**2),sequence,touchdownEstimateG:sequence.peakG,assessedG:Math.max(peakFlightG,sequence.peakG),verticalStoppingTime:sequence.stages.filter(s=>s.stroke>0).reduce((a,s)=>a+s.duration,0),capsuleEstimate:{stroke:.10,averageG:sequence.peakG},limitations:["Failed lowering continues as ballistic descent with no separated-body drag; assumed capsule deformation, no stage/payload collision dynamics."]};
 }
 if(crane)return {...common,status:peakFlightG>BASE.limitG?"exceeds modeled load limit":crane.status,assessedG:peakFlightG,verticalSpeed:crane.released?0:null,horizontalSpeed:crane.released?0:null,impactKE:crane.released?0:null,limitations:["Idealized capture, controlled vertical lowering and initial stage clearance only; no tether swing, aerodynamic forces on separated bodies, capture shock or actual release contact mechanics. Stage retains all remaining fuel."]};
 if(y>0)return {...common,assessedG:Math.max(peakFlightG,peakFailureG??0),status:y>=20000?"descent corridor exited":"mission time limit reached"};
 events.push({t,type:"touchdown"});
 const verticalSpeed=Math.max(0,-vy),horizontalSpeed=Math.abs(vx);
 const hardware=packageId==="C"?assessAirbag({mass:dry+fuel,g,verticalSpeed,horizontalSpeed,bagInflation,ambientPa:atmosphere?atmosphere.rho0*g*atmosphere.scaleHeight:0}):assessImpact({packageId,mass:dry+fuel,g,verticalSpeed,horizontalSpeed,bagInflation});
 const protection=packageId==="B"?requiredProtection({mass:dry+fuel,g,verticalSpeed,horizontalSpeed}):null;
 const progressive=["A","D","F"].includes(packageId)?progressiveSensitivity({mass:dry+fuel,g,verticalSpeed,stroke:hardware.stroke,forceLimit:hardware.forceLimit}):null;
 const capsuleEstimate=packageId==="B"||packageId==="E"?{stroke:.10,averageG:(verticalSpeed**2/(2*.10)+g)/BASE.g0,basis:"Assumed 0.10 m effective capsule deformation for unprotected contact; required average support load, not an actual peak or added hardware rating."}:null;
 const usableStroke=hardware?.stroke??capsuleEstimate?.stroke??null;
 const netDecel=usableStroke===null||usableStroke<=0?null:verticalSpeed**2/(2*usableStroke);
 const averageCrewG=packageId==="C"&&!hardware.failed?null:netDecel===null?null:(netDecel+g)/BASE.g0;
 const supportForcePerCrew=averageCrewG===null?null:100*averageCrewG*BASE.g0;
 const flightAssessmentG=Math.max(peakFlightG,peakFailureG??0);
 const residualSpeed=hardware?.failed?(hardware.residualSpeed??verticalSpeed):0;
 const fallbackG=hardware?.failed?(residualSpeed**2/(2*.10)+g)/BASE.g0:0;
 const contactStroke=packageId==="C"?Math.max(.001,hardware.compression??.10):usableStroke??.10;
 const sequence=packageId==="C"?null:sequentialImpact({packageId,mass:dry+fuel,g,verticalSpeed,horizontalSpeed,contactSpec:CONTACT[packageId]});
 const contact=assessHorizontal({packageId,mass:dry+fuel,g,verticalSpeed,horizontalSpeed,hardware:{stroke:contactStroke,failed:false}});
 if(sequence)Object.assign(contact,{combinedG:sequence.peakG,slideDistance:sequence.slideDistance,peakAverageLateralForce:sequence.peakLateral,frictionWork:sequence.frictionWork,lateralExceeded:sequence.lateralExceeded,travelExceeded:sequence.travelExceeded,failed:sequence.lateralExceeded||sequence.travelExceeded,stopTime:sequence.elapsed,residualHorizontalSpeed:sequence.residualHorizontalSpeed,postCompressionSlide:sequence.postCompressionSlide,status:sequence.lateralExceeded?"lateral equipment capacity exceeded":sequence.travelExceeded?"slide distance exceeds design allowance":"sequential contact within allowance",reason:"Sequential constant support and Coulomb friction; no tipping or actual structural fracture trajectory."});
 const hops=packageId==="C"&&!hardware.failed?assessHops({mass:dry+fuel,g,verticalSpeed,horizontalSpeed,restitution:hardware.settings.restitution,mu:CONTACT.C.mu}):null;
 if(hops){const u=hops.residualHorizontalSpeed,slide=u*u/(2*CONTACT.C.mu*g),distance=hops.distance+slide;Object.assign(contact,{slideDistance:distance,travelExceeded:distance>CONTACT.C.maxSlideM,residualHorizontalSpeed:u,postCompressionSlide:slide,failed:contact.lateralExceeded||distance>CONTACT.C.maxSlideM,status:distance>CONTACT.C.maxSlideM?"hop and slide distance exceeds design allowance":"hop and slide within allowance"});}
 const stability=assessStability({packageId,mass:dry+fuel,g,horizontalSpeed,contact,hardwareFailed:!!hardware?.failed});
 const touchdownEstimateG=sequence?sequence.peakG:Math.max(fallbackG,contact.combinedG??0,averageCrewG??0,packageId==="C"?(hardware.peakForce??0)/((dry+fuel)*BASE.g0):0);
 const residualContact={speed:residualSpeed,stroke:.10,requiredG:fallbackG,basis:"After impact hardware capacity is exhausted, residual vertical energy is stopped over an assumed 0.10 m capsule deformation. Lateral load uses intact-contact sensitivity, not a resolved wreck trajectory."};
 const airbagPeakG=packageId==="C"&&hardware.peakForce!=null?hardware.peakForce/((dry+fuel)*BASE.g0):null;
 const assessedG=Math.max(touchdownEstimateG,flightAssessmentG);
 const verticalStoppingTime=sequence?sequence.stages.filter(s=>s.stroke>0).reduce((sum,s)=>sum+s.duration,0):packageId==="C"?null:netDecel===null?null:verticalSpeed===0?0:verticalSpeed/netDecel;
 const verticalImpulse=(dry+fuel)*verticalSpeed;
 const averageGroundSupportForce=packageId==="C"?null:netDecel===null?null:(dry+fuel)*(netDecel+g);
 const status=packageId==="E"?"sky crane capture not achieved — uncontrolled touchdown":flightAssessmentG>BASE.limitG||(assessedG!==null&&assessedG>BASE.limitG)?"exceeds modeled load limit":hardware?.failed?"impact equipment capacity exceeded":stability.tipped?"tip-over predicted":contact.failed?"horizontal contact design limit exceeded":assessedG===null?"impact load not evaluated":assessedG>BASE.targetG?"above design target":contact.combinedG===null?"vertical load within target; horizontal impact unresolved":"within modeled load target";
 return {...common,status,hardware,contact,sequence,stability,hops,protection,progressive,capsuleEstimate,residualContact,touchdownEstimateG,airbagPeakG,verticalSpeed,horizontalSpeed,impactKE:0.5*(dry+fuel)*(vx*vx+vy*vy),netDecel,averageCrewG,supportForcePerCrew,assessedG,verticalStoppingTime,verticalImpulse,averageGroundSupportForce,averageGroundNetForce:packageId==="C"?null:netDecel===null?null:(dry+fuel)*netDecel,
 limitations:[...(hardware?.failed?["Impact protection capacity exceeded: available-stroke crew load is a required average, not the actual post-failure load."]:[]),...(packageId==="C"?["Airbag first compression uses nonlinear gas pressure; peak vertical support load estimated, time-average load and coupled rolling/rebound not resolved. Rebound height is an ideal sensitivity estimate."]:[]),...(packageId==="C"&&bagInflation<1?["Airbags were not fully inflated at contact."]:[]),...(p.chute&&!chute?["Parachute is not providing drag; atmospheric package performance is incomplete."]:[]),...(integrity===0?["Canopy torn; parachute drag lost."]:integrity<1?["Canopy damaged; effective drag area reduced by 50%."]:[]),...(packageId==="E"?["Sky crane capture conditions were not achieved before ground contact."]:[]),"Horizontal contact assumes flat terrain, constant average compression and Coulomb friction; tipping, rebound, peak shock and post-failure motion not resolved.","Provisional impact equipment ratings are fictional; if capacity is exceeded, residual speed is reported but post-bottoming force is unknown. Terrain, true peak opening/impact shock and crew injury risk are not validated. Failure transient is an instantaneous pre-failure load estimate, not an integrated impulse. Inflation and failure thresholds are fictional classroom assumptions.","A load target is not a survival guarantee.",...(surface==="hypothetical"?["Surface is hypothetical."]:[]),...(p.crush===null?["Unprotected touchdown assumes 0.10 m effective deformation; required stopping load is an estimate, not rated impact protection."]:[])]};
}

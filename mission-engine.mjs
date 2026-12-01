/* Mission Readiness v3 — classroom final-descent model, draft.
   SI units. Local flat surface, constant gravity, stationary atmosphere.
   No certified hardware, injury, terrain, or entry-heating model. */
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
export function simulate({packageId,g,surface="solid",atmosphere=null,burns=[],dt=0.02,maxTime=1200}){
 const p=PACKAGES[packageId];
 requireValue(p,"Unknown landing package");
 requireValue(finite(g)&&g>0,"Positive local gravity required");
 requireValue(finite(dt)&&dt>0&&dt<=0.05&&finite(maxTime)&&maxTime>0&&maxTime<=1800,"Invalid integration settings");
 if(surface!=="solid"&&surface!=="hypothetical")return {status:"alternative mission required",packageId,surface};
 if(atmosphere){
  requireValue(finite(atmosphere.rho0)&&atmosphere.rho0>=0&&finite(atmosphere.scaleHeight)&&atmosphere.scaleHeight>0,"Invalid atmospheric assumptions");
  requireValue(finite(atmosphere.cdArea)&&atmosphere.cdArea>=0,"Provide assumed body drag coefficient × area");
  if(atmosphere.chuteAt!=null)requireValue(p.chute&&finite(atmosphere.chuteAt)&&atmosphere.chuteAt>=0&&atmosphere.chuteAt<=BASE.altitude&&finite(atmosphere.chuteCd)&&atmosphere.chuteCd>0&&atmosphere.rho0>0,"Invalid parachute assumptions");
 }
 const commands=burns.map(b=>({...b})).sort((a,b)=>a.start-b.start);
 for(let i=0;i<commands.length;i++){
  const b=commands[i];
  requireValue(p.powered&&[b.start,b.duration,b.throttle,b.angle].every(finite)&&b.start>=0&&b.duration>0&&b.throttle>=0&&b.throttle<=1,"Invalid burn or package has no powered braking");
  requireValue(!i||b.start>=commands[i-1].start+commands[i-1].duration,"Overlapping burns are not allowed");
 }
 const dry=BASE.dry+p.mass;
 let t=0,x=0,y=BASE.altitude,vx=BASE.vx,vy=BASE.vy,fuel=BASE.fuel,peakFlightG=0,chute=false,displayThrust=0,displayAngle=90,chuteRequested=false,chuteDeferred=false,deployment=null;
 const history=[], sample=()=>history.push({t,x,y,vx,vy,fuel,chute,thrust:displayThrust,angle:displayAngle});
 sample();
 const boundaries=commands.flatMap(b=>[b.start,b.start+b.duration]).sort((a,b)=>a-b);
 while(t<maxTime-1e-9&&y>0&&y<20000){
  let h=Math.min(dt,maxTime-t);
  for(const edge of boundaries)if(edge>t+1e-9){h=Math.min(h,edge-t);break}
  const b=commands.find(b=>t+1e-9>=b.start&&t+1e-9<b.start+b.duration);
  let thrust=b&&fuel>1e-9?BASE.thrust*b.throttle:0;
  displayThrust=thrust;displayAngle=b?.angle??90;
  const rate=thrust/(BASE.isp*BASE.g0);
  if(rate>0)h=Math.min(h,fuel/rate);
  const mass=dry+fuel-rate*h/2;
  const speed=Math.hypot(vx,vy);
  const rho=atmosphere?atmosphere.rho0*Math.exp(-y/atmosphere.scaleHeight):0;
  const q=0.5*rho*speed*speed;
  if(!chute&&atmosphere?.chuteAt!=null&&y<=atmosphere.chuteAt&&vy<0){chuteRequested=true;if(speed<=CHUTE_RULE.maxSpeed&&q<=CHUTE_RULE.maxDynamicPressure){chute=true;deployment={t,altitude:y,speed,dynamicPressure:q};}else chuteDeferred=true;}
  const cdArea=atmosphere?(atmosphere.cdArea+(chute?CHUTE_RULE.area*atmosphere.chuteCd:0)):0;
  const drag=0.5*rho*cdArea*speed*speed;
  const a=(b?.angle||0)*Math.PI/180;
  const px=(thrust*Math.cos(a)-(speed?drag*vx/speed:0))/mass;
  const py=(thrust*Math.sin(a)-(speed?drag*vy/speed:0))/mass;
  const ax=px,ay=py-g;
  let ny=y+vy*h+0.5*ay*h*h;
  if(ny<=0){
   // Locate the surface crossing within the current constant-acceleration step.
   let lo=0,hi=h;
   for(let i=0;i<35;i++){let mid=(lo+hi)/2;if(y+vy*mid+0.5*ay*mid*mid>0)lo=mid;else hi=mid}
   h=hi;ny=0;
  }
  peakFlightG=Math.max(peakFlightG,Math.hypot(px,py)/BASE.g0);
  x+=vx*h+0.5*ax*h*h;y=ny;vx+=ax*h;vy+=ay*h;fuel=Math.max(0,fuel-rate*h);t+=h;
  if(t-history[history.length-1].t>=0.2||y===0)sample();
 }
 if(history[history.length-1].t!==t)sample();
 const common={packageId,g,surface,atmosphere,burns:commands,dt,t,x,y,vx,vy,fuel,initialMass:dry+BASE.fuel,finalMass:dry+fuel,peakFlightG,history,chuteRequested,chuteDeferred,deployment,reserveMet:fuel>=BASE.reserve};
 if(y>0)return {...common,status:"no touchdown within modeled window"};
 const verticalSpeed=Math.max(0,-vy),horizontalSpeed=Math.abs(vx);
 const netDecel=p.crush===null?null:verticalSpeed**2/(2*p.crush);
 const averageCrewG=netDecel===null?null:(netDecel+g)/BASE.g0;
 const supportForcePerCrew=averageCrewG===null?null:100*averageCrewG*BASE.g0;
 const assessedG=averageCrewG===null?null:Math.max(averageCrewG,peakFlightG);
 const status=peakFlightG>BASE.limitG||(assessedG!==null&&assessedG>BASE.limitG)?"exceeds modeled load limit":assessedG===null?"impact load not evaluated":assessedG>BASE.targetG?"above design target":"within modeled load target";
 return {...common,status,verticalSpeed,horizontalSpeed,impactKE:0.5*(dry+fuel)*(vx*vx+vy*vy),netDecel,averageCrewG,supportForcePerCrew,assessedG,
 limitations:[...(p.chute&&!chute?["Parachute did not deploy; atmospheric package performance is incomplete."]:[]),...(chuteDeferred?["Parachute deployment was delayed by the provisional speed or dynamic-pressure envelope."]:[]),...(packageId==="E"?["Sky crane tether lowering and release are not modeled; powered descent only."]:[]),"Vertical impact load only; horizontal stopping and peak impact forces not assessed.","Equipment energy capacity, terrain, chute opening loads and crew injury risk are not validated. Deployment limits are fictional classroom assumptions.","A load target is not a survival guarantee.",...(surface==="hypothetical"?["Surface is hypothetical."]:[]),...(p.crush===null?["No validated effective stopping distance for this package."]:[])]};
}

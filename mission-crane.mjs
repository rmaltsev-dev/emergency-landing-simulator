// Idealized vertical tether lowering with controlled stage hover and separate flyaway.
// Fictional package allocation: all 700 kg equipment and remaining fuel stay on descent stage.
export const CRANE=Object.freeze({stageDry:700,payload:3200,maxTension:50000,maxLength:20,maxLowerSpeed:1,lowerAcceleration:.5,approachTolerance:.5,departureAngle:60,departureTime:3,clearanceM:10});
export function lowerCrane({g,fuel,altitude,vx,vy,base,windX=0}){
 const s=CRANE,initialFuel=fuel,history=[],events=[];
 const out={initialFuel,altitude,approachVx:vx,approachVy:vy,settings:s,history,events};
 let t=0,z=altitude,peakTension=0,peakThrust=0,peakCrewG=0;
 const finish=(status,extra={})=>({...out,status,fuel,usedFuel:initialFuel-fuel,t,peakTension,peakThrust,peakCrewG,payloadAltitude:z,...extra});
 if(altitude<1||altitude>s.maxLength||Math.abs(vx)>s.approachTolerance||Math.abs(vy)>s.approachTolerance)return finish("sky crane approach outside capture envelope");
 if(Math.abs(windX)>1e-9)return finish("sky crane wind stabilization unresolved");
 const speed=Math.min(s.maxLowerSpeed,Math.sqrt(altitude*s.lowerAcceleration)),ramp=speed/s.lowerAcceleration,coast=Math.max(0,(altitude-speed*ramp)/speed);
 let v=0;
 history.push({t,y:z,vy:0,stageY:altitude,stageX:0,fuel,crewG:g/base.g0,phase:"lowering"});
 for(const [duration,a] of [[ramp,-s.lowerAcceleration],[coast,0],[ramp,s.lowerAcceleration]]){
  let elapsed=0;
  while(elapsed<duration-1e-10){
   const h=Math.min(.02,duration-elapsed),tension=s.payload*(g+a),thrust=(s.stageDry+fuel)*g+tension;
   peakTension=Math.max(peakTension,tension);peakThrust=Math.max(peakThrust,thrust);peakCrewG=Math.max(peakCrewG,tension/s.payload/base.g0);
   if(tension<0||tension>s.maxTension)return finish("sky crane tether tension outside limits");
   if(thrust>base.thrust)return finish("sky crane insufficient hover thrust");
   const use=thrust*h/(base.isp*base.g0);
   if(use>fuel)return finish("sky crane fuel exhausted during lowering");
   fuel-=use;z+=v*h+.5*a*h*h;v+=a*h;t+=h;elapsed+=h;
   history.push({t,y:Math.max(0,z),vy:v,stageY:altitude,stageX:0,fuel,crewG:tension/s.payload/base.g0,thrust,tension,phase:"lowering"});
  }
 }
 z=0;events.push({t,type:"sky crane payload contact and tether release"});
 const releaseFuel=fuel,releaseTime=t;
 let sx=0,sy=altitude,ux=0,uy=0;
 const angle=s.departureAngle*Math.PI/180;
 for(let elapsed=0;elapsed<s.departureTime-1e-10;){
  const h=Math.min(.02,s.departureTime-elapsed),use=base.thrust*h/(base.isp*base.g0);
  if(use>fuel)return finish("sky crane departure fuel insufficient",{released:true,releaseFuel,releaseTime,stageX:sx,stageY:sy});
  const mass=s.stageDry+fuel-use/2,ax=base.thrust*Math.cos(angle)/mass,ay=base.thrust*Math.sin(angle)/mass-g;
  sx+=ux*h+.5*ax*h*h;sy+=uy*h+.5*ay*h*h;ux+=ax*h;uy+=ay*h;fuel-=use;t+=h;elapsed+=h;
  history.push({t,y:0,vy:0,stageY:sy,stageX:sx,fuel,crewG:g/base.g0,thrust:base.thrust,tension:0,stageVx:ux,stageVy:uy,phase:"departure"});
  if(sy<=0)return finish("sky crane departure stage ground collision",{released:true,releaseFuel,releaseTime,stageX:sx,stageY:sy});
 }
 const cleared=sx>=s.clearanceM&&sy>=altitude;
 return finish(cleared?"sky crane controlled release and modeled clearance":"sky crane departure clearance not achieved",{released:true,releaseFuel,releaseTime,stageX:sx,stageY:sy,cleared,releaseSpeed:0,limitations:["Ideal hover capture resets residual approach velocities within 0.5 m/s; capture transient not resolved.","Vertical tether, no swing, no drag on separated bodies, no terrain or plume interaction.","Departure checks initial clearance only; subsequent stage trajectory and crash location unresolved."]});
}

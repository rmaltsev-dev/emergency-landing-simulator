// Classroom design envelope, not certified hardware or a structural/thermal solver.
// Pressure limits are differential pressure, not absolute external pressure.
export const ENV_LIMITS=Object.freeze({cabinPa:101325,maxOutwardPa:120000,maxInwardPa:100000,screenMinK:90,screenMaxK:400});
export function assessEnvironment({world,mode,evidence={},reference=null,result,limits=ENV_LIMITS}){
 const issues=[],unknowns=[];
 const solid=result.surface==="solid"||result.surface==="hypothetical";
 if(!solid)return {status:"alternative mission required",issues:["No confirmed solid landing surface."],unknowns:[],limits};
 const model=result.atmosphere;
 // A no-drag control must not erase known ambient pressure.
 const profile=mode==="vacuum"?reference:model;
 const pressureAt=y=>profile?profile.rho0*result.g*profile.scaleHeight*Math.exp(-Math.max(0,y)/profile.scaleHeight):null;
 const negligible=["Moon","Mercury","Io","Europa","Ganymede","Pluto"].includes(world);
 const samples=result.history??[];
 const pressures=profile?samples.map(p=>pressureAt(p.y)):negligible?[evidence.pressurePa??0]:[];
 const maxExternal=pressures.length?Math.max(...pressures):null,minExternal=pressures.length?Math.min(...pressures):null;
 const maxOutward=minExternal===null?null:Math.max(0,limits.cabinPa-minExternal);
 const maxInward=maxExternal===null?null:Math.max(0,maxExternal-limits.cabinPa);
 if(maxOutward===null)unknowns.push("Ambient pressure not established.");
 if(maxOutward>limits.maxOutwardPa)issues.push("Outward cabin pressure differential exceeds provisional limit.");
 if(maxInward>limits.maxInwardPa)issues.push("Inward cabin pressure differential exceeds provisional limit.");
 const tempK=profile?.tempK??evidence.tempK??null;
 if(tempK===null)unknowns.push("Local external temperature not established; equilibrium/brightness temperature is not substituted.");
 else if(tempK<limits.screenMinK||tempK>limits.screenMaxK)unknowns.push("Ambient temperature outside screening range; use modeled component temperatures for thermal outcome.");
 if(mode==="vacuum"&&reference)unknowns.push("No-drag control is not a realistic trajectory for this atmosphere.");
 if(mode==="custom")unknowns.push("Custom atmosphere provenance and temperature require review.");
 if(result.surface==="hypothetical")unknowns.push("Landing surface and atmospheric scenario are conditional.");
 if(["B","F"].includes(result.packageId)&&(!model||model.rho0===0))unknowns.push("Parachute braking unavailable in this modeled atmosphere.");
 unknowns.push("Hull geometry, buckling, heat transfer, radiation, chemical compatibility and material qualification not evaluated.");
 return {status:issues.length?"outside provisional environmental envelope":maxExternal===null||tempK===null?"environment unresolved":"conditional screening only",issues,unknowns,limits,maxExternal,minExternal,maxOutward,maxInward,tempK,pressureBasis:profile?(mode==="vacuum"?"reference atmosphere, not no-drag control":"modeled atmosphere"):negligible?"negligible atmosphere approximation":"unknown"};
}

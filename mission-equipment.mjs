// Proposed classroom hardware procurement specifications, not measured material limits.
// Qualification bands refer to component operating temperature, NOT ambient air temperature.
// Material families describe assumed construction; no exact alloy/laminate certification is implied.
export const COMPONENTS=Object.freeze({
 hull:{name:"Pressure hull",construction:"Aluminum alloy shell, insulated joints and seals",minK:180,maxK:400,node:"hull"},
 engine:{name:"Emergency propulsion",construction:"Metal combustion chamber, insulated feed lines and valves",minK:230,maxK:340,node:null},
 legs:{name:"Landing legs",construction:"Titanium alloy struts, metallic joints and energy absorbers",minK:120,maxK:450,node:null},
 canopy:{name:"Parachute",construction:"Woven aramid fabric, load tapes and suspension lines",minK:150,maxK:420,node:null},
 airbags:{name:"Airbags",construction:"Coated woven aramid fabric, sealed bladder and regulated gas supply",minK:180,maxK:380,node:null},
 crush:{name:"Crush structure",construction:"Aluminum honeycomb with metallic face sheets",minK:120,maxK:450,node:null},
 tether:{name:"Sky crane tether",construction:"Steel cable, powered winch and insulated release mechanism",minK:180,maxK:400,node:null},
 shield:{name:"Heat shield",construction:"Insulating ablative composite on structural backing",minK:null,maxK:900,node:"shield"}
});
export const PACKAGE_COMPONENTS=Object.freeze({A:["hull","engine","legs"],B:["hull","engine","shield","canopy"],C:["hull","engine","airbags"],D:["hull","engine","crush"],E:["hull","engine","tether"],F:["hull","shield","canopy","crush"]});
export function equipmentSpecs(id){return (PACKAGE_COMPONENTS[id]??[]).map(key=>({key,...COMPONENTS[key]}))}
export function assessEquipment({result,environment=result.environment,thermal=result.thermal}){
 const ambient=environment?.tempK??null;
 const components=equipmentSpecs(result.packageId).map(c=>{
  const min=c.node==="hull"?thermal?.minHullK:null;
  const max=c.node==="hull"?thermal?.peakHullK:c.node==="shield"?thermal?.peakShieldK:null;
  const measured=Number.isFinite(max)&&(c.minK===null||Number.isFinite(min));
  const exceeded=(Number.isFinite(min)&&c.minK!==null&&min<c.minK)||(Number.isFinite(max)&&max>c.maxK);
  const ambientConcern=Number.isFinite(ambient)&&((c.minK!==null&&ambient<c.minK)||ambient>c.maxK);
  let status=exceeded?"modeled temperature outside provisional band":measured?"within modeled temperature band":ambientConcern?"ambient exposure concern; component temperature unresolved":"component temperature unresolved";
  if(c.key==="canopy"&&(!result.atmosphere||result.atmosphere.rho0===0))status="no aerodynamic braking in modeled atmosphere";
  else if(c.key==="canopy"&&result.chuteState==="torn")status="modeled canopy failure";
  else if(c.key==="canopy"&&result.chuteState==="damaged")status="modeled canopy damage";
  if(["legs","airbags","crush"].includes(c.key)&&result.hardware?.failed)status="modeled impact capacity exceeded";
  if(c.key==="hull"&&environment?.limits&&((environment.maxInward??0)>environment.limits.maxInwardPa||(environment.maxOutward??0)>environment.limits.maxOutwardPa))status="provisional hull pressure limit exceeded";
  return {...c,modeledMinK:min??null,modeledMaxK:max??null,ambientConcern,status};
 });
 return {basis:"Proposed fictional assembled-component qualification bands; not material data or certified ratings.",components,limitations:["Unmodeled component temperatures are not replaced by ambient temperature. No automatic thermal derating, rupture, ablation or engine failure inferred from ambient exposure.","Engine chamber temperature is not the feed-system operating temperature. Thermal bands refer to assembly exposure, not combustion temperature.","Radiation, chemical compatibility, fatigue, joints, coatings and material-specific strength curves require separate validation."]};
}

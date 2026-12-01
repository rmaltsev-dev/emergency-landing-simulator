// Approximate classroom scenarios, not measured site-specific atmosphere profiles.
// Density and scale height are rounded illustrative inputs; body CdA and chute Cd are engineering assumptions.
export const ATMOSPHERES = {
 Earth:{rho0:1.225,scaleHeight:8500,label:"Earth-like training approximation"},
 Mars:{rho0:0.020,scaleHeight:11000,label:"Thin Mars atmosphere approximation"},
 Titan:{rho0:5.3,scaleHeight:20000,label:"Dense Titan atmosphere approximation"},
 Venus:{rho0:65,scaleHeight:15000,label:"Dense Venus atmosphere approximation; heat and pressure survival not modeled"}
};
export const HYPOTHETICAL = {
 thin:{rho0:.02,scaleHeight:11000,label:"Hypothetical thin atmosphere (not observed)"},
 dense:{rho0:1.225,scaleHeight:8500,label:"Hypothetical dense atmosphere (not observed)"}
};
export const CHUTE_RULE = Object.freeze({inflationTime:2,damagePressure:3000,failurePressure:6000,damageForce:250000,failureForce:500000,area:200});
// Fictional classroom canopy strength and inflation parameters, not a certified parachute rating.

// Published reference conditions, separate from rounded flight-model inputs.
export const ENVIRONMENT_EVIDENCE={
 Earth:{pressurePa:101325,tempK:288,gas:"N2/O2",entryKm:120,source:"https://atmos.nmsu.edu/education_and_outreach/encyclopedia/atmospheric_parameters.htm"},
 Mars:{pressurePa:636,tempK:214,gas:"CO2",entryKm:120,source:"https://nssdc.gsfc.nasa.gov/planetary/factsheet/marsfact.html"},
 Titan:{pressurePa:146700,tempK:93.65,gas:"N2/methane",entryKm:800,source:"https://tfaws.nasa.gov/wp-content/uploads/TFAWS23-AT-15-Presentation.pdf"},
 Venus:{pressurePa:9200000,tempK:737,gas:"CO2",entryKm:130,source:"https://nssdc.gsfc.nasa.gov/planetary/factsheet/venusfact.html"},
 "TRAPPIST-1 d":{pressurePa:null,tempK:null,gas:"Unknown; thin secondary atmosphere, cloudy atmosphere or airless surface remain possible",source:"https://science.nasa.gov/missions/webb/webb-narrows-atmospheric-possibilities-for-earth-sized-exoplanet-trappist-1-d/"}
};
export function isothermalScenario(pressurePa,tempK,molarMass,g,label){
 const R=8.314462618;
 return {rho0:pressurePa*molarMass/(R*tempK),scaleHeight:R*tempK/(molarMass*g),pressurePa,tempK,molarMass,label};
}
export function trappistDScenario(mode,g){
 // Illustrative inputs within published plausible classes, not retrieved exact model profiles.
 // Gialluca et al. 2026 https://doi.org/10.3847/PSJ/ae6cef
 return mode==="thin"?isothermalScenario(600,280,.044,g,"Research-informed thin CO2 scenario; pressure and temperature assumed"):
 mode==="dense"?isothermalScenario(100000,300,.028,g,"Research-informed cloudy N2 scenario; pressure and temperature assumed"):null;
}
export function localAtmosphere(atmosphere,g,y,vx,vy){
 if(!atmosphere)return {pressurePa:0,density:0,dynamicPressure:0};
 const density=atmosphere.rho0*Math.exp(-Math.max(0,y)/atmosphere.scaleHeight);
 return {pressurePa:density*g*atmosphere.scaleHeight,density,dynamicPressure:.5*density*((vx-(atmosphere.windX??0))**2+vy**2)};
}

// Reference profiles use a common pressure-temperature-composition basis,
// with density and scale height derived using the selected classroom gravity.
export const REFERENCE_PROFILES=Object.freeze({
 Earth:{pressurePa:101325,tempK:288.15,molarMass:.0289644,kind:"standard atmosphere",source:"https://nssdc.gsfc.nasa.gov/planetary/factsheet/"},
 Mars:{pressurePa:636,tempK:214,molarMass:.04349,kind:"published mean reference; site and season vary",source:"https://nssdc.gsfc.nasa.gov/planetary/factsheet/marsfact.html?level=1"},
 Titan:{pressurePa:146700,tempK:93.65,molarMass:.02734,densityReference:5.43,kind:"Huygens pressure and temperature; NASA near-surface engineering density; effective exponential scale height",source:"https://doi.org/10.1038/nature04314",compositionSource:"https://ntrs.nasa.gov/api/citations/20220016292/downloads/TM-20220016292.pdf"},
 Venus:{pressurePa:9200000,tempK:737,molarMass:.04345,kind:"rounded planetary reference; ideal-gas approximation at high pressure",source:"https://nssdc.gsfc.nasa.gov/planetary/factsheet/"}
});
export function referenceProfile(world,g){
 const r=REFERENCE_PROFILES[world];if(!r)return null;
 const p={...r,...isothermalScenario(r.pressurePa,r.tempK,r.molarMass,g,r.kind),source:r.source};if(r.densityReference){p.rho0=r.densityReference;p.scaleHeight=r.pressurePa/(p.rho0*g);}return p;
}
export function atmosphereOptions(world,g){
 if(REFERENCE_PROFILES[world])return {preset:referenceProfile(world,g)};
 if(world==="TRAPPIST-1 d")return {thin:trappistDScenario("thin",g),dense:trappistDScenario("dense",g)};
 return {};
}

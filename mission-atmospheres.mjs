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
 Titan:{pressurePa:146700,tempK:93.65,gas:"N2/methane",entryKm:800,source:"https://doi.org/10.1038/nature04314"},
 Venus:{pressurePa:9200000,tempK:737,gas:"CO2",entryKm:130,source:"https://nssdc.gsfc.nasa.gov/planetary/factsheet/venusfact.html"},
 "TRAPPIST-1 d":{pressurePa:null,tempK:null,gas:"Unknown; thin secondary atmosphere, cloudy atmosphere or airless surface remain possible",source:"https://science.nasa.gov/missions/webb/webb-narrows-atmospheric-possibilities-for-earth-sized-exoplanet-trappist-1-d/"}
};
export function isothermalScenario(pressurePa,tempK,molarMass,g,label){
 const R=8.314462618;
 return {rho0:pressurePa*molarMass/(R*tempK),scaleHeight:R*tempK/(molarMass*g),pressurePa,tempK,molarMass,label};
}
export function trappistDScenario(mode,g){
 // Independent classroom sensitivity inputs inspired by published atmosphere classes, not retrieved profiles or established pressure bounds.
 // Gialluca et al. 2026 https://doi.org/10.3847/PSJ/ae6cef
 return mode==="thin"?isothermalScenario(600,280,.044,g,"Classroom thin CO2 sensitivity scenario; pressure, temperature and composition assumed; not a published habitable profile"):
 mode==="dense"?isothermalScenario(100000,300,.028,g,"Hypothetical N2 sensitivity scenario; pressure and temperature assumed, clouds not modeled"):null;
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
 Venus:{pressurePa:9200000,tempK:737,molarMass:.04345,kind:"rounded planetary reference; ideal-gas approximation at high pressure",source:"https://nssdc.gsfc.nasa.gov/planetary/factsheet/venusfact.html"}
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

const RARE_SOURCE="https://assets.cambridge.org/97805218/44123/excerpt/9780521844123_excerpt.pdf";
const STUDY="https://doi.org/10.3847/PSJ/ae6cef";
const WEBB="https://science.nasa.gov/mission/webb/science-overview/science-explainers/what-is-webb-revealing-about-the-trappist-1-system/";
const BC="https://www.nature.com/articles/s41550-026-02806-9";
Object.assign(ENVIRONMENT_EVIDENCE,{
 Pluto:{pressurePa:1.3,tempK:null,gas:"Nitrogen-dominated; approximate reference pressure, seasonally variable. NASA surface temperature range 24–38 K is not a local air temperature profile. No-drag approximation.",source:"https://nssdc.gsfc.nasa.gov/planetary/factsheet/plutofact.html?level=1"},
 Moon:{pressurePa:null,tempK:null,gas:"Collisionless exosphere; no conventional parachute braking.",source:RARE_SOURCE},
 Mercury:{pressurePa:null,tempK:null,gas:"Collisionless exosphere; extreme surface temperature variation.",source:RARE_SOURCE},
 Io:{pressurePa:null,tempK:null,gas:"Tenuous variable sulfur dioxide atmosphere; vacuum drag approximation.",source:"https://science.nasa.gov/jupiter/moons/io/"},
 Europa:{pressurePa:1e-7,tempK:null,gas:"Order-of-magnitude oxygen exosphere pressure; icy surface; not a collisional drag profile.",source:RARE_SOURCE},
 Ganymede:{pressurePa:1e-7,tempK:null,gas:"Order-of-magnitude oxygen exosphere pressure; icy surface; not a collisional drag profile.",source:RARE_SOURCE},
 Jupiter:{pressurePa:null,referencePressurePa:100000,tempK:165,density:0.16,windMax:150,gas:"Hydrogen and helium; values at 1 bar, NOT a solid surface.",source:"https://nssdc.gsfc.nasa.gov/planetary/factsheet/jupiterfact.html"},
 Neptune:{pressurePa:null,referencePressurePa:100000,tempK:72,density:0.45,windMax:580,gas:"Hydrogen, helium, methane; values at 1 bar, NOT a solid surface.",source:"https://nssdc.gsfc.nasa.gov/planetary/factsheet/neptunefact.html"},
 "TRAPPIST-1 b":{pressurePa:null,tempK:null,brightnessTempK:490,gas:"Bare rock favored; thin oxygen atmosphere possible in models; thick atmosphere disfavored.",source:BC,scenarioSource:STUDY},
 "TRAPPIST-1 c":{pressurePa:null,tempK:null,brightnessTempK:369,gas:"Airless or thin oxygen-rich atmosphere; thick atmosphere disfavored.",source:BC,scenarioSource:STUDY},
 "TRAPPIST-1 d":{...ENVIRONMENT_EVIDENCE["TRAPPIST-1 d"],scenarioSource:STUDY},
 "TRAPPIST-1 e":{pressurePa:null,tempK:null,gas:"Atmosphere unconfirmed; thick hydrogen or CO2-dominated atmospheres disfavored by observations.",source:"https://science.nasa.gov/missions/webb/nasa-webb-looks-at-earth-sized-habitable-zone-exoplanet-trappist-1-e/",scenarioSource:STUDY},
 "TRAPPIST-1 f":{pressurePa:null,tempK:null,gas:"Unconfirmed atmosphere; published outgassing models exist.",source:WEBB,scenarioSource:STUDY},
 "TRAPPIST-1 g":{pressurePa:null,tempK:null,gas:"Unconfirmed atmosphere; published outgassing models exist.",source:WEBB,scenarioSource:STUDY},
 "TRAPPIST-1 h":{pressurePa:null,tempK:null,gas:"Unconfirmed atmosphere; published outgassing models exist.",source:WEBB,scenarioSource:STUDY},
 "Kepler-10 b":{pressurePa:null,tempK:null,gas:"Highly irradiated rocky planet; atmospheric profile not established in this database.",source:"https://exoplanet.ipac.caltech.edu/overview/Kepler-10%20b"},
 "LHS 1140 b":{pressurePa:null,tempK:null,gas:"Water-rich interpretation supported; hydrogen-rich atmosphere disfavored; solid landing site unconfirmed.",source:"https://authors.library.caltech.edu/records/w3vt2-5bb83"},
 "55 Cancri e":{pressurePa:null,tempK:null,gas:"Possible CO or CO2 atmosphere; probable magma ocean; solid landing conditions unconfirmed.",source:"https://www.jpl.nasa.gov/news/nasas-webb-hints-at-possible-atmosphere-surrounding-rocky-exoplanet/"},
 "GJ 1214 b":{pressurePa:null,tempK:null,brightnessTempK:553,gas:"Reflective high-metallicity atmosphere; cloud/haze; no confirmed solid landing site.",source:"https://science.nasa.gov/universe/exoplanets/nasas-webb-takes-closest-look-yet-at-mysterious-planet/"},
 "K2-18 b":{pressurePa:null,tempK:null,gas:"Methane and CO2 observed; sub-Neptune; surface conditions unconfirmed.",source:"https://science.nasa.gov/missions/webb/webb-discovers-methane-carbon-dioxide-in-atmosphere-of-k2-18-b/"}
});
// Explicit engineering sensitivity cases, NOT retrieved climate-model profiles.
// b/c pressures below modeled emission constraints in Gialluca et al.
export function researchScenario(world,mode,g){
 if(!["thin","dense"].includes(mode))return null;
 if(world==="TRAPPIST-1 d"){const p=trappistDScenario(mode,g);return {...p,source:STUDY};}
 const cases={
 "TRAPPIST-1 b":[[100,490,.032],[800,490,.032]],
 "TRAPPIST-1 c":[[100,369,.032],[10000,369,.032]],
 "TRAPPIST-1 e":[[1000,250,.044],[75000,280,.028]],
 "TRAPPIST-1 f":[[100,220,.044],[50000,250,.044]],
 "TRAPPIST-1 g":[[100,200,.044],[50000,240,.044]],
 "TRAPPIST-1 h":[[100,175,.044],[10000,200,.044]]
 };
 const extra={
 "Kepler-10 b":{cases:[[10,1800,.044],[80,2500,.044]],source:"https://doi.org/10.1088/2041-8205/741/2/l30",note:"Rock-vapor sensitivity, representative SiO molar mass; pressure and local gas temperature are classroom assumptions inspired by a lava-ocean model; no measured pressure."},
 "55 Cancri e":{cases:[[1000,1800,.028],[100000,2000,.044]],source:"https://doi.org/10.1038/s41586-024-07432-x",note:"CO/CO2 sensitivity; pressures and local gas temperatures assumed, not retrieved; magma ocean evidence makes solid landing especially speculative."},
 "LHS 1140 b":{cases:[[100000,250,.028],[500000,280,.044]],source:"https://doi.org/10.3847/2041-8213/ad5afa",note:"N2 and CO2 sensitivity cases; 1 and 5 bar classroom scenarios, local gas temperatures assumed; ice or solid landing site hypothetical."}
 };
 const x=extra[world];if(x){const [p,t,m]=x.cases[mode==="thin"?0:1];return {...isothermalScenario(p,t,m,g,x.note),source:x.source};}
 const c=cases[world];if(!c)return null;
 const [p,t,m]=c[mode==="thin"?0:1];
 return {...isothermalScenario(p,t,m,g,"Research-informed sensitivity case; pressure, gas and local temperature assumed independently, not an exact published climate solution"),source:STUDY};
}

// Compatibility note does not claim observed surface conditions.
export function missionFeasibility(world){
 if(world.surface==="none")return {kind:"alternative",reason:"No conventional solid landing surface.",next:"Propose atmospheric recovery or rendezvous above a defined pressure level; this simulator does not model that trajectory."};
 if(world.surface==="unconfirmed")return {kind:"alternative",reason:"No confirmed accessible solid surface.",next:"Propose atmospheric recovery or orbital rendezvous; state the unknown depth and pressure of any interface."};
 if(world.surface==="hypothetical")return {kind:"conditional",reason:"Solid landing site and local environmental conditions are assumptions.",next:"Justify the assumed site and compare at least two environmental cases."};
 return {kind:"surface",reason:"Solid surface exists; local terrain not resolved.",next:"Evaluate the landing package."};
}

// Audit 2026-12-01: source scope, not a certification of all legacy evidence fields.
export const SOURCE_AUDIT=Object.freeze({
 Earth:"Standard sea-level classroom reference; not local Albuquerque conditions.",
 Mars:"NASA fact sheet confirms 636 Pa at mean radius, approximate 214 K and molar mass 43.49 g/mol. Seasonal and site variation; derived isothermal density is not measured density.",
 Titan:"Huygens measured 146700 Pa and 93.65 K at landing site (doi:10.1038/nature04314); NASA TM-20220016292 section 2.1 gives 5.43 kg/m3. Effective scale height derived, not measured.",
 Venus:"NASA Venus fact sheet confirms 92 bar, 737 K, 43.45 g/mol; ideal gas density is a simplified estimate, not measured 65 kg/m3.",
 Pluto:"NASA Pluto fact sheet: approximately 13 microbar (1.3 Pa), surface temperature 24–38 K; no-drag control remains an approximation.",
 Moon:"Exosphere, no conventional continuum drag; pressure unset.",Mercury:"Exosphere, no conventional continuum drag; pressure unset.",Io:"Rare variable atmosphere; numerical profile unresolved.",Europa:"Catling and Kasting excerpt p.10 supports order-of-magnitude oxygen pressure 1e-8 to 1e-7 Pa.",Ganymede:"Same excerpt p.10 supports roughly 1e-7 Pa oxygen pressure.",
 Jupiter:"Classroom gravity is calculated, not effective rotating 1-bar gravity; detailed atmospheric reference values pending recheck.",Neptune:"Classroom gravity is calculated; detailed atmospheric reference values pending recheck.",
 ...Object.fromEntries(["b","c","d","e","f","g","h"].map(letter=>["TRAPPIST-1 "+letter,"NASA Webb overview supports qualitative atmospheric uncertainty; Gialluca et al. 2026 supports tenuous outgassing model classes, not exact classroom pressure/temperature pairs. Brightness/equilibrium numbers pending individual verification."])),
 "Kepler-10 b":"Specific vapor-pressure source and model range pending verification.", "55 Cancri e":"Hu et al. 2024 supports CO/CO2 atmosphere interpretation and possible magma ocean, not numerical classroom pressure or local temperature.", "LHS 1140 b":"Damiano et al. 2024 supports water-rich interpretation and disfavors H2-rich atmospheres; exact case pressures and solid site not established.", "GJ 1214 b":"NASA Webb 2023 summary supports reflective atmosphere and heavier molecules; 553 K approximate dayside emission temperature, not local air temperature.", "K2-18 b":"NASA Webb 2023 summary supports methane and CO2 inference; surface and equilibrium-temperature number not established by this check."
});

// Source audit 2026-12-01: evidence is distinct from numerical sensitivities.
// Unverified ancillary temperature numbers omitted; no changes to trajectory inputs.
const auditNotes={
 Earth:"Standard sea-level training reference; exact reference citation pending audit.",
 Mars:"NASA fact sheet: 636 Pa at mean radius, average 214 K; actual pressure varies seasonally.",
 Titan:"Huygens measured 146700 Pa and 93.65 K at its landing site; NASA TM-20220016292 reports engineering density 5.43 kg/m³.",
 Venus:"NASA fact sheet: 92 bar, 737 K, about 65 kg/m³. Flight density derived from ideal gas, not exact real-gas behavior.",
 Pluto:"Order-of-magnitude pressure only, seasonal variability; exact 2015 radio reference not independently checked here.",
 Moon:"Catling and Kasting textbook: rarefied exosphere; zero-drag approximation.",
 Mercury:"Catling and Kasting textbook: rarefied exosphere; zero-drag approximation.",
 Io:"Tenuous variable atmosphere; exact pressure not established here.",
 Europa:"Catling and Kasting: oxygen partial pressure of order 10^-7 to 10^-8 Pa; indicative, not site-specific total pressure.",
 Ganymede:"Catling and Kasting: oxygen partial pressure of order 10^-7 Pa; indicative, not site-specific total pressure.",
 Jupiter:"NASA fact sheet uses radius/gravity at 1 bar, not a solid surface; ancillary weather values not independently checked here.",
 Neptune:"NASA fact sheet uses radius/gravity at 1 bar, not a solid surface; ancillary weather values not independently checked here.",
 "TRAPPIST-1 b":"Gillon 2026 dayside brightness 490 ±17 K; airless favored. Gialluca model O2 pressure bound ~0.01 bar; not measured pressure.",
 "TRAPPIST-1 c":"Gillon 2026 dayside brightness 369 ±23 K; airless or tenuous O2. Gialluca model O2 pressure bound ~0.2 bar; not measured pressure.",
 "TRAPPIST-1 d":"NASA: thick H2 disfavored; Gialluca modeled potentially habitable cases 0.05–2 bar. Our cases are independent engineering sensitivities, not exact climate solutions.",
 "TRAPPIST-1 e":"NASA: thick H2 disfavored; Gialluca modeled potentially habitable cases 0.5–1 bar. No measured ground pressure.",
 "TRAPPIST-1 f":"Gialluca modeled outgassed atmospheres; no measured local pressure or temperature.",
 "TRAPPIST-1 g":"Gialluca modeled outgassed atmospheres; no measured local pressure or temperature.",
 "TRAPPIST-1 h":"Gialluca modeled outgassed atmospheres; no measured local pressure or temperature.",
 "Kepler-10 b":"Rouan 2011 lava-ocean interpretation, not a verified pressure profile; full-text pressure claim not checked.",
 "LHS 1140 b":"Cadieux 2024 and Damiano 2024 support water-rich interpretation; N2 tentative; classroom pressures assumed.",
 "55 Cancri e":"Hu 2024 indicates volatile atmosphere likely CO or CO2, potentially sustained by magma ocean; local pressure unknown.",
 "GJ 1214 b":"Kempton 2023: high-metallicity atmosphere with reflective clouds/haze; dayside brightness 553 ±9 K, not ground temperature.",
 "K2-18 b":"NASA Webb methane and CO2 observations; ocean interpretation hypothetical, no confirmed accessible solid surface."
};
for(const [world,note] of Object.entries(auditNotes))ENVIRONMENT_EVIDENCE[world].auditNote=note;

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
export const CHUTE_RULE = Object.freeze({maxSpeed:100,maxDynamicPressure:1500,area:200});
// Fictional classroom deployment envelope, not a certified parachute rating.

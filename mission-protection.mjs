// Required contact protection, not a claim that a heat shield supplies it.
export function requiredProtection({mass,g,verticalSpeed,horizontalSpeed,g0=9.81}){
 const energy=.5*mass*verticalSpeed**2;
 const strokeFor=limit=>limit*g0>g?energy/(mass*(limit*g0-g)):null;
 return {verticalEnergy:energy,horizontalEnergy:.5*mass*horizontalSpeed**2,targetStroke:strokeFor(4),limitStroke:strokeFor(8),basis:"Ideal constant average vertical support load only. No specified impact absorber; horizontal stopping, peak force and actual shield deformation unresolved."};
}
// Sensitivity comparison: linear rising net support versus constant net support.
// This is not the qualified force-displacement curve of any package.
export function progressiveSensitivity({mass,g,verticalSpeed,stroke,forceLimit}){
 const energy=.5*mass*verticalSpeed**2,weight=mass*g,netMax=Math.max(0,forceLimit-weight);
 const capacity=.5*netMax*stroke;
 const compression=netMax>0?Math.min(stroke,Math.sqrt(2*energy*stroke/netMax)):stroke;
 const peakForce=weight+netMax*compression/stroke;
 return {capacity,compression,peakForce,peakG:peakForce/(mass*9.81),residualEnergy:Math.max(0,energy-capacity),failed:forceLimit<=weight||energy>capacity,basis:"Illustrative linear rise from weight to rated force over full stroke; not used for mission classification or horizontal contact."};
}

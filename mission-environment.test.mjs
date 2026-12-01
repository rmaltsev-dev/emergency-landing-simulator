import {assessEnvironment} from "./mission-environment.mjs";
import {referenceProfile,ENVIRONMENT_EVIDENCE} from "./mission-atmospheres.mjs";
import {EARTH,WORLDS} from "./mission-worlds.mjs";
function check(ok,msg){if(!ok)throw Error(msg)}
function run(name,mode="preset",pkg="A"){const w=[EARTH,...WORLDS].find(x=>x.name===name),reference=referenceProfile(name,w.g);return assessEnvironment({world:name,mode,evidence:ENVIRONMENT_EVIDENCE[name],reference,result:{surface:w.surface,g:w.g,packageId:pkg,atmosphere:mode==="vacuum"?null:reference,history:[{y:2000},{y:0}]}})}
check(run("Venus").maxInward>9e6,"Venus differential");
check(run("Venus","vacuum").status==="outside provisional environmental envelope","No drag does not erase pressure");
check(run("Earth").maxInward<1e-6,"Earth reference");
check(run("Moon","vacuum","F").issues.some(x=>x.includes("Parachute")),"Airless chute");
check(run("TRAPPIST-1 d","vacuum").status==="environment unresolved","Unknown not zero");
check(run("Jupiter").status==="alternative mission required","No surface");
check(run("Titan").maxInward<100000,"Titan pressure");
console.log("7 environmental screening checks passed");

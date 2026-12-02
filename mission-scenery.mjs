// Illustrative procedural scenery, NOT topographic data or collision geometry.
const palettes={
 "Mars":["#392b32","#c68e69","#97654e","#70412e","#a86a43","#492b24","dust"],
 "Titan":["#583a20","#e0a65d","#a17b46","#655037","#8b6a40","#443526","haze"],
 "Moon":["#03050b","#080b13","#777a80","#44474f","#77777a","#35363b","vacuum"],
 "Europa":["#020510","#0c1425","#a9b9c8","#657b91","#d4dce0","#815c54","ice"],
 "TRAPPIST-1 d":["#29141d","#a96559","#745050","#4d3439","#88645b","#39292e","hypothetical"],
 "Earth":["#224d80","#9fc8e4","#63838c","#456c5b","#647d50","#394c35","air"],
 "Venus":["#594326","#d4ae65","#967749","#765330","#9b7043","#4d3626","haze"],
 "Io":["#070912","#191820","#9c8b47","#736333","#c4a85a","#65502c","vacuum"],
 "Pluto":["#050710","#11182a","#a8a5aa","#6e6777","#b1a0a0","#514552","ice"],
 "Mercury":["#03050b","#0a0d15","#88807b","#504943","#82766d","#423a36","vacuum"],
 "Ganymede":["#03050b","#101827","#8a929e","#5c626e","#a0a4a8","#544f50","ice"]
};
const fallback=["#160f1d","#70515e","#82717b","#524652","#8b777a","#42383e","hypothetical"];
const mod=(n,m)=>((n%m)+m)%m;
const noise=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)};
function ridge(ctx,W,H,base,amp,shift,color,seed){ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(0,H);for(let x=-12;x<=W+12;x+=4){const u=(x+shift)/100;const i=Math.floor(u),f=u-i,k=f*f*(3-2*f);const n=noise(i+seed)*(1-k)+noise(i+1+seed)*k;ctx.lineTo(x,base-amp*(.25+.75*n)-Math.sin(u*2.7+seed)*amp*.12)}ctx.lineTo(W,H);ctx.closePath();ctx.fill()}
export function drawLandscape(ctx,W,H,world,point,packageId,atmosphere){
 const p=palettes[world]||fallback,alt=Math.max(0,point?.y??2000),x=point?.x??0,ground=H-48;
 if(["Jupiter","Neptune","GJ 1214 b","K2-18 b"].includes(world)){ctx.fillStyle="#101d31";ctx.fillRect(0,0,W,H);ctx.fillStyle="#ffc26b";ctx.font="bold 16px system-ui";ctx.fillText(world.toUpperCase()+" // NO CONFIRMED SOLID LANDING SURFACE",20,35);ctx.font="13px system-ui";ctx.fillText("Alternative mission required; no surface trajectory displayed.",20,58);return ground;}
 const sky=ctx.createLinearGradient(0,0,0,ground);sky.addColorStop(0,p[0]);sky.addColorStop(1,p[1]);ctx.fillStyle=sky;ctx.fillRect(0,0,W,H);
 if(["vacuum","ice","hypothetical"].includes(p[6])){ctx.fillStyle="#e1e8ee";for(let i=0;i<100;i++){ctx.globalAlpha=.2+noise(i)*.65;ctx.fillRect(mod(i*137.3-x*.008,W),noise(i+100)*ground*.65,i%11===0?2:1,i%11===0?2:1)}ctx.globalAlpha=1}
 if(world==="Europa"){ctx.fillStyle="#d5b8a0";ctx.beginPath();ctx.arc(W*.78,ground*.22,42,0,Math.PI*2);ctx.fill();ctx.save();ctx.clip();ctx.fillStyle="#aa826b";for(let i=0;i<5;i++)ctx.fillRect(W*.78-45,ground*.22-35+i*17,90,6);ctx.restore()}
 const horizon=ground-25-65/(1+alt/300);
 ridge(ctx,W,H,horizon,65,x*.045,p[2],11);ridge(ctx,W,H,horizon+30,43,x*.15,p[3],29);
 ctx.fillStyle=p[4];ctx.fillRect(0,ground,W,H-ground);
 for(let i=0;i<85;i++){const xx=mod(i*97.3-x*.6,W+40)-20,yy=ground+noise(i+51)*48;const r=1+noise(i+8)*5;ctx.fillStyle=p[5];ctx.beginPath();ctx.ellipse(xx,yy,r*1.8,r*.55,0,0,Math.PI*2);ctx.fill()}
 if(p[6]==="ice"){ctx.strokeStyle=p[5];ctx.lineWidth=1.5;for(let i=0;i<7;i++){const xx=mod(i*151-x*.6,W+100)-50;ctx.beginPath();ctx.moveTo(xx,ground);ctx.lineTo(xx+22,ground+14);ctx.lineTo(xx-9,H);ctx.stroke()}}
 if(p[6]==="haze"||p[6]==="dust"){const haze=ctx.createLinearGradient(0,ground-150,0,ground);haze.addColorStop(0,"transparent");haze.addColorStop(1,world==="Titan"?"#e6a75a77":"#d4a17b55");ctx.fillStyle=haze;ctx.fillRect(0,ground-150,W,150)}
 ctx.fillStyle="#06111bcc";ctx.fillRect(10,10,W-20,27);ctx.fillStyle="#f5f0e5";ctx.font="12px system-ui";ctx.fillText(world.toUpperCase()+" // "+(atmosphere?"ATMOSPHERIC DESCENT":"VACUUM DESCENT"),18,28);
 
 return ground;
}
export function drawLander(ctx,x,y,packageId,point){
 ctx.save();ctx.translate(x,y);ctx.lineWidth=2;ctx.strokeStyle="#d7dce0";ctx.fillStyle="#c7d2d8";
 if(packageId==="A"){ctx.beginPath();ctx.moveTo(-9,5);ctx.lineTo(-20,18);ctx.lineTo(-26,18);ctx.moveTo(9,5);ctx.lineTo(20,18);ctx.lineTo(26,18);ctx.stroke()}
 if(packageId==="C"){ctx.strokeStyle="#ffc26b";if((point?.bagInflation??0)>0){const b=point.bagInflation;ctx.beginPath();ctx.ellipse(-13,9,4+9*b,2+9*b,0,0,Math.PI*2);ctx.ellipse(13,9,4+9*b,2+9*b,0,0,Math.PI*2);ctx.stroke()}else ctx.strokeRect(-18,8,36,5)}
 if(packageId==="D"||packageId==="F"){ctx.fillStyle="#b58b50";ctx.fillRect(-13,8,26,5)}
 ctx.fillStyle="#d7dce0";ctx.beginPath();ctx.moveTo(-13,8);ctx.lineTo(-10,-10);ctx.lineTo(-5,-15);ctx.lineTo(5,-15);ctx.lineTo(10,-10);ctx.lineTo(13,8);ctx.closePath();ctx.fill();ctx.fillStyle="#284b62";ctx.fillRect(-6,-8,12,6);
 if(point?.chuteState==="torn"||point?.chute){
 const torn=point.chuteState==="torn",damaged=point.chuteState==="damaged"||point.integrity<1,scale=Math.max(.12,point.inflation??1);
 ctx.save();ctx.translate(0,-12);ctx.scale(scale,scale);ctx.translate(0,12);
 const top=-70,edge=-43,span=42;
 ctx.lineWidth=1.15;ctx.strokeStyle="#e7edf1";ctx.beginPath();
 for(let i=0;i<=6;i++){const xx=-span+i*span/3;if((torn&&i>1)||(damaged&&!torn&&i>4))continue;ctx.moveTo(i<3?-8:8,-12);ctx.lineTo(xx,edge+Math.abs(xx)*.06);}ctx.stroke();
 if(torn){ctx.fillStyle="#e4a64e";ctx.beginPath();ctx.moveTo(-42,-43);ctx.quadraticCurveTo(-35,-69,-18,-64);ctx.lineTo(-23,-55);ctx.lineTo(-12,-48);ctx.lineTo(-27,-47);ctx.lineTo(-30,-39);ctx.closePath();ctx.fill();ctx.strokeStyle="#ff8f77";ctx.stroke();}
 else{for(let i=0;i<6;i++){if(damaged&&i>=4)break;const x0=-span+i*14,x1=x0+14;const y0=top+27*(x0/span)**2,y1=top+27*(x1/span)**2;ctx.beginPath();ctx.moveTo(x0,edge+Math.abs(x0)*.06);ctx.lineTo(x0,y0);ctx.quadraticCurveTo((x0+x1)/2,top+27*((x0+x1)/2/span)**2-2,x1,y1);ctx.lineTo(x1,edge+Math.abs(x1)*.06);ctx.quadraticCurveTo((x0+x1)/2,edge-4,x0,edge+Math.abs(x0)*.06);ctx.fillStyle=i%2?"#f5e2bc":"#e99c40";ctx.fill();ctx.strokeStyle="#916139";ctx.stroke();}
 if(damaged){ctx.strokeStyle="#ff8f77";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(14,top+3);ctx.lineTo(21,-60);ctx.lineTo(12,-54);ctx.lineTo(20,-47);ctx.lineTo(14,-42);ctx.stroke();}}
 ctx.restore();
 }
 if(point?.thrust>0){ctx.rotate((90-point.angle)*Math.PI/180);ctx.fillStyle="#ffbc66";ctx.beginPath();ctx.moveTo(-5,10);ctx.lineTo(0,15+20*point.thrust/50000);ctx.lineTo(5,10);ctx.fill()}
 ctx.restore();
}

 // Visual severity heuristic only. Not a structural damage or crew injury model.
 export function impactAppearance(r){
  if(!r||r.y!==0||!Number.isFinite(r.verticalSpeed))return "airborne";
  if(r.packageId==="E"&&r.crane?.released)return "released";

  const load=r.touchdownEstimateG??r.averageCrewG;
  const capsule=r.sequence?.stages.find(s=>s.name==="Capsule deformation");
  if((capsule?.crewG??0)>8||(r.hardware?.failed&&(r.residualContact?.requiredG??0)>8))return "wreck";
  if(r.hardware?.failed||r.contact?.lateralExceeded)return "crushed";
  if(r.stability?.tipped)return "tipped";
  if(r.contact?.travelExceeded)return "skid";
  if(r.packageId==="C"&&Number.isFinite(r.hardware?.reboundHeight))return "airbag";
  if(r.contact?.slideDistance>0.1)return "slide";
  if(load==null)return "unassessed";
  if(load>4)return "hard";
  return "settled";
 }
 export function drawTouchdown(ctx,x,ground,r,progress=1){
  const state=impactAppearance(r),dir=Math.sign(r.vx)||1,amount=Math.max(0,Math.min(1,progress));
  if(state==="airborne")return;
  if(state==="released")return;
  if(state==="airbag"){drawAirbagContact(ctx,x,ground,r,amount);return;}
  ctx.save();ctx.translate(x,ground);
  const skid=state==="skid"||state==="wreck"||state==="slide";
  if(skid){ctx.strokeStyle="#3b2927";ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(0,1);ctx.lineTo(dir*65*amount,3);ctx.stroke();ctx.translate(dir*65*amount,0)}
  if(state==="wreck"||state==="crushed"){
   ctx.fillStyle="#c2a18b";for(let i=0;i<18;i++){const dx=(noise(i+3)-.5)*100*amount,dy=-noise(i+40)*22*Math.sin(Math.PI*amount);ctx.fillRect(dx,dy-3,2+noise(i)*6,2)}
   ctx.fillStyle="#747b7e";ctx.beginPath();ctx.moveTo(-23,0);ctx.lineTo(-18,-9);ctx.lineTo(-4,-13);ctx.lineTo(8,-6);ctx.lineTo(20,-10);ctx.lineTo(25,0);ctx.closePath();ctx.fill();
   ctx.strokeStyle="#343e43";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-13,-9);ctx.lineTo(-5,-3);ctx.lineTo(2,-9);ctx.lineTo(10,0);ctx.stroke();
   if(state==="wreck"){ctx.fillStyle="#b7c1c4";ctx.fillRect(-37,-5,12,4);ctx.fillRect(28,-4,9,3);ctx.fillStyle="#34546b";ctx.fillRect(5,-6,7,3)}
   else if(r.packageId==="A"){ctx.strokeStyle="#b9c2c7";ctx.beginPath();ctx.moveTo(-15,-4);ctx.lineTo(-28,0);ctx.moveTo(12,-5);ctx.lineTo(25,0);ctx.stroke()}
   else if(r.packageId==="C"){ctx.strokeStyle="#c49a61";ctx.beginPath();ctx.ellipse(-21,-2,12,3,0,0,Math.PI*2);ctx.ellipse(21,-2,12,3,0,0,Math.PI*2);ctx.stroke()}
  }else{ctx.rotate(state==="tipped"?dir*Math.PI/2*amount:0);drawLander(ctx,0,-18,r.packageId,{chute:false,thrust:0,bagInflation:r.bagInflation});}
  if(r.deployment){ctx.fillStyle="#d6a76b";ctx.beginPath();ctx.moveTo(-20,0);ctx.lineTo(-44,-4);ctx.lineTo(-62,0);ctx.closePath();ctx.fill()}
  ctx.restore();
  ctx.save();ctx.font="bold 14px system-ui";ctx.fillStyle="#07121de6";ctx.fillRect(12,45,Math.min(ctx.canvas.width-24,470),27);ctx.fillStyle=state==="settled"?"#50e0ca":"#ffc26b";ctx.fillText(({wreck:"HIGH-ENERGY IMPACT",skid:"SLIDE LIMIT EXCEEDED",slide:"SLIDING CONTACT",tipped:"LANDER TIP-OVER",crushed:"HARD IMPACT — LANDER CRUSHED",hard:"HARD TOUCHDOWN — CREW LOAD ABOVE TARGET",settled:"TOUCHDOWN — LOAD WITHIN TARGET",unassessed:"TOUCHDOWN — IMPACT LOAD NOT EVALUATED"})[state],20,63);ctx.restore();
 }

 // Close-up schematic: vertical and horizontal scales are intentionally enlarged.
 export function drawCraneCloseup(ctx,W,H,p,r){
  const x=W*.68,y=H-48,stage=p.stageY??p.y,dx=(p.stageX??p.x)-p.x;
  const px=x,py=y-18-Math.max(0,p.y)*3,stageX=x+Math.max(-W*.2,Math.min(W*.2,dx*3)),stageY=Math.max(55,y-38-stage*3);
  ctx.save();ctx.fillStyle="#06111be8";ctx.fillRect(W*.43,43,W*.55,H-67);
  ctx.strokeStyle="#70838d";ctx.beginPath();ctx.moveTo(W*.44,y);ctx.lineTo(W*.97,y);ctx.stroke();
  if(p.phase==="lowering"){ctx.strokeStyle="#e4dfd4";ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(stageX-12,stageY+7);ctx.lineTo(px-8,py-10);ctx.moveTo(stageX+12,stageY+7);ctx.lineTo(px+8,py-10);ctx.stroke()}
  drawLander(ctx,px,py,"E",{});
  ctx.save();ctx.translate(stageX,stageY);ctx.fillStyle="#aabcc6";ctx.fillRect(-24,-8,48,15);ctx.fillStyle="#607e91";ctx.fillRect(-10,-15,20,8);
  if(p.thrust>0){ctx.fillStyle="#ffbc66";for(const i of [-17,17]){ctx.beginPath();ctx.moveTo(i-4,7);ctx.lineTo(i,12+15*p.thrust/50000);ctx.lineTo(i+4,7);ctx.fill()}}ctx.restore();
  ctx.fillStyle="#50e0ca";ctx.font="bold 12px system-ui";ctx.fillText(p.phase==="departure"?"TETHER RELEASED / STAGE DEPARTURE":"SKY CRANE / CONTROLLED LOWERING",W*.45,61);
  ctx.fillStyle="#e0e7eb";ctx.font="11px system-ui";ctx.fillText("Enlarged schematic • recorded positions",W*.45,76);
  ctx.fillText("Tension: "+(Number.isFinite(p.tension)?Math.round(p.tension)+" N":"not sampled"),W*.45,92);ctx.restore();
 }
 export function drawAirbagContact(ctx,x,ground,r,progress){
  const h=r.hardware,compression=h.compression??0,stroke=h.stroke||1;
  const phase=Math.min(1,Math.max(0,progress)),squeeze=phase<.35?Math.sin(phase/.35*Math.PI/2):Math.max(0,1-(phase-.35)/.2);
  const hops=r.hops?.hops??[],elapsed=r.hops?.elapsed??0,bt=Math.max(0,(phase-.55)/.45)*elapsed,hop=phase>.55&&phase<1?hops.find(q=>bt>=q.start&&bt<q.start+q.duration):null;const d=hop?bt-hop.start:0,lift=hop?Math.max(0,hop.upSpeed*d-.5*r.g*d*d)*20:0;
  ctx.save();ctx.translate(x,ground-lift);ctx.fillStyle="#d2a35f";ctx.strokeStyle="#ffd092";ctx.lineWidth=2;
  const ry=10-6*squeeze*Math.min(1,compression/stroke);
  for(const a of [-13,13]){ctx.beginPath();ctx.ellipse(a,-ry,13+3*squeeze,ry,0,0,Math.PI*2);ctx.fill();ctx.stroke()}
  drawLander(ctx,0,-2*ry-8,"B",{});ctx.restore();
  ctx.fillStyle="#06111be8";ctx.fillRect(12,45,Math.min(ctx.canvas.width-24,460),27);ctx.fillStyle="#ffc26b";ctx.font="bold 13px system-ui";ctx.fillText("AIRBAG COMPRESSION / REBOUND",20,63);
 }

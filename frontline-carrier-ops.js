/* Fictional carrier deck traffic director.
 * State timing, paths and spacing are game-scale choreography, not real-world operating procedures.
 */
(()=>{"use strict";
const v3=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const DECK_STATES=new Set(["COLD_START","SYSTEMS_CHECK","ENGINE_START","WING_UNFOLD","TAXI_TO_CATAPULT","CATAPULT_READY","CATAPULT_LAUNCH","DECK_CLEAR","PARKED"]);
const AIR_STATES=new Set(["CLIMB_OUT","ROUTE","RECOVERY_HOLD","RECOVERY_JOIN","RECOVERY_APPROACH","ANGLED_DECK_LANDING"]);
function announce(ai,message,onEvent){if(ai.lastMessage===message)return;ai.lastMessage=message;onEvent?.(message,ai)}
function setState(ai,state,message,onEvent){ai.state=state;ai.stateTime=0;ai.pointIndex=0;if(message)announce(ai,message,onEvent)}
function localPoint(carrier,x,y,z){return v3(x,y,z)}
function wingFold(root,amount){(root.userData.foldPanels||[]).forEach(panel=>{const side=panel.userData.side||1;panel.rotation.z=side*amount*1.12})}
function setGear(root,visible){(root.userData.gear||[]).forEach(g=>g.visible=visible)}
function setTailhook(root,visible){if(root.userData.tailhookPivot)root.userData.tailhookPivot.rotation.x=visible?.42:0}
function animateEngines(root,dt,power){(root.userData.fans||[]).forEach(f=>{const rotor=f.userData.rotorAssembly;if(rotor)rotor.rotation.z+=dt*(f.userData.rotationSpeed||22)*power})}
function moveToward(root,target,dt,speed){
 const delta=target.clone().sub(root.position),distance=delta.length();if(distance<.001)return true;
 const direction=delta.multiplyScalar(1/distance),step=Math.min(distance,speed*dt);root.position.addScaledVector(direction,step);
 const heading=Math.atan2(-direction.x,-direction.z),error=Math.atan2(Math.sin(heading-root.rotation.y),Math.cos(heading-root.rotation.y));
 root.rotation.y+=clamp(error,-dt*1.6,dt*1.6);root.rotation.x=clamp(direction.y*.12,-.16,.16);return distance<=step+.2;
}
function deckSlotFree(root,target,aircraft,clearance=9){
 for(const other of aircraft){if(other===root)continue;const state=other.userData.deckAI?.state;if(!DECK_STATES.has(state))continue;if(other.position.distanceTo(target)<clearance)return false}
 return true;
}
function airspaceClear(root,target,aircraft,clearance=19){
 for(const other of aircraft){if(other===root)continue;const state=other.userData.deckAI?.state;if(!AIR_STATES.has(state)||state==="RECOVERY_HOLD")continue;if(other.position.distanceTo(target)<clearance)return false}
 return true;
}
function routeFor(ai){
 const a=[[-108,32,-90],[-128,36,-10],[-100,33,86],[-12,30,128],[92,34,78],[112,37,-26],[68,34,-104]];
 const b=[[112,43,-84],[128,46,24],[82,42,112],[-28,40,138],[-116,44,62],[-124,45,-48],[-62,42,-116]];
 return (ai.routeId?b:a).map(([x,y,z])=>[x,y+(ai.routeId?2:0),z]);
}
function beginRecovery(ai,carrier,onEvent){
 const traffic=carrier.userData.deckTraffic;
 if(traffic.recoveryOwner!==null&&traffic.recoveryOwner!==ai.id){setState(ai,"RECOVERY_HOLD","AUTONOMOUS TRAFFIC · RECOVERY SLOT OCCUPIED, HOLDING",onEvent);return}
 traffic.recoveryOwner=ai.id;const p=carrier.userData.carrierProfile,offset=ai.recoveryOffset,lane=z=>-p.span*.105+z*.19+offset;
 ai.approach=ai.routeId?[[104,39,-108],[65,27,-73],[31,13,-35],[lane(-10),5,-10]]:[[-104,29,-108],[-70,22,-73],[-35,12,-35],[lane(-10),5,-10]];
 setState(ai,"RECOVERY_JOIN","AUTONOMOUS TRAFFIC · RECOVERY SLOT ASSIGNED",onEvent);
}
function tickDeckAircraft({dt,carrier,aircraft,onEvent}){
 const p=carrier.userData.carrierProfile,deckY=carrier.userData.deckY||2.23,traffic=carrier.userData.deckTraffic||(carrier.userData.deckTraffic={launchOwner:null,recoveryOwner:null});
 aircraft.forEach(root=>{
  const ai=root.userData.deckAI;if(!ai)return;ai.stateTime+=dt;ai.enginePower=ai.enginePower||0;const lane=ai.catapultX;
  if(ai.state==="COLD_START"){
   wingFold(root,1);setGear(root,true);ai.enginePower=0;if(ai.stateTime>=ai.delay)setState(ai,"SYSTEMS_CHECK","DECK CREW · PREFLIGHT SYSTEMS CHECK",onEvent);
  }else if(ai.state==="SYSTEMS_CHECK"){
   if(ai.stateTime>=2.1)setState(ai,"ENGINE_START","AUTONOMOUS FLIGHT · ENGINE START SEQUENCE",onEvent);
  }else if(ai.state==="ENGINE_START"){
   ai.enginePower=Math.min(1,ai.stateTime/3.4);animateEngines(root,dt,ai.enginePower);
   if(ai.stateTime>=3.4)setState(ai,"WING_UNFOLD","DECK CREW · WING FOLD LOCKS RELEASED",onEvent);
  }else if(ai.state==="WING_UNFOLD"){
   ai.enginePower=1;animateEngines(root,dt,1);wingFold(root,1-clamp(ai.stateTime/2.8,0,1));
   if(ai.stateTime>=2.8){wingFold(root,0);ai.taxiPoints=[[ai.startX,deckY+.48,ai.startZ],[ai.startX,deckY+.48,-19],[lane,deckY+.48,-19],[lane,deckY+.48,10],[lane,deckY+.48,p.length*.29]];setState(ai,"TAXI_TO_CATAPULT","FLIGHT DECK · TAXIING TO ASSIGNED LAUNCH LANE",onEvent);ai.pointIndex=1}
  }else if(ai.state==="TAXI_TO_CATAPULT"){
   animateEngines(root,dt,1);const target=localPoint(carrier,...ai.taxiPoints[ai.pointIndex]);
   if(deckSlotFree(root,target,aircraft,8)&&moveToward(root,target,dt,6.2)){ai.pointIndex++;if(ai.pointIndex>=ai.taxiPoints.length)setState(ai,"CATAPULT_READY","FLIGHT DECK · LAUNCH LANE HOLD",onEvent)}
  }else if(ai.state==="CATAPULT_READY"){
   animateEngines(root,dt,1);if(traffic.launchOwner===null||traffic.launchOwner===ai.id){traffic.launchOwner=ai.id;if(ai.stateTime>=1.8)setState(ai,"CATAPULT_LAUNCH","FLIGHT DECK · CATAPULT SHUTTLE RELEASE",onEvent)}
  }else if(ai.state==="CATAPULT_LAUNCH"){
   animateEngines(root,dt,1);const target=localPoint(carrier,lane,deckY+.48,p.length*.405);
   if(moveToward(root,target,dt,34)){ai.route=routeFor(ai);ai.pointIndex=0;setGear(root,false);traffic.launchOwner=null;setState(ai,"CLIMB_OUT","AUTONOMOUS FLIGHT · CLEAR OF DECK, ROUTE ACTIVE",onEvent)}
  }else if(ai.state==="CLIMB_OUT"){
   animateEngines(root,dt,1);const target=localPoint(carrier,lane+(ai.routeId?8:-8),ai.routeId?42:32,p.length*.405+38);
   if(airspaceClear(root,target,aircraft,17)&&moveToward(root,target,dt,21))setState(ai,"ROUTE","AUTONOMOUS FLIGHT · PATROL CIRCUIT STARTED",onEvent);
  }else if(ai.state==="ROUTE"){
   animateEngines(root,dt,1);const target=localPoint(carrier,...ai.route[ai.pointIndex]);
   if(airspaceClear(root,target,aircraft,17)&&moveToward(root,target,dt,23)){ai.pointIndex++;if(ai.pointIndex>=ai.route.length)beginRecovery(ai,carrier,onEvent)}
  }else if(ai.state==="RECOVERY_HOLD"){
   animateEngines(root,dt,1);
   if(traffic.recoveryOwner===null)beginRecovery(ai,carrier,onEvent);
   else{const angle=ai.stateTime*.16+ai.routeId*Math.PI,target=localPoint(carrier,Math.cos(angle)*76,ai.routeId?39:31,-Math.sin(angle)*76-86);if(airspaceClear(root,target,aircraft,15))moveToward(root,target,dt,18)}
  }else if(ai.state==="RECOVERY_JOIN"){
   animateEngines(root,dt,1);const target=localPoint(carrier,...ai.approach[0]);
   if(airspaceClear(root,target,aircraft,17)&&moveToward(root,target,dt,21))setState(ai,"RECOVERY_APPROACH","AUTONOMOUS FLIGHT · APPROACH PATH JOINED",onEvent);
  }else if(ai.state==="RECOVERY_APPROACH"){
   animateEngines(root,dt,1);setGear(root,true);setTailhook(root,true);const target=localPoint(carrier,...ai.approach[ai.pointIndex]);
   if(moveToward(root,target,dt,ai.pointIndex<2?17:11.5)){ai.pointIndex++;if(ai.pointIndex>=ai.approach.length)setState(ai,"ANGLED_DECK_LANDING","AUTONOMOUS FLIGHT · ANGLED-DECK TOUCHDOWN",onEvent)}
  }else if(ai.state==="ANGLED_DECK_LANDING"){
   animateEngines(root,dt,clamp(1-ai.stateTime*.42,.18,1));const target=localPoint(carrier,lane(0),deckY+.48,-1.5);
   if(deckSlotFree(root,target,aircraft,7)&&moveToward(root,target,dt,7.2)){root.position.copy(target);root.rotation.y=Math.PI+Math.atan(.19);root.rotation.x=0;setTailhook(root,false);traffic.recoveryOwner=null;setState(ai,"DECK_CLEAR","FLIGHT DECK · TOUCHDOWN COMPLETE, CLEARING LANDING AREA",onEvent)}
  }else if(ai.state==="DECK_CLEAR"){
   animateEngines(root,dt,clamp(1-ai.stateTime*.5,.1,1));const target=localPoint(carrier,ai.parkX,deckY+.48,ai.parkZ);
   if(deckSlotFree(root,target,aircraft,8)&&moveToward(root,target,dt,4.8)){root.position.copy(target);root.rotation.y=Math.PI+Math.atan(.19);setState(ai,"PARKED","FLIGHT DECK · AIRCRAFT PARKED AND FOLDING",onEvent)}
  }else if(ai.state==="PARKED"){
   ai.enginePower=Math.max(0,ai.enginePower-dt*.55);animateEngines(root,dt,ai.enginePower);wingFold(root,clamp(ai.stateTime/2.4,0,1));
   if(ai.stateTime>ai.turnaroundDelay&&traffic.launchOwner===null&&traffic.recoveryOwner===null){ai.cycles=(ai.cycles||0)+1;ai.pointIndex=0;setState(ai,"COLD_START","FLIGHT DECK · NEXT SORTIE CYCLE PREPARING",onEvent)}
  }
  root.userData.deckAIStatus=ai.state;
 });
}
function tickServiceTraffic({dt,carrier,aircraft=[]}){
 carrier.traverse(o=>{
  const route=o.userData?.deckRoute;if(!route)return;
  const nextPhase=(route.phase+dt*route.speed)%route.points.length;
  const index=Math.floor(nextPhase),t=nextPhase-index,a=route.points[index],b=route.points[(index+1)%route.points.length];
  const target=v3(a[0]+(b[0]-a[0])*t,carrier.userData.deckY||2.23,a[1]+(b[1]-a[1])*t);
  const blocked=aircraft.some(root=>DECK_STATES.has(root.userData.deckAI?.state)&&root.position.distanceTo(target)<8);if(blocked)return;
  route.phase=nextPhase;o.position.x=target.x;o.position.z=target.z;o.rotation.y=Math.atan2(-(b[0]-a[0]),-(b[1]-a[1]));
  o.traverse(w=>{if(w.userData?.motionWheel)w.rotation.x+=dt*route.speed*7});
 });
}
function tick({dt,carrier,onEvent}){
 if(!carrier)return;const aircraft=carrier.userData.deckAircraft||[];
 tickServiceTraffic({dt,carrier,aircraft});
 if(aircraft.length)tickDeckAircraft({dt,carrier,aircraft,onEvent});
}
window.FRONTLINE_CARRIER_OPS={tick,initialize({carrier,aircraft,deckY,profile}){
 carrier.userData.deckAircraft=aircraft;carrier.userData.deckY=deckY;carrier.userData.carrierProfile=profile;
 carrier.userData.deckTraffic={launchOwner:null,recoveryOwner:null};
 aircraft.forEach((root,index)=>{
  const ai={id:index,routeId:index,state:"COLD_START",stateTime:0,delay:index*7.5,pointIndex:0,
   catapultX:index===0?-7.5:2.8,startX:index===0?-18:13,startZ:index===0?-24:24,
   parkX:index===0?14:-14,parkZ:index===0?-29:-31,recoveryOffset:index===0?-2.2:2.2,
   turnaroundDelay:20+index*6,enginePower:0,cycles:0};
  root.userData.deckAI=ai;wingFold(root,1);setGear(root,true);
  root.position.set(ai.startX,deckY+.48,ai.startZ);root.rotation.set(0,Math.PI,0);
 });
}};
})();
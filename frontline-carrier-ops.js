/* Fictional carrier-flight-deck traffic director.
 * All movement is game-scale choreography, not a real-world operating procedure.
 */
(()=>{"use strict";
const v3=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
function localPoint(carrier,x,y,z){return v3(x,y,z)}
function announce(ai,message,onEvent){
 if(ai.lastMessage===message)return;
 ai.lastMessage=message;
 onEvent?.(message,ai);
}
function setState(ai,state,message,onEvent){
 ai.state=state;ai.stateTime=0;ai.pointIndex=0;
 if(message)announce(ai,message,onEvent);
}
function wingFold(root,amount){
 (root.userData.foldPanels||[]).forEach(panel=>{
  const side=panel.userData.side||1;
  panel.rotation.z=side*amount*1.12;
 });
}
function setGear(root,visible){(root.userData.gear||[]).forEach(g=>g.visible=visible)}
function animateEngines(root,dt,power){
 (root.userData.fans||[]).forEach(f=>{
  f.rotation.z+=dt*(f.userData.rotationSpeed||22)*power;
 });
}
function moveToward(root,target,dt,speed){
 const delta=target.clone().sub(root.position),distance=delta.length();
 if(distance<.001)return true;
 const direction=delta.multiplyScalar(1/distance);
 const step=Math.min(distance,speed*dt);
 root.position.addScaledVector(direction,step);
 const heading=Math.atan2(-direction.x,-direction.z);
 let error=Math.atan2(Math.sin(heading-root.rotation.y),Math.cos(heading-root.rotation.y));
 root.rotation.y+=clamp(error,-dt*2.1,dt*2.1);
 root.rotation.x=clamp(direction.y*.16,-.2,.2);
 return distance<=step+.25;
}
function beginRecovery(ai,carrier,onEvent){
 const p=carrier.userData.carrierProfile;
 const lane=z=>-p.span*.105+z*.19;
 ai.approach=[
  [lane(-92),27,-92],
  [lane(-57),18,-57],
  [lane(-25),8.5,-25],
  [lane(-9),4.5,-9]
 ];
 setState(ai,"RECOVERY_JOIN","AUTONOMOUS TRAFFIC · JOINING RECOVERY CIRCUIT",onEvent);
}
function tickDeckAircraft({dt,carrier,aircraft,onEvent}){
 const p=carrier.userData.carrierProfile,deckY=carrier.userData.deckY||2.23;
 aircraft.forEach((root,index)=>{
  const ai=root.userData.deckAI;if(!ai)return;
  ai.stateTime+=dt;
  ai.enginePower=ai.enginePower||0;
  const lane=ai.catapultX;
  if(ai.state==="COLD_START"){
   wingFold(root,1);setGear(root,true);ai.enginePower=0;
   if(ai.stateTime>=ai.delay)setState(ai,"SYSTEMS_CHECK","DECK CREW · AIRCRAFT SYSTEMS CHECK",onEvent);
  }else if(ai.state==="SYSTEMS_CHECK"){
   if(ai.stateTime>=2.2)setState(ai,"ENGINE_START","AUTONOMOUS FLIGHT · ENGINE START SEQUENCE",onEvent);
  }else if(ai.state==="ENGINE_START"){
   ai.enginePower=Math.min(1,ai.stateTime/3.2);
   animateEngines(root,dt,ai.enginePower);
   if(ai.stateTime>=3.2)setState(ai,"WING_UNFOLD","DECK CREW · WING FOLD LOCKS RELEASED",onEvent);
  }else if(ai.state==="WING_UNFOLD"){
   ai.enginePower=1;animateEngines(root,dt,1);
   wingFold(root,1-clamp(ai.stateTime/2.6,0,1));
   if(ai.stateTime>=2.6){
    wingFold(root,0);
    ai.taxiPoints=[
     [ai.startX,deckY+.2,ai.startZ],
     [ai.startX,deckY+.2,-19],
     [lane,deckY+.2,-19],
     [lane,deckY+.2,12],
     [lane,deckY+.2,p.length*.29]
    ];
    ai.pointIndex=1;
    setState(ai,"TAXI_TO_CATAPULT","FLIGHT DECK · AIRCRAFT TAXIING TO LAUNCH POSITION",onEvent);
   }
  }else if(ai.state==="TAXI_TO_CATAPULT"){
   animateEngines(root,dt,1);
   const target=localPoint(carrier,...ai.taxiPoints[ai.pointIndex]);
   if(moveToward(root,target,dt,7.5)){
    ai.pointIndex++;
    if(ai.pointIndex>=ai.taxiPoints.length)setState(ai,"CATAPULT_READY","FLIGHT DECK · AIRCRAFT ALIGNED FOR LAUNCH",onEvent);
   }
  }else if(ai.state==="CATAPULT_READY"){
   animateEngines(root,dt,1);
   if(ai.stateTime>=1.7)setState(ai,"CATAPULT_LAUNCH","FLIGHT DECK · CATAPULT LAUNCH IN PROGRESS",onEvent);
  }else if(ai.state==="CATAPULT_LAUNCH"){
   animateEngines(root,dt,1);
   const target=localPoint(carrier,lane,deckY+1.2,p.length*.405);
   if(moveToward(root,target,dt,38)){
    ai.route=[
     [-105,34,-88],[-130,40,-5],[-105,31,92],[-15,29,130],[95,35,82],[120,38,-22],[72,30,-98]
    ];
    ai.pointIndex=0;setGear(root,false);
    setState(ai,"CLIMB_OUT","AUTONOMOUS FLIGHT · AIRBORNE, ROUTE ACTIVE",onEvent);
   }
  }else if(ai.state==="CLIMB_OUT"){
   animateEngines(root,dt,1);
   const target=localPoint(carrier,lane,28,p.length*.405+34);
   if(moveToward(root,target,dt,24))setState(ai,"ROUTE","AUTONOMOUS FLIGHT · PATROL ROUTE STARTED",onEvent);
  }else if(ai.state==="ROUTE"){
   animateEngines(root,dt,1);
   const point=ai.route[ai.pointIndex];
   const target=localPoint(carrier,point[0],point[1],point[2]);
   if(moveToward(root,target,dt,25)){
    ai.pointIndex++;
    if(ai.pointIndex>=ai.route.length)beginRecovery(ai,carrier,onEvent);
   }
  }else if(ai.state==="RECOVERY_JOIN"){
   animateEngines(root,dt,1);
   const target=localPoint(carrier,...ai.approach[0]);
   if(moveToward(root,target,dt,25))setState(ai,"RECOVERY_APPROACH","AUTONOMOUS FLIGHT · RECOVERY PATH ACTIVE",onEvent);
  }else if(ai.state==="RECOVERY_APPROACH"){
   animateEngines(root,dt,1);setGear(root,true);
   const point=ai.approach[ai.pointIndex];
   const target=localPoint(carrier,...point);
   if(moveToward(root,target,dt,ai.pointIndex<2?19:13)){
    ai.pointIndex++;
    if(ai.pointIndex>=ai.approach.length)setState(ai,"ANGLED_DECK_LANDING","AUTONOMOUS FLIGHT · ANGLED-DECK LANDING",onEvent);
   }
  }else if(ai.state==="ANGLED_DECK_LANDING"){
   animateEngines(root,dt,clamp(1-ai.stateTime*.45,.2,1));
   const target=localPoint(carrier,lane(0),deckY+.28,-1.5);
   if(moveToward(root,target,dt,8)){
    root.position.copy(target);root.rotation.y=carrier.rotation.y;
    root.rotation.x=0;setState(ai,"DECK_CLEAR","FLIGHT DECK · AIRCRAFT RECOVERED, CLEARING LANDING AREA",onEvent);
   }
  }else if(ai.state==="DECK_CLEAR"){
   animateEngines(root,dt,clamp(1-ai.stateTime*.6,0,1));
   const parkX=ai.parkX,parkZ=ai.parkZ;
   const target=localPoint(carrier,parkX,deckY+.2,parkZ);
   if(moveToward(root,target,dt,5.5)){
    root.position.copy(target);root.rotation.y=carrier.rotation.y;
    setState(ai,"PARKED","FLIGHT DECK · AIRCRAFT PARKED AND SECURED",onEvent);
   }
  }else if(ai.state==="PARKED"){
   ai.enginePower=Math.max(0,ai.enginePower-dt*.65);animateEngines(root,dt,ai.enginePower);
   wingFold(root,clamp(ai.stateTime/2,0,1));
   if(ai.stateTime>ai.turnaroundDelay){
    ai.cycles=(ai.cycles||0)+1;ai.pointIndex=0;
    setState(ai,"COLD_START","FLIGHT DECK · NEXT AUTONOMOUS SORTIE PREPARING",onEvent);
   }
  }
  root.userData.deckAIStatus=ai.state;
 });
}
function tickServiceTraffic({dt,carrier}){
 carrier.traverse(o=>{
  const route=o.userData?.deckRoute;if(!route)return;
  route.phase=(route.phase+dt*route.speed)%route.points.length;
  const index=Math.floor(route.phase),t=route.phase-index,a=route.points[index],b=route.points[(index+1)%route.points.length];
  o.position.x=a[0]+(b[0]-a[0])*t;o.position.z=a[1]+(b[1]-a[1])*t;
  const dx=b[0]-a[0],dz=b[1]-a[1];o.rotation.y=Math.atan2(-dx,-dz);
  o.traverse(w=>{if(w.userData?.motionWheel)w.rotation.x+=dt*route.speed*7});
 });
}
function tick({dt,carrier,onEvent}){
 if(!carrier)return;
 tickServiceTraffic({dt,carrier});
 const aircraft=carrier.userData.deckAircraft||[];
 if(aircraft.length)tickDeckAircraft({dt,carrier,aircraft,onEvent});
}
window.FRONTLINE_CARRIER_OPS={tick,initialize({carrier,aircraft,deckY,profile}){
 carrier.userData.deckAircraft=aircraft;
 carrier.userData.deckY=deckY;
 carrier.userData.carrierProfile=profile;
 aircraft.forEach((root,index)=>{
  const ai={state:"COLD_START",stateTime:0,delay:index*3.5,pointIndex:0,
   catapultX:index===0?-7.5:2.8,startX:index===0?-18:13,startZ:index===0?-24:24,
   parkX:index===0?14:-14,parkZ:index===0?-29:-31,
   turnaroundDelay:18+index*5,enginePower:0,cycles:0};
  root.userData.deckAI=ai;wingFold(root,1);setGear(root,true);
  root.position.set(ai.startX,deckY+.2,ai.startZ);root.rotation.set(0,Math.PI,0);
 });
}};
})();
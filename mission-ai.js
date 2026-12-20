(function(){
"use strict";
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const damp=(a,b,k,dt)=>b+(a-b)*Math.exp(-k*dt);
function angleDelta(a,b){return ((b-a+Math.PI*3)%(Math.PI*2))-Math.PI}
function rotate(v,a){const c=Math.cos(a),s=Math.sin(a);return{x:v.x*c-v.z*s,z:v.x*s+v.z*c}}
function findGroundRoute(start,goal,terrainAt,THREE){
 const step=18,min=-198,count=23;
 const cell=p=>({x:clamp(Math.round((p.x-min)/step),0,count-1),z:clamp(Math.round((p.z-min)/step),0,count-1)});
 const world=(c)=>({x:min+c.x*step,z:min+c.z*step});
 const startCell=cell(start);let goalCell=cell(goal);
 const goalWorld=world(goalCell);
 if(terrainAt(goalWorld.x,goalWorld.z)<-1){
  let best=null,bestD=1e9;
  for(let dz=-3;dz<=3;dz++)for(let dx=-3;dx<=3;dx++){
   const c={x:clamp(goalCell.x+dx,0,count-1),z:clamp(goalCell.z+dz,0,count-1)},p=world(c);
   if(terrainAt(p.x,p.z)>=0){const d=dx*dx+dz*dz;if(d<bestD){bestD=d;best=c}}
  }
  if(best)goalCell=best;
 }
 const startKey=startCell.x+","+startCell.z,goalKey=goalCell.x+","+goalCell.z;
 const open=[{cell:startCell,g:0,f:0}],came=new Map(),cost=new Map([[startKey,0]]),closed=new Set();
 const dirs=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
 let found=false,iterations=0;
 const heuristic=(a)=>Math.hypot(a.x-goalCell.x,a.z-goalCell.z);
 while(open.length&&iterations++<650){
  open.sort((a,b)=>a.f-b.f);const cur=open.shift(),key=cur.cell.x+","+cur.cell.z;
  if(closed.has(key))continue;closed.add(key);
  if(key===goalKey){found=true;break}
  const cp=world(cur.cell),ch=terrainAt(cp.x,cp.z);
  for(const [dx,dz] of dirs){
   const next={x:cur.cell.x+dx,z:cur.cell.z+dz};if(next.x<0||next.z<0||next.x>=count||next.z>=count)continue;
   const np=world(next),nh=terrainAt(np.x,np.z);if(nh<-.8)continue;
   const slope=Math.abs(nh-ch),distance=dx&&dz?1.414:1;
   const terrainPenalty=Math.max(0,nh-18)*.055+slope*.16;
   const ng=cur.g+distance*(1+terrainPenalty),nk=next.x+","+next.z;
   if(ng>=(cost.get(nk)??Infinity))continue;
   cost.set(nk,ng);came.set(nk,key);open.push({cell:next,g:ng,f:ng+heuristic(next)});
  }
 }
 if(!found)return [];
 const keys=[goalKey];let cursor=goalKey;
 while(cursor!==startKey&&came.has(cursor)){cursor=came.get(cursor);keys.push(cursor)}
 keys.reverse();return keys.slice(1).map(k=>{const [x,z]=k.split(",").map(Number),p=world({x,z});return new THREE.Vector3(p.x,terrainAt(p.x,p.z)+.25,p.z)});
}
function update(ctx){
 const {THREE,agents,player,playerHeading,playerSpeed,objectives,mission,elapsed,dt,vehicles,terrainAt,onReport}=ctx;
 if(!agents||!player)return;
 const usable=objectives||[];
 agents.forEach((u,i)=>{
  const root=u.root;if(!root)return;
  const ai=u.ai||(u.ai={});
  if(!Number.isFinite(ai.taskIndex))ai.taskIndex=i%Math.max(1,usable.length);
  if(!Number.isFinite(ai.speed))ai.speed=0;
  if(!Number.isFinite(ai.vs))ai.vs=0;
  if(!Number.isFinite(ai.heading))ai.heading=root.rotation.y||0;
  if(!Number.isFinite(ai.reportClock))ai.reportClock=0;
  if(!Number.isFinite(ai.stationClock))ai.stationClock=0;
  if(!Number.isFinite(ai.lastSectorChange))ai.lastSectorChange=0;
  if(!Number.isFinite(ai.phase))ai.phase=i*1.9;
  if(!ai.state)ai.state="PLANNING";
  ai.phase+=dt;
  // Mission director: spread friendly units across unclaimed objectives and re-task them when a sector is secured.
  if(usable.length){
   const current=usable[ai.taskIndex%usable.length];
   if((!current||current.done)&&elapsed-(ai.lastTaskCheck??-Infinity)>=1){
    ai.lastTaskCheck=elapsed;
    const ownerCounts=new Array(usable.length).fill(0);
    for(let j=0;j<agents.length;j++){
     if(j===i)continue;
     const otherAI=agents[j].ai,index=otherAI?.taskIndex;
     if(Number.isInteger(index)&&index>=0&&index<ownerCounts.length&&otherAI.state!=="RETURN")ownerCounts[index]++;
    }
    let bestIndex=-1,bestScore=Infinity;
    for(let index=0;index<usable.length;index++){
     const candidate=usable[index];if(candidate.done)continue;
     const distance=root.position.distanceTo(candidate.pos);
     const score=ownerCounts[index]*65+distance+(candidate.progress||0)*18;
     if(score<bestScore){bestScore=score;bestIndex=index}
    }
    if(bestIndex>=0&&bestIndex!==ai.taskIndex){ai.taskIndex=bestIndex;ai.state="REPLANNING";ai.stationClock=0}
   }
  }
  const kind=root.userData.kind||u.type;
  const air=kind==="air"||kind==="heli"||kind==="drone";
  const heli=kind==="heli"||kind==="drone";
  const sea=kind==="ship"||kind==="sub";
  const ground=kind==="ground";
  const cfg=vehicles[root.userData.platformId]||vehicles[u.platformId]||{};
  const escortMode=mission==="escort"||ai.command==="ESCORT";
  const rescueMode=mission==="rescue"||ai.command==="RESCUE";
  const holdMode=ai.command==="HOLD";
  const cruise=cfg.cruise||22,max=cfg.max||cruise*1.5;
  let target=new THREE.Vector3(),role="ROUTE SUPPORT",stationRadius=air?16:sea?22:10;
  let orbit=18,objective=null;
  if(holdMode){role="STATION KEEP";target.copy(root.position);stationRadius=100}
  else if(escortMode){
   role=i===0?"LEAD NAVIGATOR":i===1?"LEFT WING ESCORT":"TRAIL ESCORT";
   let offsets=[{x:0,z:-16},{x:-13,z:11},{x:13,z:20},{x:0,z:32}];
   let off=rotate(offsets[i%offsets.length],playerHeading);
   target.copy(player.position).add(new THREE.Vector3(off.x,air?4:0,off.z));
   target.y=air?player.position.y+(i===0?5:((i%2)?-3:3)):player.position.y;
   stationRadius=air?12:16;
  }else{
   let idx=ai.taskIndex%Math.max(1,usable.length);
   if(rescueMode){
    const pending=usable.filter(o=>!o.done);
    if(pending.length){objective=pending.slice().sort((a,b)=>root.position.distanceTo(a.pos)-root.position.distanceTo(b.pos))[0];idx=usable.indexOf(objective)}
    role=heli?"RECOVERY / MEDICAL CREW":i===0?"RESCUE COORDINATOR":"MEDICAL RELAY";
    orbit=5;stationRadius=heli?8:13;
   }else if(mission==="recon"||mission==="drone"){
    role=i%2===0?"SURVEY SECTOR "+String.fromCharCode(65+idx):"MAPPING RELAY";
    orbit=mission==="drone"?13:24;stationRadius=air?13:15;
   }else if(mission==="ground"){
    role=i===0?"SUPPLY LEAD":"LOGISTICS CONVOY";
    orbit=8;stationRadius=ground?9:13;
   }else if(mission==="naval"){
    role=sea?"MARITIME SURVEY":"COASTAL OBSERVER";
    orbit=27;stationRadius=sea?20:15;
   }else if(mission==="carrier"){
    role=i===0?"DECK CIRCUIT SUPPORT":"APPROACH / WEATHER OBSERVER";
    orbit=18;stationRadius=air?18:25;
   }else{
    role="AREA PATROL / WEATHER OBSERVER";
    orbit=19;stationRadius=air?16:18;
   }
   objective=objective||usable[idx]||usable[0]||null;
   if(objective){
    if(ai.state==="ON STATION"&&objective.done)ai.state="PLANNING";
    const phase=ai.phase*.17+i*2.04;
    target.copy(objective.pos).add(new THREE.Vector3(Math.cos(phase)*orbit,0,Math.sin(phase)*orbit));
    target.y=objective.pos.y+(air?(rescueMode?5:mission==="recon"?14:10):sea?0:0);
   }else target.copy(player.position);
   if(mission==="patrol"&&elapsed-ai.lastSectorChange>75){
    ai.lastSectorChange=elapsed;ai.taskIndex=(ai.taskIndex+1)%Math.max(1,usable.length);ai.state="PLANNING";
   }
   if((mission==="recon"||mission==="drone")&&elapsed-ai.lastSectorChange>58){
    ai.lastSectorChange=elapsed;ai.taskIndex=(ai.taskIndex+1)%Math.max(1,usable.length);ai.state="PLANNING";
   }
   if(rescueMode&&objective&&objective.done){ai.state="RETURN";target.copy(player.position)}
  }
  // Terrain clearance and route smoothing for aircraft and rotorcraft.
  if(air){
   const floor=terrainAt(target.x,target.z);
   const safety=heli?8:15;
   target.y=Math.max(target.y,floor+safety);
   if(heli&&rescueMode)target.y=Math.max(target.y,objective?.pos.y+3||floor+5);
  }else if(ground){
   target.y=terrainAt(target.x,target.z)+.25;
  }else if(sea){
   target.y=kind==="sub"?-8:1.8;
  }
  // Ground convoys use cached A* terrain routing to avoid water and steep ridges.
  if(ground&&!holdMode){
   const step=18,cell=x=>Math.floor((x+198)/step),goalKey=cell(target.x)+":"+cell(target.z);
   if(!ai.route||ai.routeGoalKey!==goalKey){
    ai.route=findGroundRoute(root.position,target,terrainAt,THREE);ai.routeIndex=0;ai.routeGoalKey=goalKey;
   }
   while(ai.route&&ai.routeIndex<ai.route.length&&root.position.distanceTo(ai.route[ai.routeIndex])<11)ai.routeIndex++;
   if(ai.route&&ai.routeIndex<ai.route.length)target.copy(ai.route[ai.routeIndex]);
  }
  // Local collision avoidance: predict nearby occupied space and bias the commanded path.
  let avoid=new THREE.Vector3();
  agents.forEach((other,j)=>{
   if(j===i||!other.root)return;
   const diff=root.position.clone().sub(other.root.position);
   const dist=diff.length(),min=air?9:sea?12:5.5;
   if(dist>0.01&&dist<min){diff.normalize().multiplyScalar((min-dist)/min);avoid.add(diff)}
  });
  const playerDiff=root.position.clone().sub(player.position),playerDistance=playerDiff.length();
  if(!escortMode&&playerDistance>0.01&&playerDistance<(air?13:sea?17:7)){
   avoid.add(playerDiff.normalize().multiplyScalar(.8));
  }
  if(avoid.lengthSq()>0)target.add(avoid.multiplyScalar(9));
  const delta=target.clone().sub(root.position),distance=delta.length(),horizontal=Math.hypot(delta.x,delta.z);
  const desiredHeading=Math.atan2(-delta.x,-delta.z),current=root.rotation.y||ai.heading||0;
  const headingError=angleDelta(current,desiredHeading);
  const close=distance<stationRadius;
  if(ai.state!=="RETURN"&&ai.state!=="ON STATION")ai.state=close?"ON STATION":"TRANSIT";
  if(close){ai.stationClock+=dt}else ai.stationClock=0;
  if(ai.stationClock>2&&!escortMode)ai.state="ON STATION";
  const targetScale=close?(rescueMode?.24:.45):1;
  const targetSpeed=holdMode?0:(air?(heli?Math.min(max*.15,cruise*.15):cruise*.15):sea?cruise*.24:ground?cruise*.2:1)*targetScale;
  if(u.type==="crew"){
   const follow=player.position.clone().add(new THREE.Vector3((i-1.5)*2,0,7+i*1.5).applyAxisAngle(new THREE.Vector3(0,1,0),playerHeading));
   root.position.lerp(follow,Math.min(1,dt*.8));root.rotation.y=Math.atan2(player.position.x-root.position.x,player.position.z-root.position.z);
  }else if(air){
   const turnRate=heli?cfg.turn||.8:clamp((cfg.turn||.5)*.55,.12,.7);
   const maxTurn=(close?.42:turnRate)*dt;
   root.rotation.y=current+clamp(headingError,-maxTurn,maxTurn);
   const bank=clamp(-headingError*.62,-.48,.48);
   root.rotation.z=damp(root.rotation.z||0,bank,1.6,dt);
   if(root.userData.wings){const wingFlex=clamp((1/Math.max(.35,Math.cos(root.rotation.z))-1)*.018,-.01,.045);root.userData.wings.forEach(w=>{w.rotation.z=w.userData.side*wingFlex})}
   const verticalError=target.y-root.position.y;
   ai.vs=damp(ai.vs||0,clamp(verticalError*.22,-(heli?6:9),heli?6:9),.8,dt);
   ai.speed=damp(ai.speed||0,targetSpeed,close?1.8:1.0,dt);
   const fwdX=-Math.sin(root.rotation.y),fwdZ=-Math.cos(root.rotation.y);
   root.position.x+=fwdX*ai.speed*dt+avoid.x*dt*.08;
   root.position.z+=fwdZ*ai.speed*dt+avoid.z*dt*.08;
   root.position.y+=ai.vs*dt;
   root.rotation.x=damp(root.rotation.x||0,clamp(-verticalError*.012,-.15,.15),1.1,dt);
   if(heli&&root.userData.rotors)root.userData.rotors.forEach(r=>r.rotation.y+=dt*27);
  }else{
   const maxTurn=(sea?clamp(cfg.turn||.2,.08,.38):clamp(cfg.turn||.8,.45,1.3))*dt;
   root.rotation.y=current+clamp(headingError,-maxTurn,maxTurn);
   ai.speed=damp(ai.speed||0,targetSpeed,1.0/massFactor(cfg),dt);
   root.position.x+=-Math.sin(root.rotation.y)*ai.speed*dt+avoid.x*dt*.08;
   root.position.z+=-Math.cos(root.rotation.y)*ai.speed*dt+avoid.z*dt*.08;
   if(ground){root.position.y=terrainAt(root.position.x,root.position.z)+.22;root.rotation.z=damp(root.rotation.z||0,clamp(-headingError*.08,-.08,.08),1.8,dt)}
   else root.position.y=target.y+Math.sin(elapsed*.55+i)*.12;
  }
  if(distance<stationRadius){
   ai.state=escortMode?"FORMATION":"ON STATION";
   if(objective&&!objective.done&&!escortMode&&mission!=="ground"){
    ai.reportClock=(ai.reportClock||0)+dt;
    if(ai.reportClock>24){ai.reportClock=0;if(typeof onReport==="function")onReport(role+" · "+objective.name+" observed; holding station.")}
   }
  }else if(ai.state!=="RETURN")ai.state="TRANSIT";
  u.role=role;u.state=ai.state;root.userData.aiRole=role;root.userData.aiState=ai.state;
 });
}
function massFactor(cfg){return Math.max(.5,cfg.mass||1)}
window.FRONTLINE_MISSION_AI={update};
})();
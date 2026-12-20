(function(){
"use strict";
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const damp=(a,b,k,dt)=>b+(a-b)*Math.exp(-k*dt);
function atmosphere(altitude){
 const h=Math.max(0,altitude);
 return Math.max(.55,Math.exp(-h/10500));
}
function fixedWing(f,input,cfg,dt,env={}){
 const cruise=Math.max(1,cfg.cruise||100),max=Math.max(cruise,cfg.max||cruise*1.5),mass=Math.max(.45,cfg.mass||1);
 const density=atmosphere(env.altitude||0),speed=Math.max(0,f.speed||0),ratio=speed/cruise;
 const trim=clamp(f.trim||0,-.16,.16),flap= input.flaps?1:0,gear=input.gear?1:0;
 const headingDeg=((f.heading*180/Math.PI)%360+360)%360;
 const selectedRoll=Number.isFinite(input.rollTarget)?clamp(input.rollTarget,-.72,.72):null;
 const manualRollRate=Math.abs(input.roll||0)>.02?clamp(input.roll,-1,1)*.92:-(f.roll||0)*.42;
 const targetRollRate=selectedRoll===null?manualRollRate:clamp((selectedRoll-(f.roll||0))*2.4,-.92,.92);
 const pitchCmd=clamp((input.pitch||0)*.38+trim+(input.autoPitch||0),-.58,.58);
 // Control surfaces have inertia and damping rather than snapping to their input.
 f.rollRate=damp(f.rollRate||0,targetRollRate,4.2/(mass*.65),dt);
 f.roll=clamp((f.roll||0)+f.rollRate*dt,-1.12,1.12);
 f.pitchRate=damp(f.pitchRate||0,(pitchCmd-(f.pitch||0))*2.1,2.9/(mass*.65),dt);
 f.pitch=clamp((f.pitch||0)+f.pitchRate*dt,-.68,.68);
 const flightPath=Math.atan2(f.vs||0,Math.max(12,speed));
 const aoa=f.pitch-flightPath;
 const alpha=clamp(aoa,-.34,.48);
 const clBase=1.0+alpha*2.65+flap*.28;
 const cl=clamp(clBase,-.28,1.62);
 const q=(ratio*ratio)*density;
 const stallSpeed=cruise*(.39-flap*.055)*(1+(gear*.025));
 const stalled=speed<stallSpeed||aoa>.34;
 const liftRatio=q*cl;
 const induced=alpha*alpha*.58+Math.max(0,cl-.95)*.035;
 const parasite=.032+gear*.052+flap*.085+Math.abs(f.roll)*.025+induced;
 const power=f.engineRunning&&f.fuelPump&&f.fuel>0?clamp(f.engine||0,0,1):.015;
 const throttle=clamp(f.throttle||0,0,1);
 const targetSpeed=clamp(cruise*(.76+throttle*.43)*power,0,max);
 const accelAuthority=(.42/(mass*.74))*density;
 const thrustAccel=(targetSpeed-speed)*(.34+accelAuthority*.2);
 const dragAccel=(q*parasite*cruise*.055);
 let speedRate=thrustAccel-dragAccel;
 if(stalled)speedRate-=Math.max(0,aoa-.22)*1.8;
 f.speed=clamp(speed+speedRate*dt,0,max*1.05);
 // Lift/weight balance plus pitch response and bank-induced vertical loss.
 const bankCos=Math.max(.25,Math.cos(f.roll));
 let verticalAccel=(liftRatio*bankCos-1)*4.7 - (f.vs||0)*.36;
 if(stalled)verticalAccel-=2.1+Math.max(0,aoa-.3)*10;
 const gust=(env.gustScale||0)*(.55*Math.sin((env.time||0)*.71+(env.seed||0))+ .32*Math.sin((env.time||0)*1.93+2.4));
 const turbulence=((env.turbulence||0)+gust*.08)*(Math.sin((env.time||0)*2.9+(env.seed||0))*.55+Math.sin((env.time||0)*5.3+1.4)*.3);
 verticalAccel+=turbulence;
 f.vs=clamp((f.vs||0)+verticalAccel*dt,-23,23);
 // Coordinated turn approximation. Rudder input adds a small slip component.
 const bankTurn=9.81*Math.tan(f.roll)/Math.max(28,f.speed*1.7);
 const rudder=clamp(input.yaw||0,-1,1);
 f.heading+= (bankTurn+rudder*.12)*dt;
 f.sideslip=damp(f.sideslip||0,rudder*.07-Math.sin(f.roll)*.035,1.7,dt);
 f.angleOfAttack=aoa;
 f.dynamicPressure=q;
 f.liftCoefficient=cl;
 f.stall=stalled;
 f.gLoad=clamp(liftRatio/Math.max(.35,bankCos),0,5.5);
 f.turnRate=bankTurn;
 // Weather adds drift to the ground track without changing the air-relative heading.
 const windX=env.windX||0,windZ=env.windZ||0;
 const dx=-Math.sin(f.heading)*f.speed*.15+windX;
 const dz=-Math.cos(f.heading)*f.speed*.15+windZ;
 return {dx,dy:f.vs,dz};
}
function rotorcraft(f,input,cfg,dt,env={}){
 const max=Math.max(15,cfg.max||85),mass=Math.max(.45,cfg.mass||1),alt=env.altitude||0;
 const engine=f.engineRunning&&f.fuelPump&&f.fuel>0?clamp(f.engine||0,0,1):0;
 const governor=f.rotorGovernor!==false;
 const rpmTarget=engine?(governor?1:clamp(.68+(f.throttle||0)*.42,.48,1.14)):.08;
 f.rotorRpm=damp(f.rotorRpm||.45,rpmTarget,(governor?2.5:1.05)/mass,dt);
 f.rotorRpm=clamp(f.rotorRpm,.04,1.18);
 const agl=Math.max(0,alt-(env.terrain||0));
 const groundEffect=agl<12?((12-agl)/12)*.2:0;
 const previousSpeed=Math.max(0,f.speed||0);
 const translationalLift=clamp(previousSpeed/38,0,.23);
 const collective=clamp(f.collective||.47,0,1);
 const rotorAuthority=f.rotorRpm*f.rotorRpm;
 const hoverPoint=.47-groundEffect*.12-translationalLift*.16;
 const verticalTarget=(collective-hoverPoint)*18*rotorAuthority-(f.vs||0)*.9+(f.rotorRpm-1)*1.8;
 f.vs=clamp((f.vs||0)+verticalTarget*dt,-16,12);
 if(!engine)f.vs=Math.max(f.vs,-4.8);
 f.pitchRate=damp(f.pitchRate||0,(input.pitch||0)*.42-(f.pitch||0)*1.35,2.8/mass,dt);
 f.rollRate=damp(f.rollRate||0,(input.roll||0)*.5-(f.roll||0)*1.5,3.2/mass,dt);
 f.pitch=clamp((f.pitch||0)+f.pitchRate*dt,-.58,.58);
 f.roll=clamp((f.roll||0)+f.rollRate*dt,-.66,.66);
 const targetForward=(input.forwardSpeed??(clamp(f.throttle||0,0,1)*max*.62)) + f.pitch*22;
 const targetLateral=f.roll*18;
 f.forwardSpeed=damp(f.forwardSpeed||0,targetForward,1.35/mass,dt);
 f.lateralSpeed=damp(f.lateralSpeed||0,targetLateral,1.8/mass,dt);
 const heading=((f.heading||0));
 const forwardX=-Math.sin(heading),forwardZ=-Math.cos(heading),rightX=Math.cos(heading),rightZ=-Math.sin(heading);
 const windX=env.windX||0,windZ=env.windZ||0;
 const dx=(forwardX*f.forwardSpeed+rightX*f.lateralSpeed)*.18+windX;
 const dz=(forwardZ*f.forwardSpeed+rightZ*f.lateralSpeed)*.18+windZ;
 f.speed=Math.hypot(f.forwardSpeed,f.lateralSpeed);
 f.heading+=(clamp(input.yaw||0,-1,1)*.42 - f.roll*.045)*dt;
 f.stall=f.rotorRpm<.55&&!engine;
 f.gLoad=clamp(1+collective*.5+Math.abs(f.pitch)*.35,0,3.2);
 return {dx,dy:f.vs,dz};
}
function ship(f,input,cfg,dt,env={}){
 const max=cfg.max||30,mass=Math.max(.5,cfg.mass||1),throttle=clamp(f.throttle||0,0,1);
 const power=f.engineRunning&&f.fuelPump&&f.fuel>0?clamp(f.engine||0,0,1):0;
 const target=f.anchor?0:max*throttle*power;
 f.speed=damp(f.speed||0,target,1.05/mass,dt);
 const desiredTurn=clamp(input.yaw||0,-1,1)*(cfg.turn||.2)*(.22+f.speed/Math.max(1,max));
 f.rudderRate=damp(f.rudderRate||0,desiredTurn,1.4/mass,dt);
 const heading=(f.heading||0)+f.rudderRate*dt;f.heading=heading;
 const drift=clamp(f.sideslip||0,-.6,.6);
 f.sideslip=damp(drift,(input.yaw||0)*.035,0.6,dt);
 const dx=-Math.sin(heading)*f.speed*.24+Math.cos(heading)*drift*.5+(env.windX||0)*.28;
 const dz=-Math.cos(heading)*f.speed*.24-Math.sin(heading)*drift*.5+(env.windZ||0)*.28;
 const sea=clamp(env.seaState||.15,0,1.5),waveT=(env.time||0),waveScale=(.018+sea*.105)*(0.45+Math.min(1,f.speed/Math.max(1,max))*.55);
 f.wavePitch=damp(f.wavePitch||0,Math.sin(waveT*.8+(env.seed||0))*waveScale,1.6,dt);
 f.waveRoll=damp(f.waveRoll||0,Math.sin(waveT*.57+2.1)*waveScale*.78,1.35,dt);
 f.heave=Math.sin(waveT*1.17+(env.seed||0))*sea*.055;
 f.currentX=Math.cos(waveT*.09)*sea*.018;f.currentZ=Math.sin(waveT*.07)*sea*.018;
 return {dx:dx+f.currentX,dy:f.heave,dz:dz+f.currentZ,roll:f.waveRoll,pitch:f.wavePitch};
}
function ground(f,input,cfg,dt,env={}){
 const max=cfg.max||30,mass=Math.max(.5,cfg.mass||1),throttle=clamp(f.throttle||0,0,1);
 const power=f.engineRunning&&f.fuelPump&&f.fuel>0?clamp(f.engine||0,0,1):0;
 let target=max*throttle*power;
 if(f.parkingBrake)target=0;
 if(f.tractionMode)target=Math.min(target,max*.55);
 f.speed=damp(f.speed||0,target,(f.parkingBrake?5:1.3)/mass,dt);
 const steering=clamp(input.yaw||0,-1,1);
 const steerAuthority=clamp((f.speed||0)/Math.max(4,max*.32),.15,1);
 f.heading+=(steering*(cfg.turn||.8)*steerAuthority)*dt;
 const heading=f.heading||0;
 const dx=-Math.sin(heading)*f.speed*.2,dz=-Math.cos(heading)*f.speed*.2;
 const terrain=env.terrain||0;
 const suspension=Math.sin((env.time||0)*7+terrain*.15)*Math.min(.12,f.speed*.004);
 f.suspension=suspension;
 return {dx,dy:suspension,dz,roll:-steering*.08};
}
window.FRONTLINE_DYNAMICS={fixedWing,rotorcraft,ship,ground,atmosphere};
})();
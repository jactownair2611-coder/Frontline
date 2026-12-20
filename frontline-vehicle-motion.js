/* FRONTLINE vehicle motion layer — visual articulation driven by simulation state. */
(()=>{"use strict";
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function tick({dt,elapsed,player,agents,flight,carrier}){
 const actors=[];if(player)actors.push({root:player,speed:flight?.speed||0,player:true});
 (agents||[]).forEach(a=>{if(a?.root)actors.push({root:a.root,speed:a.ai?.speed||a.speed||12,player:false})});
 actors.forEach(({root,speed,player:isPlayer})=>{
  const kind=root.userData?.kind;
  if(kind==="ground"&&root.userData.suspension){let left=0,right=0,front=0,rear=0;root.userData.suspension.forEach(w=>{const road=Math.sin(elapsed*2.15+w.phase)*.55+Math.sin(elapsed*.73+w.phase*1.7)*.25,target=clamp(.5+road*.5,0,1)*w.travel;const spring=(target-w.compression)*34-w.velocity*8;w.velocity+=spring*dt;w.compression=clamp(w.compression+w.velocity*dt,0,w.travel);w.pivot.position.y=w.baseY-w.compression;if(w.side<0)left+=w.compression;else right+=w.compression;if(w.pivot.position.z<0)front+=w.compression;else rear+=w.compression});const n=Math.max(1,root.userData.suspension.length/2);root.userData._suspRoll=(right-left)/n*.08;root.userData._suspPitch=(front-rear)/n*.05}
  if(kind==="air")root.userData?.fans?.forEach(f=>{f.rotation.z+=dt*(speed>0?28:5)});
  if(kind==="ground"){
   root.traverse(o=>{if(o.userData?.motionWheel)o.rotation.x+=speed*.22*dt});
   const base=root.userData._motionBase||(root.userData._motionBase={x:root.rotation.x,z:root.rotation.z});
   const phase=elapsed*(1.4+Math.min(1,Math.abs(speed)/18)*2)+(isPlayer?0:root.id*.01),moving=Math.min(1,Math.abs(speed)/18);
   root.rotation.x=(isPlayer&&flight?flight.pitch:base.x)+(root.userData._suspPitch||0)+Math.sin(phase)*.008*moving;root.rotation.z=(isPlayer&&flight?flight.roll:base.z)+(root.userData._suspRoll||0)+Math.sin(phase*.73)*.012*moving;
  }else if(kind==="ship"){
   const base=root.userData._motionBase||(root.userData._motionBase={x:root.rotation.x,z:root.rotation.z,y:root.position.y});
   const sea=window.FRONTLINE_SIM?.environment?.().seaState??.25,phase=elapsed*(.45+sea*.8)+(isPlayer?0:root.id*.03);
   root.rotation.x=base.x+Math.sin(phase)*(.008+sea*.035);root.rotation.z=base.z+Math.sin(phase*.71)*(.012+sea*.045);root.position.y=base.y+Math.sin(phase*1.3)*(.025+sea*.12);
   root.traverse(o=>{if(o.userData?.motionPropeller)o.rotation.x+=dt*(2+Math.max(0,speed)*.18)});
  }
 });
}
window.FRONTLINE_VEHICLE_MOTION={tick};
})();
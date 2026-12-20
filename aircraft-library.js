(function(){
"use strict";
function build(id,a){
 const {THREE,g,p,body,edge,glass,mesh,mat,vec,tube,wing,canopy,loft}=a;
 const metal=mat(0xb7c0b4,.42,.62),dark=mat(0x27312d,.68,.22),mark=mat(0xb7bba9,.55,.35),sensor=mat(0x7db8c4,.24,.42);
 const result={parts:[],cargoDoor:null,canopy:null};
 function box(x,y,z,w,h,d,m,rx=0,ry=0,rz=0){let o=mesh(g,new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);result.parts.push(o);return o}
 function sphere(x,y,z,sx,sy,sz,m){let o=mesh(g,new THREE.SphereGeometry(1,18,12),m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);result.parts.push(o);return o}
 function fin(x,y,z,height,length,m,lean=0){
  const t=.12, pts=[
   x-t/2,y,z-length*.5, x-t/2,y,z+length*.5, x+lean-t/2,y+height,z+length*.18, x+lean-t/2,y+height,z-length*.22,
   x+t/2,y,z-length*.5, x+t/2,y,z+length*.5, x+lean+t/2,y+height,z+length*.18, x+lean+t/2,y+height,z-length*.22
  ];
  const geom=new THREE.BufferGeometry();geom.setAttribute("position",new THREE.Float32BufferAttribute(pts,3));geom.setIndex([0,1,2,0,2,3,4,6,5,4,7,6,0,4,5,0,5,1,1,5,6,1,6,2,2,6,7,2,7,3,3,7,4,3,4,0]);geom.computeVertexNormals();
  const f=mesh(g,geom,m);f.material.side=THREE.DoubleSide;result.parts.push(f);return f;
 }
 function windowRow(side,count,z0,step,y,x){for(let i=0;i<count;i++){let z=z0+i*step;let pane=mesh(g,new THREE.BoxGeometry(.045,.23,.34),glass);pane.position.set(side*x,y,z);let rim=mesh(g,new THREE.BoxGeometry(.075,.28,.39),metal);rim.position.set(side*(x+.025),y,z);result.parts.push(pane,rim)}}
 function antenna(x,y,z,h=0.45){let mast=tube(g,vec(x,y,z),vec(x,y+h,z),.035,metal);result.parts.push(mast);let cap=sphere(x,y+h,z,.1,.1,.1,sensor);return cap}
 if(id==="fighter"||id==="interceptor"){
  // Distinct forward canards, canted twin fins and chine-like root fairings.
  [-1,1].forEach(side=>{
   let can=wing(g,side,id==="interceptor"?2.1:1.65,1.05,.42,.82,1.62,body);can.position.z=-4.55;result.parts.push(can);
   fin(side*1.05,1.1,5.1,2.65,2.5,body,side*.16);
   let fence=box(side*(p.span*.46),.92,-.05,.09,.42,1.5,edge,0,0,side*.08);
   let root=box(side*1.7,.82,-.6,1.25,.12,3.6,edge,0,0,side*.07);
   let access=box(side*1.05,.45,2.4,.55,.035,.72,mark);
  });
  sphere(0,1.03,-5.9,.19,.16,.55,edge);
  antenna(0,1.72,2.7,.55);
  result.family="canard-twin-fin";
 }else if(id==="bomber"){
  // Long-range airframe has a dorsal navigation blister and tailplane proportions distinct from the fighter.
  sphere(0,2.42,-2.5,1.25,.32,2.1,edge);
  canopy(g,vec(0,2.35,-10.9),vec(.62,.39,1.15));
  box(0,2.03,-12.08,1.36,.055,.09,metal);
  [-1,1].forEach(side=>{
   windowRow(side,5,-6.8,2.4,1.82,1.24);
   let fairing=box(side*4.1,.12,-1.1,.52,.24,4.2,edge,0,0,side*.03);
   let panel=box(side*1.55,.07,5.4,1.25,.035,1.2,mark);
   antenna(side*1.35,1.92,4.7,.55);
  });
  let tail=wing(g,-1,8,2.6,1.4,2.6,1.15,body);tail.position.z=6.35;result.parts.push(tail);
  let tail2=wing(g,1,8,2.6,1.4,2.6,1.15,body);tail2.position.z=6.35;result.parts.push(tail2);
  result.family="long-range-navigation";
 }else if(id==="transport"){
  // Purpose-built high-tail transport details, large passenger/cargo cabin and rear access ramp.
  windowRow(-1,11,-8.2,1.46,1.75,1.22);windowRow(1,11,-8.2,1.46,1.75,1.22);
  let tail=wing(g,-1,7.3,3.4,1.2,2.9,2.8,body);tail.position.z=7.05;result.parts.push(tail);
  let tailR=wing(g,1,7.3,3.4,1.2,2.9,2.8,body);tailR.position.z=7.05;result.parts.push(tailR);
  fin(0,1.1,6.15,3.8,3.8,body,0);
  [-1,1].forEach(side=>{
   let sponson=box(side*1.65,.22,3.65,.52,.72,5.5,body);
   for(let j=0;j<3;j++){let wheel=mesh(g,new THREE.TorusGeometry(.24,.09,8,16),dark);wheel.position.set(side*1.82,-.18,2.4+j*.7);wheel.rotation.y=Math.PI/2;result.parts.push(wheel)}
   let cargoWindow=box(side*1.22,1.2,4.5,.045,.65,2.4,glass);
  });
  let ramp=box(0,.42,8.35,2.4,.16,2.1,edge,-.22,0,0);result.cargoDoor=ramp;
  box(0,.88,7.05,2.75,.045,.055,metal);
  result.family="high-tail-transport";result.parts.push(ramp);
 }else if(id==="trainer"){
  // Tandem instruction cockpit, two canopy bubbles and paired access steps.
  result.canopy=canopy(g,vec(0,1.6,-1.25),vec(.43,.38,1.15));
  canopy(g,vec(0,1.56,-3.55),vec(.45,.39,1.23));
  [-1,1].forEach(side=>{
   let rail=tube(g,vec(side*.48,1.2,-4.5),vec(side*.48,1.2,-.05),.035,metal);
   let step=box(side*.65,.5,-.2,.36,.09,.78,dark);
   let mirror=tube(g,vec(side*.52,1.72,-.75),vec(side*.7,1.93,-.5),.025,metal);
  });
  box(0,1.2,-2.55,.62,.1,.12,dark);
  result.family="tandem-trainer";
 }else if(id==="strike"){
  // Observation/support configuration with twin canted fins and prominent optical survey fairings.
  [-1,1].forEach(side=>{
   fin(side*.78,1.05,5.15,2.1,2.1,body,side*.1);
   let pod=loft(g,[[-1.5,.18,.18,0],[-1,.29,.28,0],[.8,.29,.28,0],[1.5,.15,.16,0]],edge,14);pod.position.set(side*2.45,-.12,1.1);result.parts.push(pod);
   sphere(side*2.45,-.1,-.3,.2,.2,.2,sensor);
   let cameraHousing=sphere(side*.58,.68,-4.4,.23,.15,.48,dark);
  });
  result.family="twin-fin-observation";
 }else if(id==="patrol"){
  // High-visibility maritime survey layout with dorsal sensor disc and observation windows.
  let mast=mesh(g,new THREE.CylinderGeometry(.13,.18,.72,14),metal);mast.position.set(0,2.2,1.1);
  let disc=mesh(g,new THREE.CylinderGeometry(1.95,1.95,.24,36),mark);disc.position.set(0,2.64,1.1);disc.rotation.z=.015;result.parts.push(mast,disc);
  sphere(0,1.95,-7.3,.54,.28,.9,sensor);
  windowRow(-1,6,-7,2.25,1.38,1.13);windowRow(1,6,-7,2.25,1.38,1.13);
  [-1,1].forEach(side=>{antenna(side*.75,1.8,3.8,.72);let belly=sphere(side*.85,.3,.1,.42,.24,.85,edge)});
  result.family="maritime-survey";
 }else if(id==="tanker"){
  // Aerial service aircraft: hose fairing and support pods are visual-only, non-operational fittings.
  sphere(0,2.04,2.5,.28,.27,1.4,edge);
  [-1,1].forEach(side=>{
   let pod=loft(g,[[-1.4,.2,.22,0],[-1,.35,.34,0],[1,.35,.34,0],[1.5,.2,.22,0]],edge,16);pod.position.set(side*5.1,-.1,1.0);result.parts.push(pod);
   let hoseCap=mesh(g,new THREE.TorusGeometry(.28,.06,8,18),metal);hoseCap.position.set(side*5.1,-.12,2.5);hoseCap.rotation.y=Math.PI/2;result.parts.push(hoseCap);
   antenna(side*1.5,1.95,4.8,.55);
  });
  let boom=tube(g,vec(0,1.45,3.5),vec(0,.5,7.6),.09,metal);result.parts.push(boom);
  let tip=sphere(0,.5,7.65,.18,.12,.24,dark);
  result.family="aerial-service";
 }else if(id==="awacs"){
  // Airborne coordination platform with a large dorsal radar disc, antennas and wide command windows.
  let mast=mesh(g,new THREE.CylinderGeometry(.16,.23,1.0,14),metal);mast.position.set(0,2.45,1.0);
  let disc=mesh(g,new THREE.CylinderGeometry(2.65,2.65,.3,40),mark);disc.position.set(0,2.93,1.0);result.parts.push(mast,disc);
  for(let side of [-1,1]){windowRow(side,8,-8.3,2.1,1.8,1.22);for(let j=0;j<3;j++)antenna(side*(.8+j*.25),2.05,4.6+j*.55,.35)}
  let commandBlister=sphere(0,2.05,-8.5,.75,.34,1.25,sensor);
  result.family="airspace-command";
 }else{
  // General surveillance aircraft still receive model-specific external fitting and inspection details.
  [-1,1].forEach(side=>{antenna(side*.62,1.5,3.2,.42);let panel=box(side*.8,.45,.3,.62,.035,.8,mark)});
  result.family="survey-aircraft";
 }
 return result;
}
window.FRONTLINE_AIRCRAFT_LIBRARY={build};
})();
(function(){
"use strict";
function profile(id){
 const shapes={
  fighter:{stations:[[-8,.035,.06,1.08],[-7.2,.2,.19,1.08],[-5.4,.46,.4,1.08],[-2.8,.66,.53,1.08],[0,.62,.47,1.08],[2.8,.42,.34,1.08],[5.8,.25,.22,1.08],[8,.07,.09,1.08]],wing:{root:5.05,tip:.38,sweep:3.65,y:.9},tail:{span:3.1,root:2.2,tip:.62,sweep:1.05,y:1.05,z:5.8},canopy:[0,1.58,-3.25,.51,.31,1.58],engineY:1.03,engineCount:2},
  interceptor:{stations:[[-10,.025,.05,1.04],[-8.8,.18,.18,1.04],[-6.2,.42,.36,1.04],[-3,.62,.49,1.04],[0,.58,.45,1.04],[3,.4,.33,1.04],[6.2,.24,.22,1.04],[9,.055,.075,1.04]],wing:{root:4.75,tip:.28,sweep:5.15,y:.87},tail:{span:3.5,root:2.4,tip:.55,sweep:1.25,y:1.0,z:6.25},canopy:[0,1.52,-4.15,.47,.29,1.78],engineY:.98,engineCount:2},
  bomber:{stations:[[-19,.08,.1,1.28],[-17,.48,.45,1.28],[-13,.9,.75,1.28],[-7,1.25,.93,1.28],[0,1.46,1.08,1.28],[8,1.36,1.02,1.28],[14,.92,.73,1.28],[18,.42,.39,1.28],[20,.07,.09,1.28]],wing:{root:8.7,tip:2.7,sweep:7.1,y:1.28},tail:{span:4.2,root:3.1,tip:1.0,sweep:1.3,y:1.25,z:15.5},canopy:[0,2.18,-12,.68,.4,1.72],engineY:1.02,engineCount:4,mainWheelCount:4,noseWheelCount:2},
  transport:{stations:[[-18,.07,.1,1.28],[-16,.48,.54,1.28],[-12,1.05,.9,1.28],[-6,1.38,1.12,1.28],[0,1.55,1.2,1.28],[7,1.5,1.14,1.28],[13,1.12,.9,1.28],[17,.55,.52,1.28],[19,.07,.1,1.28]],wing:{root:8.8,tip:3.25,sweep:3.15,y:2.03},tail:{span:4.0,root:3.4,tip:1.0,sweep:1.15,y:2.72,z:7.05},canopy:[0,2.22,-11,.72,.4,1.82],engineY:1.42,engineCount:4,mainWheelCount:4,noseWheelCount:2},
  trainer:{stations:[[-7,.035,.06,1.02],[-6.2,.19,.18,1.02],[-4.4,.42,.34,1.02],[-1.6,.55,.43,1.02],[1.8,.48,.38,1.02],[4.2,.28,.23,1.02],[6.7,.05,.07,1.02]],wing:{root:3.65,tip:.62,sweep:1.25,y:.88},tail:{span:2.6,root:1.8,tip:.65,sweep:.55,y:1.0,z:4.8},canopy:[0,1.5,-3.45,.45,.37,1.23],engineY:1.12,engineCount:1,engineRadius:.24,enginePositions:[[0,1.12,2.45]],gear:{mainZ:1.6,noseZ:-3.9}},
  strike:{stations:[[-8,.035,.06,1.02],[-7,.21,.2,1.02],[-5,.5,.43,1.02],[-2,.66,.52,1.02],[1,.62,.48,1.02],[4,.39,.32,1.02],[7,.06,.08,1.02]],wing:{root:5.1,tip:.9,sweep:2.55,y:.87},tail:{span:3.2,root:2.25,tip:.7,sweep:.85,y:1.03,z:5.55},canopy:[0,1.56,-3.2,.52,.31,1.5],engineY:1.0,engineCount:2},
  patrol:{stations:[[-17,.07,.1,1.35],[-15,.42,.42,1.35],[-11,.85,.72,1.35],[-5,1.18,.91,1.35],[0,1.37,1.02,1.35],[7,1.25,.94,1.35],[12,.86,.7,1.35],[16,.38,.36,1.35],[18,.06,.08,1.35]],wing:{root:7.8,tip:2.95,sweep:2.25,y:1.85},tail:{span:3.8,root:2.8,tip:.85,sweep:.85,y:1.5,z:13.2},canopy:[0,2.03,-10.5,.66,.38,1.7],engineY:1.28,engineCount:4,mainWheelCount:4,noseWheelCount:2},
  tanker:{stations:[[-21,.07,.1,1.35],[-19,.48,.46,1.35],[-14,1.02,.82,1.35],[-7,1.38,1.02,1.35],[0,1.52,1.12,1.35],[8,1.44,1.08,1.35],[14,1.08,.84,1.35],[19,.43,.39,1.35],[22,.06,.08,1.35]],wing:{root:8.6,tip:3.5,sweep:2.8,y:1.82},tail:{span:4.0,root:3.0,tip:.9,sweep:.9,y:1.42,z:17.0},canopy:[0,2.12,-12,.68,.39,1.8],engineY:1.28,engineCount:4,mainWheelCount:4,noseWheelCount:2},
  awacs:{stations:[[-19,.07,.09,1.34],[-16,.46,.44,1.34],[-12,1.0,.78,1.34],[-6,1.35,1.0,1.34],[0,1.48,1.1,1.34],[7,1.42,1.05,1.34],[13,.98,.78,1.34],[18,.4,.37,1.34],[20,.06,.08,1.34]],wing:{root:8.5,tip:3.45,sweep:2.45,y:1.86},tail:{span:3.9,root:3.05,tip:.9,sweep:1.0,y:1.4,z:15.4},canopy:[0,2.1,-11,.68,.39,1.72],engineY:1.29,engineCount:4,mainWheelCount:4,noseWheelCount:2},
  uav:{stations:[[-5.6,.035,.06,1.2],[-4.8,.16,.15,1.2],[-3.4,.28,.25,1.2],[-1.4,.38,.32,1.2],[1.2,.34,.28,1.2],[3.4,.25,.22,1.2],[5.1,.12,.13,1.2],[5.8,.03,.05,1.2]],wing:{root:2.25,tip:.3,sweep:1.2,y:1.25},tail:{span:2.35,root:1.05,tip:.28,sweep:.55,y:1.36,z:4.55},canopy:[0,1.46,-3.15,.3,.2,.82],engineType:"pusher-prop",engineCount:1,enginePositions:[[0,1.3,3.35]],propRadius:.18,gear:{mainZ:1.25}},
  loiteruav:{stations:[[-6.5,.03,.05,1.32],[-5.4,.15,.14,1.32],[-3.2,.25,.23,1.32],[0,.34,.29,1.32],[3.2,.25,.23,1.32],[5.7,.13,.13,1.32],[6.5,.03,.05,1.32]],wing:{root:2.0,tip:.22,sweep:.42,y:1.42},tail:{span:2.8,root:1.12,tip:.25,sweep:.42,y:1.5,z:5.25},canopy:[0,1.55,-3.1,.27,.18,.72],engineType:"pusher-prop",engineCount:1,enginePositions:[[0,1.45,4.0]],propRadius:.2,gear:{mainZ:1.65}},
  stealthuav:{stations:[[-6,.06,.08,.82],[-5.1,.35,.2,.82],[-3.1,.55,.23,.82],[-.6,.48,.2,.82],[2.5,.28,.16,.82],[5.5,.06,.07,.82]],wing:{root:3.25,tip:.08,sweep:5.2,y:.72},tail:false,canopy:[0,1.02,-3.3,.3,.15,1.05],engineType:"pusher-prop",engineCount:1,enginePositions:[[0,1.0,2.65]],propRadius:.16,gear:{mainZ:1.15}}
 };
 return shapes[id]||null;
}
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
 }else if(id==="uav"){
  // Twin-boom surveillance layout with a pusher propeller, narrow cockpit and raised sensor pod.
  [-1,1].forEach(side=>{
   tube(g,vec(side*.82,1.1,1.1),vec(side*.92,1.18,5.6),.095,metal);
   fin(side*.92,1.15,5.45,1.05,1.25,body,side*.08);
   sphere(side*.92,1.02,2.9,.12,.12,.25,dark);
   antenna(side*.58,1.48,1.9,.35);
  });
  sphere(0,.9,-4.65,.22,.18,.36,sensor);
  box(0,.82,4.55,1.25,.1,.85,dark);
  result.family="twin-boom-survey-uav";
 }else if(id==="loiteruav"){
  // High-aspect-ratio endurance airframe with twin tail booms and a raised observation fairing.
  [-1,1].forEach(side=>{
   tube(g,vec(side*.72,1.17,1.0),vec(side*.82,1.28,6.1),.075,metal);
   fin(side*.82,1.2,5.95,.82,1.15,body,side*.18);
   antenna(side*.6,1.64,2.7,.45);
   sphere(side*.82,.94,3.4,.18,.18,.55,dark);
  });
  sphere(0,1.62,-3.85,.24,.2,.58,sensor);
  box(0,1.1,5.5,2.25,.09,.44,metal);
  result.family="endurance-survey-uav";
 }else if(id==="stealthuav"){
  // Tailless flying-wing survey vehicle with low-profile center body and blended sensor apertures.
  [-1,1].forEach(side=>{
   let chine=wing(g,side,2.15,1.55,.22,1.25,.76,body);chine.position.set(side*.15,.04,-1.1);result.parts.push(chine);
   box(side*1.35,.55,.92,.95,.055,.42,edge,0,0,side*.08);
   box(side*1.4,.47,.15,.48,.025,.58,mark);
   sphere(side*.85,.6,-1.25,.13,.1,.22,dark);
  });
  sphere(0,1.14,-3.0,.38,.14,.85,edge);
  sphere(0,.65,-4.6,.2,.13,.28,sensor);
  result.family="tailless-flying-wing-survey";
 }else{
  // General surveillance aircraft still receive model-specific external fitting and inspection details.
  [-1,1].forEach(side=>{antenna(side*.62,1.5,3.2,.42);let panel=box(side*.8,.45,.3,.62,.035,.8,mark)});
  result.family="survey-aircraft";
 }
 return result;
}
window.FRONTLINE_AIRCRAFT_LIBRARY={build,profile};
})();
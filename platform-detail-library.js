(function(){
"use strict";
function buildHelicopter(id,a){
 const {THREE,g,p,mesh,mat,vec,tube}=a;
 const metal=mat(0xb2bdb0,.4,.62),dark=mat(0x1d2824,.72,.18),glass=new THREE.MeshPhysicalMaterial({color:0x83b7c3,metalness:.28,roughness:.12,transparent:true,opacity:.76,clearcoat:1});
 const parts=[];
 function box(x,y,z,w,h,d,m){let o=mesh(g,new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);parts.push(o);return o}
 function win(side,z,y=1.55){let w=box(side*.765,y,z,.052,.46,.72,glass);let rim=box(side*.79,y,z,.07,.51,.78,metal);return[w,rim]}
 // Engine deck, transmission housing and access covers.
 let cover=mesh(g,new THREE.BoxGeometry(1.38,.56,1.7),mat(0x3d4b42,.55,.32));cover.position.set(0,2.16,.35);parts.push(cover);
 for(let side of [-1,1]){
  let intake=mesh(g,new THREE.CylinderGeometry(.22,.3,.72,14),dark);intake.position.set(side*.56,2.34,-.05);intake.rotation.x=Math.PI/2;parts.push(intake);
  let exhaust=mesh(g,new THREE.CylinderGeometry(.16,.2,.85,12),metal);exhaust.position.set(side*.53,2.38,1.1);exhaust.rotation.x=Math.PI/2;parts.push(exhaust);
  [-1,1].forEach(n=>{let door=box(side*.82,1.42,n*.95,.035,.76,1.1,metal);door.userData.hinge="cabin-door"});
  win(side,-1.55,1.55);win(side,-.25,1.52);
  let mirror=tube(g,vec(side*.62,2,-2.2),vec(side*.94,2.14,-2.65),.028,metal);parts.push(mirror);
  let step=box(side*.98,.46,.1,.46,.08,.85,dark);
  let support=tube(g,vec(side*.85,.51,-.1),vec(side*.85,1.13,-.2),.045,metal);parts.push(support);
 }
 // Rotor head, swash plate, pitch links and gearbox cap are separated from the blade group.
 let head=mesh(g,new THREE.CylinderGeometry(.23,.3,.35,16),metal);head.position.set(0,3.55,0);parts.push(head);
 let swash=mesh(g,new THREE.TorusGeometry(.42,.055,8,24),metal);swash.position.set(0,3.34,0);parts.push(swash);
 for(let n=0;n<4;n++){let angle=n*Math.PI/2,x=Math.sin(angle)*.29,z=Math.cos(angle)*.29;let link=tube(g,vec(x,3.24,z),vec(x*1.2,3.46,z*1.2),.025,metal);parts.push(link)}
 let mast=mesh(g,new THREE.CylinderGeometry(.1,.14,.42,12),dark);mast.position.set(0,3.84,0);parts.push(mast);
 // Reinforce the tail boom with an underside stabilizer and two navigation beacons.
 let tailplane=mesh(g,new THREE.BoxGeometry(p.span*.43,.12,.9),mat(0x3e4d43,.65,.28));tailplane.position.set(0,1.5,7.15);parts.push(tailplane);
 for(let side of [-1,1]){let lamp=mesh(g,new THREE.SphereGeometry(.085,10,8),new THREE.MeshBasicMaterial({color:side<0?0xff5c5c:0x59e0a0}));lamp.position.set(side*p.span*.22,1.58,7.12);parts.push(lamp)}
 // Heavy-lift and tilt-rotor variants use wheel details; utility types retain their skid shoes.
 if(id==="heavyheli"||id==="tiltrotor"){
  for(let side of [-1,1])for(let z of [-2.2,2.15]){
   let strut=tube(g,vec(side*.95,.32,z),vec(side*1.1,.68,z),.065,metal);parts.push(strut);
   let wheel=mesh(g,new THREE.TorusGeometry(.23,.09,8,18),dark);wheel.position.set(side*1.1,.29,z);wheel.rotation.y=Math.PI/2;parts.push(wheel);
   let hub=mesh(g,new THREE.CylinderGeometry(.095,.095,.1,12),metal);hub.position.set(side*1.1,.29,z);hub.rotation.z=Math.PI/2;parts.push(hub);
  }
 }
 if(id==="rescueheli"){
  let search=mesh(g,new THREE.CylinderGeometry(.14,.19,.28,12),dark);search.position.set(0,.82,-2.85);search.rotation.x=Math.PI/2;parts.push(search);
  let lens=mesh(g,new THREE.SphereGeometry(.095,12,9),new THREE.MeshBasicMaterial({color:0xe7dfbd,emissive:0x8f8257}));lens.position.set(0,.82,-3.02);parts.push(lens);
  let hoist=tube(g,vec(.78,2.15,.1),vec(.78,1.15,.1),.032,metal);parts.push(hoist);
 }
 if(id==="scoutheli"){
  for(let side of [-1,1]){let view=sphereSensor(g,THREE,side*.58,1.0,-2.65,mat(0x83c3cc,.18,.42));parts.push(view)}
 }
 return {parts};
}
function sphereSensor(g,THREE,x,y,z,m){let o=new THREE.Mesh(new THREE.SphereGeometry(.16,12,10),m);o.position.set(x,y,z);o.castShadow=true;g.add(o);return o}
function buildShip(id,a){
 const {THREE,g,p,mesh,mat,vec,tube}=a;
 const metal=mat(0xb6c0b1,.42,.58),glass=new THREE.MeshPhysicalMaterial({color:0x82b7c0,roughness:.16,metalness:.25,transparent:true,opacity:.8}),dark=mat(0x27332f,.72,.2),white=mat(0xd0d1c3,.72,.15);
 const parts=[],carrier=id==="carrier"||id==="amphib";
 if(id==="submarine")return {parts};
 function box(x,y,z,w,h,d,m){let o=mesh(g,new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);parts.push(o);return o}
 // Multi-tier bridge with individual window panels and external walkways.
 const baseZ=carrier?-p.length*.2:-p.length*.17,x0=p.span*.2;
 for(let level=0;level<3;level++){
  let width=carrier?8-level*.8:6-level*.5,depth=carrier?15-level*1.2:10-level;
  let deck=box(x0,3.5+level*1.45,baseZ,width,.34,depth,metal);
  let glazing=box(x0,3.88+level*1.45,baseZ,width*.86,.42,depth*.74,glass);
  let roof=box(x0,4.18+level*1.45,baseZ,width*1.08,.12,depth*1.08,dark);
 }
 // Separate bridge windows and safety railings.
 for(let side of [-1,1]){
  for(let n=0;n<4;n++){let win=box(x0+side*(carrier?4.1:3.1),4.05,baseZ-p.length*.01+n*.9,.05,.3,.62,glass)}
  for(let z=-p.length*.27;z<p.length*.28;z+=p.length*.075){let post=tube(g,vec(side*p.span*.43,2.36,z),vec(side*p.span*.43,3.08,z),.024,metal);parts.push(post)}
  let lifeboat=box(side*p.span*.32,2.65,p.length*.19,1.45,.55,2.8,white);
  let canopy=box(side*p.span*.32,2.98,p.length*.19,1.2,.18,2.1,glass);
  tube(g,vec(side*p.span*.32,3.12,p.length*.19),vec(side*p.span*.32,3.42,p.length*.19),.022,metal);
 }
 // Masts, sensor radomes and crossed yardarms.
 for(let m=0;m<(carrier?2:1);m++){
  let mx=x0+(m? -p.span*.12:0),mz=baseZ+(m? -p.length*.16:p.length*.02);
  let mast=tube(g,vec(mx,8,mz),vec(mx,15+(carrier?1:0),mz),.12,metal);parts.push(mast);
  for(let level=0;level<3;level++){let arm=box(mx,10+level*1.6,mz,3.3,.08,.12,metal)}
  let radome=mesh(g,new THREE.SphereGeometry(carrier?.52:.38,16,12),white);radome.position.set(mx,15.3+(carrier?1:0),mz);parts.push(radome);
  let dish=mesh(g,new THREE.CylinderGeometry(.62,.62,.08,22),metal);dish.position.set(mx,13.4,mz);dish.rotation.x=Math.PI/2;parts.push(dish);
 }
 // Deck edge lighting, catwalks, safety rails and rescue equipment; all are visual.
 if(carrier){
  for(let side of [-1,1]){
   let catwalk=box(side*p.span*.46,1.97,0,2,.25,p.length*.72,dark);
   for(let z=-p.length*.32;z<p.length*.34;z+=p.length*.08){
    let lamp=mesh(g,new THREE.SphereGeometry(.09,8,6),new THREE.MeshBasicMaterial({color:0x9be0c4,emissive:0x265b48}));lamp.position.set(side*p.span*.42,2.22,z);parts.push(lamp)
   }
  }
  for(let z=-p.length*.3;z<p.length*.3;z+=p.length*.11){let stripe=box(-p.span*.19,2.21,z,.16,.025,6,white)}
  // Visual-only carrier deck systems: angled recovery lane, arrestor-wire markings,
  // catapult guide strips, elevator seams and blast-deflector panels.
  let landing=box(-p.span*.105,2.235,-2,p.span*.74,.035,p.length*.58,white);landing.rotation.y=.19;
  for(let n=0;n<4;n++){let wire=box(0,2.27,-p.length*.16+n*4.2,p.span*.66,.035,.12,metal);wire.rotation.y=.19}
  for(let x of [-7.5,-2.8,2.8]){let track=box(x,2.245,p.length*.035,.14,.035,p.length*.64,metal);track.rotation.y=x>0?-.012:0}
  let elevator=box(p.span*.31,2.22,-p.length*.17,9.5,.12,12,dark);
  for(let side of [-1,1]){let seam=box(p.span*.31+side*4.8,2.29,-p.length*.17,.1,.035,12,metal)}
  for(let n=0;n<3;n++){let deflector=box(-p.span*.26+n*2.1,2.42,p.length*.17,1.45,.42,.24,metal);deflector.rotation.x=-.12}
 }
 // Type-specific support details: research cranes, replenishment rigs and icebreaker bow shoulders.
 if(id==="researchship"||id==="oiler"||id==="supplyship"){
  let crane=tube(g,vec(-p.span*.28,2.5,p.length*.18),vec(-p.span*.28,9,p.length*.1),.12,metal);parts.push(crane);
  tube(g,vec(-p.span*.28,9,p.length*.1),vec(-p.span*.05,9,p.length*.1),.08,metal);
  for(let n=0;n<3;n++)box(p.span*.25,2.5+n*.1,-p.length*.15+n*2,1,.55,2,white);
 }
 if(id==="icebreaker"){
  let bow=mesh(g,new THREE.ConeGeometry(p.span*.33,9,8),white);bow.rotation.x=Math.PI/2;bow.position.set(0,1,-p.length*.42);parts.push(bow);
  for(let side of [-1,1]){let shoulder=box(side*p.span*.24,1.0,-p.length*.28,p.span*.2,.4,8,metal);shoulder.rotation.y=side*.12}
  let foremast=tube(g,vec(0,2.5,-p.length*.28),vec(0,8,-p.length*.27),.16,metal);parts.push(foremast);
  for(let n=0;n<4;n++)box(0,2.6,-p.length*.16+n*1.1,2.4,.14,.18,dark);
 }
 if(["destroyer","frigate","cruiser","corvette","patrolboat"].includes(id)){
  // Compact, stepped bridge silhouettes and separate navigation sensor clusters.
  const compact=id==="corvette"||id==="patrolboat",wide=id==="cruiser";
  const x0=p.span*.2,z0=-p.length*.19;
  box(x0,7.9,z0,compact?3.9:wide?7.2:5.8,.42,compact?5.2:8.4,metal);
  box(x0,8.35,z0,compact?3.3:wide?6.2:5.0,.38,compact?4.5:7.2,glass);
  box(x0,8.72,z0,compact?3.6:wide?6.7:5.5,.16,compact?4.8:7.8,dark);
  for(let side of [-1,1]){
   const winglet=box(x0+side*(compact?2.15:wide?3.8:3.05),6.4,z0-.4,compact?1.2:2.0,.16,3.8,metal);
   winglet.rotation.y=side*.035;
   tube(g,vec(x0+side*.9,8.8,z0),vec(x0+side*.9,10.7,z0+.18),.045,metal);
   let optic=mesh(g,new THREE.SphereGeometry(compact?.22:.32,14,10),glass);
   optic.position.set(x0+side*(compact?1.25:2.0),9.05,z0-.35);parts.push(optic);
  }
  const radarMast=tube(g,vec(x0,8.9,z0+.6),vec(x0,13.2,z0+.6),.095,metal);parts.push(radarMast);
  for(let n=0;n<3;n++){let yard=box(x0,10+n*1.05,z0+.6,wide?5.8:4.2,.07,.12,metal);yard.rotation.z=(n-1)*.035}
  let navDisc=mesh(g,new THREE.CylinderGeometry(compact?.48:.72,compact?.48:.72,.12,24),white);
  navDisc.position.set(x0,13.25,z0+.6);parts.push(navDisc);
  if(id==="cruiser"){for(let side of [-1,1]){let secondary=mesh(g,new THREE.SphereGeometry(.42,14,10),white);secondary.position.set(x0+side*3.1,10.15,z0+2.2);parts.push(secondary)}}
 }
 if(id==="researchship"||id==="supplyship"){
  // Visible cargo/service deck modules make the support ship profile distinct from combatants.
  const colors=[0x718b83,0x9b8662,0x596d7b,0x8a8d7d];
  for(let row=0;row<2;row++)for(let n=0;n<5;n++){
   let x=-p.span*.25+row*p.span*.22,z=-p.length*.08+n*p.length*.085;
   let container=box(x,3.45+((row+n)%3===0?1.65:0),z,p.span*.2,1.35,4.8,mat(colors[(row+n)%colors.length],.82,.12));
   box(x,4.14+((row+n)%3===0?1.65:0),z,p.span*.2+.04,.05,4.84,metal);
   for(let rib=0;rib<4;rib++)box(x-p.span*.095+rib*p.span*.063,3.5+((row+n)%3===0?1.65:0),z, .035,1.15,4.65,metal);
   parts.push(container);
  }
  for(let side of [-1,1]){
   let gantry=tube(g,vec(side*p.span*.28,2.5,p.length*.23),vec(side*p.span*.28,6.7,p.length*.18),.13,metal);parts.push(gantry);
   tube(g,vec(side*p.span*.28,6.7,p.length*.18),vec(side*p.span*.06,6.7,p.length*.18),.09,metal);
  }
 }
 if(id==="oiler"){
  // Tank deck and transfer pipework; visual-only service equipment.
  for(let n=0;n<4;n++){
   let tank=mesh(g,new THREE.CylinderGeometry(1.2,1.2,5.8,18),white);
   tank.rotation.x=Math.PI/2;tank.position.set(-p.span*.2+n*p.span*.13,3.25,p.length*.08);parts.push(tank);
   let band=mesh(g,new THREE.TorusGeometry(1.2,.055,8,18),metal);
   band.position.set(-p.span*.2+n*p.span*.13,3.25,p.length*.08);band.rotation.x=Math.PI/2;parts.push(band);
  }
  for(let side of [-1,1]){tube(g,vec(side*p.span*.28,2.8,-p.length*.08),vec(side*p.span*.28,5.1,p.length*.12),.08,metal);tube(g,vec(side*p.span*.28,5.1,p.length*.12),vec(0,5.1,p.length*.12),.055,metal)}
 }
 // Stern propulsion and steering details, plus hull portholes and bow fittings.
 for(let side of [-1,1]){
  const shaft=tube(g,vec(side*p.span*.075,.72,p.length*.34),vec(side*p.span*.11,.48,p.length*.48),.13,metal);parts.push(shaft);
  const hub=mesh(g,new THREE.CylinderGeometry(.34,.34,.28,16),dark);hub.position.set(side*p.span*.11,.42,p.length*.47);hub.rotation.z=Math.PI/2;parts.push(hub);
  for(let blade=0;blade<3;blade++){let prop=mesh(g,new THREE.BoxGeometry(.12,.72,.2),metal);prop.position.set(side*p.span*.11,.42,p.length*.47);prop.rotation.x=blade*Math.PI*2/3;prop.rotation.z=.22;prop.userData.motionPropeller=true;parts.push(prop)}
  const rudder=mesh(g,new THREE.BoxGeometry(.16,1.7,2.1),dark);rudder.position.set(side*p.span*.1,.45,p.length*.42);rudder.rotation.y=side*.08;parts.push(rudder);
  for(let n=0;n<5;n++){let port=mesh(g,new THREE.SphereGeometry(.18,10,8),glass);port.position.set(side*p.span*.43,1.35,-p.length*.25+n*p.length*.105);port.scale.set(.12,1,.72);parts.push(port)}
  const anchor=tube(g,vec(side*p.span*.36,1.45,-p.length*.43),vec(side*p.span*.36,.3,-p.length*.49),.045,metal);parts.push(anchor);
 }
 // Deck access panels and service hatches break up the large uninterrupted surfaces.
 for(let n=0;n<5;n++){let hatch=box(-p.span*.23+n*p.span*.115,2.2,p.length*.12,.95,.045,1.35,dark);hatch.rotation.y=(n%2?-.025:.025)}
 return {parts};
}
function buildGround(id,a){
 const {THREE,g,p,mesh,mat,vec,tube}=a;
 const metal=mat(0x9ea99a,.45,.52),dark=mat(0x1b211e,.86,.05),rubber=mat(0x141916,.95,.02),white=mat(0xd8ddd3,.62,.15),glass=new THREE.MeshPhysicalMaterial({color:0x83b5be,roughness:.16,metalness:.2,transparent:true,opacity:.74});
 const parts=[],tracked=["tank","ifv","howitzer","engineering","recovery"].includes(id);
 function box(x,y,z,w,h,d,m){let o=mesh(g,new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);parts.push(o);return o}
 // Suspension wheels are owned by the vehicle's spring-pivot assembly in index.html.
 // This library adds guards, side steps and continuous track tread accents without duplicating wheels.
 for(let side of [-1,1]){
  const x=side*p.span*.47;
  if(tracked){
   for(let z=-p.length*.34;z<=p.length*.34;z+=.42){
    const pad=box(x,.25,z,.52,.09,.31,dark);pad.rotation.y=side*.018;
    const topPad=box(x,1.09,z,.52,.085,.31,dark);topPad.rotation.y=side*.018;
   }
   for(let end of [-1,1])for(let n=0;n<3;n++){
    const angle=(n-1)*.24,cap=box(x,.68+Math.cos(angle)*.36,end*p.length*.33,.52,.085,.28,dark);
    cap.rotation.x=angle;
   }
  }
  const mud=box(side*(p.span*.49),.95,0,.28,.14,p.length*.72,dark);
  const sideStep=box(side*(p.span*.47),.62,p.length*.1,.46,.08,p.length*.24,metal);
 }
 // Vision blocks, windscreen gaskets, external handles and service panels.
 for(let side of [-1,1]){
  for(let n=0;n<3;n++){let pane=box(side*p.span*.365,1.94,-p.length*.25+n*.38,.045,.36,.32,glass)}
  let mirror=tube(g,vec(side*p.span*.4,2.1,-p.length*.29),vec(side*p.span*.58,2.25,-p.length*.29),.025,metal);parts.push(mirror);
  let handle=box(side*p.span*.49,1.35,.02,.045,.055,.24,metal);
  for(let n=0;n<2;n++){let panel=box(side*p.span*.44,1.12,p.length*.12+n*.48,.04,.35,.38,metal)}
 }
 let grille=box(0,1.12,-p.length*.43,p.span*.46,.32,.05,dark);
 for(let n=0;n<5;n++)box(0,.99+n*.052,-p.length*.44,p.span*.4,.018,.06,metal);
 let bumper=box(0,.62,-p.length*.46,p.span*.92,.16,.22,metal);
 let tailLamp=box(0,1.05,p.length*.45,p.span*.35,.08,.06,dark);
 if(id==="ambulance"){
  const body=box(0,2.03,p.length*.16,p.span*.76,.94,p.length*.52,white);
  box(0,2.12,p.length*.16,p.span*.78,.13,p.length*.54,mat(0x9aa69b,.62,.18));
  for(let side of [-1,1]){
   box(side*p.span*.39,2.06,p.length*.16,.035,.2,p.length*.45,mat(0xb45d4f,.55,.16));
   box(side*p.span*.39,2.42,p.length*.13,.04,.22,p.length*.34,glass);
  }
  const beacon=mesh(g,new THREE.BoxGeometry(.82,.16,.22),new THREE.MeshBasicMaterial({color:0xdcecf0,emissive:0x477b83}));beacon.position.set(0,2.58,-.05);parts.push(beacon);
  box(0,2.58,-.05,1,.07,.28,metal);parts.push(body);
 }
 if(id==="truck"||id==="mobilehq"){
  // Cab, windscreen, mirrors and a high-sided utility bed.
  const cab=box(0,1.95,-p.length*.28,p.span*.76,1.25,p.length*.34,metal);
  box(0,2.45,-p.length*.32,p.span*.66,.14,p.length*.27,dark);
  box(0,2.19,-p.length*.455,p.span*.58,.42,.045,glass);
  for(let side of [-1,1]){
   box(side*p.span*.385,2.12,-p.length*.31,.04,.54,p.length*.23,glass);
   tube(g,vec(side*p.span*.38,2.12,-p.length*.4),vec(side*p.span*.58,2.25,-p.length*.4),.025,metal);
  }
  if(id==="truck"){
   box(0,1.92,p.length*.2,p.span*.78,.52,p.length*.4,dark);
   for(let side of [-1,1])box(side*p.span*.4,2.23,p.length*.2,.08,.58,p.length*.4,metal);
   for(let n=0;n<4;n++)box(0,2.23,p.length*.04+n*p.length*.095,p.span*.72,.055,.07,metal);
  }else{
   box(0,1.95,p.length*.19,p.span*.78,.92,p.length*.41,metal);
   for(let side of [-1,1])for(let n=0;n<4;n++)box(side*p.span*.405,2.0,p.length*.02+n*p.length*.09,.035,.58,.045,glass);
   let antenna=tube(g,vec(0,2.5,p.length*.36),vec(0,4.1,p.length*.36),.035,metal);parts.push(antenna);
  }
  parts.push(cab);
 }
 if(id==="jeep"){
  // Open utility vehicle: distinct bonnet, framed windscreen and roll-over structure.
  box(0,1.65,-p.length*.27,p.span*.86,.48,p.length*.32,metal);
  box(0,1.92,-p.length*.39,p.span*.72,.05,.09,dark);
  for(let side of [-1,1]){
   tube(g,vec(side*p.span*.39,1.5,-p.length*.05),vec(side*p.span*.39,3.0,-p.length*.05),.055,metal);
   tube(g,vec(side*p.span*.39,3.0,-p.length*.05),vec(side*p.span*.39,3.0,p.length*.33),.055,metal);
   tube(g,vec(side*p.span*.39,3.0,p.length*.33),vec(side*p.span*.39,1.45,p.length*.33),.055,metal);
   let seat=box(side*.48,1.53,.12,.62,.5,.7,dark);seat.rotation.x=.08;
  }
  box(0,1.78,p.length*.37,.7,.68,.26,dark);
 }
 if(id==="tank"||id==="ifv"||id==="apc"||id==="howitzer"){
  // Low-profile crew cupola, observation glass and separate roof access panels.
  const cup=mesh(g,new THREE.CylinderGeometry(id==="tank"?.66:.48,id==="tank"?.78:.58,.42,18),dark);cup.position.set(0,2.05,.12);parts.push(cup);
  const hatch=mesh(g,new THREE.CylinderGeometry(id==="tank"?.48:.34,id==="tank"?.48:.34,.12,18),metal);hatch.position.set(0,2.3,.12);parts.push(hatch);
  for(let side of [-1,1]){
   const optic=mesh(g,new THREE.BoxGeometry(.28,.14,.32),glass);optic.position.set(side*.42,2.16,-.28);parts.push(optic);
   box(side*p.span*.39,1.55,0,.11,.34,p.length*.53,dark);
  }
  for(let n=0;n<3;n++)box(0,1.87,-p.length*.18+n*p.length*.17,p.span*.54,.055,.68,metal);
 }
 if(id==="engineering"||id==="recovery"){
  // Engineering blade, exposed winch drum and a braced support boom.
  const blade=box(0,.98,-p.length*.48,p.span*1.18,.7,.16,metal);blade.rotation.x=-.04;
  const drum=mesh(g,new THREE.CylinderGeometry(.35,.35,p.span*.6,16),dark);drum.rotation.z=Math.PI/2;drum.position.set(0,1.62,p.length*.34);parts.push(drum);
  for(let side of [-1,1]){
   tube(g,vec(side*p.span*.28,1.4,p.length*.28),vec(side*p.span*.22,3.3,p.length*.42),.09,metal);
   tube(g,vec(side*p.span*.22,3.3,p.length*.42),vec(0,3.3,p.length*.42),.065,metal);
  }
  parts.push(blade);
 }
 if(id==="radar"||id==="samtruck"){
  // Sensor mast and rotating observation panel; this is a non-operational display assembly.
  const mast=tube(g,vec(0,2.2,p.length*.1),vec(0,5.7,p.length*.1),.09,metal);parts.push(mast);
  const panel=box(0,5.15,p.length*.1,p.span*.64,1.15,.18,white);panel.rotation.y=.12;
  for(let n=0;n<4;n++)box(-p.span*.24+n*p.span*.16,5.15,p.length*.1,.045,.94,.22,metal);
  let sensor=mesh(g,new THREE.SphereGeometry(.24,14,10),glass);sensor.position.set(0,5.85,p.length*.1);parts.push(sensor,panel);
 }
 return {parts,tracked};
}
window.FRONTLINE_PLATFORM_DETAILS={buildHelicopter,buildShip,buildGround};
})();
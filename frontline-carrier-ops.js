/* Carrier deck traffic: aircraft taxi circuits and tractor service movement. */
(()=>{"use strict";
function tick({dt,carrier}){
 if(!carrier)return;
 carrier.traverse(o=>{
  const route=o.userData?.deckRoute;if(!route)return;
  route.phase=(route.phase+dt*route.speed)%route.points.length;
  const index=Math.floor(route.phase),t=route.phase-index,a=route.points[index],b=route.points[(index+1)%route.points.length];
  o.position.x=a[0]+(b[0]-a[0])*t;o.position.z=a[1]+(b[1]-a[1])*t;
  const dx=b[0]-a[0],dz=b[1]-a[1];o.rotation.y=Math.atan2(-dx,-dz);o.traverse(w=>{if(w.userData?.motionWheel)w.rotation.x+=dt*route.speed*7});
  if(o.userData.kind==="ground")o.traverse(w=>{if(w.userData?.motionWheel)w.rotation.x+=dt*route.speed*3});
 });
}
window.FRONTLINE_CARRIER_OPS={tick};
})();
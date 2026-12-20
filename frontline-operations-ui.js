(()=>{"use strict";
const $=id=>document.getElementById(id);
const style=document.createElement("style");
style.textContent=`
#opsCenter{margin-top:12px;padding:11px;border:1px solid #53694c;border-radius:10px;background:linear-gradient(135deg,#17261d,#101a15)}
#opsCenter .ops-kicker{font:8px ui-monospace,monospace;letter-spacing:.18em;color:#b9d99e}
#opsCenter h3{margin:5px 0 4px;font-size:13px;letter-spacing:.06em}
#opsCenter p{margin:0;color:#aebda8;font-size:9px;line-height:1.5}
#opsMissions{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;margin-top:9px}
.ops-mission{min-height:78px;text-align:left;padding:9px;background:#0d1812;border:1px solid #43583f;border-radius:7px;color:#e4eddd;cursor:pointer}
.ops-mission:hover,.ops-mission[aria-pressed=true]{border-color:#a4c78c;background:#263b2a;box-shadow:inset 0 0 0 1px #607c50}
.ops-mission b{display:block;font:800 9px ui-monospace,monospace;letter-spacing:.06em}
.ops-mission small{display:block;margin-top:5px;font-size:8px;line-height:1.45;color:#b6c4ae}
#opsBrief{margin-top:8px;padding:8px;background:#0b1510;border:1px solid #334832;border-radius:6px}
#opsBrief strong{display:block;color:#d9eacb;font:9px ui-monospace,monospace}
#opsBrief span{display:block;color:#b2c1ab;font-size:8px;line-height:1.5;margin-top:4px}
#hangarNote{margin-top:8px;padding:8px 9px;border-left:2px solid #9dbd83;background:#0c1711;color:#adbea6;font-size:8px;line-height:1.55}
@media(max-width:680px){#opsMissions{grid-template-columns:1fr 1fr}.ops-mission{min-height:92px}}
`;
document.head.appendChild(style);
function init(){
 const menu=$("menu"),missionSelect=$("missionSelect"),deployment=menu?.querySelector(".deployment");
 if(!menu||!missionSelect||!deployment||$("opsCenter"))return;
 const missions=[
  {id:"carrier",title:"CARRIER STRIKE GROUP DEFENSE",tag:"01 / MARITIME",desc:"Operate from the carrier group, coordinate friendly escorts and maintain control of three maritime sectors.",win:"Secure all three control sectors before the operation clock expires.",loss:"The operation ends when the time limit expires without all sectors secured.",vehicle:"carrier"},
  {id:"patrol",title:"AIR SUPERIORITY OVER THE STRAIT",tag:"02 / AIRSPACE",desc:"Fly an airspace-control sortie, maintain situational awareness and coordinate airborne support.",win:"Establish control of all three assigned airspace sectors.",loss:"The operation ends at the time limit if sector control remains incomplete.",vehicle:"fighter"},
  {id:"rescue",title:"COASTAL AMPHIBIOUS ASSAULT",tag:"03 / COASTAL",desc:"Coordinate a coastal response with amphibious support, rescue teams and logistics units.",win:"Secure the three coastal response objectives and keep the platform operational.",loss:"The operation ends if the platform becomes unavailable or time expires.",vehicle:"amphib"},
  {id:"ground",title:"ARMORED VALLEY PUSH",tag:"04 / LAND",desc:"Lead a ground-support column through the valley and restore the route's three logistics sectors.",win:"Secure all three route sectors before the operation clock expires.",loss:"The operation ends if the platform becomes unavailable or time expires.",vehicle:"tank"}
 ];
 const heading=document.createElement("section");heading.id="opsCenter";
 heading.innerHTML='<div class="ops-kicker">MISSION CONTROL / OPERATION BRIEFING</div><h3>SELECT YOUR OPERATION</h3><p>Four distinct combined-platform scenarios. Your chosen operation configures the existing mission objective system and friendly support roster.</p><div id="opsMissions"></div><div id="opsBrief" aria-live="polite"></div><div id="hangarNote"><b>HANGAR / DRYDOCK:</b> Choose a platform, theatre, livery and one support module above. The existing platform configuration applies its estimated mass and handling adjustments. This build does not expose functional weapon stations or real-world targeting.</div>';
 deployment.appendChild(heading);
 const grid=$("opsMissions"),brief=$("opsBrief");
 missions.forEach(m=>{
  const btn=document.createElement("button");btn.type="button";btn.className="ops-mission";btn.dataset.mission=m.id;
  btn.innerHTML='<b>'+m.tag+' · '+m.title+'</b><small>'+m.desc+'</small>';
  btn.addEventListener("click",()=>{
   missionSelect.value=m.id;missionSelect.dispatchEvent(new Event("change",{bubbles:true}));
   const vehicle=$("vehicleSelect");if(vehicle){vehicle.value=m.vehicle;vehicle.dispatchEvent(new Event("change",{bubbles:true}))}
   render(m.id);
  });
  grid.appendChild(btn);
 });
 function render(id){
  const m=missions.find(x=>x.id===id)||missions[0];
  grid.querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.mission===m.id)));
  brief.innerHTML='<strong>'+m.title+'</strong><span>'+m.desc+'</span><span><b>SUCCESS:</b> '+m.win+'</span><span><b>FAILURE:</b> '+m.loss+'</span><span><b>SUPPORT:</b> Friendly units and the three-sector objective framework remain active.</span>';
 }
 missionSelect.addEventListener("change",()=>render(missionSelect.value));
 render(missionSelect.value);
 // Clarify that this is an inspection/configuration bay rather than a static weapon menu.
 const head=deployment.querySelector(".deployhead");
 if(head){head.querySelector("b").textContent="HANGAR & DRYDOCK / PLATFORM CONFIGURATION";head.querySelector("small").textContent="Select a vehicle, theatre, operation, livery and support module before deployment."}
 const storeLabel=Array.from(deployment.querySelectorAll("label")).find(x=>x.textContent.includes("SUPPORT CONFIGURATION"));
 if(storeLabel){const select=storeLabel.querySelector("select");if(select)select.setAttribute("aria-label","Support equipment configuration");}
 const start=$("start");if(start)start.textContent="▶ DEPLOY SELECTED PLATFORM";
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();
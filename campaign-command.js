/* FRONTLINE Campaign & Command Expansion
 * Fictional objective-control, logistics, support configuration and C2 layer.
 * This module deliberately excludes operational weapon employment and targeting.
 */
(()=>{"use strict";
const STORE_KEY="frontline_campaign_state_v2";
const missions={
 carrier:{name:"Carrier Strike Group Defense",brief:"Maintain the carrier group's readiness, secure the flight-deck approaches and preserve the support corridor.",objectives:["Establish an outer observation screen","Keep the carrier group supplied","Secure the recovery and service zone"],win:"All three command zones secured before the operation timer expires.",loss:"Carrier readiness reaches zero or the operation timer expires."},
 patrol:{name:"Air Superiority Over the Strait",brief:"Coordinate airspace awareness, maintain safe patrol coverage and protect friendly traffic through the strait.",objectives:["Establish patrol coverage","Identify all unknown contacts","Protect the transit corridor"],win:"All three airspace sectors report stable friendly control.",loss:"Friendly readiness is exhausted or the operation timer expires."},
 naval:{name:"Coastal Amphibious Assault",brief:"Coordinate the fleet, landing craft and support units to establish a secure coastal logistics hub.",objectives:["Secure the offshore assembly area","Open the landing corridor","Establish the beachhead supply point"],win:"All three coastal control zones are secured.",loss:"The landing force loses operational readiness or time expires."},
 ground:{name:"Armored Valley Push",brief:"Advance through the valley, keep the route open and establish a forward support position.",objectives:["Secure the valley entrance","Open the engineering route","Establish the forward logistics point"],win:"All three ground control zones are secured.",loss:"The ground group loses operational readiness or time expires."}
};
const equipment={
 none:{label:"Empty / baseline",weight:0,kind:"general"},
 sensor:{label:"Mapping & observation suite",weight:180,kind:"sensor"},
 relay:{label:"Communications relay",weight:240,kind:"communications"},
 rescue:{label:"Search & rescue package",weight:310,kind:"rescue"},
 cargo:{label:"Cargo support module",weight:620,kind:"cargo"},
 weather:{label:"Weather sampling pod",weight:150,kind:"sensor"},
 medical:{label:"Medical support module",weight:280,kind:"rescue"},
 buoy:{label:"Maritime survey buoy pack",weight:390,kind:"survey"},
 range:{label:"Extended-range fuel module",weight:540,kind:"fuel"}
};
function load(){
 try{return Object.assign({version:2,territory:0,supplies:100,readiness:100,operations:0,successes:0,failures:0,credits:1200,history:[]},JSON.parse(localStorage.getItem(STORE_KEY)||"{}"))}
 catch(e){return {version:2,territory:0,supplies:100,readiness:100,operations:0,successes:0,failures:0,credits:1200,history:[]}}
}
let campaign=load(),current=null,command="HOLD POSITION",mapOpen=false;
const $=id=>document.getElementById(id);
function save(){localStorage.setItem(STORE_KEY,JSON.stringify(campaign))}
function css(){if($("frontlineExpansionStyle"))return;let s=document.createElement("style");s.id="frontlineExpansionStyle";s.textContent=`
#expansionPanel{margin-top:9px;padding:10px;border:1px solid #52654a;background:#111d16;border-radius:9px}
#expansionPanel h3{font:9px ui-monospace,monospace;letter-spacing:.14em;color:#c7e3ae;margin:0 0 7px}
#expansionPanel .exp-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}
#expansionPanel label{font:8px ui-monospace,monospace;color:#aebeaa}
#expansionPanel select{display:block;width:100%;margin-top:4px;background:#0c1711;border:1px solid #455a42;color:#e5eddf;border-radius:6px;padding:7px 5px;font:9px system-ui}
#expansionPanel .exp-stats{font:9px ui-monospace,monospace;color:#b9d7ad;line-height:1.6;margin-top:8px;padding:7px;background:#0a140e;border-radius:6px}
#expansionPanel .exp-brief{font-size:9px;color:#d4dfcf;line-height:1.45;margin-top:7px}
#campaignBar{display:flex;gap:7px;flex-wrap:wrap;margin-top:7px}
#campaignBar span{font:8px ui-monospace,monospace;color:#b9c8b1;background:#0b160f;border:1px solid #3c4e39;border-radius:5px;padding:5px}
#commandMap{position:absolute;z-index:8;inset:6%;display:none;background:#08130ff2;border:1px solid #78906c;border-radius:12px;box-shadow:0 18px 80px #000d;padding:16px;color:#e8f0e3;overflow:auto}
#commandMap h2{font:700 15px ui-monospace,monospace;letter-spacing:.14em;color:#cbe5b9;margin:0 0 8px}
#commandMap .mapgrid{display:grid;grid-template-columns:1.3fr 1fr;gap:12px}
#commandMap .mapbox{min-height:210px;border:1px solid #3c5842;background:radial-gradient(ellipse,#172d20,#08130e);border-radius:8px;padding:12px;position:relative}
#commandMap .contact{font:10px ui-monospace,monospace;padding:6px;border-bottom:1px solid #293e30;color:#c8d8c0}
#commandMap button{border:1px solid #59704f;background:#203326;color:#e4efdc;border-radius:6px;padding:8px 10px;margin:4px;font:9px ui-monospace,monospace;cursor:pointer}
#commandMap button:hover{background:#38563c}
#commandMap .mapdot{position:absolute;width:8px;height:8px;border-radius:50%;background:#7cc8d2;box-shadow:0 0 10px #7cc8d2}
#commandMap .mapdot.enemy{background:#d58a79;box-shadow:0 0 10px #d58a79}
#commandMap .mapdot.obj{background:#d8c27f;box-shadow:0 0 10px #d8c27f}
#commandMap .mapfooter{font:9px ui-monospace,monospace;color:#9eb197;margin-top:10px}
@media(max-width:650px){#expansionPanel .exp-grid{grid-template-columns:1fr 1fr}#commandMap{inset:2%;padding:10px}#commandMap .mapgrid{grid-template-columns:1fr}#commandMap .mapbox{min-height:140px}}
`;document.head.appendChild(s)}
function addUI(){
 css();
 const deploy=$("vehicleBrief")?.parentElement;
 if(deploy&&!$("expansionPanel")){
  const p=document.createElement("section");p.id="expansionPanel";
  p.innerHTML='<h3>SUPPORT FITTINGS / MASS & PERFORMANCE</h3><div class="exp-grid">'+
   '<label>LEFT SUPPORT SLOT<select id="expLeft"></select></label><label>CENTRE SUPPORT SLOT<select id="expCentre"></select></label><label>RIGHT SUPPORT SLOT<select id="expRight"></select></label></div>'+
   '<div class="exp-stats" id="expStats">Baseline configuration · calculating…</div><div class="exp-brief" id="expMissionBrief"></div>'+
   '<div id="campaignBar"></div>';
  deploy.appendChild(p);
  ["expLeft","expCentre","expRight"].forEach(id=>{let el=$(id);el.innerHTML=Object.entries(equipment).map(([k,v])=>'<option value="'+k+'">'+v.label+'</option>').join("");el.addEventListener("change",renderLoadout)});
 }
 if(!$("commandMap")){
  let m=document.createElement("div");m.id="commandMap";
  m.innerHTML='<h2>FRONTLINE / TACTICAL COMMAND PICTURE <span style="float:right;font-size:10px">M / ESC CLOSE</span></h2><div class="mapgrid"><div class="mapbox" id="commandPlot"><div style="font:9px ui-monospace,monospace;color:#94ad8c">THEATRE OVERVIEW · SCHEMATIC CONTACT PICTURE</div><div class="mapdot" style="left:24%;top:35%"></div><div class="mapdot" style="left:63%;top:58%"></div><div class="mapdot enemy" style="left:74%;top:27%"></div><div class="mapdot obj" style="left:43%;top:72%"></div><div class="mapfooter">Blue: friendly reports · Amber: objectives · Red: unidentified opposing activity. Positions are illustrative, not targeting data.</div></div><div class="mapbox"><div class="contact">FRIENDLY NETWORK / STATUS</div><div class="contact">AWACS / wide-area observation: available</div><div class="contact">FLEET GROUP / maritime picture: available</div><div class="contact">GROUND COMMAND / route reports: available</div><div class="contact">CONTACT QUALITY / confidence-based</div><div class="contact" id="commandState">CURRENT ORDER: HOLD POSITION</div><div style="margin-top:8px"><button data-order="HOLD POSITION">F1 · HOLD</button><button data-order="MAINTAIN FORMATION">F2 · FORMATION</button><button data-order="RECON & OBSERVE">F3 · RECON</button><button data-order="RETURN TO BASE">F4 · RTB</button><button data-order="RESCUE SUPPORT">F5 · RESCUE</button><button data-order="RESUPPLY ROUTE">F6 · RESUPPLY</button></div></div></div><div class="mapfooter" id="campaignState"></div>';
  document.body.appendChild(m);
  m.addEventListener("click",e=>{let b=e.target.closest("button[data-order]");if(b)setCommand(b.dataset.order)});
 }
 document.addEventListener("keydown",e=>{
  if(e.code==="KeyM"){if($("commandMap")&&document.activeElement?.tagName!=="INPUT"&&document.activeElement?.tagName!=="SELECT"){e.preventDefault();toggleMap()}}
  if(e.code.startsWith("F")&&/^F[1-6]$/.test(e.code)&&current){let n=+e.code.slice(1)-1;let orders=["HOLD POSITION","MAINTAIN FORMATION","RECON & OBSERVE","RETURN TO BASE","RESCUE SUPPORT","RESUPPLY ROUTE"];setCommand(orders[n])}
  if(e.code==="Escape"&&mapOpen){toggleMap(false)}
 });
 const ms=$("missionSelect");
 if(ms){
  const labels={carrier:"Carrier Strike Group Defense",patrol:"Air Superiority Over the Strait",naval:"Coastal Amphibious Assault",ground:"Armored Valley Push"};
  [...ms.options].forEach(o=>{if(labels[o.value])o.textContent=labels[o.value]});
  ms.addEventListener("change",renderLoadout);
 }
 ["vehicleSelect","equipmentSelect"].forEach(id=>$(id)?.addEventListener("change",renderLoadout));
 renderLoadout();
}
function renderLoadout(){
 const ids=["expLeft","expCentre","expRight"],slots=ids.map(id=>$(id)?.value||"none");
 const total=slots.reduce((n,k)=>n+(equipment[k]?.weight||0),0);
 const vehicle=$("vehicleSelect")?.value||"fighter";
 const base=({fighter:125,interceptor:140,bomber:105,transport:95,carrier:16,destroyer:20,submarine:13,tank:20})[vehicle]||85;
 const massPenalty=1/(1+total/Math.max(1200,base*95));
 const speed=Math.round(base*(.94+.06*massPenalty));
 const climb=(100*massPenalty).toFixed(0),turn=(100*(.84+.16*massPenalty)).toFixed(0),fuel=(100*(1+(1-massPenalty)*.7)).toFixed(0);
 if($("expStats"))$("expStats").textContent="SUPPORT MASS "+total.toLocaleString()+" kg · EST. SPEED "+speed+" SIM · CLIMB AUTHORITY "+climb+"% · TURN RESPONSE "+turn+"% · RELATIVE FUEL USE "+fuel+"%";
 const key=$("missionSelect")?.value||"patrol",m=missions[key];
 if($("expMissionBrief"))$("expMissionBrief").textContent=m?m.name+" — "+m.brief+" Win: "+m.win+" Loss: "+m.loss:"Select an operation to view its briefing.";
 if($("campaignBar"))$("campaignBar").innerHTML="<span>SECTORS "+campaign.territory+"</span><span>SUPPLIES "+campaign.supplies+"%</span><span>READINESS "+campaign.readiness+"%</span><span>OPERATIONS "+campaign.operations+"</span><span>SUCCESS "+campaign.successes+"</span>";
}
function configure(base){
 const clone={...base},slots=["expLeft","expCentre","expRight"].map(id=>$(id)?.value||"none");
 const kg=slots.reduce((n,k)=>n+(equipment[k]?.weight||0),0);
 const ratio=1+kg/Math.max(1200,(base.mass||1)*950);
 clone.mass=(base.mass||1)*ratio;
 clone.max=(base.max||100)/(1+(ratio-1)*.24);
 clone.cruise=(base.cruise||70)/(1+(ratio-1)*.14);
 clone.supportMassKg=kg;
 return clone;
}
function start(opts){
 const key=opts?.mission||$("missionSelect")?.value||"patrol";
 const def=missions[key]||missions.patrol;
 current={key,started:Date.now(),orders:0,events:0,objectives:0};
 def.objectives.forEach((label,i)=>{const el=$(["beacon-A","beacon-B","beacon-C"][i]);if(el){el.textContent=label.split(" ").slice(0,2).join(" ").toUpperCase();el.title=label;}});
 campaign.operations++;save();
 if($("task"))$("task").textContent=def.brief;
 if($("missionBrief"))$("missionBrief").textContent=def.name;
 renderLoadout();
 return def;
}
function setCommand(order){command=order;if(current)current.orders++;window.dispatchEvent(new CustomEvent("frontline:command",{detail:{order:command}}));if($("commandState"))$("commandState").textContent="CURRENT ORDER: "+command;if($("toast")){ $("toast").textContent="COMMAND ACKNOWLEDGED · "+command;$("toast").style.display="block";setTimeout(()=>$("toast")&&($("toast").style.display="none"),1800)}}
function toggleMap(force){mapOpen=typeof force==="boolean"?force:!mapOpen;if(mapOpen)document.exitPointerLock?.();if($("commandMap"))$("commandMap").style.display=mapOpen?"block":"none";if(mapOpen&&$("campaignState"))$("campaignState").textContent="CAMPAIGN · "+campaign.territory+" sectors held · "+campaign.supplies+"% supplies · "+campaign.readiness+"% readiness · "+(current?command:"No active operation");}
function tick(info){if(!current)return;current.events++;if($("campaignState")&&mapOpen)$("campaignState").textContent="LIVE · "+command+" · SIM TIME "+Math.floor(info?.elapsed||0)+"s · SUPPLIES "+campaign.supplies+"%";}
function finish(win){
 if(!current)return;
 const rec={mission:current.key,win:!!win,orders:current.orders,date:new Date().toISOString()};
 campaign.history.unshift(rec);campaign.history=campaign.history.slice(0,30);
 if(win){campaign.successes++;campaign.territory=Math.min(12,campaign.territory+1);campaign.supplies=Math.max(15,campaign.supplies-8);campaign.readiness=Math.min(100,campaign.readiness+4);campaign.credits+=350}
 else{campaign.failures++;campaign.readiness=Math.max(10,campaign.readiness-12);campaign.supplies=Math.max(10,campaign.supplies-12);campaign.credits=Math.max(0,campaign.credits-100)}
 save();current=null;renderLoadout();
}
function reset(){campaign={version:2,territory:0,supplies:100,readiness:100,operations:0,successes:0,failures:0,credits:1200,history:[]};save();renderLoadout()}
window.FRONTLINE_EXPANSION={missions,equipment,configure,start,tick,finish,setCommand,toggleMap,reset,getCampaign:()=>JSON.parse(JSON.stringify(campaign))};
addUI();
})();
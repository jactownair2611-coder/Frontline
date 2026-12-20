(function(){
"use strict";
const suites={
 fighter:{
  name:"VESPER F-9 FLIGHT DECK",layout:"single-seat HUD glass cockpit",control:"stick",hud:true,gauges:4,
  screens:{left:[-.51,.16,.48,.31],right:[.38,.16,.43,.31],mini:[-.08,-.16,.38,.19]},
  display:{PFD:"PRIMARY FLIGHT",NAV:"ROUTE / WAYPOINT",ENG:"TWIN ENGINE",SYS:"FLIGHT SYSTEMS",FUEL:"FUEL MANAGEMENT",CHECK:"PRE-FLIGHT"},
  buttons:[["HUD_BRIGHT","HUD BRIGHT"],["PITOT","PITOT HEAT"],["CANOPY_HEAT","CANOPY HEAT"],["MAP","MAP LIGHT"]]
 },
 interceptor:{
  name:"ROOK INTERCEPTOR COCKPIT",layout:"compact high-speed glass cockpit",control:"stick",hud:true,gauges:3,
  screens:{left:[-.5,.16,.46,.31],right:[.38,.16,.44,.31],mini:[-.06,-.16,.37,.19]},
  display:{PFD:"PRIMARY FLIGHT",NAV:"ROUTE GUIDANCE",ENG:"PROPULSION",SYS:"SYSTEMS STATUS",FUEL:"FUEL STATUS",CHECK:"PRE-FLIGHT"},
  buttons:[["HUD_BRIGHT","HUD BRIGHT"],["PITOT","PITOT HEAT"],["CANOPY_HEAT","CANOPY HEAT"],["MAP","MAP LIGHT"]]
 },
 bomber:{
  name:"ASTER LONG-RANGE FLIGHT DECK",layout:"long-range multi-crew navigation suite",control:"yoke",hud:false,gauges:2,
  screens:{left:[-.59,.15,.37,.29],right:[-.16,.15,.37,.29],mini:[.28,.15,.37,.29],center:[.53,-.15,.26,.18]},
  display:{PFD:"FLIGHT DIRECTOR",NAV:"LONG-RANGE NAV",ENG:"ENGINE SYNOPTIC",SYS:"AIRFRAME SYSTEMS",FUEL:"FUEL PLANNING",CHECK:"CREW CHECKLIST"},
  buttons:[["PRESS","CABIN PRESS"],["DEICE","WING DE-ICE"],["FUEL_BAL","FUEL BALANCE"],["WX","WEATHER RADAR"]]
 },
 transport:{
  name:"ATLAS TRANSPORT FLIGHT DECK",layout:"dual-pilot transport instrument suite",control:"dual-yoke",hud:false,gauges:2,
  screens:{left:[-.58,.15,.39,.29],right:[.18,.15,.39,.29],mini:[-.02,-.16,.37,.19],center:[.57,-.15,.25,.18]},
  display:{PFD:"CAPTAIN PFD",NAV:"FLIGHT / ROUTE",ENG:"ENGINE SYNOPTIC",SYS:"AIRFRAME / CABIN",FUEL:"FUEL MANAGEMENT",CHECK:"BEFORE FLIGHT"},
  buttons:[["APU","APU MASTER"],["PRESS","CABIN PRESS"],["CARGO","CARGO RAMP"],["DEICE","AIRFRAME DE-ICE"]]
 },
 trainer:{
  name:"PEREGRINE DUAL-CONTROL COCKPIT",layout:"tandem trainer with standby round gauges",control:"dual-stick",hud:false,gauges:6,
  screens:{left:[-.55,.15,.39,.28],right:[.18,.15,.39,.28],mini:[-.02,-.15,.34,.18]},
  display:{PFD:"INSTRUCTOR PFD",NAV:"TRAINING ROUTE",ENG:"ENGINE MONITOR",SYS:"FLIGHT CONTROLS",FUEL:"FUEL / ENDURANCE",CHECK:"TRAINING CHECKLIST"},
  buttons:[["INSTRUCTOR","INSTRUCTOR MODE"],["PITOT","PITOT HEAT"],["CANOPY","CANOPY LATCH"],["MAP","MAP LIGHT"]]
 },
 strike:{
  name:"CINDER SUPPORT AIRCRAFT COCKPIT",layout:"ruggedized flight and observation displays",control:"stick",hud:true,gauges:3,
  screens:{left:[-.53,.15,.43,.29],right:[.3,.15,.43,.29],mini:[-.08,-.15,.37,.18]},
  display:{PFD:"FLIGHT DATA",NAV:"SURVEY ROUTE",ENG:"ENGINE STATUS",SYS:"AIRFRAME SYSTEMS",FUEL:"FUEL STATE",CHECK:"PRE-FLIGHT"},
  buttons:[["HUD_BRIGHT","HUD BRIGHT"],["SURVEY","SURVEY OPTICS"],["PITOT","PITOT HEAT"],["WX","WEATHER PAGE"]]
 },
 patrol:{
  name:"MARINER MARITIME SURVEY COCKPIT",layout:"maritime patrol navigation and sensor suite",control:"yoke",hud:false,gauges:3,
  screens:{left:[-.57,.15,.39,.29],right:[-.02,.15,.43,.29],mini:[.52,-.14,.25,.18],center:[.53,.16,.28,.23]},
  display:{PFD:"FLIGHT DIRECTOR",NAV:"MARITIME ROUTE",ENG:"ENGINE SYNOPTIC",SYS:"AIRFRAME / SENSOR",FUEL:"FUEL MANAGEMENT",CHECK:"CREW CHECKLIST"},
  buttons:[["WX","WEATHER PAGE"],["SURVEY","SURVEY SENSOR"],["PRESS","CABIN PRESS"],["PITOT","PITOT HEAT"]]
 },
 tanker:{
  name:"LONGREACH AERIAL SERVICE COCKPIT",layout:"long-range fuel support management suite",control:"yoke",hud:false,gauges:2,
  screens:{left:[-.58,.15,.4,.29],right:[-.08,.15,.4,.29],mini:[.45,-.15,.29,.19],center:[.53,.15,.28,.23]},
  display:{PFD:"FLIGHT DIRECTOR",NAV:"ROUTE / HOLD",ENG:"PROPULSION",SYS:"AIRFRAME SYSTEMS",FUEL:"SERVICE FUEL PANEL",CHECK:"CREW CHECKLIST"},
  buttons:[["APU","APU MASTER"],["PRESS","CABIN PRESS"],["FUEL_BAL","FUEL BALANCE"],["TRANSFER","SUPPORT PANEL"]]
 },
 awacs:{
  name:"BEACON AIRSPACE COORDINATION COCKPIT",layout:"airspace coordination and flight management displays",control:"yoke",hud:false,gauges:2,
  screens:{left:[-.59,.15,.37,.29],right:[-.17,.15,.37,.29],mini:[.25,.15,.37,.29],center:[.55,-.15,.23,.18]},
  display:{PFD:"FLIGHT DIRECTOR",NAV:"AIRSPACE OVERVIEW",ENG:"ENGINE SYNOPTIC",SYS:"MISSION SYSTEMS",FUEL:"FUEL MANAGEMENT",CHECK:"CREW CHECKLIST"},
  buttons:[["APU","APU MASTER"],["PRESS","CABIN PRESS"],["LINK","DATA LINK"],["AIRSPACE","AIRSPACE PAGE"]]
 }
};
const fallback={
 name:"GENERAL AVIATION COCKPIT",layout:"multi-function instrument panel",control:"yoke",hud:false,gauges:4,
 screens:{left:[-.52,.15,.45,.29],right:[.34,.15,.42,.29],mini:[-.08,-.15,.36,.18]},
 display:{PFD:"PRIMARY FLIGHT",NAV:"ROUTE GUIDANCE",ENG:"ENGINE STATUS",SYS:"SYSTEMS STATUS",FUEL:"FUEL STATUS",CHECK:"PRE-FLIGHT"},
 buttons:[["APU","APU MASTER"],["PITOT","PITOT HEAT"],["WX","WEATHER PAGE"],["MAP","MAP LIGHT"]]
};
function get(id){return suites[id]||fallback}
window.FRONTLINE_COCKPIT_SUITES={get,all:suites};
})();
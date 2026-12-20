# FRONTLINE — Master Game Design & Technical Design Document

**Document version:** 1.0  
**Status:** Vision, production plan, and implementation contract  
**Last updated:** 20 December 2026  
**Project:** FRONTLINE  
**Repository:** https://github.com/jactownair2611-coder/Frontline  
**Runtime target:** Desktop browser first; responsive controls and scalable rendering second

---

## 1. Product vision

FRONTLINE is an original, fictional, combined-arms war-game experience inspired by the breadth of vehicle simulation in *DCS World*, the world scale and ground presence of *Arma*, and the operational planning depth of large-scale strategy games.

The goal is to let a player move naturally between air, sea, subsea, and land platforms inside one persistent theatre. The player chooses an operation, prepares a vehicle in a hangar or drydock, deploys into a living environment, coordinates allied units, completes mission objectives, and sees the consequences carried into the campaign.

This is an ambitious target, not a claim about the current prototype. FRONTLINE is not currently an AAA production, does not have DCS-equivalent flight modelling, and does not yet contain the full systems in this document. The document defines what the project should become and the order in which it can be built and verified.

### 1.1 Experience pillars

1. **One connected theatre:** Aircraft, helicopters, ships, submarines, ground vehicles, logistics, weather, and campaign objectives share the same world state.
2. **Player agency:** The player can choose a platform, prepare it, deploy, command support units, and transfer control to another available friendly platform.
3. **Believable motion:** Vehicles should feel heavy, responsive within their design limits, and affected by their environment.
4. **A living operation:** Objectives, supply, weather, unit readiness, and allied assignments evolve while the player is active.
5. **Readable simulation:** Cockpit instruments, map symbology, radio messages, and debriefs explain what the simulation is doing without overwhelming the player.
6. **Performance by design:** Large scenes must use sensible update rates, level of detail, pooling, visibility management, and configurable world density.
7. **Original fictional identity:** FRONTLINE uses fictional platform names, factions, theatres, equipment identities, and mission fiction rather than presenting itself as a real-world military training product.

### 1.2 Design boundary

FRONTLINE can provide vehicle handling, carrier deck operations, navigation, logistics, reconnaissance, rescue, sensor-awareness, command-and-control, environmental simulation, and abstract contested-objective gameplay. It will not implement functional real-world weapon systems, realistic weapon employment, targeting or guidance procedures, missile or projectile attack modelling, armor penetration, or real-world attack tactics. Those elements are represented through non-operational mission pressure, contested zones, readiness, asset status, and objective scoring.

This boundary still allows a fictional war-game campaign with opposing forces, pressure events, uncertain contacts, difficult decisions, resource constraints, and meaningful success or failure. It keeps the project focused on the vehicle, world, and command simulation rather than operational attack mechanics.

---

## 2. Current project baseline

The following describes the repository state at the time this document was written. It is not a statement that the future roadmap is already implemented.

### 2.1 Existing foundation

- Browser entry point: `index.html`.
- Rendering: Three.js r128 loaded from a CDN.
- Vehicle geometry: `aircraft-library.js` and `platform-detail-library.js`.
- Cockpit profiles: `cockpit-suites.js`.
- Vehicle handling: `flight-dynamics.js`.
- Friendly mission coordination: `mission-ai.js`.
- Current roster: 43 fictional platform variants across fixed-wing aircraft, helicopters, drones, ships, a submarine, and ground vehicles.
- Current world: five generated theatres.
- Current operations: eight operation profiles.
- Current command screen: vehicle, theatre, operation, support configuration, livery selection, briefing, and a working deploy entry point.
- Current progression: browser-local campaign values using `localStorage`.

### 2.2 Known limitations

- The current models are procedural Three.js geometry, not professional artist-authored or scan-based assets.
- Flight, rotorcraft, ship, submarine, and ground handling are simplified approximations.
- Carrier scenery exists, but a complete animated deck-traffic, catapult, and arrested-recovery loop is not yet complete.
- AI coordination is an early friendly support system, not a full multi-faction command simulation.
- The mission set, campaign persistence, sensor picture, and objective director need deeper systems.
- There is no verified complete 3D mission editor or tactical replay suite yet.
- Static syntax checks are not a substitute for live browser testing on multiple machines.

### 2.3 Current source map

| File | Responsibility | Current role |
|---|---|---|
| `index.html` | Main page, UI, scene setup, game loop | Main application entry point |
| `aircraft-library.js` | Aircraft family geometry | Procedural aircraft detail |
| `platform-detail-library.js` | Rotorcraft, ship, and ground details | Procedural platform subassemblies |
| `cockpit-suites.js` | Cockpit layouts and control identities | Cockpit configuration |
| `flight-dynamics.js` | Fixed-wing, rotorcraft, ship, and ground handling | Simplified dynamics |
| `mission-ai.js` | Friendly unit coordination and routing | Early mission AI |
| `README.md` | Setup and project status | User-facing repository guide |

New systems should be split into modules rather than continually expanding the main HTML file.

---

## 3. Player journey and menu flow

### 3.1 Main menu

The front end should feel like an operations command centre rather than a training launcher.

Primary actions:

- **PLAY / DEPLOY:** Continue directly to the selected mission briefing, or deploy immediately when Quick Deploy is enabled.
- **OPERATIONS:** Browse available operations, theatres, objectives, allied support, and mission conditions.
- **HANGAR / DRYDOCK:** Inspect and configure aircraft, helicopters, ships, submarines, and ground platforms.
- **CAMPAIGN:** View territory, asset readiness, supply status, available facilities, and recent operation outcomes.
- **MISSION EDITOR:** Create, save, and launch custom non-weapon scenarios.
- **REPLAY / DEBRIEF:** Review completed operations.
- **OPTIONS:** Graphics, audio, controls, camera, accessibility, and simulation assists.

A player must never be blocked by a decorative control that does nothing. Every visible button must either perform its action or be clearly marked as unavailable in the current build.

### 3.2 Deployment flow

1. Choose a campaign and theatre.
2. Choose an operation.
3. Select a player platform and a spawn location.
4. Configure permitted support and cosmetic equipment.
5. Review mass, fuel, handling, and mission constraints.
6. Select **Hot Start** or **Cold Start** where supported.
7. Review the briefing and allied support plan.
8. Press **DEPLOY**.
9. Enter the world with the objective panel, map, vehicle instruments, and radio feed active.

### 3.3 Mission briefing

Every briefing should show:

- Operation title and short narrative.
- Theatre, weather, visibility, time of day, and sea state.
- Player platform and starting condition.
- Friendly support roster and assigned roles.
- Primary, secondary, and optional objectives.
- Success, partial-success, and failure conditions.
- Expected duration band, route distance, and logistical constraints.
- Known environmental hazards and uncertain contact reports.
- Campaign consequences for success or failure.

A briefing must be generated from the same mission data used by the runtime. The menu must not display a mission that the game loop cannot load.

### 3.4 Pause and in-game navigation

The pause screen should provide Resume, Map, Objectives, Commands, Vehicle Status, Settings, and Return to Operations. Returning to the menu must confirm whether an active persistent operation will be abandoned. A mission can be resumed only when the campaign mode and save state support it.

---

## 4. Operations and mission framework

Missions are data-driven. A mission definition contains its theatre, player start, unit roster, objective graph, weather profile, time profile, event schedule, campaign dependencies, and evaluation rules.

### 4.1 Objective model

Each objective has:

- A stable identifier and display name.
- A location or route segment.
- An objective type: control, escort, search, rescue, delivery, observation, recovery, or facility activation.
- An owner or state: neutral, friendly, contested, or opposing.
- Progress, confidence, and readiness values.
- Prerequisites and dependent objectives.
- A completion event and an optional failure event.
- A campaign effect such as improved facility readiness or restored supply capacity.

Objective control should be based on presence, task completion, supply availability, and mission state. The game should communicate why progress changes.

### 4.2 Example launch missions

#### A. Carrier Strike Group Defense

**Fantasy:** Keep a fictional carrier group operational while it transits a dynamic maritime theatre.

**Primary objectives:** Maintain the group route, keep a safe operating area available, coordinate allied patrol and observation units, and complete scheduled support or recovery tasks.

**Secondary objectives:** Recover a diverted aircraft, restore a navigation relay, escort a supply vessel, or assist a ship that has lost propulsion.

**Success:** The carrier reaches the destination region with the required readiness and support objectives complete.

**Partial success:** The carrier reaches the region, but one or more optional support objectives remain incomplete.

**Failure:** The carrier group loses the required mobility/readiness state or the operation timer expires before the route objective is achieved.

**Dynamic events:** Weather shifts, poor visibility, a temporary communications outage, an unexpected contact report, a diverted support aircraft, or a deck-operations delay.

#### B. Airspace Control Over the Strait

**Fantasy:** Maintain safe and reliable airspace coverage over a busy fictional strait.

**Primary objectives:** Visit assigned observation sectors, maintain coverage continuity, identify and report unknown contacts, and escort designated traffic through the corridor.

**Secondary objectives:** Restore a navigation beacon, coordinate an airborne relay, or assist a low-fuel friendly aircraft.

**Success:** Coverage and escort requirements are met before the operation window closes.

**Partial success:** The corridor remains usable but has a temporary coverage gap.

**Failure:** Coverage falls below the mission threshold for too long, or a required friendly asset cannot complete its transit.

**Dynamic events:** Weather cells, shifting traffic density, sensor outages, and changing allied task priorities.

#### C. Coastal Amphibious Logistics

**Fantasy:** Establish and sustain a fictional coastal landing and relief corridor.

**Primary objectives:** Survey the approach, deliver cargo, activate a beach logistics point, and keep the sea-to-shore supply route available.

**Secondary objectives:** Recover stranded personnel, repair a route marker, and deliver engineering equipment.

**Success:** Required cargo and engineering tasks are complete and the route remains open.

**Partial success:** The beach point is established but the supply chain is incomplete.

**Failure:** The delivery window expires or the required landing zone becomes unavailable.

**Dynamic events:** Surf and wind changes, an unavailable landing craft, route congestion, and an urgent rescue request.

#### D. Armored Valley Logistics Push

**Fantasy:** Move a mixed ground convoy through a difficult valley while maintaining mobility and communications.

**Primary objectives:** Reach the forward depot, activate route relays, escort slow support vehicles, and keep enough convoy readiness to complete the journey.

**Secondary objectives:** Recover a disabled vehicle, map a safe detour, and deliver spare parts.

**Success:** The required convoy arrives with the minimum readiness threshold.

**Partial success:** The convoy arrives but loses time or optional cargo.

**Failure:** The route becomes impassable, the convoy readiness threshold is lost, or the operation window expires.

**Dynamic events:** Mud, slope restrictions, weather, bridge availability, congestion, and vehicle maintenance problems.

### 4.3 Mission event director

The event director should create variety without relying on scripted combat sequences. It selects from authored event cards using mission state, elapsed time, weather, objective status, and campaign context. Events must have clear prerequisites, cooldowns, and deterministic seed support so a bug can be reproduced.

---

## 5. Hangar, drydock, and platform preparation

### 5.1 Inspection view

The hangar/drydock should provide a rotatable, zoomable vehicle presentation with:

- Exterior view and available cockpit/interior view.
- Livery and marking selection.
- Landing gear, control surfaces, rotor, ramp, doors, lights, and sensor animation previews where supported.
- Platform dimensions, role, mass, fuel capacity, speed envelope, and current condition.
- A simple comparison view for two owned platforms.

### 5.2 Equipment configuration

The preparation screen supports cosmetic fittings and non-operational mission-support packages only. Examples include observation cameras, mapping sensors, communications relays, rescue hoists, medical kits, cargo modules, life rafts, refuelling support equipment, weather instruments, and survey buoys.

Slots should be platform-specific. A ship may have deck-support and rescue modules; a helicopter may have a rescue hoist or cargo configuration; a survey aircraft may have observation and mapping packages; a ground carrier may have cargo or engineering equipment.

Functional weapons and realistic weapon loadouts are not part of the design. External visual fittings, when included, must be clearly labelled as decorative and must not create an attack mechanic.

### 5.3 Mass and performance

Equipment mass should affect the vehicle through a shared loadout model:

- Empty mass + fuel mass + crew mass + installed support-equipment mass = operating mass.
- Higher operating mass should affect acceleration, climb response, braking distance, turn response, range, and fuel use within the limits of each vehicle model.
- The UI should show a before/after comparison and a simple explanation of the trade-off.
- Configuration validation must prevent impossible combinations, negative mass, duplicate exclusive modules, or equipment unsupported by the selected platform.

The values should be plausible for the fictional platform and internally consistent. They should not be presented as real-world operating data.

### 5.4 Save and validation rules

Loadouts are saved per owned platform and campaign. A mission can define allowed support equipment. The deploy screen must validate the configuration before the mission starts and explain any rejected choice.

---

## 6. Vehicle roster and 3D asset direction

### 6.1 Roster families

The long-term roster should cover:

**Air:** Single- and twin-engine fighters as fictional visual archetypes, interceptors, trainers, transports, tankers, airborne coordination aircraft, maritime patrol aircraft, survey aircraft, and rescue/utility helicopters.

**Naval:** Fleet carriers, amphibious support ships, destroyer/frigate-sized escorts, patrol craft, logistics ships, research vessels, and submarines.

**Ground:** Main battle tank visual archetypes, infantry carriers, reconnaissance vehicles, engineering vehicles, recovery vehicles, logistics trucks, mobile observation vehicles, and command vehicles.

Real aircraft and vehicle names in the user's reference prompt are inspiration only. FRONTLINE's active roster should remain fictional and use original names and silhouettes.

### 6.2 Art direction

The target art style is grounded, high-detail military science fiction with believable industrial construction, readable silhouettes, weathering, restrained markings, and consistent material response.

Each model should have:

- A clean primary silhouette and correct family proportions.
- Separate material groups for paint, metal, glass, rubber, exhaust, lights, and decals.
- Articulated parts represented by independent pivots.
- Working navigation and formation lights.
- Visible access panels, service hatches, doors, antennas, sensor housings, and external details appropriate to the class.
- Cockpit glass and interior geometry where the camera can see them.
- Consistent scale, origin, forward axis, landing/contact points, and animation naming.
- Low-, medium-, and high-detail representations.

### 6.3 Articulated animation standards

Animation should be driven by named pivots, not ad-hoc transforms scattered through the render loop.

Examples include:

- Aircraft: ailerons, elevators, rudder, flaps, slats, landing gear, gear doors, canopy, cargo ramp, propeller, rotor, and navigation lights.
- Helicopters: main and tail rotor groups, rotor head, doors, landing gear or skids, hoist, and searchlight.
- Ships: radar/sensor dishes for visual animation, cranes, deck elevators, lifeboats, lights, wake emitters, and anchor.
- Ground vehicles: suspension arms, wheels or track belts, lights, hatches, and non-functional observation structures.

Every articulated part requires a documented pivot, axis, neutral pose, travel limit, and owner module. Animation must be tested at low and high frame rates.

### 6.4 Damage and condition presentation

Vehicle condition is a simulation state, not a detailed hit-location or attack model. It can represent wear, hard landing, overheating, weather stress, rough handling, and scripted mission malfunctions. The visual language may include warning lights, reduced system availability, generic smoke effects, or a vehicle being marked unavailable. It should remain non-graphic and must not model how to damage a real platform.

---

## 7. Flight, rotorcraft, surface, and subsea dynamics

The project should use fixed-step simulation updates, with render interpolation between simulation states. Physics constants belong in platform data and should be unit-labelled.

### 7.1 Fixed-wing flight

The long-term model should cover:

- Air density as a function of altitude.
- Lift and drag behaviour that changes with speed, angle of attack, configuration, and density.
- Thrust response, engine spool delay, mass, and fuel state.
- Pitch, roll, and yaw response with inertia and damping.
- Control authority that changes with airspeed.
- Trim and stability assistance.
- Stall onset and recovery indications.
- Ground effect near the runway.
- Flap and landing-gear drag.
- Wind, gusts, turbulence, and wake disturbance as environmental influences.
- Fuel burn and range estimation.
- G-load and airframe-condition indicators.
- Takeoff and landing distances that respond to mass, runway, wind, and configuration.

The simulator should expose understandable telemetry such as indicated speed, altitude, vertical speed, heading, pitch, bank, angle-of-attack indicator, load factor, engine state, fuel, and configuration.

### 7.2 Rotorcraft

Rotorcraft handling should model rotor RPM response, collective, cyclic, yaw authority, translational lift, ground effect, inertia, rotor wash as a local environmental effect, and mass sensitivity. Hover stability should depend on platform capability and weather. The rotor system should not snap instantly to a commanded RPM.

### 7.3 Ground vehicles

Ground handling should account for mass, acceleration, braking, steering response, traction, slope, suspension travel, wheel or track animation, and terrain type. Surface grip should vary across hard ground, loose soil, mud, and snow. Vehicles should slow or reroute when the selected path exceeds their mobility envelope.

### 7.4 Ships

Ship movement should account for displacement class, mass, inertia, rudder response, propulsion spool, stopping distance, turning circle, wind, current, and wave state. Pitch, roll, and heave should be driven by a coherent sea state rather than independent random rotations. Station keeping and anchoring should behave predictably.

### 7.5 Submarines

Subsurface handling should cover depth, ballast state, buoyancy response, inertia, trim, propulsion, and a simplified acoustic environment. The player can navigate, conduct survey patterns, map acoustic contacts as uncertain information, and support search operations. Subsurface weapons and attack mechanics are outside scope.

### 7.6 Shared simulation quality

- Physics update rate must be independent of display frame rate.
- Large time-step spikes must be clamped and recovered safely.
- All vehicles must have documented units and reasonable bounds.
- Player and AI platforms should use the same core handling model where practical.
- Replay must record enough state to reproduce the vehicle trajectory deterministically.
- Debug overlays should expose forces, velocity, orientation, mass, and condition for development builds.

---

## 8. Carrier and flight-deck operations

The carrier should be a usable environment, not only a static ship model.

### 8.1 Flight-deck layout

Required visual and functional areas:

- Angled landing area.
- Launch lanes and catapult start positions.
- Deck edge and safety markings.
- Elevator areas and hangar access.
- Island and bridge.
- Deck lighting and lighted guidance points.
- Parking spots and taxi routes.
- Crew safe zones and marshal points.
- Rescue and support equipment.

### 8.2 Launch sequence

A carrier launch is a guided vehicle-handling sequence:

1. Player selects an available launch position.
2. Deck crew directs the aircraft to the correct staging mark.
3. The aircraft aligns with the launch guide.
4. A deck status check verifies that the lane is clear and the aircraft configuration is valid.
5. The launch system enters a visible ready state.
6. The player confirms launch and follows the deck guidance.
7. The vehicle transitions from deck motion to airborne handling.
8. The launch event is recorded in the mission and replay.

The sequence should have clear abort and retry conditions. It must not teleport the aircraft to an airborne position as a substitute for a working launch.

### 8.3 Recovery sequence

A complete recovery loop should include:

- A published recovery direction and safe approach route.
- Wind-over-deck and sea-state information.
- A visual glidepath aid with readable deviation.
- A stabilized approach indicator.
- A tailhook state and visual animation.
- Deck-motion contribution to the landing reference.
- A safe catch / missed approach / bolter result.
- Taxi-to-parking guidance after a successful recovery.
- Deck crew and traffic occupancy management.

The recovery model should focus on safe aircraft handling and deck coordination. It is not an operational combat procedure.

### 8.4 Deck traffic AI

Deck AI needs a finite-state workflow: parked, requested taxi, taxiing, holding, launch queue, launch-ready, launching, airborne, recovery queue, landing, taxi-in, and parked. Every aircraft occupies a reservation zone. Deadlocks require a timeout and reroute plan. Deck crew must not walk through active vehicle paths.

---

## 9. Combined-arms command and data picture

### 9.1 Tactical map

The M-key map is a shared operational picture with:

- Friendly platform positions and identifiers.
- Objective zones and their current ownership/progress.
- Mission routes, waypoints, logistics links, and support areas.
- Reported contacts with source, age, confidence, and uncertainty.
- Weather, visibility, terrain, coastline, runway, port, and carrier overlays.
- Selected-unit details and command controls.

The map's contact layer is a fictional, abstract awareness system. It does not reproduce real-world radar performance, targeting, guidance, electronic countermeasure procedures, or weapon employment.

### 9.2 Data-link state

Each contact record should have a stable ID, last known position, timestamp, source, confidence value, and classification such as friendly, unknown, civilian, or mission marker. Stale information should fade and become less certain. The display must distinguish a live observation from an older report.

### 9.3 Vehicle transfer

The player can transfer control to another available friendly platform through the map or roster. The system should:

- Confirm the destination platform is active and controllable.
- Preserve the previous platform as an AI-controlled unit.
- Hand over control without resetting its position, velocity, fuel, or assigned mission.
- Restore the correct camera, sound, cockpit layout, and control profile.
- Prevent switching into destroyed, unavailable, or occupied platforms.
- Record every transfer in the replay.

### 9.4 Command menu

Commands should be contextual and role-aware:

- Hold position / station.
- Follow me.
- Maintain formation.
- Patrol route.
- Observe sector.
- Escort designated friendly asset.
- Search assigned area.
- Return to base / home port.
- Proceed to refuel or resupply.
- Deliver cargo.
- Recover or assist a disabled friendly platform.
- Report status.
- Cancel current task.

Commands should have acknowledgement, progress, and failure feedback. If a command cannot be completed, AI should explain why and propose a safe alternative route or task.

---

## 10. AI architecture

AI should be a layered system, not one large collection of special-case movement rules.

### 10.1 Layers

1. **Mission director:** Chooses objectives and reallocates units based on mission progress.
2. **Role planner:** Assigns each unit a role such as escort, patrol, logistics, rescue, observation, recovery, deck support, or command relay.
3. **Route planner:** Creates a route suitable for the platform and current environment.
4. **Motion controller:** Converts the route and desired state into vehicle controls using the same dynamics as the player.
5. **Safety layer:** Avoids collisions, terrain conflicts, unsafe deck occupancy, and impossible manoeuvres.
6. **Communications layer:** Reports task acceptance, status, delays, and failures.
7. **Persistence layer:** Stores the unit's current state and campaign availability.

### 10.2 Planning behaviour

- Assign units to objectives based on role, capability, distance, readiness, and current workload.
- Avoid sending every unit to the same objective unless concentration is part of the scenario.
- Re-plan when an objective is complete, blocked, unavailable, or no longer useful.
- Keep routes smooth and stable; do not rapidly change targets every frame.
- Respect fuel, damage/condition, weather, terrain, deck occupancy, and platform limitations.
- Use route reservations and separation rules for aircraft, ships, and ground convoys.
- Use deterministic seeds in test scenarios so bugs can be reproduced.

### 10.3 Air and rotorcraft AI

Air AI should fly stable routes, use sensible spacing, manage speed and altitude, handle weather, join and leave formations, hold observation stations, return to base, and participate in carrier traffic. Helicopters should use platform-appropriate speeds, turning behaviour, hover limits, and landing zones.

The design intentionally excludes real-world fighter tactics, attack manoeuvre training, weapon employment, and countermeasure procedures.

### 10.4 Naval AI

Naval AI should maintain formation, follow navigation lanes, respect turning radius and stopping distance, avoid shallow water, coordinate replenishment, hold station, and respond to mechanical or weather events. Carrier escorts should maintain assigned screen stations and avoid collision with the carrier and other ships.

### 10.5 Ground AI

Ground AI should follow terrain-aware routes, respect slope and traction limits, maintain convoy spacing, avoid blocked roads, use rally points, request recovery support, and select safe detours. Objective contesting should use abstract readiness and control values rather than detailed attack behaviours.

### 10.6 Diagnostics

The developer overlay should expose each AI unit's current role, goal, state, route, pathfinding result, target age, stuck timer, and last reported failure. AI must be testable without requiring the player to fly the whole mission.

---

## 11. Sensors, awareness, and environmental visibility

The world needs a useful information layer without implementing operational targeting systems.

### 11.1 Sensor types

- Visual observation.
- Navigation and mapping sensors.
- Weather awareness.
- Communications relays.
- Maritime surface observation.
- Subsurface acoustic survey.
- Rescue beacon reception.
- Shared allied reports.

### 11.2 Contact quality

Contact confidence should depend on distance, line of sight, weather, sensor type, platform condition, and report age. The player sees uncertainty rather than perfect knowledge. A sensor can report a broad area or a low-confidence classification instead of an exact point.

### 11.3 Electronic environment

The project may include fictional communications outages, noisy links, degraded navigation signals, and sensor availability changes as mission events. It will not implement realistic radar cross-section calculations, radar-lock workflows, jamming tactics, missile seeker behaviour, or techniques for defeating real sensors.

---

## 12. Damage, reliability, and survivability

The simulation should make vehicle condition matter without modelling real-world attack effects.

### 12.1 Condition domains

- Propulsion availability.
- Flight-control or steering availability.
- Electrical and battery state.
- Navigation and display availability.
- Hydraulic or actuator availability.
- Fuel quantity and system health.
- Cooling and temperature.
- Hull, buoyancy, or suspension condition.
- Communications availability.

### 12.2 Causes

Condition changes can come from wear, overheating, rough handling, hard landings, collisions, weather stress, poor maintenance, and scripted mission malfunctions. Each event should have an understandable cause and a safe recovery or maintenance option.

### 12.3 Player feedback

Use a vehicle status page, cockpit cautions, external visual condition indicators, maintenance history, and post-mission notes. Avoid graphic injury, detailed destruction, or hit-location guidance. Crew survival content should be handled as rescue and recovery gameplay with non-graphic presentation.

---

## 13. Weather, time, and world simulation

### 13.1 Weather profiles

The environment should support clear, hazy, overcast, rain, storm, snow, fog, and localised cloud layers. Conditions can change during a mission according to an authored profile or seeded weather director.

### 13.2 Weather effects

Weather influences:

- Visibility and contact confidence.
- Crosswind and gusts.
- Turbulence and ride quality.
- Runway and deck suitability.
- Rotorcraft hover stability.
- Ship pitch, roll, and heave.
- Ground traction and convoy speed.
- Fuel planning and mission timing.

### 13.3 Day/night

Provide dawn, day, dusk, and night profiles with correct ambient changes, navigation lights, cockpit dimming, runway/deck lighting, and horizon colour. Night-vision and thermal-style views can be stylised observation modes with limited, readable information—not real-world targeting imagery.

### 13.4 World life

Populate theatres with believable non-player activity: air traffic, scheduled support flights, carrier deck crews, port operations, cargo handling, service vehicles, weather stations, wildlife, and civilian activity where appropriate. World density must be adjustable.

### 13.5 Visual effects

Target effects include cloud layers, cloud shadows where affordable, sea wakes and foam, spray, rain streaks, exhaust heat shimmer, contrails, dust, wheel spray, snow accumulation cues, and lighting transitions. Effects must be pooled and quality-scalable.

---

## 14. Logistics and persistent campaign

### 14.1 Campaign state

A persistent campaign stores:

- Theatre control and objective ownership.
- Friendly platform inventory and readiness.
- Airfield, port, and carrier availability.
- Fuel, spare parts, cargo, and maintenance stock.
- Supply routes and delivery schedules.
- Operation history and mission results.
- Unit assignment and player ownership.
- Campaign event log.

The campaign should not create irreversible losses from a browser crash or failed save. Use versioned save data, validation, and migration logic.

### 14.2 Logistics loop

Players and AI can deliver fuel, cargo, engineering supplies, medical support, spare parts, and communications equipment. Facilities consume and replenish stock. A disconnected supply route causes a gradual readiness penalty rather than an instant arbitrary failure.

### 14.3 Production and repair

Unavailable platforms return through explicit repair, resupply, and production timers that can be shortened by successful logistics objectives. The player should always be able to see why a platform or facility is unavailable and what action restores it.

### 14.4 Persistence rules

- Autosave at safe mission milestones.
- Save schema version and migration path.
- Maintain a small rolling backup.
- Validate all numeric values and platform IDs when loading.
- Provide a campaign reset with a clear confirmation.
- Clearly explain that browser-local saves are tied to the current browser profile unless an account/cloud service is added later.

---

## 15. Subsurface survey and maritime operations

Submarine and maritime missions should expand the world vertically and improve the value of the ocean.

Planned systems include:

- Ballast, depth, trim, and buoyancy controls.
- Surface and subsurface navigation.
- Simplified acoustic layers and uncertain contact reports.
- Survey buoys and search patterns.
- Maritime patrol routes.
- Rescue and recovery of missing surface assets.
- Port approach, anchoring, replenishment, and convoy navigation.
- Sea-state effects on ships, small craft, and flight decks.

Subsurface mission play is based on survey, navigation, observation, rescue, and search. Torpedoes and other subsurface weapon mechanics are outside the project scope.

---

## 16. Mission editor

The editor should create complete scenarios from the same data structures used by built-in missions.

### 16.1 Editing tools

- Place friendly, opposing, neutral, and civilian platform markers.
- Choose platform type and non-combat role.
- Set starting position, heading, altitude/depth, speed, and readiness.
- Draw routes and waypoints.
- Create control, escort, search, delivery, and rescue objectives.
- Set time of day, weather, sea state, and visibility.
- Set mission duration and event conditions.
- Configure allied command roles and support availability.
- Save, duplicate, validate, and launch a scenario.

### 16.2 Validation

The editor should detect missing starts, invalid routes, unreachable objectives, unsupported platform combinations, impossible terrain placement, missing dependencies, and conflicting spawn locations. Errors should be shown as a list that can focus the map on the problem.

### 16.3 Shareable scenarios

Mission files should use a versioned JSON schema with no executable code. Importing a scenario must validate platform IDs, limits, and data size before adding it to the campaign.

---

## 17. Replay and debrief

Every completed mission should create a reviewable timeline from recorded simulation events.

### 17.1 Replay controls

- Play, pause, speed control, and timeline scrub.
- Free camera, cockpit camera, chase camera, and map overview.
- Select a platform to follow its recorded path.
- Toggle routes, objectives, reports, weather, and event markers.
- Jump to key mission events.

### 17.2 Debrief data

- Objective completion and timing.
- Route adherence and missed waypoints.
- Fuel and support-equipment use.
- Vehicle condition changes and maintenance notes.
- Cargo delivered and supply restored.
- Rescue/search outcomes.
- AI command acceptance and task completion.
- Campaign changes and asset readiness.

The replay is a simulation review tool, not a weapon-event reconstruction tool. It does not display missile trajectories, projectile impacts, targeting traces, or weapon accuracy.

### 17.3 Recording format

Record periodic state snapshots plus timestamped events. Use a bounded recording duration and compressed snapshots. Replays must be tied to a mission version and platform-data version so incompatible recordings can be rejected gracefully.

---

## 18. Cockpit, interface, audio, and controls

### 18.1 Cockpit design

Each platform family gets a distinct cockpit or operator station. The interface should prioritise flight/surface state, navigation, engine/propulsion, fuel, electrical systems, environmental conditions, communications, and mission information.

Displays should use consistent colours and warning levels. Controls must have visible state, tooltip, keyboard equivalent where practical, and a clear response when unavailable.

### 18.2 Cold start and hot start

- **Hot Start:** Spawn with required platform systems configured for immediate operation.
- **Cold Start:** Begin in a safe parked state and complete a fictionalised systems checklist covering battery, auxiliary power, propulsion, displays, lighting, and control checks.

Cold start should be platform-specific and skippable. It should not reproduce sensitive operational procedures.

### 18.3 HUD and map

The HUD should show only the information relevant to the selected vehicle: attitude, speed, altitude/depth, vertical speed, heading, navigation cue, configuration, condition, and mission alerts. The tactical map presents objective and contact awareness as defined in Section 9.

### 18.4 Audio

The procedural audio system should provide:

- Engine and rotor layers that respond to power and speed.
- Interior/exterior filtering.
- Wind, rain, thunder, and cockpit ambience.
- Ship machinery, hull ambience, and water movement.
- Tire, track, suspension, and terrain sounds.
- Deck crew and vehicle service ambience.
- Radio squelch, static, acknowledgement tones, and mission callouts.
- Distance attenuation and Doppler for moving non-weapon sound sources.
- Accessibility controls for radio volume, effects, ambience, and subtitles.

Callouts should use original FRONTLINE terminology, not real-world weapon brevity or attack reports.

### 18.5 Controls

Support remappable keyboard and mouse controls, mouse freelook, zoom, virtual joystick, optional gamepad, and future HOTAS mapping. Include separate sensitivity curves and dead zones for pitch, roll, yaw, throttle, rudder, collective, and camera.

A control profile should be saved by device. Missing devices must fall back to keyboard/mouse without blocking deployment.

---

## 19. Rendering, performance, and scalability

### 19.1 Performance strategy

- Use instancing for repeated scenery and shared static details.
- Use LODs for platforms, buildings, vegetation, and distant effects.
- Pool particles, wakes, service vehicles, and temporary UI markers.
- Avoid per-frame geometry creation.
- Use fixed-step simulation and interpolated rendering.
- Reduce update frequency for distant AI and off-screen systems.
- Use frustum and distance culling.
- Use simplified collision proxies.
- Avoid expensive real-time shadows on every object.
- Provide independent sliders for terrain detail, vegetation, buildings, shadows, effects, traffic, and AI density.
- Load only the active theatre and mission region; do not initialise every theatre at once.

### 19.2 Quality presets

- **Low:** Minimal shadows, reduced vegetation/buildings, short draw distance, pooled low-cost effects, fewer ambient units.
- **Medium:** Balanced draw distance, selective shadows, moderate environment density.
- **High:** Better shadows, denser world, higher texture/detail budget, additional effects.
- **Custom:** Independent controls with a live performance estimate where possible.

### 19.3 Performance budgets

The project should establish budgets using repeatable test scenes rather than unsupported promises. Track frame time, simulation time, draw calls, active meshes, triangles, AI update cost, memory use, and long-session memory growth. A change is not accepted as an optimisation unless it is measured against the same test scene and settings.

### 19.4 Asset streaming

The active theatre should be loaded in cells around the player and mission activity. Distant regions use low-detail placeholders. Platform assets should load on demand and be cached. Loading must have visible progress and a recoverable error state.

---

## 20. Technical architecture proposal

The existing code uses browser JavaScript and Three.js. The next architecture should keep the app runnable as a static site while separating data, simulation, rendering, and interface.

### 20.1 Proposed modules

| Module | Responsibility |
|---|---|
| `src/core/Game.js` | Lifecycle, state machine, fixed-step clock |
| `src/core/EventBus.js` | Typed simulation and UI events |
| `src/core/SaveSystem.js` | Versioned local campaign saves |
| `src/world/TheatreManager.js` | Active theatre and cell streaming |
| `src/world/WeatherSystem.js` | Time, weather, wind, visibility, sea state |
| `src/vehicles/VehicleRegistry.js` | Platform metadata and factories |
| `src/vehicles/VehicleState.js` | Shared condition, mass, fuel, configuration |
| `src/physics/FlightModel.js` | Fixed-wing handling |
| `src/physics/RotorModel.js` | Rotorcraft handling |
| `src/physics/GroundModel.js` | Wheeled/tracked handling |
| `src/physics/MarineModel.js` | Ship/submarine handling |
| `src/ai/MissionDirector.js` | Objective allocation and event selection |
| `src/ai/RolePlanner.js` | Friendly and opposing non-weapon roles |
| `src/ai/RoutePlanner.js` | Terrain, sea-lane, and air-route planning |
| `src/ai/TrafficManager.js` | Separation and deck/port traffic |
| `src/missions/MissionRegistry.js` | Built-in mission definitions |
| `src/missions/ObjectiveSystem.js` | Objective state and progression |
| `src/campaign/CampaignManager.js` | Territory, readiness, inventory, logistics |
| `src/sensors/ContactPicture.js` | Abstract reports and confidence |
| `src/editor/MissionEditor.js` | Scenario creation and validation |
| `src/replay/ReplayRecorder.js` | State snapshots and event logs |
| `src/ui/MenuController.js` | Main menu and deployment flow |
| `src/ui/HangarController.js` | Vehicle inspection/configuration |
| `src/ui/CockpitController.js` | Cockpit screens and controls |
| `src/ui/MapController.js` | Map, contacts, routes, commands |
| `src/audio/AudioManager.js` | Spatial audio and mix states |
| `src/render/LODManager.js` | Visibility, LOD, pooling, quality settings |

This is a target structure. The current repository uses root-level JavaScript files. Migration should be incremental and preserve the working deploy flow at every step.

### 20.2 Data-driven platform definition

Each platform definition should include:

- ID, display name, class, faction, and role.
- Model factory or asset path.
- Scale, forward axis, origin, and contact points.
- Mass, fuel, performance envelope, and handling class.
- Supported support-equipment slots.
- Cockpit or operator-station profile.
- Animation pivots and state bindings.
- LOD thresholds.
- Sound profile.
- Availability and unlock requirements.

### 20.3 State ownership

The simulation owns authoritative vehicle and objective state. UI reads state and sends validated commands. Rendering consumes interpolated state and must not directly mutate mission logic. Saving and replay subscribe to simulation events rather than scraping the DOM.

---

## 21. Development roadmap

The roadmap is ordered to create playable vertical slices instead of adding many disconnected features at once.

### Phase 0 — Stability and observability

- Verify the deploy flow in a real browser.
- Add a clear loading/error screen.
- Add a debug overlay and structured runtime error capture.
- Add deterministic test missions and seed control.
- Verify all vehicle selectors and operation selectors.
- Add a smoke test for every imported module.

**Exit criteria:** The game reliably loads, deploys, pauses, resumes, and returns to the menu without console errors in the supported desktop browser set.

### Phase 1 — Playable combined-arms foundation

- Data-driven mission definitions.
- Four launch missions from Section 4.
- Mission briefing and objective state.
- Player vehicle selection and vehicle transfer.
- Friendly command menu.
- Shared map and contact report display.
- Mission result and local campaign save.

**Exit criteria:** Each launch mission can be started, completed or failed, debriefed, and saved.

### Phase 2 — Handling and vehicle preparation

- Shared mass/loadout model.
- Support-only hangar/drydock equipment.
- Flight and rotorcraft dynamics refinement.
- Ground and ship motion refinement.
- Submarine depth and trim refinement.
- Vehicle condition and maintenance state.
- Better cockpit telemetry.

**Exit criteria:** Every supported platform has a consistent control scheme, visible state, and testable handling envelope; equipment mass changes performance in a measurable and explainable way.

### Phase 3 — Carrier operations

- Functional carrier deck layout.
- Deck traffic reservations and taxi guidance.
- Launch staging and guided catapult sequence.
- Approach guidance, visual glidepath aid, and recovery state.
- Deck crew animation and support traffic.
- Wind-over-deck and sea-state interaction.

**Exit criteria:** A player can taxi to a launch point, launch, fly a circuit, recover or go around, taxi to parking, and repeat without teleporting or deck-traffic deadlocks.

### Phase 4 — AI and command-and-control

- Multi-layer mission director.
- Role-aware assignment and replanning.
- Air, sea, and ground route planning.
- Collision and traffic avoidance.
- Contextual commands with acknowledgements.
- Vehicle transfer that preserves AI state.
- Better reporting and developer diagnostics.

**Exit criteria:** AI units complete assigned non-weapon roles, recover from blocked routes, and do not repeatedly oscillate between goals.

### Phase 5 — World, weather, and performance

- Active-theatre cell streaming.
- LOD and object pooling.
- Density settings for buildings, trees, traffic, and effects.
- Dynamic weather and day/night.
- Ocean and terrain visual improvements.
- Performance test scenes and telemetry.

**Exit criteria:** The same benchmark scene shows a measured improvement over the unoptimised baseline, with no missing ground, broken spawns, or major visual regressions.

### Phase 6 — Persistent logistics and campaign

- Facility inventory and readiness.
- Cargo and resupply routes.
- Platform maintenance and repair.
- Campaign territory and objective persistence.
- Save versioning and recovery.
- Campaign history and operation unlocks.

**Exit criteria:** A successful delivery changes facility stock; an operation changes campaign state; reload preserves the result.

### Phase 7 — Mission editor and replay

- Map placement and route drawing.
- Mission validation and JSON export/import.
- Objective and event configuration.
- Replay event recorder.
- Timeline controls and camera selection.
- Debrief analytics.

**Exit criteria:** A custom mission can be saved, reloaded, played, and reviewed in replay.

### Phase 8 — Content and polish

- Replace priority procedural models with authored assets.
- Add additional fictional vehicles and liveries.
- Expand cockpit interactions.
- Improve audio and effects.
- Accessibility, controller, and performance polish.
- Long-session reliability tests.

**Exit criteria:** Each new content pack meets the same model, animation, performance, and gameplay validation standards as the original roster.

---

## 22. Testing and acceptance plan

### 22.1 Functional tests

- Main menu buttons and all selectors.
- Deploy, pause, resume, restart, and return-to-menu flow.
- Mission success, partial-success, and failure conditions.
- Vehicle switching and control restoration.
- Save, reload, reset, and corrupted-save recovery.
- Equipment compatibility and mass calculations.
- Carrier launch, recovery, bolter, and deck traffic.
- AI command acceptance, route blocking, and replanning.
- Weather transitions and time-of-day changes.
- Mission editor validation and replay load.

### 22.2 Vehicle tests

For every platform:

- Spawn orientation and contact points.
- Engine/propulsion start and stop.
- Acceleration, deceleration, and steering response.
- Terrain, water, and runway contact.
- Animation pivots and neutral positions.
- Camera and cockpit alignment.
- Fuel and condition updates.
- Low-frame-rate and high-frame-rate consistency.

### 22.3 Performance tests

Maintain standard benchmark scenarios:

1. Empty theatre with one player platform.
2. Busy carrier deck with traffic.
3. Mixed air/sea/ground convoy scenario.
4. Dense city/vegetation theatre.
5. Long-session campaign with repeated mission transitions.

Record average and worst frame time, memory use, active object count, AI update time, and load time. Compare the same browser, machine, quality settings, and seed.

### 22.4 Release gates

A feature is not "done" because code was committed. It is done when:

- The code parses.
- The feature loads in the target browser.
- Its controls work.
- It behaves correctly in at least one test mission.
- It does not break adjacent systems.
- Performance impact is measured.
- Known limitations are written down.

---

## 23. Risks and mitigations

| Risk | Mitigation |
|---|---|
| Main HTML becomes too large | Incrementally move systems into modules |
| Too many active world objects | Cell streaming, LOD, pooling, density settings |
| Physics diverges between player and AI | Shared dynamics functions and deterministic tests |
| AI gets stuck or oscillates | Goal cooldowns, route diagnostics, stuck recovery |
| Carrier deck traffic deadlocks | Reservation zones, timeouts, reroute states |
| Saves become incompatible | Versioned schema and migrations |
| Procedural models remain visually generic | Prioritised authored asset pipeline and strict silhouette review |
| Features are added but not playable | Vertical-slice roadmap and release gates |
| Browser capabilities vary | Feature detection, graceful fallback, quality presets |
| Scope exceeds a solo browser project | Prioritise core loops before content expansion |

---

## 24. Definition of done

FRONTLINE should be considered a mature combined-platform game only when:

- Every main menu action is functional.
- The player can select, prepare, deploy, and operate all supported platform classes.
- Air, sea, subsea, and ground handling are stable and differentiated.
- Carrier operations form a complete launch/recovery loop.
- Missions have robust objectives and clear results.
- AI units can be commanded, re-tasked, and recovered from route failures.
- The map and contact picture communicate uncertainty and mission state.
- Weather and time affect the environment and vehicle behaviour.
- Logistics and campaign state persist across sessions.
- Mission editing and replay work end-to-end.
- Visual assets, animation, sound, and performance meet documented standards.
- Browser testing and regression checks pass for each release.

**The target is a high-fidelity fictional combined-arms game. The current build is an early prototype on the path toward that target, not a finished AAA or DCS-equivalent simulator.**

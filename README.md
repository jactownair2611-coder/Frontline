# FRONTLINE — Combined Operations

FRONTLINE is a fictional combined-platform browser simulation and campaign project. It is designed around aircraft, rotorcraft, naval vessels, submarines, ground vehicles, carrier operations, strategic objectives and friendly mission coordination.

## Play

The game entry point is [index.html](./index.html). The command screen now includes a visible **PLAY FRONTLINE** button, platform selector, theatre selector, operation planner, support configuration and livery selection.

To publish as a website:
1. Open repository **Settings → Pages**.
2. Select **Deploy from a branch**.
3. Select branch `main` and folder `/ (root)`.
4. Save and wait for GitHub Pages to publish.

Three.js r128 is loaded from a CDN, so the browser needs internet access at startup.

## Current platforms

The hangar contains 43 fictional platform variants across fixed-wing aircraft, helicopters, survey drones, naval ships, a submarine and ground vehicles. Major fixed-wing types have dedicated geometry profiles and cockpit suite profiles.

## Current systems

- Aircraft flight dynamics module with fixed-step updates, lift/drag approximations, control response, stall indications and systems state.
- Rotorcraft handling with collective/cyclic controls, rotor RPM and ground-effect approximations.
- Ship, submarine and ground vehicle handling.
- Five generated theatres.
- Carrier deck environment and carrier departure/return exercise.
- Eight operation profiles: airspace control, strategic reconnaissance, convoy protection, search and rescue, carrier operations, land logistics/territory control, fleet control and autonomous systems coordination.
- Friendly mission AI with formation/escort roles, objective assignment, dynamic re-tasking, terrain-aware A* routing for ground support, collision avoidance, station keeping and reporting.
- Four named operation briefings: Carrier Strike Group Defense, Air Superiority Over the Strait, Coastal Amphibious Assault and Armored Valley Push.
- Support-only hangar/drydock slots for mapping, communications, rescue, cargo, weather, medical, survey and auxiliary-fuel modules. Their estimated mass changes the selected platform's mass, cruise and maximum-speed configuration.
- Tactical command map (`M`) with friendly network status, schematic contact awareness and F1–F6 friendly commands. Hold, formation, reconnaissance, return, rescue and resupply orders change friendly AI stationing behaviour.
- Persistent campaign layer tracking held sectors, supply level, readiness, operation history, successes, failures and credits across browser sessions.
- Cockpit displays, common avionics controls and aircraft-specific cockpit layouts.
- Local campaign progression stored in browser `localStorage`.

## Aircraft-specific models and cockpits

- [aircraft-library.js](./aircraft-library.js): dedicated geometry profiles and custom exterior details for major aircraft.
- [cockpit-suites.js](./cockpit-suites.js): separate instrument layouts, control hardware and display identities.
- [flight-dynamics.js](./flight-dynamics.js): aircraft, rotorcraft, ship and ground handling functions.
- [mission-ai.js](./mission-ai.js): friendly support-unit mission coordination and routing.
- [platform-detail-library.js](./platform-detail-library.js): detailed helicopter, ship and ground-vehicle subassemblies.

These are custom procedural Three.js assets and simulation approximations. They are not professional scan-based/artist-authored GLB assets, and the flight model is not equivalent to DCS or a certified aerodynamic simulation.

## Controls

- **W / S:** pitch for aircraft; throttle for surface vehicles.
- **A / D:** roll or steering.
- **Q / E:** yaw / rudder.
- **Shift / Ctrl:** throttle.
- **R / F:** helicopter collective or submarine depth.
- **G:** landing gear, anchor or ballast depending on platform.
- **B:** flaps or auxiliary handling mode.
- **V:** cockpit / external view.
- **F2:** release pointer lock so cockpit controls can be clicked.
- **M:** open/close the tactical command picture.
- **F1–F6:** issue hold, formation, reconnaissance, return, rescue or resupply commands.
- **Escape:** pause / resume.

## Scope and safety

FRONTLINE is a fictional, non-graphic combined-operations game. It supports platform customization, carrier operations, air/sea/land navigation, campaign objectives, logistics, rescue, reconnaissance and abstract control-zone contests. It does not implement functional missiles, rockets, bombs, guns, cannons, realistic targeting or real-world attack procedures. Vehicle external fittings are visual or support-oriented.

## Development status

The command menu and deployment flow have been repaired and now expose a visible play button. Main JavaScript, aircraft geometry, cockpit profiles and mission AI pass static syntax checks. The project still needs live browser playtesting and significant future work in aerodynamic fidelity, rotor dynamics, sensor simulation, environmental systems, authored 3D assets, true multi-objective mission variation, campaign logistics effects, carrier deck traffic, submarine/ASW depth, mission editing, replay and more sophisticated multi-agent planning. The current tactical map is a schematic awareness display rather than a real sensor-fusion data link; the support-equipment performance figures are approximations; and carrier launch/recovery is not yet a complete deck-operation loop. It should currently be described as an early combined-platform game prototype, not a DCS-level simulator.

## Additional simulation systems

The latest systems milestone adds the following playable/inspectable layers:

- **Carrier procedure panel** — press `K` for a staged deck workflow: taxi, catapult alignment, clearance, departure, recovery pattern, approach guidance, recovery confirmation and parking. This is a mission procedure flow, not yet a physically simulated catapult/tailhook.
- **Environment panel** — press `K` then choose Weather & Sea to select calm, breeze, storm, fog or snow conditions and a time-of-day setting. Wind/gust/turbulence feed the flight environment; sea state drives ship pitch, roll, heave and current drift.
- **Subsystem condition** — engine, hydraulics, electrical, sensors and structure have separate condition values, with initial stress response to sustained high-load operation. This is not yet hit-location or component-destruction damage.
- **Subsurface awareness** — passive sonar state and abstract acoustic contact confidence for submarine gameplay; no weapon employment.
- **Mission editor prototype** — press `J` to create and save local scenario unit/route definitions and command rules. Drag-and-drop map placement and direct world spawning are not connected yet.
- **Sortie telemetry replay** — press `V` to inspect recent position, speed, altitude, condition and environment samples, and export the telemetry as JSON. A 3D playback viewer is still outstanding.
- **Logistics** — local fuel, spares, parts and convoy stock with a resupply action.

These additions are early functional systems, not a finished carrier simulator or AAA production. Professional artist-authored vehicle assets, physically exact carrier catapult/tailhook dynamics, full sensor fusion, hit-based component damage, working submarine thermal-layer acoustics, visual scenario placement, 3D replay playback, and campaign-wide logistics consequences remain future work. Browser gameplay testing is still required.

**New controls:** `K` systems hub (carrier/environment/subsurface/logistics), `J` mission editor, `V` telemetry replay. The systems hub can also be opened with these keys during a sortie.

## Master design document

The complete product vision, architecture proposal, mission framework, system specifications, roadmap, and test/acceptance plan are in [docs/MASTER_DESIGN_DOCUMENT.md](./docs/MASTER_DESIGN_DOCUMENT.md).


## Operation selection update

The command screen now includes four selectable operation briefing cards: Carrier Strike Group Defense, Air Superiority Over the Strait, Coastal Amphibious Assault, and Armored Valley Push. Selecting a card synchronizes the existing operation selector and recommended platform, then displays the scenario description and its current three-sector/time-limit success and failure conditions. The hangar wording now clearly identifies the existing support-module configuration as a support fit, not a functional weapon-station editor.

This update improves the deployment flow and mission briefing UX; it does not claim that the four scenarios yet have unique authored battlefields, functional weapon systems, dynamic enemy waves, or fully independent objective logic. FRONTLINE remains a fictional, non-graphic simulation focused on navigation, platform operation, logistics, rescue, and abstract control-zone objectives.


## 3D world and mission presentation update

The latest gameplay pass adds four mission-specific objective layouts with named locations and distinct procedural landmark dressing (radar/tower sites, logistics buildings, bridge checkpoints, helipads, coastal lights, survey masts and maritime buoys). The in-game A/B/C objective indicators now show abbreviated names and update their secured state.

Carrier sorties now receive additional flight-deck dressing: deck-edge safety lines, visual catapult guide lanes, recovery-lane markings, arrestor-wire markings, elevator seams, blast-deflector panels, perimeter lights, parked aircraft and deck crew. Aircraft models now include independently animated aileron, elevator and rudder visual surfaces driven by the existing flight attitude state. Ship detail geometry also includes a more legible angled recovery lane and deck-system markings.

These are procedural 3D presentation and gameplay-readability improvements, not claims of certified aircraft/carrier engineering simulation. Catapult and arrestor markings are visual; carrier launch/recovery physics, high-fidelity authored assets, and full scenario-specific AI behavior remain future work. Mission objectives continue to use the existing abstract three-zone control framework.

The selected Dawn/Noon/Dusk/Night preset and weather visibility now affect theatre sky colour, ambient illumination, sun intensity and fog distance when a sortie is built. The simulation's existing wind, gust, turbulence and sea-state values continue to feed the vehicle dynamics layer.


## Vehicle motion and carrier-deck milestone

The latest development pass adds:
- **Carrier launch/recovery gameplay:** carrier missions now begin as a deck-start rather than already cruising. Build speed with throttle, continue down the deck, and reach the launch area to depart. A controlled low-energy return over the deck can trigger a deck recovery and stop the aircraft. This is a simplified gameplay model, not a physically accurate steam/electromagnetic catapult or arresting-wire simulation.
- **Aircraft exterior detail:** turbofan intake faces now have separate fan disks, blades and spinners; main landing gear has dual-wheel assemblies and oleo detail.
- **Ground running gear animation:** detailed wheel and roller meshes now rotate from vehicle speed, with subtle chassis response while moving.
- **Vessel motion:** ships receive sea-state-driven pitch, roll and heave; stern propeller details animate.
- **Theatre infrastructure:** airfields now have additional taxiway/apron/hold-short geometry, island theatres receive a compact runway, and coastal theatres have expanded port berths, breakwaters, container stacks and crane facilities. Alpine, desert, arctic and island theatres also gain distinct distant landform silhouettes.

The new motion layer is in [frontline-vehicle-motion.js](./frontline-vehicle-motion.js). These are simulation and procedural-geometry improvements, but the platform models remain custom low-poly procedural assets. Artist-authored aircraft and ship meshes, fully articulated suspension travel, robust deck traffic management, and broader mission-specific AI remain outstanding. Live browser testing is still required.


## Advanced vehicle, carrier and mission pass

- Aircraft geometry gains clearer family silhouettes through refined airframe profiles and layered external detail; this remains procedural geometry rather than bespoke, artist-authored high-polygon aircraft.
- Ship hulls now use separate carrier, logistics-vessel and escort-hull section profiles, with a defined keel and bow bulb rather than one shared hull outline.
- Ground vehicles now have individual wheel/roller pivots with spring-damper compression, chassis pitch/roll response and speed-driven wheel motion. It is a procedural suspension approximation, not a full contact-patch/rigid-body tire solver.
- Carrier operations now include a deck taxi state, catapult-lane acceleration, launch thresholds, a defined angled recovery corridor and four capture-wire zones. Deck aircraft and a service tractor run separate slow taxi circuits. This is a gameplay-grade approximation; it is not a certified naval aviation physics model.
- Mission environments now add distinct rescue, ground logistics, maritime, reconnaissance, escort, survey-drone, patrol and carrier set dressing. Objective capture also uses mission-specific speed/altitude stability requirements.
- Autonomous survey contacts now use mission-specific search-grid, road-patrol, maritime-lane, buoy-orbit and convoy-watch patterns. Friendly AI continues to use the mission director for route planning, terrain clearance, formation and collision avoidance.

Browser playtesting is still required for deck alignment, suspension tuning, and the new mission-specific objective conditions. The aircraft and vessel geometry remains procedural and should not be described as finished artist-authored assets.


### Geometry and suspension refinement

The shared wing generator now uses eight spanwise stations and a seven-point cambered airfoil perimeter per station, closing the leading-edge loop instead of leaving a faceted open section. Ground suspension now samples the procedural terrain beneath each wheel/roller and drives a damped spring travel target from the local ground height, rather than relying only on a repeating bounce. Carrier deck taxi vehicles also animate their wheels.

## Phase 1 stability and validation work

- Rebuilding a sortie now disposes the previous world root's geometries, materials and textures instead of only detaching the old scene graph. This prevents repeated deployments from retaining avoidable GPU resources.
- The large terrain mesh no longer renders its hidden underside or casts a shadow onto itself; the water surface does not participate in shadow passes.
- Mission AI now checks for reassignment at a one-second interval and counts objective assignments in one pass, rather than rebuilding and sorting nested filtered arrays every simulation step.
- Run `node scripts/smoke-check.cjs` to check local script references, JavaScript syntax, required deployment/HUD elements and duplicate static HTML IDs. GitHub Actions runs this check on pushes to `main` and on pull requests.

**Validation boundary:** these automated checks are static. They do not prove that every mission can be completed, measure frame rate on a player's hardware, or replace interactive browser testing of aircraft, ships, vehicles, controls, carrier operations and objective progression.

## Main menu redesign and Phase 2 vehicle pass

### Command menu
The oversized centered deployment card has been replaced with a compact responsive command screen: a branded header, operational-domain overview, platform/mission planner, compact control reference and deployment actions. The original vehicle, theatre, operation, support-fit and livery selectors remain wired to the existing deployment flow. The panel adapts to smaller screens and short desktop viewports and can scroll internally when the available height is limited.

### Vehicle geometry refinement
- Aircraft use dedicated turbofan nacelle assemblies with intake rings, fan faces, exhaust rims and positionable engine layouts. The engine builder also supports visual pusher/tractor propeller configurations, with rotating propeller groups.
- Landing gear now uses distinct nose and main gear groups with struts, tyres, hubs, brake details and doors. Heavier fictional aircraft can use multi-wheel bogie layouts; the gear toggle controls the grouped assemblies.
- Survey UAVs now have separate twin-boom, endurance and tailless flying-wing profiles rather than sharing the common aircraft silhouette. The tailless profile omits generic tail surfaces.
- Helicopter families have more distinct fuselage profiles and tapered rotor blades. The heavy-lift variant has wheeled gear and cargo fittings; the rescue variant has a visual hoist; the scout variant has a nose sensor turret. The tilt-rotor has separate wingtip nacelles/proprotors and tricycle gear.
- Ship superstructures are generated through the per-class detail library instead of stacking a generic bridge over the new bridge geometry. Combatants, cargo ships, tankers, carriers and submarines keep separate presentation paths.
- Ground vehicle detail generation no longer adds a second set of wheels over the spring-pivot suspension. Jeeps, utility trucks, ambulances, tracked support vehicles and engineering/sensor platforms receive more role-specific details.

These are still procedural Three.js assets, not professionally authored high-polygon or scan-based GLB models. Wheel/gear movement, rotor animation, propeller rotation and suspension remain simplified game simulations. The new menu and geometry changes have passed static JavaScript checks and GitHub Actions smoke checks; they still require hands-on browser testing across platforms and screen sizes.

## Vehicle startup, free-look and return-to-base flow

The deployment flow now uses explicit cold-start and recovery phases rather than placing every platform in a running, mission-active state.

### Deployment and startup
- Aircraft spawn on the generated airfield runway, or on the carrier deck for the carrier operation. Helicopters and survey drones spawn near the airfield operating area; ground vehicles spawn at the land base; surface ships and submarines begin at the maritime starting area.
- Vehicles spawn stopped with the engine off. Battery, fuel-pump and hydraulic systems begin off; parking brakes or anchors begin secured.
- Complete the startup sequence from the compact cockpit panel: **1 / POWER**, **2 / FUEL**, **3 / HYDRAULICS**, then **4 / ENGINE START**. The starter runs a short spool-up before the engine reaches idle.
- Release the parking brake or raise the anchor before departing. Carrier aircraft also need the engine running, brake released, launch-lane alignment and sufficient throttle before the catapult shuttle will accelerate them.

### Looking around and controls
- Click the main simulation view to capture the mouse and look around from the cockpit, vehicle cab or ship bridge.
- Press **F2** to toggle mouse capture and release the cursor for cockpit buttons; press **Home** to recenter the view.
- Press **C** or use the systems button to expand the advanced avionics panel. It is collapsed by default so it does not cover the view.
- **V** toggles cockpit/chase view, **P** toggles the parking brake or anchor, **G** controls gear / ballast / anchoring where applicable, and **B** controls flaps / stabilizer / traction configuration.
- Flight controls: **W/S** pitch, **A/D** roll, **Q/E** yaw, **Shift/Ctrl** throttle. Helicopter and drone collective uses **R/F**. Ground and surface-ship throttle uses **W/S** and steering uses **A/D**; submarine depth uses **R/F**.

### Mission and recovery
- The mission clock and three objectives activate only after the vehicle leaves its starting area.
- Completing all three objectives changes the operation to **RETURN TO BASE** rather than ending the mission immediately. A green home marker and an **H** cue on the radar guide the return.
- Normal aircraft must return to the home runway, slow down, lower gear and secure the aircraft. Carrier aircraft must complete carrier recovery and be captured by an arresting wire.
- Helicopters/survey drones, ground vehicles, ships and submarines must return to their starting home area and secure/stop the vehicle before the successful debrief is awarded.
- The timer runs during the mission and return phases, not while the player is completing the cold-start sequence at base.

**Validation boundary:** the startup, camera, mission-phase and recovery changes have passed static JavaScript checks; they have not yet been live-playtested across every platform. Carrier launch/recovery, landing thresholds, runway alignment and vessel berthing still need hands-on tuning. The physical cockpit and model geometry remain procedural approximations, not professionally authored simulation assets.

## Carrier flight-deck AI and physical cockpit controls

Carrier operations is now the default PLAY deployment. It creates a flat open-ocean scene with the carrier centered in the operating area. Two AI deck aircraft are initialized cold and dark and run an autonomous game-scale sortie cycle:

- staggered cold-start and systems-check states;
- engine spool animation and animated folding wing-tip panels;
- deck taxi along carrier-local waypoints to separate launch lanes;
- accelerated game-scale catapult departure;
- a scripted patrol circuit around the carrier;
- a staged recovery circuit that joins the angled deck approach;
- touchdown, landing-area clearance, parking and turnaround.

This is fictional gameplay choreography, not a real-world carrier operating procedure or a validated aerodynamic simulation. AI status transitions are sent to the mission event feed. Carrier aircraft use local deck coordinates so the carrier's world position and heading do not distort their taxi and route paths.

The floating cockpit HTML overlay has been removed. The cockpit dashboard now contains physical 3D power, fuel, hydraulic, engine-start and parking-brake switches. With the mouse cursor released (F2), click a switch in the 3D cockpit to operate it; the existing 1–4 and P keyboard controls remain available. Switch illumination follows the current system state.

**Model quality boundary:** the current aircraft and helicopter fleet still uses procedural airframe geometry and detail libraries. This pass adds visible carrier wing-fold animation and cockpit interaction, but does not replace the fleet with professionally authored high-detail aircraft assets. That model-art pass remains a separate next milestone.

## Aircraft, helicopter, cockpit and carrier-operations refinement

### Aircraft geometry
- Fuselage and nacelle lofts now interpolate between profile stations to soften abrupt transitions while retaining each aircraft's individual profile.
- Wing meshes use more spanwise stations and a fuller airfoil perimeter rather than the earlier coarse seven-point section.
- Ailerons use shaped airfoil panels; separate leading-edge slats and upper-wing spoiler panels animate with aircraft configuration and load.
- Carrier AI fighters use segmented outer wing panels that fold at their hinges and unfold before taxi.
- Fighter airframes include a visible recovery hook assembly. Turbofan fans and propellers now rotate inside their nacelles instead of rotating the entire engine pod, and stop when the engine is off.

### Helicopter geometry
- Higher-resolution smoothed fuselages and tailbooms.
- More detailed main rotor mast, hub, swashplate, blade grips and pitch-link details.
- Tapered tail-rotor blade meshes replace the earlier rectangular blades.
- Refined tailplane, skid cross-bracing and family-specific fittings remain attached to each helicopter type.

### Cockpit instruments
- The old floating HTML cockpit panel is not used; the 3D dashboard carries physical controls.
- Analog gauge faces have tick marks and live needles for speed, altitude/depth, vertical speed, engine/rotor state, fuel and heading.
- Physical dashboard controls now cover power, fuel, hydraulics, engine, parking brake, gear, flaps, lights, autopilot, navigation, recovery hook and the carrier-deck instrument page.
- The carrier-deck page reports carrier presence, lateral alignment, glide-path error, hook state and recovery phase.

### Carrier flight and deck traffic
- The active fixed-wing physics loop now evaluates a carrier-relative angled approach envelope using lateral alignment, glide-path error, heading, descent rate, airspeed, landing gear and recovery-hook state.
- Wire capture only occurs inside a narrow game-scale touchdown window. The arrested aircraft decelerates onto the deck over time rather than being immediately teleported to a parked position. A missed approach remains airborne for another circuit.
- AI flight-deck traffic reserves one launch slot and one recovery slot at a time. Other aircraft wait in a holding circuit while a recovery slot is occupied.
- AI patrol circuits use separated game-scale routes and altitude bands. Taxiing, parking and service-tractor movement check for deck-space conflicts before moving.

These are improved procedural Three.js meshes and simplified game-physics systems, not professionally authored scan-quality models or a validated real-world aerodynamic/naval-aviation simulation. The carrier approach and arresting behavior are game-scale approximations. Browser playtesting and visual tuning are still required.

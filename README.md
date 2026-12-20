# FRONTLINE — Combined-Platform Simulation

FRONTLINE is a standalone browser-based vehicle and aviation simulation. This repository contains the complete game at its root so it can be published directly with GitHub Pages.

## Play

Open [index.html](./index.html). To publish it, enable GitHub Pages for the `main` branch and the repository root. Three.js r128 is loaded from a CDN, so the game needs an internet connection when it starts.

## Hangar

The current hangar contains **43 fictional platform variants**:

- **Fixed-wing aircraft:** fighter, interceptor, bomber, transport, trainer, support aircraft, maritime patrol, aerial-service/tanker, airborne coordination and survey UAVs.
- **Rotary wing:** utility, scout, heavy-lift, search-and-rescue and tilt-rotor platforms.
- **Naval:** frigate, destroyer, cruiser, carrier, amphibious ship, fleet support ship, corvette, patrol craft, research vessel, replenishment ship and icebreaker.
- **Subsea:** deep-ocean submarine.
- **Ground:** tracked support vehicle, armoured carrier, reconnaissance vehicle, infantry mobility vehicle, engineering carrier, logistics truck, bridge engineer, mobile sensor, recovery vehicle, medical vehicle, scout utility vehicle, air-safety support vehicle and command post.

## Individual aircraft model library

Aircraft-specific geometry is maintained separately in [aircraft-library.js](./aircraft-library.js). Nine major aircraft have individual fuselage cross-section profiles, wing planforms, tailplane positions, engine mounting heights and model-specific exterior assemblies; they are not just recolours of one generic outline:

- **Vesper fighter / Rook interceptor:** forward canards, canted twin fins, wing-root fairings and dedicated nose fittings.
- **Aster bomber:** long-range dorsal navigation blister, separate observation glazing, long tailplane and engine fairings.
- **Atlas transport:** high-tail configuration, long cabin window rows, landing-gear sponsons and an animated cargo ramp.
- **Peregrine trainer:** tandem canopy arrangement, paired access steps and instructor cockpit details.
- **Cinder support aircraft:** twin-tail configuration and optical survey fairings.
- **Mariner patrol aircraft:** dorsal sensor disc, observation windows, sensor fairings and maritime survey details.
- **Longreach tanker/service aircraft:** visual-only hose fairings, support pods and service fittings.
- **Beacon airborne coordination aircraft:** large dorsal radome, command glazing and external antenna details.

Vehicle-family detailing is maintained in [platform-detail-library.js](./platform-detail-library.js). Helicopters add engine/transmission housings, rotor-head and swashplate fittings, cabin glazing, landing gear and rescue equipment. Ships add tiered bridges, walkways, radomes, lifeboats and deck-edge details. Ground platforms add suspension and wheel assemblies, track rollers, hub caps, grilles, vision blocks and exterior service panels.

The builders create original procedural Three.js geometry at runtime. They are more detailed than the original blocky meshes, but are not imported PBR/GLB asset packs, scanned vehicles or individually sculpted DCS-quality production models.

## Aircraft-specific cockpit suites

The layouts are defined in [cockpit-suites.js](./cockpit-suites.js). Major aircraft have different screen arrangements, flight-deck hardware, standby gauges and instrument identities:

- **Fighter / interceptor:** compact HUD glass cockpit and central control stick.
- **Bomber:** multi-crew long-range navigation displays and yoke controls.
- **Transport:** dual-pilot display arrangement, dual yokes and cabin/cargo controls.
- **Trainer:** tandem controls and round standby-gauge cluster.
- **Maritime patrol:** route, weather and survey displays.
- **Tanker/service aircraft:** long-range support and fuel-management suite.
- **Airborne coordination:** airspace overview and multi-screen crew layout.

The cockpit has 32 shared controls plus four aircraft-specific controls for each major cockpit. The extra controls include HUD brightness, pitot heat, canopy controls, cabin pressurization, APU, de-icing, fuel balance, cargo ramp, weather display, survey sensor, instructor assist and data link. The shared panel also has friendly-support orders: hold position, rejoin formation, assist rescue, and resume assigned routes. Buttons change simulation state and instrument indications rather than acting as decoration.

In cockpit view, the mouse remains available for buttons. Click the game view for mouse-look; press **F2** to release pointer-lock without pausing.

## Flight and vehicle handling

FRONTLINE uses a separate [flight-dynamics.js](./flight-dynamics.js) module and a fixed 60 Hz simulation step with bounded catch-up. The newer simulation is more detailed than the original arcade response:

- **Fixed-wing aircraft:** air-density falloff with altitude, dynamic-pressure scaling, lift-coefficient / angle-of-attack response, induced and parasite drag, flap and gear drag, stall-speed changes, bank-induced lift loss, roll and pitch inertia, coordinated-turn response, trim, vertical acceleration, G-load indications, wind drift and light turbulence.
- **Helicopters / quad-rotors:** rotor RPM spool and governor response, collective authority, rotor inertia approximation, vertical acceleration, cyclic pitch/roll, lateral velocity, translational lift and ground-effect changes.
- **Ships:** throttle inertia, rudder response, anchor behavior, lateral drift and low-frequency wave motion.
- **Submarines:** depth-rate control, depth hold and ballast state.
- **Ground vehicles:** acceleration/braking response, steering authority based on speed, traction limits and suspension motion.

These remain custom browser-simulation approximations, not a full validated six-degree-of-freedom flight model, professional-grade systems simulation or certified procedure trainer.

## Theatres and missions

Five generated theatres are available: coastal/island, alpine, desert, arctic and open-ocean environments. Terrain includes a heightfield, vertex-coloured ground, fog, rocks, vegetation, roads, runway markings, hangars, coastlines and port facilities.

Mission profiles include patrol, reconnaissance, convoy escort, search and rescue, carrier exercises, ground mobility, fleet navigation and training-drone exercises. Carrier missions include deck markings, island/superstructure, approach-edge lights and parked aircraft. This is an early carrier-deck exercise, not a full catapult/arresting-wire simulation.

## Friendly AI and progression

Friendly support logic is separated into [mission-ai.js](./mission-ai.js). Agents use mission-state planning, role/task assignment, speed and turn limits, transit and station-keeping states, orbit/loiter points, terrain-clearance targets, local separation behavior and periodic observation reports. Ground support vehicles use cached A* routes across the generated heightfield to avoid water and costly steep terrain. Missions can assign escort, patrol, reconnaissance, maritime observation, rescue support, logistics convoy and carrier-deck support roles. Cockpit commands let you order units to hold, rejoin, assist rescue or resume their assigned mission routes.

Training drones navigate between survey sectors and maintain separation rather than relying on a single random orbit. This is a substantial step beyond simple following, but it is not full pathfinding for every air/sea unit, nor DCS-level autonomous planning.

Mission progression is saved in browser \`localStorage\`.

## Controls

- **W / S:** aircraft pitch; surface-vehicle throttle.
- **A / D:** aircraft roll; surface steering.
- **Q / E:** yaw or rudder.
- **Shift / Ctrl:** throttle.
- **R / F:** helicopter collective or submarine depth.
- **G / B:** landing gear or surface brake / high-lift or auxiliary mode.
- **Cockpit AI buttons:** hold the support group, rejoin formation, assist rescue, or resume assigned routes.
- **V:** cockpit / external chase view.
- **Click the game view:** enable mouse-look / pointer-lock.
- **F2:** release pointer-lock without pausing in cockpit view.
- **Left click while pointer-locked:** non-lethal sensor tag against training drones.
- **Escape:** pause / resume.

## Safety and scope

FRONTLINE is a fictional, non-graphic simulation. It does not include functional missiles, rockets, bombs, guns, cannons or real-world targeting systems. External mission equipment is limited to visual/support fittings, observation and logistics; training contacts use a non-lethal sensor-tag mechanic.

## Technical notes

- Standalone browser game; no build step or API key.
- Three.js r128 is loaded from a CDN.
- Aircraft geometry, platform details, cockpit profiles, flight dynamics and mission AI are separate JavaScript modules.
- Physics advances on a fixed 60 Hz step to reduce frame-rate-dependent behavior.
- Campaign data uses browser \`localStorage\`.
- Static syntax checks and model-builder smoke checks pass; live browser handling, performance and visual QA are still needed.

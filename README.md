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

The model builders create original, hand-authored Three.js geometry at runtime. They are not imported GLB/Blender asset packs or scanned production models; a later asset-art pass can replace individual parts without changing the aircraft definitions.

## Aircraft-specific cockpit suites

The cockpit layouts are defined in [cockpit-suites.js](./cockpit-suites.js). Major aircraft now receive different instrument arrangements, control hardware and display identities:

- **Fighter / interceptor:** compact glass cockpit, HUD combiner, central control stick and flight-status displays.
- **Bomber:** long-range multi-crew navigation screens, yoke controls, additional crew display and fuel-planning controls.
- **Transport:** dual-pilot display layout, dual yokes, cabin/airframe controls and cargo-ramp switch.
- **Trainer:** tandem dual-control panel, round standby-gauge cluster and instructor-assist controls.
- **Maritime patrol:** route and weather/survey displays with sensor controls.
- **Tanker/service aircraft:** long-range support-management displays and fuel-balance panel.
- **Airborne coordination aircraft:** airspace overview, coordination link and multi-screen crew layout.

The common clickable avionics panel has 28 shared controls and each major cockpit adds its own four function-specific controls. Pages include PFD, navigation, engine, systems, fuel and checklist displays. Depending on aircraft, the additional controls include HUD brightness, pitot heat, canopy heat/latch, cabin pressurization, APU, de-icing, fuel balance, cargo ramp, weather display, survey sensor, instructor assist, data link and service-panel monitoring.

The buttons update simulation state and instrument indications. They are not decorative. In the cockpit, the mouse is available to use the buttons. Click the game view for mouse-look and press **F2** to release pointer-lock again without pausing.

## Flight and vehicle handling

The simplified simulation models differ by platform:

- **Aircraft:** throttle and engine response, lift/drag, approximate angle of attack, pitch, roll, yaw, trim, gear/flap drag, fuel use and low-speed/stall indications.
- **Helicopters:** collective, cyclic attitude, rotor RPM/governor, approximate rotor inertia, translational lift and ground effect.
- **Ships:** acceleration inertia, rudder/heading guidance, anchor control and wave motion.
- **Submarine:** depth movement, depth hold, ballast state and course guidance.
- **Ground vehicles:** steering, speed hold, parking brake, traction mode and terrain-following movement.

These are original game-simulation approximations, not certified flight dynamics, real aircraft procedures or full naval hydrodynamics.

## Theatres and missions

Five generated theatres are available: coastal/island, alpine, desert, arctic and open-ocean environments. Terrain includes a heightfield, vertex-coloured ground, fog, rocks, vegetation, roads, runway markings, hangars, coastlines and port facilities.

Mission profiles include patrol, reconnaissance, convoy escort, search and rescue, carrier exercises, ground mobility, fleet navigation and training-drone exercises. Carrier missions include deck markings, island/superstructure, approach-edge lights and parked aircraft. This is an early carrier-deck exercise, not a full catapult/arresting-wire simulation.

## Friendly AI and progression

Friendly aircraft, helicopters, ships, ground vehicles and crew are assigned mission-dependent roles. They can transit to assigned sectors, orbit or hold on station, fly lead/trail escort positions, support rescue exercises, patrol survey sectors and report their observations. This is lightweight browser-game AI, not a full multi-agent planning system.

Mission progression is saved in browser `localStorage`.

## Controls

- **W / S:** aircraft pitch; surface-vehicle throttle.
- **A / D:** aircraft roll; surface steering.
- **Q / E:** yaw or rudder.
- **Shift / Ctrl:** throttle.
- **R / F:** helicopter collective or submarine depth.
- **G / B:** landing gear or surface brake / high-lift or auxiliary mode.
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
- Aircraft geometry and cockpit profiles are separate JavaScript modules.
- Campaign data uses browser `localStorage`.
- Live browser gameplay and visual quality assurance are still needed after the latest model/cockpit pass.

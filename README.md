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

## Master design document

The complete product vision, architecture proposal, mission framework, system specifications, roadmap, and test/acceptance plan are in [docs/MASTER_DESIGN_DOCUMENT.md](./docs/MASTER_DESIGN_DOCUMENT.md).

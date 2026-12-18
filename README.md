# Astronaut Greenhouse

A short Mars rescue game built with NexusEngine. Collect water, restore the pump, grow Mossbean, Sunpepper and Starbloom, then send their seed cultures from the relay.

- **Play**: https://luminarylabs-publish.github.io/Astronaut-Greenhouse/
- **Controls**: WASD / arrows move, E interacts, Escape pauses; touch has direction and action controls.
- **Rebuild**: install dependencies using npm install, then run npm run build and serve this folder locally. The single Pages workflow deploys the checked browser bundle plus public game assets after validating its SHA-256. Rebuild the bundle and update its stored hash when browser code changes.
- **Structure**: greenhouse.nexus holds the portable level and balancing data; src/rules.mjs owns game rules; src/nexus.mjs owns the Engine adapter; src/main.mjs owns rendering and input. See DESIGN.md and .agent/spine.jsonl.
- **Evidence**: a complete Nexus browser mission including replay and save/resume passed; touch motion was checked in mobile emulation. Browser saves are local. Roblox and the survival expansion are not included in this public release.

NexusEngine and Three.js notices are under vendor/.

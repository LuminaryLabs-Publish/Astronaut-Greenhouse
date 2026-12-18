# Astronaut Greenhouse

**pre-0.0.1** · [Play on GitHub Pages](https://luminarylabs-publish.github.io/Astronaut-Greenhouse/)

Grow unusual crops on Mars, sell the surplus to expand your nursery, and ship live plants into orbit to bring back fresh seeds. Click Mars or Play for a live descent to the greenhouse.

- **Keyboard:** WASD or arrows move relative to the camera, Space jumps, E interacts, and Escape pauses or skips the descent.
- **Touch:** drag to move, tap Jump to hop, tap the action beside an object, and use the pause button or a two-finger tap.
- **Reduced motion:** enable it in Settings to skip the descent. The operating-system preference also works.
- **Saves:** progress is local to this browser and site. Earlier relay builds use a different save format.

## Build

Run `npm install`, `npm test`, and `npm run build`. The runtime uses NexusEngine 0.0.4 pinned to `784e514722febf8fb09ca55a058b2736e93679bd`. To update the checked Pages bundle:

```sh
gzip -n -9 -c dist/game.mjs > public-build/game.mjs.gz
printf '%s  _site/dist/game.mjs\n' "$(sha256sum dist/game.mjs | cut -d' ' -f1)" > public-build/game.sha256
```

The existing Pages workflow stages browser assets and verifies the bundle digest. NexusEngine and Three.js notices are under `vendor/`.

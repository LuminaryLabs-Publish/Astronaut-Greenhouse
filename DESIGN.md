# Astronaut Greenhouse

A compact, single-player Mars rescue adventure. The trailer is the opening situation, not a plot synopsis: stepping out to find water is what the player actually does. A complete run is designed to take roughly 2–5 minutes on discovery and can be repeated. The fantasy is to make a hostile patch of Mars feel like home.

1. Find a wilted Mossbean and follow the marked path to the solar still. Fill your watering can, plant and water. Sun partners grow together.
2. Recover the battery outside. It restores a reliable refill point indoors and expands your carry capacity. Keep oxygen topped up inside. A forecast gives notice before a predictable dust storm; getting caught lowers air faster but returns you safely with crops intact.
3. Harvest Mossbean and Sunpepper, then throw the shade lever for Starbloom. Moisture is spent only when a crop can grow; shade never kills a sun crop. Water again any time. Use all three cultures at the relay to win. The result shows your time and rescues; you can replay.

### Platform boundary

NexusEngine is the primary build. A gameplay Kit owns the authoritative state transition at 10 Hz; the Three renderer, keyboard/touch adapter and desktop/mobile browser save layer cannot write game rules. Coordinates, tuning, input intent, seed IDs, and the action traces are canonical and portable. Browser saves are explicit local-device saves, not cloud accounts. The Roblox target uses the same JSON-derived data, a Luau rules port and trusted character positions plus server-owned actions. Unity/Nexus code does not run inside Roblox; only the host layer and language adapter are replaced.

3D assets are authored as self-contained geometry with simple materials. Keep the portable object IDs and one-meter reference; Roblox positions map to 3 studs per meter by default. This first release is intentionally a complete short game rather than an open-world live service: no payments, accounts, public publish, persistence guarantees on Roblox, or multiplayer/shared crops. Physical Roblox Studio validation is separate.

# Brine & Brass: Tidepool Planisphere

A browser-based HTML5 canvas game about a keeper exploring five moon-tide coves, aligning submerged star wheels, and opening one-way sky portals. There is no build step, external asset, or third-party dependency.

## Play

Open `index.html` in a modern browser. Choose an unlocked cove from the title map.

- Move: **WASD**, **Arrow keys**, or click/tap a destination
- Switch between silt grip and brine glide: **Space** or **Shift**
- Turn the nearby planisphere wheel: **Q** (counterclockwise) / **E** (clockwise)
- Warp from an opened portal: **F** while standing near it
- Pause / resume: **P** or **Escape**
- Quick reset: **R** (also shown if a route becomes soft-locked)
- High contrast: **H** · Reduced screen shake: **J**
- Align a constellation, then hold still while its 0.4-second lock-in arc completes
- Align every rig in the cove to complete its constellation

High friction damps movement quickly and stabilizes wheel turning. Zero friction preserves momentum, strengthens eddy currents, and pushes the keeper backward while turning an unbraced wheel. Foam and warning rings telegraph route closures; sandbars and whirlpool gates activate once the tide is at least 65% receded. Linked rigs counter-rotate, and opened portals provide a one-way shortcut. Completion time and friction toggles are tracked per room; best times, star ratings, and unlocked coves are saved locally.

Audio is synthesized with the Web Audio API after the first user input. If browser storage or audio is unavailable, the game remains playable.

## Project files

- `index.html` — page structure and canvas
- `style.css` — coastal framing and responsive layout
- `script.js` — game state, input, physics, rendering, audio, levels, and persistence

Open `index.html` directly; keep the three files together in the same folder. A fixed 120 Hz simulation step and pre-rendered static background/rock layers keep play consistent across display refresh rates.

## Implemented phases

1. Canvas framing, game loop, and centralized state
2. Directional keeper movement and sprite
3. High- and zero-friction movement
4. Silt and brine-glide feedback
5. Cove geometry and circle/rectangle collisions
6. Impact particles, screen shake, and velocity stretch
7. Tidepool planisphere rigs and etched constellations
8. Rotating star-wheel masks and cutout windows
9. Nearby rig interaction with Q/E controls
10. Friction-dependent wheel torque and rock bracing
11. Constellation alignment and timed lock-in
12. Sky portal ignition and portal counter
13. Continuous moon-tide cycle and receding shoreline
14. Directional eddy-current force zones
15. Tide-triggered sandbar and whirlpool blockers
16. Eddy foam, animated arrows, and pre-seal warning rings
17. Linked planisphere rigs with half-speed counter-rotation
18. One-way starlight portal warps
19. Minimal HUD with moon gauge, friction badge, portal stars, and timer
20. Five handcrafted cove rooms with escalating rig and eddy layouts
21. Room completion, soft-lock warning, and quick reset
22. Procedural Web Audio friction, ratchet, alignment, and tide cues
23. Water caustics, kelp, plankton, and portal constellation lines
24. Title map, level selection, and pause overlay
25. Moon-tide par scoring and 1–3 star ratings
26. High-contrast shapes, blocker outlines, and reduced-shake option
27. Mouse/touch movement and buffered wheel input
28. LocalStorage progress, unlock, best-time, and star persistence
29. Cached static cove art and fixed-step simulation
30. Five-room tuning and final packaging

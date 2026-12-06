# Brine & Brass: The Drowned Planisphere

A self-contained HTML5 canvas game about a keeper exploring a moon-tide cove, aligning three submerged star wheels, and opening their sky portals. The game has no build step or external dependencies.

## Play

Open `index.html` in a modern desktop browser.

- Move: **WASD** or **Arrow keys**
- Switch between silt grip and brine glide: **Space** or **Shift**
- Turn the nearby planisphere wheel: **Q** (counterclockwise) / **E** (clockwise)
- Align a constellation, then hold still while its 0.4-second lock-in arc completes
- Align all three rigs to open all portals

High friction damps movement quickly and stabilizes wheel turning. Zero friction preserves momentum, makes eddy currents stronger, and pushes the keeper backward while turning a wheel unless braced against a rock. Tide blockers rise when the tide is at least 65% receded.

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

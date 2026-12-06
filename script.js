"use strict";
    const canvas = document.getElementById("game");
    const ctx = canvas.getContext("2d");
    const WIDTH = canvas.width;
    const HEIGHT = canvas.height;
    const gameState = {
      mode: "title",
      frictionMode: "high",
      tideTimer: 0,
      tidePeriod: 52,
      tideLevel: 0,
      levelIndex: 0,
      portalsOpened: 0,
      roomElapsed: 0,
      levelName: "Shell Nursery",
      softLocked: false,
      selectedLevel: 0,
      frictionToggleCount: 0,
      roomRating: 0
    };
    const player = {
      x: WIDTH * 0.5,
      y: HEIGHT * 0.72,
      vx: 0,
      vy: 0,
      ax: 0,
      ay: 0,
      radius: 13,
      facing: 0
    };
    const keys = new Set();
    const particles = [];
    const portals = [];
    const accessibility = { highContrast: false, reduceShake: false };
    const plankton = Array.from({ length: 34 }, () => ({
      x: Math.random() * WIDTH,
      y: 82 + Math.random() * (HEIGHT - 110),
      phase: Math.random() * Math.PI * 2,
      speed: 5 + Math.random() * 12
    }));
    let eddies = [
      { x: 350, y: 318, radius: 92, angle: 0.62, strength: 90 },
      { x: 652, y: 253, radius: 86, angle: -1.05, strength: 84 },
      { x: 649, y: 412, radius: 82, angle: 2.45, strength: 96 }
    ];
    let tideBlockers = [
      { type: "sandbar", x: 566, y: 206, width: 122, height: 20 },
      { type: "whirlpool", x: 691, y: 356, width: 20, height: 104 }
    ];
    const ROUTE_SEAL_TIDE = 0.65;
    const blockersAreActive = () => gameState.tideLevel >= ROUTE_SEAL_TIDE;
    const seaStacks = [
      { x: 247, y: 222, radius: 39 },
      { x: 712, y: 218, radius: 47 },
      { x: 438, y: 390, radius: 25 },
      { x: 196, y: 455, radius: 24 }
    ];
    const rockBumpers = [
      { x: 125, y: 174, width: 150, height: 22 },
      { x: 735, y: 422, width: 150, height: 22 }
    ];
    let rigs = [
      {
        id: "north", linkedRigId: "south",
        x: 480, y: 158, outerRadius: 58, interactionRadius: 86,
        maskAngle: -0.8, targetAngle: 0.52, cutoutAngles: [],
        lockProgress: 0, aligned: false, tolerance: 0.1,
        stars: [{ x: -18, y: -14 }, { x: 19, y: -9 }, { x: 8, y: 18 }]
      },
      {
        id: "south", linkedRigId: "north",
        x: 456, y: 468, outerRadius: 49, interactionRadius: 78,
        maskAngle: 1.15, targetAngle: -0.68, cutoutAngles: [],
        lockProgress: 0, aligned: false, tolerance: 0.1,
        stars: [{ x: -16, y: 10 }, { x: 0, y: -18 }, { x: 17, y: 9 }]
      },
      {
        id: "east",
        x: 822, y: 322, outerRadius: 47, interactionRadius: 76,
        maskAngle: 2.2, targetAngle: 0.92, cutoutAngles: [],
        lockProgress: 0, aligned: false, tolerance: 0.1,
        stars: [{ x: -14, y: -8 }, { x: 14, y: -15 }, { x: 5, y: 16 }]
      }
    ];
    const starPatterns = [
      [{ x: -18, y: -14 }, { x: 19, y: -9 }, { x: 8, y: 18 }],
      [{ x: -16, y: 10 }, { x: 0, y: -18 }, { x: 17, y: 9 }],
      [{ x: -14, y: -8 }, { x: 14, y: -15 }, { x: 5, y: 16 }]
    ];
    const levels = [
      {
        name: "Shell Nursery", tidePeriod: 48, parTime: 45, playerStart: { x: 478, y: 440 },
        rigs: [{ id: "shell", x: 480, y: 300, targetAngle: 0.52, maskAngle: -0.8, stars: starPatterns[0] }],
        eddies: [],
        blockers: []
      },
      {
        name: "Needle Cove", tidePeriod: 46, parTime: 85, playerStart: { x: 480, y: 520 },
        rigs: [
          { id: "needle-n", linkedRigId: "needle-s", x: 310, y: 190, targetAngle: 0.45, maskAngle: -1.1, stars: starPatterns[0] },
          { id: "needle-s", linkedRigId: "needle-n", x: 660, y: 420, targetAngle: -0.7, maskAngle: 1.2, stars: starPatterns[1] }
        ],
        eddies: [{ x: 480, y: 310, radius: 96, angle: -0.9, strength: 88 }],
        blockers: [{ type: "sandbar", x: 430, y: 277, width: 130, height: 20 }]
      },
      {
        name: "Countercurrent", tidePeriod: 44, parTime: 125, playerStart: { x: 480, y: 505 },
        rigs: [
          { id: "north", linkedRigId: "south", x: 480, y: 158, targetAngle: 0.52, maskAngle: -0.8, stars: starPatterns[0] },
          { id: "south", linkedRigId: "north", x: 456, y: 468, targetAngle: -0.68, maskAngle: 1.15, stars: starPatterns[1] },
          { id: "east", x: 822, y: 322, targetAngle: 0.92, maskAngle: 2.2, stars: starPatterns[2] }
        ],
        eddies: [
          { x: 350, y: 318, radius: 92, angle: 0.62, strength: 90 },
          { x: 652, y: 253, radius: 86, angle: -1.05, strength: 84 },
          { x: 649, y: 412, radius: 82, angle: 2.45, strength: 96 }
        ],
        blockers: [
          { type: "sandbar", x: 566, y: 206, width: 122, height: 20 },
          { type: "whirlpool", x: 691, y: 356, width: 20, height: 104 }
        ]
      },
      {
        name: "Blue Narrows", tidePeriod: 42, parTime: 155, playerStart: { x: 480, y: 530 },
        rigs: [
          { id: "narrows-a", linkedRigId: "narrows-b", x: 220, y: 195, targetAngle: 0.58, maskAngle: -1.05, stars: starPatterns[0] },
          { id: "narrows-b", linkedRigId: "narrows-a", x: 450, y: 330, targetAngle: -0.62, maskAngle: 1.4, stars: starPatterns[1] },
          { id: "narrows-c", linkedRigId: "narrows-d", x: 735, y: 190, targetAngle: 1.02, maskAngle: -2, stars: starPatterns[2] },
          { id: "narrows-d", linkedRigId: "narrows-c", x: 730, y: 450, targetAngle: -0.85, maskAngle: 2, stars: starPatterns[0] }
        ],
        eddies: [
          { x: 355, y: 245, radius: 83, angle: 0.5, strength: 100 },
          { x: 605, y: 350, radius: 95, angle: -1.8, strength: 108 }
        ],
        blockers: [
          { type: "sandbar", x: 360, y: 360, width: 120, height: 20 },
          { type: "whirlpool", x: 590, y: 180, width: 20, height: 120 }
        ]
      },
      {
        name: "Far Moon Deep", tidePeriod: 40, parTime: 190, playerStart: { x: 480, y: 540 },
        rigs: [
          { id: "deep-a", linkedRigId: "deep-b", x: 180, y: 195, targetAngle: 0.72, maskAngle: -1.3, stars: starPatterns[0] },
          { id: "deep-b", linkedRigId: "deep-a", x: 415, y: 250, targetAngle: -0.55, maskAngle: 1.6, stars: starPatterns[1] },
          { id: "deep-c", linkedRigId: "deep-d", x: 720, y: 195, targetAngle: 1.12, maskAngle: -2, stars: starPatterns[2] },
          { id: "deep-d", linkedRigId: "deep-c", x: 570, y: 455, targetAngle: -0.82, maskAngle: 2.4, stars: starPatterns[0] }
        ],
        eddies: [
          { x: 320, y: 330, radius: 88, angle: 0.35, strength: 102 },
          { x: 560, y: 285, radius: 94, angle: -1.2, strength: 110 },
          { x: 770, y: 390, radius: 78, angle: 2.7, strength: 96 }
        ],
        blockers: [
          { type: "sandbar", x: 480, y: 190, width: 120, height: 20 },
          { type: "whirlpool", x: 660, y: 330, width: 20, height: 125 },
          { type: "sandbar", x: 280, y: 405, width: 115, height: 20 }
        ]
      }
    ];
    const SAVE_KEY = "brine-brass-progress-v1";
    let saveData = loadProgress();
    let activeRig = null;
    let warpNotice = 0;
    let audioContext = null;
    let audioMaster = null;
    let lastRatchetAt = 0;
    let warningWasActive = false;
    let moveTarget = null;
    let spinBuffer = { direction: 0, remaining: 0 };
    window.addEventListener("keydown", (event) => {
      const key = event.key.toLowerCase();
      if (gameState.mode === "title") {
        event.preventDefault();
        if (key === "arrowleft" || key === "a") gameState.selectedLevel = (gameState.selectedLevel + saveData.unlockedLevels - 1) % saveData.unlockedLevels;
        if (key === "arrowright" || key === "d") gameState.selectedLevel = (gameState.selectedLevel + 1) % saveData.unlockedLevels;
        if (key === "enter" || event.code === "Space") startLevel(gameState.selectedLevel);
        return;
      }
      if (gameState.mode === "paused") {
        if (key === "escape" || key === "p") gameState.mode = "playing";
        if (key === "r") resetRoom();
        if (key === "h") accessibility.highContrast = !accessibility.highContrast;
        if (key === "j") accessibility.reduceShake = !accessibility.reduceShake;
        return;
      }
      if (gameState.mode === "complete") {
        if (key === "enter" || event.code === "Space") advanceAfterWin();
        if (key === "escape") gameState.mode = "title";
        return;
      }
      if (key === "escape" || key === "p") {
        gameState.mode = "paused";
        keys.clear();
        return;
      }
      if (key === "h") accessibility.highContrast = !accessibility.highContrast;
      if (key === "j") accessibility.reduceShake = !accessibility.reduceShake;
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(event.key)) event.preventDefault();
      if (!event.repeat && (event.code === "Space" || event.key === "Shift")) {
        gameState.frictionMode = gameState.frictionMode === "high" ? "zero" : "high";
        gameState.frictionToggleCount += 1;
        playFrictionWhoosh();
      }
      if (!event.repeat && ["q", "e"].includes(event.key.toLowerCase())) playRatchet();
      if (!event.repeat && ["q", "e"].includes(key)) {
        spinBuffer = { direction: key === "e" ? 1 : -1, remaining: 0.25 };
      }
      if (!event.repeat && event.key.toLowerCase() === "f") warpThroughPortal();
      if (!event.repeat && event.key.toLowerCase() === "r") resetRoom();
      keys.add(event.key.toLowerCase());
    });
    window.addEventListener("keyup", (event) => keys.delete(event.key.toLowerCase()));
    canvas.addEventListener("click", handleCanvasClick);
    canvas.addEventListener("pointerdown", handlePointerControl);
    let previousTime = 0;
    let accumulator = 0;
    const FIXED_STEP = 1 / 120;
    let staticCoveLayer = null;
    let staticRockLayer = null;
    let screenShake = 0;

    function update(delta) {
      if (gameState.mode !== "playing") return;
      gameState.tideTimer = (gameState.tideTimer + delta) % gameState.tidePeriod;
      gameState.tideLevel = (1 - Math.cos(gameState.tideTimer / gameState.tidePeriod * Math.PI * 2)) / 2;
      warpNotice = Math.max(0, warpNotice - delta);
      if (gameState.mode === "playing") gameState.roomElapsed += delta;
      const warningActive = tideBlockers.length > 0 && secondsUntilRouteSeals() <= 3 && !blockersAreActive();
      if (warningActive && !warningWasActive) playTideSwell();
      warningWasActive = warningActive;
      for (const mote of plankton) {
        mote.x += mote.speed * delta;
        mote.y += Math.sin(gameState.tideTimer + mote.phase) * 3 * delta;
        if (mote.x > WIDTH + 8) mote.x = -8;
      }
      let horizontal = Number(keys.has("d") || keys.has("arrowright")) - Number(keys.has("a") || keys.has("arrowleft"));
      let vertical = Number(keys.has("s") || keys.has("arrowdown")) - Number(keys.has("w") || keys.has("arrowup"));
      spinBuffer.remaining = Math.max(0, spinBuffer.remaining - delta);
      if (moveTarget) {
        const dx = moveTarget.x - player.x;
        const dy = moveTarget.y - player.y;
        const distance = Math.hypot(dx, dy);
        if (distance < 18) {
          moveTarget = null;
          if (gameState.frictionMode === "high") {
            player.vx = 0;
            player.vy = 0;
          }
          horizontal = 0;
          vertical = 0;
        } else {
          horizontal = dx / distance;
          vertical = dy / distance;
        }
      }
      const magnitude = Math.hypot(horizontal, vertical) || 1;
      player.ax = horizontal / magnitude * 620;
      player.ay = vertical / magnitude * 620;
      player.vx += player.ax * delta;
      player.vy += player.ay * delta;
      const damping = gameState.frictionMode === "high" ? Math.exp(-7.5 * delta) : Math.exp(-0.035 * delta);
      player.vx *= damping;
      player.vy *= damping;
      applyEddyForces(delta);
      if (Math.hypot(player.vx, player.vy) > 24 && Math.random() < delta * 28) {
        spawnParticle(
          player.x - player.vx * 0.035,
          player.y - player.vy * 0.035,
          gameState.frictionMode === "high" ? "#b7a16f" : "#75e9e2",
          gameState.frictionMode === "high" ? 0.32 : 0.58,
          gameState.frictionMode === "high" ? 3 : 2
        );
      }
      for (let i = particles.length - 1; i >= 0; i--) {
        const particle = particles[i];
        particle.life -= delta;
        particle.x += particle.vx * delta;
        particle.y += particle.vy * delta;
        if (particle.life <= 0) particles.splice(i, 1);
      }
      for (const portal of portals) {
        portal.age += delta;
        portal.sparkleTimer += delta;
        if (portal.sparkleTimer >= 0.09) {
          portal.sparkleTimer -= 0.09;
          const angle = Math.random() * Math.PI * 2;
          const radius = 8 + Math.random() * 25;
          spawnParticle(portal.x + Math.cos(angle) * radius, portal.y + Math.sin(angle) * radius, "#c5f5ff", 0.7, 2);
        }
      }
      screenShake = Math.max(0, screenShake - delta * 28);
      const speed = Math.hypot(player.vx, player.vy);
      if (speed > 245) {
        player.vx = player.vx / speed * 245;
        player.vy = player.vy / speed * 245;
      }
      player.x += player.vx * delta;
      player.y += player.vy * delta;
      resolveCollisions();
      activeRig = rigs.find((rig) => Math.hypot(player.x - rig.x, player.y - rig.y) < rig.interactionRadius) || null;
      if (activeRig && !activeRig.aligned) {
        const heldRotation = Number(keys.has("e")) - Number(keys.has("q"));
        const bufferedRotation = spinBuffer.remaining > 0 ? spinBuffer.direction : 0;
        const rotation = heldRotation || bufferedRotation;
        const bufferedTap = !heldRotation && bufferedRotation !== 0;
        const spinRate = bufferedTap ? rotation * 0.32 : rotation * delta * 1.8;
        activeRig.maskAngle += spinRate;
        if (!heldRotation && bufferedRotation) spinBuffer.remaining = 0;
        const linkedRig = rigs.find((rig) => rig.id === activeRig.linkedRigId);
        if (linkedRig && !linkedRig.aligned) linkedRig.maskAngle -= spinRate * 0.5;
        if (gameState.frictionMode === "zero" && rotation !== 0 && !isBracedAgainstRock()) {
          const dx = player.x - activeRig.x;
          const dy = player.y - activeRig.y;
          const distance = Math.hypot(dx, dy) || 1;
          player.vx += dy / distance * rotation * 110 * delta;
          player.vy -= dx / distance * rotation * 110 * delta;
        }
      }
      for (const rig of rigs) {
        if (rig.aligned) continue;
        if (Math.abs(angleDifference(rig.maskAngle, rig.targetAngle)) <= rig.tolerance) {
          rig.lockProgress += delta;
          if (rig.lockProgress >= 0.4) {
            rig.lockProgress = 0.4;
            rig.maskAngle = rig.targetAngle;
            rig.aligned = true;
            spawnPortal(rig);
            playAlignmentChime();
          }
        } else {
          rig.lockProgress = 0;
        }
      }
      gameState.softLocked = isSoftLocked();
      if (gameState.portalsOpened === rigs.length) {
        awardRoomStars();
        gameState.mode = "complete";
        gameState.softLocked = false;
      }
      if (Math.hypot(player.vx, player.vy) > 5) player.facing = Math.atan2(player.vy, player.vx);
    }

    function render() {
      ctx.save();
      if (screenShake > 0) ctx.translate((Math.random() - 0.5) * screenShake, (Math.random() - 0.5) * screenShake);
      ctx.drawImage(staticCoveLayer, 0, 0);
      drawCaustics();
      drawShoreline();
      drawKelp();
      drawEddies();
      drawPlankton();
      drawSealWarnings();
      drawRigs();
      ctx.drawImage(staticRockLayer, 0, 0);
      if (blockersAreActive()) drawTideBlockers();
      if (warpNotice > 0) {
        ctx.fillStyle = "#bfeaff";
        ctx.textAlign = "center";
        ctx.fillText("STAR-WARP  ·  F", WIDTH / 2, HEIGHT - 48);
        ctx.textAlign = "left";
      }
      drawPortalLinks();
      drawPortals();
      if (gameState.frictionMode === "zero") {
        ctx.strokeStyle = "rgba(91, 231, 228, .12)";
        ctx.lineWidth = 34;
        ctx.beginPath();
        ctx.moveTo(player.x - player.vx * 0.18, player.y - player.vy * 0.18);
        ctx.lineTo(player.x, player.y);
        ctx.stroke();
      }
      for (const particle of particles) {
        ctx.globalAlpha = Math.max(0, particle.life / particle.maxLife) * 0.7;
        ctx.fillStyle = particle.color;
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      drawPlayer();
      drawHud();
      if (gameState.softLocked) drawMessageBanner("CURRENT SEALED THE RETURN PATH", "R  ·  QUICK RESET", "#ffba68");
      if (gameState.mode === "complete") drawMessageBanner("COVE CLEARED", "THE CONSTELLATION IS OPEN", "#ffe28a");
      if (gameState.mode !== "playing") drawModeOverlay();
      ctx.restore();
    }

    function drawModeOverlay() {
      ctx.fillStyle = "rgba(4, 13, 19, .78)";
      ctx.fillRect(0, 0, WIDTH, HEIGHT);
      ctx.textAlign = "center";
      if (gameState.mode === "title") {
        ctx.fillStyle = "#e8d094";
        ctx.font = "bold 34px Trebuchet MS, sans-serif";
        ctx.fillText("TIDEPOOL PLANISPHERE", WIDTH / 2, 150);
        ctx.fillStyle = "#a9c7bc";
        ctx.font = "13px Trebuchet MS, sans-serif";
        ctx.fillText("Choose a cove. Turn the stars. Find your way through the tide.", WIDTH / 2, 180);
        for (let i = 0; i < levels.length; i++) {
          const x = 70 + i * 164;
          const selected = i === gameState.selectedLevel;
          const unlocked = i < saveData.unlockedLevels;
          ctx.fillStyle = selected ? "rgba(52, 83, 79, .96)" : "rgba(16, 34, 39, .92)";
          ctx.strokeStyle = selected ? "#f0d48b" : unlocked ? "#6f8a7f" : "#42544f";
          ctx.lineWidth = selected ? 2 : 1;
          ctx.fillRect(x, 240, 150, 126);
          ctx.strokeRect(x, 240, 150, 126);
          ctx.fillStyle = "#f0d48b";
          ctx.font = "bold 12px Trebuchet MS, sans-serif";
          ctx.fillText("COVE 0" + (i + 1), x + 75, 265);
          ctx.fillStyle = unlocked ? "#dce6d7" : "#71817b";
          ctx.font = "12px Trebuchet MS, sans-serif";
          ctx.fillText(levels[i].name, x + 75, 294);
          ctx.fillStyle = unlocked ? "#9bb2a8" : "#68766f";
          ctx.font = "10px Trebuchet MS, sans-serif";
          ctx.fillText(levels[i].rigs.length + " STAR " + (levels[i].rigs.length === 1 ? "RIG" : "RIGS"), x + 75, 321);
          const best = saveData.bestTimes[i] === null ? "NO BEST" : Math.floor(saveData.bestTimes[i]) + "s BEST";
          ctx.fillText(unlocked ? best + " · " + saveData.starRatings[i] + "★" : "LOCKED", x + 75, 341);
        }
        ctx.fillStyle = "#f0d48b";
        ctx.font = "bold 14px Trebuchet MS, sans-serif";
        ctx.fillText("ENTER  ·  DIVE IN", WIDTH / 2, 420);
        ctx.fillStyle = "#a9c7bc";
        ctx.font = "11px Trebuchet MS, sans-serif";
        ctx.fillText("WASD / ARROWS MOVE  ·  SPACE GLIDES  ·  Q / E TURNS  ·  F WARPS", WIDTH / 2, 454);
      } else if (gameState.mode === "paused") {
        ctx.fillStyle = "#e8d094";
        ctx.font = "bold 32px Trebuchet MS, sans-serif";
        ctx.fillText("PAUSED", WIDTH / 2, 205);
        ctx.fillStyle = "#dce6d7";
        ctx.font = "15px Trebuchet MS, sans-serif";
        ctx.fillText("P / ESC  ·  RESUME", WIDTH / 2, 272);
        ctx.fillText("R  ·  RESTART COVE", WIDTH / 2, 307);
        ctx.fillStyle = "#a9c7bc";
        ctx.font = "12px Trebuchet MS, sans-serif";
        ctx.fillText("WASD MOVE  ·  SPACE FRICTION  ·  Q/E WHEELS  ·  F PORTAL", WIDTH / 2, 355);
        ctx.fillText("H HIGH CONTRAST", WIDTH / 2, 380);
        ctx.fillText("J REDUCED SHAKE", WIDTH / 2, 404);
        ctx.fillText("CLICK HERE OR PRESS P TO RESUME", WIDTH / 2, 430);
      } else {
        ctx.fillStyle = "#ffe28a";
        ctx.font = "bold 32px Trebuchet MS, sans-serif";
        ctx.fillText("COVE CLEARED", WIDTH / 2, 220);
        for (let i = 0; i < 3; i++) drawStarIcon(WIDTH / 2 - 30 + i * 30, 252, 12, i < gameState.roomRating);
        ctx.fillStyle = "#dce6d7";
        ctx.font = "14px Trebuchet MS, sans-serif";
        ctx.fillText(gameState.levelIndex < levels.length - 1 ? "ENTER  ·  NEXT COVE" : "ENTER  ·  RETURN TO THE MAP", WIDTH / 2, 298);
        ctx.fillText("ROOM TIME  " + Math.floor(gameState.roomElapsed) + "s  ·  FRICTION SWITCHES  " + gameState.frictionToggleCount, WIDTH / 2, 330);
        ctx.fillStyle = "#a9c7bc";
        ctx.font = "12px Trebuchet MS, sans-serif";
        ctx.fillText("ESC  ·  COVE MAP", WIDTH / 2, 356);
      }
      ctx.textAlign = "left";
    }

    function createStaticCoveLayer() {
      const layer = document.createElement("canvas");
      layer.width = WIDTH;
      layer.height = HEIGHT;
      const layerCtx = layer.getContext("2d");
      const gradient = layerCtx.createLinearGradient(0, 0, 0, HEIGHT);
      gradient.addColorStop(0, "#123a43");
      gradient.addColorStop(1, "#0b242e");
      layerCtx.fillStyle = gradient;
      layerCtx.fillRect(0, 0, WIDTH, HEIGHT);
      layerCtx.strokeStyle = "rgba(132, 190, 177, .08)";
      layerCtx.lineWidth = 1;
      for (let x = 0; x < WIDTH; x += 48) {
        layerCtx.beginPath();
        layerCtx.moveTo(x, 0);
        layerCtx.lineTo(x, HEIGHT);
        layerCtx.stroke();
      }
      for (let y = 0; y < HEIGHT; y += 48) {
        layerCtx.beginPath();
        layerCtx.moveTo(0, y);
        layerCtx.lineTo(WIDTH, y);
        layerCtx.stroke();
      }
      return layer;
    }

    function createStaticRockLayer() {
      const layer = document.createElement("canvas");
      layer.width = WIDTH;
      layer.height = HEIGHT;
      const layerCtx = layer.getContext("2d");
      for (const rock of rockBumpers) {
        layerCtx.fillStyle = "#34423c";
        layerCtx.beginPath();
        layerCtx.roundRect(rock.x, rock.y, rock.width, rock.height, 11);
        layerCtx.fill();
        layerCtx.strokeStyle = "#758064";
        layerCtx.stroke();
      }
      for (const stack of seaStacks) {
        const rock = layerCtx.createRadialGradient(stack.x - stack.radius * 0.3, stack.y - stack.radius * 0.35, 3, stack.x, stack.y, stack.radius);
        rock.addColorStop(0, "#69705d");
        rock.addColorStop(1, "#293a38");
        layerCtx.fillStyle = rock;
        layerCtx.beginPath();
        layerCtx.arc(stack.x, stack.y, stack.radius, 0, Math.PI * 2);
        layerCtx.fill();
        layerCtx.strokeStyle = "#8b896b";
        layerCtx.lineWidth = 2;
        layerCtx.stroke();
        layerCtx.fillStyle = "rgba(211, 199, 144, .18)";
        layerCtx.beginPath();
        layerCtx.ellipse(stack.x - stack.radius * 0.2, stack.y - stack.radius * 0.3, stack.radius * 0.38, stack.radius * 0.12, -0.5, 0, Math.PI * 2);
        layerCtx.fill();
      }
      return layer;
    }

    function drawMessageBanner(title, subtitle, color) {
      ctx.fillStyle = "rgba(7, 18, 24, .92)";
      ctx.fillRect(WIDTH / 2 - 205, HEIGHT - 72, 410, 52);
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(WIDTH / 2 - 205, HEIGHT - 72, 410, 52);
      ctx.fillStyle = color;
      ctx.font = "bold 12px Trebuchet MS, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(title, WIDTH / 2, HEIGHT - 50);
      ctx.fillStyle = "#d9e2d5";
      ctx.font = "11px Trebuchet MS, sans-serif";
      ctx.fillText(subtitle, WIDTH / 2, HEIGHT - 31);
      ctx.textAlign = "left";
    }

    function drawHud() {
      ctx.fillStyle = "rgba(7, 18, 24, .88)";
      ctx.fillRect(0, 0, WIDTH, 78);
      ctx.strokeStyle = "rgba(211, 183, 117, .55)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, 77);
      ctx.lineTo(WIDTH, 77);
      ctx.stroke();
      ctx.fillStyle = "#e3c982";
      ctx.font = "600 12px Trebuchet MS, sans-serif";
      ctx.fillText("MOON TIDE", 24, 24);
      ctx.fillStyle = "rgba(216, 228, 208, .2)";
      ctx.fillRect(24, 39, 170, 7);
      ctx.fillStyle = "#73c7bb";
      ctx.fillRect(24, 39, 170 * gameState.tideLevel, 7);
      ctx.strokeStyle = "#9dd9cb";
      ctx.lineWidth = 1;
      ctx.strokeRect(24, 39, 170, 7);
      const moonX = 204;
      ctx.fillStyle = "#f0d998";
      ctx.beginPath();
      ctx.arc(moonX, 42, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#142a30";
      ctx.beginPath();
      ctx.arc(moonX + 9 * (1 - gameState.tideLevel), 39, 11 * (1 - gameState.tideLevel) + 1, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#a9c1b6";
      ctx.font = "10px Trebuchet MS, sans-serif";
      ctx.fillText(Math.round(gameState.tideLevel * 100) + "% RECEDING", 24, 64);

      const frictionColor = gameState.frictionMode === "high" ? "#e5c782" : "#75e9e2";
      ctx.fillStyle = "rgba(26, 48, 52, .9)";
      ctx.beginPath();
      ctx.roundRect(286, 21, 174, 38, 18);
      ctx.fill();
      ctx.strokeStyle = frictionColor;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = frictionColor;
      ctx.font = "bold 11px Trebuchet MS, sans-serif";
      ctx.fillText("FRICTION MODE", 304, 36);
      ctx.font = "bold 12px Trebuchet MS, sans-serif";
      ctx.fillText(gameState.frictionMode === "high" ? "SILT GRIP" : "BRINE GLIDE", 304, 51);

      ctx.fillStyle = "#b9d1c5";
      ctx.font = "10px Trebuchet MS, sans-serif";
      ctx.fillText("COVE 0" + (gameState.levelIndex + 1) + " · " + gameState.levelName, 286, 71);
      ctx.fillStyle = "#e3c982";
      ctx.font = "600 11px Trebuchet MS, sans-serif";
      ctx.fillText("PORTALS", 508, 24);
      for (let i = 0; i < rigs.length; i++) {
        drawStarIcon(522 + i * 27, 45, 9, i < gameState.portalsOpened);
      }

      const minutes = Math.floor(gameState.roomElapsed / 60).toString().padStart(2, "0");
      const seconds = Math.floor(gameState.roomElapsed % 60).toString().padStart(2, "0");
      ctx.textAlign = "right";
      ctx.fillStyle = "#a9c1b6";
      ctx.font = "10px Trebuchet MS, sans-serif";
      ctx.fillText("ROOM TIME", WIDTH - 24, 26);
      ctx.fillStyle = "#f0dfb0";
      ctx.font = "bold 19px monospace";
      ctx.fillText(minutes + ":" + seconds, WIDTH - 24, 52);
      if (tideBlockers.length > 0 && secondsUntilRouteSeals() <= 3 && !blockersAreActive()) {
        ctx.fillStyle = "#ffb54d";
        ctx.font = "bold 10px Trebuchet MS, sans-serif";
        ctx.fillText("ROUTE SEALING SOON", WIDTH - 170, 69);
      }
      ctx.textAlign = "left";
    }

    function drawStarIcon(x, y, radius, lit) {
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const angle = -Math.PI / 2 + i * Math.PI / 5;
        const r = i % 2 === 0 ? radius : radius * 0.44;
        const px = x + Math.cos(angle) * r;
        const py = y + Math.sin(angle) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = lit ? "#ffe28a" : "rgba(210, 221, 202, .14)";
      ctx.strokeStyle = lit ? "#fff0b0" : "#809188";
      ctx.lineWidth = 1.5;
      if (lit) ctx.fill();
      ctx.stroke();
    }

    function spawnParticle(x, y, color, life, size) {
      particles.push({
        x, y, color, life, maxLife: life, size,
        vx: (Math.random() - 0.5) * 34,
        vy: (Math.random() - 0.5) * 34
      });
      if (particles.length > 180) particles.shift();
    }

    function ensureAudio() {
      if (!audioContext) {
        const AudioContextType = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextType) return null;
        audioContext = new AudioContextType();
        audioMaster = audioContext.createGain();
        audioMaster.gain.value = 0.18;
        audioMaster.connect(audioContext.destination);
      }
      if (audioContext.state === "suspended") {
        audioContext.resume().catch((error) => console.warn("Could not resume game audio:", error));
      }
      return audioContext;
    }

    function playTone(frequency, duration, type, volume, endFrequency) {
      const audio = ensureAudio();
      if (!audio) return;
      const now = audio.currentTime;
      const oscillator = audio.createOscillator();
      const gain = audio.createGain();
      oscillator.type = type || "sine";
      oscillator.frequency.setValueAtTime(frequency, now);
      if (endFrequency) oscillator.frequency.exponentialRampToValueAtTime(endFrequency, now + duration);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(volume, now + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      oscillator.connect(gain);
      gain.connect(audioMaster);
      oscillator.start(now);
      oscillator.stop(now + duration + 0.02);
    }

    function playFrictionWhoosh() {
      const audio = ensureAudio();
      if (!audio) return;
      const now = audio.currentTime;
      const oscillator = audio.createOscillator();
      const filter = audio.createBiquadFilter();
      const gain = audio.createGain();
      oscillator.type = "sawtooth";
      oscillator.frequency.setValueAtTime(95, now);
      oscillator.frequency.exponentialRampToValueAtTime(gameState.frictionMode === "zero" ? 280 : 115, now + 0.22);
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(180, now);
      filter.frequency.exponentialRampToValueAtTime(gameState.frictionMode === "zero" ? 1300 : 360, now + 0.24);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.12, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
      oscillator.connect(filter);
      filter.connect(gain);
      gain.connect(audioMaster);
      oscillator.start(now);
      oscillator.stop(now + 0.3);
    }

    function playRatchet() {
      const now = performance.now();
      if (now - lastRatchetAt < 100) return;
      lastRatchetAt = now;
      playTone(680, 0.055, "square", 0.045, 390);
    }

    function playAlignmentChime() {
      playTone(523.25, 0.7, "sine", 0.12);
      window.setTimeout(() => playTone(659.25, 0.72, "sine", 0.1), 90);
      window.setTimeout(() => playTone(783.99, 0.9, "sine", 0.09), 180);
    }

    function playTideSwell() {
      playTone(110, 1.8, "sine", 0.13, 55);
    }

    function drawShoreline() {
      const base = HEIGHT - 40 - gameState.tideLevel * 135;
      const shore = ctx.createLinearGradient(0, base, 0, HEIGHT);
      shore.addColorStop(0, "rgba(180, 161, 106, .52)");
      shore.addColorStop(0.35, "rgba(138, 126, 87, .76)");
      shore.addColorStop(1, "rgba(65, 75, 58, .92)");
      ctx.beginPath();
      ctx.moveTo(0, base);
      for (let x = 0; x <= WIDTH; x += 16) {
        const wave = Math.sin(x * 0.027 + gameState.tideTimer * 2) * 3;
        ctx.lineTo(x, base + wave);
      }
      ctx.lineTo(WIDTH, HEIGHT);
      ctx.lineTo(0, HEIGHT);
      ctx.closePath();
      ctx.fillStyle = shore;
      ctx.fill();
      ctx.strokeStyle = "rgba(178, 226, 205, .6)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let x = 0; x <= WIDTH; x += 16) {
        const wave = Math.sin(x * 0.027 + gameState.tideTimer * 2) * 3;
        if (x === 0) ctx.moveTo(x, base + wave);
        else ctx.lineTo(x, base + wave);
      }
      ctx.stroke();
    }

    function drawCaustics() {
      ctx.save();
      ctx.strokeStyle = "rgba(133, 225, 210, .08)";
      ctx.lineWidth = 2;
      for (let i = 0; i < 13; i++) {
        const x = (i * 97 + gameState.tideTimer * 8) % (WIDTH + 110) - 55;
        const y = 110 + (i * 71) % 440 + Math.sin(gameState.tideTimer * 0.7 + i) * 7;
        ctx.beginPath();
        ctx.ellipse(x, y, 34 + (i % 3) * 9, 8 + (i % 2) * 4, Math.sin(i) * 0.3, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(x + 12, y + 3, 15, 4, Math.sin(i) * 0.3, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    function drawKelp() {
      const positions = [36, 82, 875, 922];
      for (let i = 0; i < positions.length; i++) {
        const rootX = positions[i];
        const rootY = HEIGHT - 12;
        for (let frond = 0; frond < 3; frond++) {
          const sway = Math.sin(gameState.tideTimer * 1.4 + i + frond) * 11;
          ctx.strokeStyle = frond === 1 ? "rgba(113, 181, 123, .72)" : "rgba(77, 146, 111, .6)";
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(rootX + frond * 4, rootY);
          ctx.quadraticCurveTo(rootX - 10 + sway, rootY - 22, rootX + sway + frond * 7, rootY - 50 - frond * 5);
          ctx.stroke();
          ctx.fillStyle = "rgba(126, 181, 126, .42)";
          ctx.beginPath();
          ctx.ellipse(rootX + sway * 0.55, rootY - 31 - frond * 4, 8, 3, -0.5 + sway * 0.02, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    function drawPlankton() {
      for (const mote of plankton) {
        const glow = 0.3 + (Math.sin(gameState.tideTimer * 2 + mote.phase) + 1) * 0.28;
        ctx.globalAlpha = glow;
        ctx.fillStyle = "#9df7e4";
        ctx.shadowColor = "#62f2dc";
        ctx.shadowBlur = 7;
        ctx.beginPath();
        ctx.arc(mote.x, mote.y, 1.2 + glow, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.shadowBlur = 0;
    }

    function applyEddyForces(delta) {
      const glideMultiplier = gameState.frictionMode === "zero" ? 1.8 : 0.62;
      for (const eddy of eddies) {
        const distance = Math.hypot(player.x - eddy.x, player.y - eddy.y);
        if (distance >= eddy.radius) continue;
        const falloff = 1 - distance / eddy.radius;
        player.vx += Math.cos(eddy.angle) * eddy.strength * falloff * glideMultiplier * delta;
        player.vy += Math.sin(eddy.angle) * eddy.strength * falloff * glideMultiplier * delta;
      }
    }

    function drawTideBlockers() {
      for (const blocker of tideBlockers) {
        if (blocker.type === "sandbar") {
          ctx.fillStyle = "#98845b";
          ctx.beginPath();
          ctx.roundRect(blocker.x, blocker.y, blocker.width, blocker.height, 9);
          ctx.fill();
          ctx.strokeStyle = accessibility.highContrast ? "#fff" : "#e0c47e";
          ctx.lineWidth = accessibility.highContrast ? 4 : 2;
          ctx.stroke();
          for (let x = blocker.x + 12; x < blocker.x + blocker.width - 6; x += 18) {
            ctx.fillStyle = "rgba(227, 208, 149, .7)";
            ctx.beginPath();
            ctx.ellipse(x, blocker.y + 7 + Math.sin(x) * 2, 4, 2, 0, 0, Math.PI * 2);
            ctx.fill();
          }
        } else {
          ctx.fillStyle = "#293943";
          ctx.fillRect(blocker.x, blocker.y, blocker.width, blocker.height);
          ctx.strokeStyle = accessibility.highContrast ? "#fff" : "#80d9d4";
          ctx.lineWidth = accessibility.highContrast ? 4 : 2;
          ctx.setLineDash([5, 5]);
          ctx.strokeRect(blocker.x + 1, blocker.y, blocker.width - 2, blocker.height);
          ctx.setLineDash([]);
          for (let y = blocker.y + 13; y < blocker.y + blocker.height; y += 22) {
            ctx.strokeStyle = "rgba(135, 235, 226, .7)";
            ctx.beginPath();
            ctx.ellipse(blocker.x + blocker.width / 2, y, 15 + Math.sin(gameState.tideTimer * 5 + y) * 3, 5, 0, 0, Math.PI * 2);
            ctx.stroke();
          }
        }
      }
    }

    function drawEddies() {
      for (const eddy of eddies) {
        const pulse = Math.sin(gameState.tideTimer * 2 + eddy.angle) * 3;
        ctx.strokeStyle = accessibility.highContrast ? "rgba(180, 255, 239, .72)" : "rgba(95, 220, 207, .2)";
        ctx.lineWidth = accessibility.highContrast ? 2.5 : 1.5;
        for (let ring = 0; ring < 3; ring++) {
          ctx.beginPath();
          ctx.arc(eddy.x, eddy.y, eddy.radius * (0.32 + ring * 0.24) + pulse, eddy.angle - 0.9, eddy.angle + 0.9);
          ctx.stroke();
        }
        ctx.strokeStyle = "rgba(224, 245, 220, .28)";
        ctx.lineWidth = 2;
        const foamOffset = (gameState.tideTimer * 24) % 18;
        for (let line = 0; line < 3; line++) {
          const radius = eddy.radius * 0.72 + line * 5 + foamOffset * 0.18;
          ctx.beginPath();
          ctx.arc(eddy.x, eddy.y, radius, eddy.angle - 1.15 + line * 0.08, eddy.angle - 0.25 + line * 0.08);
          ctx.stroke();
        }
        const ax = eddy.x + Math.cos(eddy.angle) * eddy.radius * 0.56;
        const ay = eddy.y + Math.sin(eddy.angle) * eddy.radius * 0.56;
        ctx.save();
        const arrowTravel = Math.sin(gameState.tideTimer * 3 + eddy.angle) * 9;
        ctx.translate(ax + Math.cos(eddy.angle) * arrowTravel, ay + Math.sin(eddy.angle) * arrowTravel);
        ctx.rotate(eddy.angle);
        ctx.fillStyle = "rgba(133, 239, 218, .68)";
        ctx.beginPath();
        ctx.moveTo(10, 0);
        ctx.lineTo(-5, -5);
        ctx.lineTo(-2, 0);
        ctx.lineTo(-5, 5);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    }

    function secondsUntilRouteSeals() {
      const thresholdPhase = Math.acos(1 - ROUTE_SEAL_TIDE * 2);
      const phase = gameState.tideTimer / gameState.tidePeriod * Math.PI * 2;
      const remainingPhase = phase < thresholdPhase
        ? thresholdPhase - phase
        : Math.PI * 2 - phase + thresholdPhase;
      return remainingPhase / (Math.PI * 2) * gameState.tidePeriod;
    }

    function drawSealWarnings() {
      const secondsLeft = secondsUntilRouteSeals();
      if (!tideBlockers.length || secondsLeft > 3 || blockersAreActive()) return;
      const pulse = 0.45 + Math.sin(gameState.tideTimer * 10) * 0.25;
      for (const blocker of tideBlockers) {
        ctx.save();
        ctx.globalAlpha = pulse * (1 - secondsLeft / 4.5);
        ctx.strokeStyle = secondsLeft < 1.2 ? "#ff6255" : "#ffb54d";
        ctx.lineWidth = 3;
        ctx.setLineDash([6, 5]);
        ctx.beginPath();
        ctx.roundRect(blocker.x - 7, blocker.y - 7, blocker.width + 14, blocker.height + 14, 14);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }
      ctx.fillStyle = "#ffcc70";
      ctx.font = "bold 11px Trebuchet MS, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("CURRENTS TURN IN " + secondsLeft.toFixed(1) + "s  ·  PREPARE TO GLIDE", WIDTH / 2, HEIGHT - 24);
      ctx.textAlign = "left";
    }

    function spawnPortal(rig) {
      const linked = rigs.find((candidate) => candidate.id === rig.linkedRigId);
      const warpExit = linked
        ? { x: linked.x, y: linked.y + linked.outerRadius + 28 }
        : { x: rig.x < WIDTH / 2 ? WIDTH - 72 : 72, y: rig.y };
      portals.push({ x: rig.x, y: rig.y, age: 0, sparkleTimer: 0, warpExit });
      gameState.portalsOpened += 1;
    }

    function warpThroughPortal() {
      const source = portals.find((portal) => Math.hypot(player.x - portal.x, player.y - portal.y) < 42);
      if (!source) return;
      player.x = source.warpExit.x;
      player.y = source.warpExit.y;
      player.vx = 0;
      player.vy = 0;
      resolveCollisions();
      warpNotice = 1.5;
    }

    function drawPortals() {
      for (const portal of portals) {
        const pulse = 0.75 + Math.sin(portal.age * 4) * 0.12;
        const rise = Math.min(1, portal.age * 1.8);
        const beam = ctx.createLinearGradient(portal.x, portal.y - 120 * rise, portal.x, portal.y + 8);
        beam.addColorStop(0, "rgba(133, 211, 255, 0)");
        beam.addColorStop(0.55, "rgba(128, 198, 246, .22)");
        beam.addColorStop(1, "rgba(249, 225, 160, .42)");
        ctx.fillStyle = beam;
        ctx.fillRect(portal.x - 12, portal.y - 120 * rise, 24, 128 * rise);
        ctx.save();
        ctx.translate(portal.x, portal.y - 15 * rise);
        ctx.scale(pulse, 1);
        ctx.strokeStyle = "rgba(158, 232, 255, .9)";
        ctx.lineWidth = 2;
        ctx.shadowColor = "#8feaff";
        ctx.shadowBlur = 14;
        ctx.beginPath();
        ctx.ellipse(0, 0, 21 + Math.sin(portal.age * 3) * 3, 34 * rise + 4, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = "rgba(245, 220, 159, .68)";
        ctx.beginPath();
        ctx.ellipse(0, 0, 14, 26 * rise, portal.age * 0.8, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }

    function drawPortalLinks() {
      if (portals.length < 2) return;
      ctx.save();
      ctx.strokeStyle = "rgba(146, 218, 255, .32)";
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 8]);
      ctx.shadowColor = "#8feaff";
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.moveTo(portals[0].x, portals[0].y);
      for (let i = 1; i < portals.length; i++) ctx.lineTo(portals[i].x, portals[i].y);
      ctx.stroke();
      ctx.restore();
    }

    function drawRigs() {
      for (const rig of rigs) {
        ctx.save();
        ctx.translate(rig.x, rig.y);
        ctx.fillStyle = "rgba(10, 23, 28, .52)";
        ctx.beginPath();
        ctx.arc(0, 3, rig.outerRadius + 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#59624e";
        ctx.beginPath();
        ctx.arc(0, 0, rig.outerRadius, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#cfad68";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, rig.outerRadius - 2, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = "rgba(224, 192, 120, .5)";
        ctx.lineWidth = 1;
        for (let i = 0; i < 12; i++) {
          const angle = i * Math.PI / 6;
          ctx.beginPath();
          ctx.moveTo(Math.cos(angle) * (rig.outerRadius - 8), Math.sin(angle) * (rig.outerRadius - 8));
          ctx.lineTo(Math.cos(angle) * (rig.outerRadius - 14), Math.sin(angle) * (rig.outerRadius - 14));
          ctx.stroke();
        }
        ctx.strokeStyle = "rgba(137, 221, 204, .55)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        for (let i = 0; i < rig.stars.length; i++) {
          const star = rig.stars[i];
          if (i === 0) ctx.moveTo(star.x, star.y);
          else ctx.lineTo(star.x, star.y);
        }
        ctx.closePath();
        ctx.stroke();
        const alignedNow = Math.abs(angleDifference(rig.maskAngle, rig.targetAngle)) <= rig.tolerance;
        for (const star of rig.stars) {
          ctx.fillStyle = alignedNow ? "#fff0a8" : "#c8f2d9";
          ctx.shadowColor = alignedNow ? "#ffe782" : "#8fffea";
          ctx.shadowBlur = alignedNow ? 14 : 7;
          ctx.beginPath();
          if (accessibility.highContrast) {
            ctx.moveTo(star.x, star.y - 6);
            ctx.lineTo(star.x + 6, star.y);
            ctx.lineTo(star.x, star.y + 6);
            ctx.lineTo(star.x - 6, star.y);
            ctx.closePath();
            ctx.fill();
            ctx.strokeStyle = "#fff";
            ctx.lineWidth = 1.5;
            ctx.stroke();
          } else {
            ctx.arc(star.x, star.y, 3, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.shadowBlur = 0;
        }
        ctx.save();
        ctx.rotate(rig.maskAngle);
        const mask = new Path2D();
        mask.arc(0, 0, rig.outerRadius - 12, 0, Math.PI * 2);
        for (let i = 0; i < rig.cutoutAngles.length; i++) {
          const star = rig.stars[i];
          const radius = Math.hypot(star.x, star.y);
          const angle = rig.cutoutAngles[i];
          mask.moveTo(Math.cos(angle) * radius + 5.5, Math.sin(angle) * radius);
          mask.arc(Math.cos(angle) * radius, Math.sin(angle) * radius, 5.5, 0, Math.PI * 2);
        }
        ctx.fillStyle = "rgba(45, 59, 57, .95)";
        ctx.fill(mask, "evenodd");
        ctx.strokeStyle = "#b99354";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, rig.outerRadius - 12, 0, Math.PI * 2);
        ctx.stroke();
        for (let i = 0; i < 8; i++) {
          const angle = i * Math.PI / 4;
          ctx.fillStyle = "#d1b573";
          ctx.beginPath();
          ctx.arc(Math.cos(angle) * (rig.outerRadius - 17), Math.sin(angle) * (rig.outerRadius - 17), 1.8, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
        ctx.restore();
        if (activeRig === rig) {
          ctx.strokeStyle = "rgba(123, 229, 209, .75)";
          ctx.lineWidth = 1.5;
          ctx.setLineDash([4, 5]);
          ctx.beginPath();
          ctx.arc(rig.x, rig.y, rig.outerRadius + 10 + Math.sin(gameState.tideTimer * 4) * 2, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.fillStyle = "#bfe5d6";
          ctx.font = "11px Trebuchet MS, sans-serif";
          ctx.textAlign = "center";
          ctx.fillText("Q / E  ·  TURN", rig.x, rig.y + rig.outerRadius + 24);
          ctx.textAlign = "left";
        }
        if (rig.aligned || rig.lockProgress > 0) {
          ctx.strokeStyle = rig.aligned ? "#ffe28a" : "#8fe8d2";
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(rig.x, rig.y, rig.outerRadius + 8, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (rig.aligned ? 1 : rig.lockProgress / 0.4));
          ctx.stroke();
        }
        if (rig.aligned) {
          ctx.fillStyle = "#ffe28a";
          ctx.font = "bold 10px Trebuchet MS, sans-serif";
          ctx.textAlign = "center";
          ctx.fillText("LOCKED", rig.x, rig.y - rig.outerRadius - 8);
          ctx.textAlign = "left";
        }
      }
    }

    function resolveCollisions() {
      const left = player.radius;
      const right = WIDTH - player.radius;
      const top = player.radius + 46;
      const bottom = HEIGHT - player.radius;
      if (player.x < left || player.x > right) {
        const nx = player.x < left ? 1 : -1;
        player.x = Math.max(left, Math.min(right, player.x));
        if (player.vx * nx < 0) collisionFeedback(nx, 0, player.vx * nx);
        player.vx *= -0.38;
      }
      if (player.y < top || player.y > bottom) {
        const ny = player.y < top ? 1 : -1;
        player.y = Math.max(top, Math.min(bottom, player.y));
        if (player.vy * ny < 0) collisionFeedback(0, ny, player.vy * ny);
        player.vy *= -0.38;
      }
      for (const stack of seaStacks) {
        const dx = player.x - stack.x;
        const dy = player.y - stack.y;
        const distance = Math.hypot(dx, dy) || 0.001;
        const overlap = player.radius + stack.radius - distance;
        if (overlap > 0) {
          const nx = dx / distance;
          const ny = dy / distance;
          player.x += nx * overlap;
          player.y += ny * overlap;
          const towardRock = player.vx * nx + player.vy * ny;
          if (towardRock < 0) {
            collisionFeedback(nx, ny, towardRock);
            player.vx -= 1.38 * towardRock * nx;
            player.vy -= 1.38 * towardRock * ny;
          }
        }
      }
      const blockingRocks = blockersAreActive() ? rockBumpers.concat(tideBlockers) : rockBumpers;
      for (const box of blockingRocks) {
        const nearestX = Math.max(box.x, Math.min(box.x + box.width, player.x));
        const nearestY = Math.max(box.y, Math.min(box.y + box.height, player.y));
        const dx = player.x - nearestX;
        const dy = player.y - nearestY;
        const distance = Math.hypot(dx, dy);
        if (distance < player.radius) {
          let nx = 0;
          let ny = 0;
          if (distance > 0.001) {
            nx = dx / distance;
            ny = dy / distance;
            player.x += nx * (player.radius - distance);
            player.y += ny * (player.radius - distance);
          } else {
            const horizontalPenetration = Math.min(player.x - box.x, box.x + box.width - player.x);
            const verticalPenetration = Math.min(player.y - box.y, box.y + box.height - player.y);
            if (horizontalPenetration < verticalPenetration) {
              nx = player.x < box.x + box.width / 2 ? -1 : 1;
              player.x += nx * (horizontalPenetration + player.radius);
            } else {
              ny = player.y < box.y + box.height / 2 ? -1 : 1;
              player.y += ny * (verticalPenetration + player.radius);
            }
          }
          const towardRock = player.vx * nx + player.vy * ny;
          if (towardRock < 0) {
            collisionFeedback(nx, ny, towardRock);
            player.vx -= 1.25 * towardRock * nx;
            player.vy -= 1.25 * towardRock * ny;
          }
        }
      }
    }

    function isBracedAgainstRock() {
      for (const stack of seaStacks) {
        if (Math.hypot(player.x - stack.x, player.y - stack.y) <= player.radius + stack.radius + 3) return true;
      }
      for (const box of rockBumpers) {
        const x = Math.max(box.x, Math.min(box.x + box.width, player.x));
        const y = Math.max(box.y, Math.min(box.y + box.height, player.y));
        if (Math.hypot(player.x - x, player.y - y) <= player.radius + 3) return true;
      }
      return false;
    }

    function angleDifference(angle, target) {
      return Math.atan2(Math.sin(angle - target), Math.cos(angle - target));
    }

    function buildRig(definition) {
      const rig = {
        id: definition.id,
        linkedRigId: definition.linkedRigId || null,
        x: definition.x,
        y: definition.y,
        outerRadius: definition.outerRadius || 52,
        interactionRadius: definition.interactionRadius || 82,
        maskAngle: definition.maskAngle,
        targetAngle: definition.targetAngle,
        stars: definition.stars.map((star) => ({ x: star.x, y: star.y })),
        cutoutAngles: [],
        lockProgress: 0,
        aligned: false,
        tolerance: 0.1
      };
      rig.cutoutAngles = rig.stars.map((star) => Math.atan2(star.y, star.x) - rig.targetAngle);
      return rig;
    }

    function loadLevel(index) {
      const definition = levels[index];
      if (!definition) throw new RangeError("Unknown cove level: " + index);
      gameState.levelIndex = index;
      gameState.levelName = definition.name;
      gameState.tidePeriod = definition.tidePeriod;
      gameState.tideTimer = 0;
      gameState.tideLevel = 0;
      gameState.roomElapsed = 0;
      gameState.frictionToggleCount = 0;
      gameState.roomRating = 0;
      gameState.portalsOpened = 0;
      rigs = definition.rigs.map(buildRig);
      eddies = definition.eddies.map((eddy) => ({ ...eddy }));
      tideBlockers = definition.blockers.map((blocker) => ({ ...blocker }));
      player.x = definition.playerStart.x;
      player.y = definition.playerStart.y;
      player.vx = 0;
      player.vy = 0;
      player.ax = 0;
      player.ay = 0;
      portals.length = 0;
      particles.length = 0;
      activeRig = null;
      warpNotice = 0;
      moveTarget = null;
      spinBuffer = { direction: 0, remaining: 0 };
      gameState.softLocked = false;
    }

    function startLevel(index) {
      if (index >= saveData.unlockedLevels) return;
      gameState.selectedLevel = index;
      loadLevel(index);
      gameState.mode = "playing";
    }

    function advanceAfterWin() {
      if (gameState.levelIndex < levels.length - 1) startLevel(gameState.levelIndex + 1);
      else gameState.mode = "title";
    }

    function handleCanvasClick(event) {
      const rect = canvas.getBoundingClientRect();
      const x = (event.clientX - rect.left) * WIDTH / rect.width;
      const y = (event.clientY - rect.top) * HEIGHT / rect.height;
      if (gameState.mode === "title") {
        if (y >= 240 && y <= 370) {
          const index = Math.floor((x - 70) / 164);
          if (index >= 0 && index < saveData.unlockedLevels) gameState.selectedLevel = index;
        } else if (y >= 390 && y <= 470) startLevel(gameState.selectedLevel);
      } else if (gameState.mode === "paused") {
        if (y >= 250 && y <= 290) gameState.mode = "playing";
        else if (y >= 290 && y <= 325) resetRoom();
        else if (y >= 365 && y <= 393) accessibility.highContrast = !accessibility.highContrast;
        else if (y > 393 && y <= 415) accessibility.reduceShake = !accessibility.reduceShake;
        else if (y >= 420 && y <= 450) gameState.mode = "playing";
      } else if (gameState.mode === "complete") {
        if (y >= 260 && y <= 330) advanceAfterWin();
        else if (y >= 340 && y <= 380) gameState.mode = "title";
      } else if (gameState.mode === "playing" && x > WIDTH - 90 && y < 80) {
        moveTarget = null;
        gameState.mode = "paused";
      }
    }

    function handlePointerControl(event) {
      if (gameState.mode !== "playing") return;
      event.preventDefault();
      const rect = canvas.getBoundingClientRect();
      const x = (event.clientX - rect.left) * WIDTH / rect.width;
      const y = (event.clientY - rect.top) * HEIGHT / rect.height;
      const clickedRig = rigs.find((rig) => Math.hypot(x - rig.x, y - rig.y) <= rig.outerRadius + 10);
      if (clickedRig && !clickedRig.aligned) {
        const nearby = Math.hypot(player.x - clickedRig.x, player.y - clickedRig.y) < clickedRig.interactionRadius;
        if (nearby) {
          const direction = x < clickedRig.x ? -1 : 1;
          clickedRig.maskAngle += direction * 0.32;
          const linked = rigs.find((rig) => rig.id === clickedRig.linkedRigId);
          if (linked && !linked.aligned) linked.maskAngle -= direction * 0.16;
          playRatchet();
          return;
        }
        moveTarget = { x: clickedRig.x, y: clickedRig.y + clickedRig.outerRadius + 10 };
        return;
      }
      moveTarget = {
        x: Math.max(player.radius + 2, Math.min(WIDTH - player.radius - 2, x)),
        y: Math.max(player.radius + 82, Math.min(HEIGHT - player.radius - 2, y))
      };
    }

    function resetRoom() {
      loadLevel(gameState.levelIndex);
      gameState.mode = "playing";
    }

    function awardRoomStars() {
      const par = levels[gameState.levelIndex].parTime;
      gameState.roomRating = gameState.roomElapsed <= par * 0.7 ? 3 : gameState.roomElapsed <= par ? 2 : 1;
      const index = gameState.levelIndex;
      saveData.bestTimes[index] = saveData.bestTimes[index] === null
        ? gameState.roomElapsed
        : Math.min(saveData.bestTimes[index], gameState.roomElapsed);
      saveData.starRatings[index] = Math.max(saveData.starRatings[index], gameState.roomRating);
      saveData.unlockedLevels = Math.max(saveData.unlockedLevels, Math.min(levels.length, index + 2));
      saveProgress();
    }

    function loadProgress() {
      const defaults = {
        unlockedLevels: 1,
        bestTimes: Array(levels.length).fill(null),
        starRatings: Array(levels.length).fill(0)
      };
      try {
        const stored = window.localStorage.getItem(SAVE_KEY);
        if (!stored) return defaults;
        const parsed = JSON.parse(stored);
        if (!parsed || typeof parsed !== "object") throw new TypeError("Save data must be an object");
        const unlockedLevels = Number.isInteger(parsed.unlockedLevels)
          ? Math.max(1, Math.min(levels.length, parsed.unlockedLevels))
          : defaults.unlockedLevels;
        const bestTimes = Array.from({ length: levels.length }, (_, i) =>
          Number.isFinite(parsed.bestTimes && parsed.bestTimes[i]) ? parsed.bestTimes[i] : null
        );
        const starRatings = Array.from({ length: levels.length }, (_, i) =>
          Number.isInteger(parsed.starRatings && parsed.starRatings[i])
            ? Math.max(0, Math.min(3, parsed.starRatings[i]))
            : 0
        );
        return { unlockedLevels, bestTimes, starRatings };
      } catch (error) {
        console.warn("Could not load saved game progress:", error);
        return defaults;
      }
    }

    function saveProgress() {
      try {
        window.localStorage.setItem(SAVE_KEY, JSON.stringify(saveData));
      } catch (error) {
        console.warn("Could not save game progress:", error);
      }
    }

    function isSoftLocked() {
      if (!blockersAreActive() || !tideBlockers.length) return false;
      const remaining = rigs.filter((rig) => !rig.aligned);
      if (!remaining.length) return false;
      const caughtInCurrent = eddies.some((eddy) =>
        Math.hypot(player.x - eddy.x, player.y - eddy.y) < eddy.radius * 0.6
      );
      return caughtInCurrent && remaining.every((rig) => !hasOpenRoute(rig));
    }

    function hasOpenRoute(rig) {
      const points = [{ x: player.x, y: player.y }, { x: rig.x, y: rig.y }];
      if (!routeSegmentBlocked(points[0], points[1])) return true;
      for (const blocker of tideBlockers) {
        const detours = [
          { x: blocker.x - 26, y: blocker.y + blocker.height / 2 },
          { x: blocker.x + blocker.width + 26, y: blocker.y + blocker.height / 2 },
          { x: blocker.x + blocker.width / 2, y: blocker.y - 26 },
          { x: blocker.x + blocker.width / 2, y: blocker.y + blocker.height + 26 }
        ];
        if (detours.some((point) =>
          !routeSegmentBlocked(points[0], point) && !routeSegmentBlocked(point, points[1])
        )) return true;
      }
      return false;
    }

    function routeSegmentBlocked(start, end) {
      for (let step = 1; step < 20; step++) {
        const t = step / 20;
        const x = start.x + (end.x - start.x) * t;
        const y = start.y + (end.y - start.y) * t;
        if (tideBlockers.some((blocker) =>
          x >= blocker.x - player.radius && x <= blocker.x + blocker.width + player.radius &&
          y >= blocker.y - player.radius && y <= blocker.y + blocker.height + player.radius
        )) return true;
      }
      return false;
    }

    function collisionFeedback(nx, ny, incomingSpeed) {
      const impact = Math.abs(incomingSpeed);
      if (impact < 38) return;
      const count = Math.min(9, Math.floor(impact / 38));
      for (let i = 0; i < count; i++) {
        const particle = {
          x: player.x - nx * player.radius,
          y: player.y - ny * player.radius,
          color: i % 2 ? "#a7e8d8" : "#c3d6c3",
          life: 0.48,
          maxLife: 0.48,
          size: 2 + Math.random() * 2,
          vx: nx * (30 + Math.random() * 90) + (Math.random() - 0.5) * 55,
          vy: ny * (30 + Math.random() * 90) + (Math.random() - 0.5) * 55
        };
        particles.push(particle);
      }
      screenShake = Math.max(screenShake, !accessibility.reduceShake && gameState.frictionMode === "zero" && impact > 145 ? Math.min(8, impact * 0.025) : 0);
    }

    function drawPlayer() {
      const stretch = Math.min(1.15, 1 + Math.hypot(player.vx, player.vy) / 1400);
      ctx.save();
      ctx.translate(player.x, player.y);
      ctx.rotate(player.facing);
      ctx.scale(stretch, 1 / stretch);
      ctx.fillStyle = "rgba(0, 0, 0, .35)";
      ctx.beginPath();
      ctx.ellipse(-1, 5, 14, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#d5a85e";
      ctx.beginPath();
      ctx.ellipse(0, 0, 13, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#294e54";
      ctx.beginPath();
      ctx.ellipse(-2, 0, 7, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#b9e6d9";
      ctx.beginPath();
      ctx.ellipse(5, -1, 4, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#eee1b9";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-7, 7);
      ctx.lineTo(-12, 12);
      ctx.moveTo(-7, -7);
      ctx.lineTo(-12, -12);
      ctx.stroke();
      ctx.restore();
    }

    function frame(time) {
      const frameDelta = previousTime ? Math.min((time - previousTime) / 1000, 0.1) : 0;
      previousTime = time;
      accumulator += frameDelta;
      let stepCount = 0;
      while (accumulator >= FIXED_STEP && stepCount < 12) {
        update(FIXED_STEP);
        accumulator -= FIXED_STEP;
        stepCount += 1;
      }
      render();
      requestAnimationFrame(frame);
    }
    staticCoveLayer = createStaticCoveLayer();
    staticRockLayer = createStaticRockLayer();
    loadLevel(0);
    requestAnimationFrame(frame);

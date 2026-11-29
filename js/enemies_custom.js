window.DG = window.DG || {};

DG.CustomEnemies = {
  update(lv, dt) {
    const p = lv.player;
    for (const e of lv.enemies) {
      e.anim += dt * 4.5;
      e.timer += dt;
      if (e.type === 'bone_watcher') this.updateBoneWatcher(lv, e, p, dt);
      else if (e.type === 'ink_reaper') this.updateInkReaper(lv, e, p, dt);
      else if (e.type === 'spike_eye') this.updateSpikeEye(lv, e, p, dt);
      else if (e.type === 'star_stalker') this.updateStarStalker(lv, e, p, dt);
      else if (e.type === 'winged_eye') this.updateWingedEye(lv, e, p, dt);
    }
  },

  blockedByCrateOrWall(lv, x1, y1, x2, y2) {
    const steps = 8;
    const T = DG.CFG.TILE;
    for (let i = 1; i < steps; i++) {
      const t = i / steps;
      const sx = x1 + (x2 - x1) * t;
      const sy = y1 + (y2 - y1) * t;
      if (DG.LevelLoader.isSolid(lv, Math.floor(sx / T), Math.floor(sy / T))) return true;
      for (const c of lv.crates) {
        if (sx >= c.x && sx <= c.x + c.w && sy >= c.y && sy <= c.y + c.h) return true;
      }
    }
    return false;
  },

  // PHOTO 1: Костяной Страж — Patrols and sweeps cyclops beam; blocked by crates/crouch cover
  updateBoneWatcher(lv, e, p, dt) {
    e.x += e.dir * e.speed * dt;
    if (e.x < e.minX) { e.x = e.minX; e.dir = 1; }
    if (e.x + e.w > e.maxX) { e.x = e.maxX - e.w; e.dir = -1; }

    // Eye scan beam forward (170px)
    e.beamRange = 165;
    if (!p.hidingIn && !p.dead) {
      const ex = e.x + e.w / 2;
      const ey = e.y + 14;
      const px = p.x + p.w / 2;
      const py = p.y + p.h / 2;
      const dx = px - ex;
      const sameDir = (e.dir > 0 && dx > 0 && dx < e.beamRange) || (e.dir < 0 && dx < 0 && -dx < e.beamRange);
      if (sameDir && Math.abs(py - ey) < 34 && !p.crouch && !this.blockedByCrateOrWall(lv, ex, ey, px, py)) {
        e.alert = 1;
        DG.Player.damage(lv, 20, 'Костяной Страж (Фото 1) заметил вас лучом! Прячьтесь за ящиком или приседайте [S].');
      } else {
        e.alert = Math.max(0, e.alert - dt * 2);
      }
      if (DG.Player.overlap(p, e)) {
        DG.Player.damage(lv, 20, 'Костяной Страж (Фото 1) поймал вас!');
      }
    }
  },

  // PHOTO 2: Синий Жнец — Blind sound-hunter (DOORS Figure logic): crouch [S] to sneak past!
  updateInkReaper(lv, e, p, dt) {
    const px = p.x + p.w / 2;
    const ex = e.x + e.w / 2;
    const heard = !p.hidingIn && !p.dead && p.noise > 0 &&
      Math.abs(px - ex) < 230 && Math.abs(p.y - e.y) < 70;

    if (heard) {
      e.alert = 1.4;
      e.dir = px > ex ? 1 : -1;
    } else {
      e.alert = Math.max(0, e.alert - dt);
    }

    const spd = e.alert > 0 ? 155 : e.speed;
    const nextX = e.x + e.dir * spd * dt;
    const probe = { x: nextX, y: e.y, w: e.w, h: e.h };
    let blocked = false;
    for (const g of lv.gates) {
      if (!g.open && DG.Player.overlap(probe, g)) blocked = true;
    }
    if (!blocked) e.x = nextX;
    else e.dir *= -1;

    if (e.x < e.minX) { e.x = e.minX; e.dir = 1; }
    if (e.x + e.w > e.maxX) { e.x = e.maxX - e.w; e.dir = -1; }

    if (!p.hidingIn && !p.dead && DG.Player.overlap(p, e)) {
      DG.Player.damage(lv, 30, 'Синий Жнец (Фото 2) услышал ваши шаги! Крадитесь на [S].');
    }
  },

  // PHOTO 3: Шипастый Глаз — DOORS Eyes logic! Do NOT face it while eye is open!
  updateSpikeEye(lv, e, p, dt) {
    e.y = e.baseY + Math.sin(e.timer * 2.4) * 10;
    // Open for 3.2s, blinks shut for 1.8s
    e.eyeOpen = (e.timer % 5.0) < 3.2;
    if (p.hidingIn || p.dead) return;

    const ex = e.x + e.w / 2;
    const ey = e.y + e.h / 2;
    const px = p.x + p.w / 2;
    const py = p.y + p.h / 2;
    const dist = Math.hypot(px - ex, py - ey);
    const lookingAtEye = (p.dir > 0 && ex > px) || (p.dir < 0 && ex < px);

    if (e.eyeOpen && dist < 175 && lookingAtEye) {
      e.alert = 1;
      DG.Player.damage(lv, 18, 'Шипастый Глаз (Фото 3) обжёг взглядом! Проходите спиной или когда он моргает.');
    } else {
      e.alert = Math.max(0, e.alert - dt * 3);
    }
  },

  // PHOTO 4: Звёздный Сталкер — Freezes into stone when caught in player's Flashlight [F]!
  updateStarStalker(lv, e, p, dt) {
    const ex = e.x + e.w / 2;
    const px = p.x + p.w / 2;
    const dx = ex - px;
    const inFlashlight = !p.hidingIn && p.lightOn &&
      Math.abs(p.y - e.y) < 85 &&
      ((p.dir > 0 && dx > 0 && dx < DG.CFG.FLASH_RANGE) ||
       (p.dir < 0 && dx < 0 && -dx < DG.CFG.FLASH_RANGE));

    e.frozen = inFlashlight;
    if (!e.frozen) {
      if (!p.hidingIn && Math.abs(p.y - e.y) < 75 && Math.abs(dx) < 260) {
        e.dir = px > ex ? 1 : -1;
        e.x += e.dir * e.speed * dt;
      } else {
        e.x += e.dir * (e.speed * 0.55) * dt;
      }
      if (e.x < e.minX) { e.x = e.minX; e.dir = 1; }
      if (e.x + e.w > e.maxX) { e.x = e.maxX - e.w; e.dir = -1; }
    }

    if (!p.hidingIn && !p.dead && !e.frozen && DG.Player.overlap(p, e)) {
      DG.Player.damage(lv, 25, 'Звёздный Сталкер (Фото 4) настиг вас! Светите на него фонариком [F], чтобы заморозить.');
    }
  },

  // PHOTO 5: Крылатый Глаз — Sweeps overhead with searchlight cone; crouch [S] + flashlight OFF [F] to hide!
  updateWingedEye(lv, e, p, dt) {
    e.x += e.dir * e.speed * dt;
    e.y = e.baseY + Math.sin(e.timer * 3.2) * 8;
    if (e.x < e.minX) { e.x = e.minX; e.dir = 1; }
    if (e.x + e.w > e.maxX) { e.x = e.maxX - e.w; e.dir = -1; }

    if (p.hidingIn || p.dead) return;
    const ex = e.x + e.w / 2;
    const px = p.x + p.w / 2;
    const inCone = Math.abs(px - ex) < 58 && p.y > e.y && (p.y - e.y) < 250;
    const hidden = p.crouch && !p.lightOn;

    if (inCone && !hidden) {
      e.alert = 1;
      DG.Player.damage(lv, 20, 'Крылатый Глаз (Фото 5) заметил вас! Присядьте [S] и выключите фонарик [F].');
    } else {
      e.alert = Math.max(0, e.alert - dt * 2.5);
    }
  }
};

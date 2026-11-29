window.DG = window.DG || {};

DG.Player = {
  create(x, y) {
    return {
      x, y, w: 22, h: 42, standH: 42, crouchH: 26,
      vx: 0, vy: 0, dir: 1, onGround: false, onLadder: false, crouch: false,
      coyote: 0, hp: 100, maxHp: 100, invuln: 0, lightOn: true,
      hidingIn: null, hideTime: 0, hideCooldown: 0, noise: 0, anim: 0, dead: false, deathReason: ''
    };
  },

  update(lv, dt) {
    const p = lv.player, C = DG.CFG, inp = DG.Input;
    if (p.dead) return;
    if (p.invuln > 0) p.invuln = Math.max(0, p.invuln - dt);
    if (p.hideCooldown > 0) p.hideCooldown = Math.max(0, p.hideCooldown - dt);
    if (inp.justFlash()) { p.lightOn = !p.lightOn; DG.Audio.play('flash'); }

    if (p.hidingIn) {
      p.hideTime += dt; p.vx = 0; p.vy = 0; p.noise = 0;
      const moveOut = p.hideTime > 0.22 && (inp.left() || inp.right() || inp.up());
      const keyOut = p.hideTime > 0.08 && (inp.consumeInteract() || inp.pressed.Space);
      if (keyOut || moveOut || p.hideTime >= C.HIDE_MAX) {
        if (p.hideTime >= C.HIDE_MAX) {
          DG.Game.toast('HIDE вытолкнул тебя из шкафа! Не сиди слишком долго!', 2.6);
          this.damage(lv, 15, 'Слишком долго прятался в шкафу (Hide)');
        }
        p.hidingIn.occupied = false; p.hidingIn = null; p.hideTime = 0;
        p.hideCooldown = 0.45; inp.jumpBuffer = 0;
        DG.Audio.play('hide');
      }
      return;
    }

    const wantCrouch = inp.downKey() && p.onGround && !p.onLadder;
    if (wantCrouch && !p.crouch) {
      p.y += p.standH - p.crouchH; p.h = p.crouchH; p.crouch = true;
    } else if (!wantCrouch && p.crouch) {
      const topR = Math.floor((p.y - (p.standH - p.crouchH)) / C.TILE);
      const c1 = Math.floor((p.x + 2) / C.TILE), c2 = Math.floor((p.x + p.w - 2) / C.TILE);
      if (!DG.LevelLoader.isSolid(lv, c1, topR) && !DG.LevelLoader.isSolid(lv, c2, topR)) {
        p.y -= p.standH - p.crouchH; p.h = p.standH; p.crouch = false;
      }
    }

    const cx = Math.floor((p.x + p.w / 2) / C.TILE);
    const cy = Math.floor((p.y + p.h / 2) / C.TILE);
    const fr = Math.floor((p.y + p.h - 2) / C.TILE);
    const nearLad = DG.LevelLoader.isLadder(lv, cx, cy) || DG.LevelLoader.isLadder(lv, cx, fr);
    if (nearLad && (inp.up() || (inp.downKey() && !p.onGround))) p.onLadder = true;
    else if (!nearLad) p.onLadder = false;

    const spd = p.crouch ? C.CROUCH_SPEED : C.PLAYER_SPEED;
    const move = (inp.right() ? 1 : 0) - (inp.left() ? 1 : 0);
    p.vx = move * spd;
    if (move !== 0) p.dir = move;
    p.noise = (!p.crouch && (Math.abs(p.vx) > 20 || !p.onGround)) ? 1 : 0;

    if (p.onLadder) {
      p.vy = inp.up() ? -C.CLIMB_SPEED : (inp.downKey() ? C.CLIMB_SPEED : 0);
      if (inp.pressed.Space) { p.onLadder = false; p.vy = C.JUMP_VEL * 0.85; DG.Audio.play('jump'); }
    } else {
      p.coyote = p.onGround ? C.COYOTE : Math.max(0, p.coyote - dt);
      if (p.coyote > 0 && inp.consumeJump()) {
        p.vy = C.JUMP_VEL; p.onGround = false; p.coyote = 0; p.noise = 1.4;
        DG.Audio.play('jump');
      }
      p.vy = Math.min(C.MAX_FALL, p.vy + C.GRAVITY * dt);
    }

    this.moveX(lv, p.vx * dt);
    this.moveY(lv, p.vy * dt);
    if (Math.abs(p.vx) > 10 && p.onGround) p.anim += dt * (p.crouch ? 5 : 9);
  },

  moveX(lv, dx) {
    const p = lv.player, T = DG.CFG.TILE;
    p.x += dx;
    for (const c of lv.crates) {
      if (this.overlap(p, c)) {
        if (dx > 0) {
          c.x = p.x + p.w; DG.Traps.resolveCrateX(lv, c, 1);
          if (this.overlap(p, c)) p.x = c.x - p.w;
        } else if (dx < 0) {
          c.x = p.x - c.w; DG.Traps.resolveCrateX(lv, c, -1);
          if (this.overlap(p, c)) p.x = c.x + c.w;
        }
      }
    }
    for (const g of lv.gates) {
      if (!g.open && this.overlap(p, g)) p.x = dx > 0 ? g.x - p.w : g.x + g.w;
    }
    const r1 = Math.floor((p.y + 3) / T), r2 = Math.floor((p.y + p.h - 3) / T);
    const col = dx > 0 ? Math.floor((p.x + p.w) / T) : Math.floor(p.x / T);
    for (let r = r1; r <= r2; r++) {
      if (DG.LevelLoader.isSolid(lv, col, r)) {
        p.x = dx > 0 ? col * T - p.w - 0.01 : (col + 1) * T + 0.01;
        break;
      }
    }
  },

  moveY(lv, dy) {
    const p = lv.player, T = DG.CFG.TILE, prevB = p.y + p.h;
    p.y += dy; p.onGround = false;
    for (const c of lv.crates) {
      if (this.overlap(p, c) && dy >= 0 && prevB <= c.y + 8) {
        p.y = c.y - p.h; p.vy = 0; p.onGround = true;
      }
    }
    const c1 = Math.floor((p.x + 2) / T), c2 = Math.floor((p.x + p.w - 2) / T);
    if (dy >= 0) {
      const row = Math.floor((p.y + p.h) / T);
      for (let c = c1; c <= c2; c++) {
        const solid = DG.LevelLoader.isSolid(lv, c, row);
        const plat = DG.LevelLoader.isPlatform(lv, c, row) && prevB <= row * T + 8 && !DG.Input.downKey();
        if (solid || plat) { p.y = row * T - p.h; p.vy = 0; p.onGround = true; break; }
      }
    } else if (dy < 0) {
      const row = Math.floor(p.y / T);
      for (let c = c1; c <= c2; c++) {
        if (DG.LevelLoader.isSolid(lv, c, row)) { p.y = (row + 1) * T + 0.01; p.vy = 0; break; }
      }
    }
  },

  overlap(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  },

  damage(lv, amount, reason) {
    const p = lv.player;
    if (p.invuln > 0 || p.dead) return;
    p.hp = Math.max(0, p.hp - amount);
    p.invuln = 1.05;
    DG.Game.shake(8);
    DG.Audio.play('hurt');
    if (p.hp <= 0) {
      p.dead = true;
      p.deathReason = reason || 'Вы попались сущностям DOORS.';
      DG.Game.onPlayerDeath(p.deathReason);
    }
  }
};

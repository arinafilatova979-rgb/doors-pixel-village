window.DG = window.DG || {};

DG.DoorsEnemies = {
  update(lv, dt) {
    this.updateRush(lv, dt);
    this.updateScreech(lv, dt);
    this.updateSeek(lv, dt);
  },

  // DOORS RUSH: Flickers lights for 3.2s, then blasts across the room! Hide in a wardrobe [E]!
  updateRush(lv, dt) {
    if (!lv.def.rushInterval) return;
    const p = lv.player;

    if (!lv.rush && lv.flickerTimer <= 0) {
      lv.nextRush -= dt;
      if (lv.nextRush <= 0) {
        lv.flickerTimer = 3.2;
        DG.Audio.play('flicker');
        DG.Game.toast('⚡ СВЕТ ЗАМИГАЛ! RUSH приближается — прячься в шкаф [E]!', 3.0);
      }
    }

    if (lv.flickerTimer > 0) {
      lv.flickerTimer -= dt;
      if (lv.flickerTimer <= 0) {
        lv.rush = { x: -80, y: 13.5 * DG.CFG.TILE, w: 54, h: 54, speed: 690, anim: 0 };
        DG.Audio.play('rush');
        DG.Game.shake(10);
      }
    }

    if (lv.rush) {
      const r = lv.rush;
      r.x += r.speed * dt;
      r.anim += dt * 14;
      DG.Game.shake(3);

      // Smoke trail particles
      if (Math.random() < 0.7) {
        lv.particles.push({
          x: r.x + 10, y: r.y + Math.random() * 44,
          vx: -60 - Math.random() * 80, vy: (Math.random() - 0.5) * 40,
          life: 0.45, color: '#2b2438', size: 8
        });
      }

      // Rush hits anyone on the lower floor NOT hiding in a wardrobe
      if (!p.hidingIn && !p.dead && Math.abs((p.x + p.w / 2) - (r.x + r.w / 2)) < 44 && p.y > 10.5 * DG.CFG.TILE) {
        DG.Player.damage(lv, 65, 'RUSH (DOORS) снёс вас! Когда мигает свет, прячьтесь в шкаф [E] или на верхний ярус.');
      }

      if (r.x > lv.width + 120) {
        lv.rush = null;
        lv.nextRush = lv.def.rushInterval + Math.random() * 5;
      }
    }
  },

  // DOORS SCREECH: Spawns behind player in dark rooms with "Пссст!". Turn to face it!
  updateScreech(lv, dt) {
    if (!lv.def.screechEnabled) return;
    const p = lv.player;
    if (p.hidingIn || p.dead) {
      lv.screech = null;
      return;
    }

    if (!lv.screech) {
      const rate = p.lightOn ? 0.45 : 1.4;
      lv.screechCooldown -= dt * rate;
      if (lv.screechCooldown <= 0) {
        const behindDir = -p.dir;
        lv.screech = {
          side: behindDir,
          x: p.x + behindDir * 68,
          y: p.y - 6,
          timer: 2.6,
          scared: false,
          anim: 0
        };
        DG.Audio.play('psst');
        DG.Game.toast('👁 «Пссст!..» SCREECH сзади — БЫСТРО обернись к нему!', 2.2);
      }
      return;
    }

    const s = lv.screech;
    s.anim += dt * 10;
    s.x = p.x + s.side * 66;
    s.y = p.y - 6 + Math.sin(s.anim) * 4;

    // If player faces Screech's side -> banish it!
    if ((s.side > 0 && p.dir > 0) || (s.side < 0 && p.dir < 0)) {
      DG.Audio.play('scare_off');
      DG.Game.toast('Ты отпугнул SCREECH!', 1.4);
      lv.screech = null;
      lv.screechCooldown = 11 + Math.random() * 5;
      return;
    }

    s.timer -= dt;
    if (s.timer <= 0) {
      DG.Player.damage(lv, 25, 'SCREECH (DOORS) укусил вас в темноте! Услышав «Пссст!», быстро повернитесь к нему.');
      lv.screech = null;
      lv.screechCooldown = 10;
    }
  },

  // DOORS SEEK: Final corridor chase once all keys are collected in Room 004!
  updateSeek(lv, dt) {
    if (!lv.def.seekOnKeysReady) return;
    const p = lv.player;

    if (!lv.seekTriggered && lv.keysCollected >= lv.keysRequired) {
      lv.seekTriggered = true;
      lv.seek = {
        x: Math.max(48, p.x - 280),
        y: 15 * DG.CFG.TILE - 46,
        w: 28,
        h: 46,
        speed: 174,
        anim: 0
      };
      DG.Audio.play('rush');
      DG.Game.shake(9);
      DG.Game.toast('👁 SEEK ПРОБУДИЛСЯ! БЕГИ К ФИНАЛЬНОЙ ДВЕРИ 005!', 3.6);
    }

    if (!lv.seek || p.dead) return;
    const sk = lv.seek;
    sk.anim += dt * 12;
    const dir = p.x > sk.x ? 1 : -1;
    sk.dir = dir;
    sk.x += dir * sk.speed * dt;
    // Follow player's elevation smoothly if player climbs
    const targetY = Math.min(15 * DG.CFG.TILE - sk.h, p.y - 2);
    sk.y += (targetY - sk.y) * Math.min(1, dt * 3.2);

    if (Math.random() < 0.45) {
      lv.particles.push({
        x: sk.x + 12, y: sk.y + sk.h - 4,
        vx: -dir * 30, vy: -20 - Math.random() * 20,
        life: 0.35, color: '#09080f', size: 6
      });
    }

    if (!p.hidingIn && DG.Player.overlap(p, sk)) {
      DG.Player.damage(lv, 45, 'SEEK (DOORS) догнал вас в финальном коридоре!');
      sk.x -= dir * 90;
    }
  }
};

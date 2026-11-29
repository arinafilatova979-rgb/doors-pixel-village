window.DG = window.DG || {};

DG.Traps = {
  update(lv, dt) {
    const p = lv.player;
    const T = DG.CFG.TILE;

    // 1. Crate gravity & ground collision
    for (const c of lv.crates) {
      c.vy = Math.min(DG.CFG.MAX_FALL, c.vy + DG.CFG.GRAVITY * dt);
      c.y += c.vy * dt;
      const row = Math.floor((c.y + c.h) / T);
      const c1 = Math.floor((c.x + 2) / T);
      const c2 = Math.floor((c.x + c.w - 2) / T);
      for (let col = c1; col <= c2; col++) {
        if (DG.LevelLoader.isSolid(lv, col, row) || DG.LevelLoader.isPlatform(lv, col, row)) {
          c.y = row * T - c.h;
          c.vy = 0;
          break;
        }
      }
    }

    // 2. Pressure plates (activated by crate OR player standing on them)
    for (const pl of lv.plates) {
      const was = pl.pressed;
      pl.pressed = false;
      const box = { x: pl.x, y: pl.y - 6, w: pl.w, h: pl.h + 8 };
      if (!p.hidingIn && DG.Player.overlap(p, box)) pl.pressed = true;
      for (const c of lv.crates) {
        if (DG.Player.overlap(c, box)) pl.pressed = true;
      }
      if (pl.pressed && !was) DG.Audio.play('plate');
    }

    // 3. Iron Gates logic
    for (const g of lv.gates) {
      let ok = true;
      for (const pid of g.reqPlates) {
        const pl = lv.plates.find((x) => x.id === pid);
        if (!pl || !pl.pressed) ok = false;
      }
      for (const lid of g.reqLevers) {
        const l = lv.levers.find((x) => x.id === lid);
        if (!l || !l.on) ok = false;
      }
      g.open = g.invert ? !ok : ok;
    }

    // 4. Retractable Spikes logic & damage
    for (const s of lv.spikes) {
      let disabled = false;
      if (s.disableByPlate) {
        const pl = lv.plates.find((x) => x.id === s.disableByPlate);
        if (pl && pl.pressed) disabled = true;
      }
      if (s.disableByLever) {
        const l = lv.levers.find((x) => x.id === s.disableByLever);
        if (l && l.on) disabled = true;
      }
      if (s.codeLevers) {
        disabled = Object.entries(s.codeLevers).every(([lid, want]) => {
          const l = lv.levers.find((x) => x.id === lid);
          return l && l.on === want;
        });
      }
      s.active = !disabled;
      if (s.active && !p.hidingIn && DG.Player.overlap(p, s)) {
        DG.Player.damage(lv, 25, 'Вы наступили на ловушку с шипами! Отключите её плитой или рычагами.');
        p.vy = -300;
      }
    }

    // 5. Chest opening animations
    for (const ch of lv.chests) {
      if (ch.opened && ch.anim < 6) ch.anim = Math.min(6, ch.anim + dt * 12);
    }

    // 6. Floating Keys pickup
    for (const k of lv.keys) {
      if (k.taken) continue;
      k.bob += dt * 4;
      if (!p.hidingIn && DG.Player.overlap(p, k)) {
        k.taken = true;
        lv.keysCollected += 1;
        DG.Audio.play('key');
        DG.Game.toast(`Ключ найден! (${lv.keysCollected}/${lv.keysRequired})`, 2.2);
      }
    }

    this.handleInteractions(lv);
  },

  resolveCrateX(lv, c, dir) {
    const T = DG.CFG.TILE;
    const r1 = Math.floor((c.y + 3) / T);
    const r2 = Math.floor((c.y + c.h - 3) / T);
    const col = dir > 0 ? Math.floor((c.x + c.w) / T) : Math.floor(c.x / T);
    for (let r = r1; r <= r2; r++) {
      if (DG.LevelLoader.isSolid(lv, col, r)) {
        c.x = dir > 0 ? col * T - c.w - 0.1 : (col + 1) * T + 0.1;
      }
    }
    for (const g of lv.gates) {
      if (!g.open && DG.Player.overlap(c, g)) {
        c.x = dir > 0 ? g.x - c.w : g.x + g.w;
      }
    }
  },

  handleInteractions(lv) {
    const p = lv.player;
    if (p.hidingIn || p.dead) {
      DG.Game.setPrompt(p.hidingIn ? '[E] / [A/D] / [Space] — Выйти из шкафа' : '');
      return;
    }
    const near = (b, pad) => DG.Player.overlap(p, {
      x: b.x - pad, y: b.y - pad, w: b.w + pad * 2, h: b.h + pad * 2
    });
    const act = DG.Input.justInteract();
    let prompt = '';

    // Wardrobes (highest priority during Rush!)
    for (const w of lv.wardrobes) {
      if (near(w, 10)) {
        prompt = '[E] Спрятаться в шкаф';
        if (act && p.hideCooldown <= 0) {
          DG.Input.consumeInteract();
          p.hidingIn = w; w.occupied = true; p.hideTime = 0;
          DG.Audio.play('hide');
          return;
        }
      }
    }
    // Levers
    for (const l of lv.levers) {
      if (near(l, 12)) {
        prompt = `[E] Рычаг ${l.label} (${l.on ? 'ВКЛ' : 'ВЫКЛ'})`;
        if (act) {
          l.on = !l.on;
          DG.Audio.play('lever');
          DG.Game.toast(`Рычаг ${l.label}: ${l.on ? 'ВКЛ' : 'ВЫКЛ'}`, 1.4);
          return;
        }
      }
    }
    // Chests
    for (const ch of lv.chests) {
      if (!ch.opened && near(ch, 12)) {
        prompt = '[E] Открыть сундук';
        if (act) {
          ch.opened = true;
          DG.Audio.play('chest');
          if (ch.loot === 'key') {
            lv.keysCollected += 1;
            DG.Audio.play('key');
            DG.Game.toast(`В сундуке найден ключ! (${lv.keysCollected}/${lv.keysRequired})`, 2.4);
          }
          return;
        }
      }
    }
    // Doors (Real vs Dupe!)
    for (const d of lv.doors) {
      if (near(d, 10)) {
        prompt = `[E] Открыть ДВЕРЬ ${d.code}`;
        if (act) {
          if (d.dupe) {
            d.dupeTriggered = true;
            DG.Audio.play('dupe');
            DG.Game.toast(`ОБМАНКА (DUPE)! После ${lv.def.roomCode} идёт ДВЕРЬ ${lv.def.nextCode}!`, 3.2);
            DG.Player.damage(lv, 30, `Вы открыли ложную дверь ${d.code} (Dupe)!`);
          } else if (lv.keysCollected < lv.keysRequired) {
            DG.Audio.play('lever');
            DG.Game.toast(`Дверь ${d.code} заперта! Нужны ключи: ${lv.keysCollected}/${lv.keysRequired}`, 2.3);
          } else {
            d.opened = true;
            DG.Audio.play('door');
            DG.Game.nextLevel();
          }
          return;
        }
      }
    }
    // Signposts / Clue boards
    for (const pr of lv.props) {
      if (!pr.note) continue;
      const box = { x: pr.col * 32, y: (pr.row - 2) * 32, w: 64, h: 64 };
      if (near(box, 10)) {
        prompt = '[E] Прочитать подсказку';
        if (act) DG.Game.toast(pr.note, 4.5);
      }
    }
    DG.Game.setPrompt(prompt);
  }
};

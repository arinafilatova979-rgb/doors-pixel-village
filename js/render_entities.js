window.DG = window.DG || {};

DG.RenderEntities = {
  draw(ctx, lv, cam) {
    const A = DG.Assets;
    ctx.save();
    ctx.translate(-Math.round(cam.x), -Math.round(cam.y));

    // 1. Floating Keys
    for (const k of lv.keys) {
      if (k.taken) continue;
      const by = Math.sin(k.bob) * 4;
      ctx.fillStyle = k.gold ? 'rgba(255, 215, 80, 0.25)' : 'rgba(180, 210, 255, 0.22)';
      ctx.beginPath();
      ctx.arc(k.x + 12, k.y + 12 + by, 16, 0, Math.PI * 2);
      ctx.fill();
      A.drawSprite(ctx, 'doors_keys', k.gold ? 0 : 1, k.x, k.y + by, 24, 24);
    }

    // 2. All 5 Custom Photo-Based Enemies + visual cues
    for (const e of lv.enemies) this.drawCustomEnemy(ctx, e);

    // 3. Player
    const p = lv.player;
    if (!p.hidingIn && !p.dead) {
      const blink = p.invuln > 0 && Math.floor(p.invuln * 16) % 2 === 0;
      if (!blink) {
        let frame = 0;
        if (p.crouch) frame = 4;
        else if (!p.onGround) frame = 3;
        else if (Math.abs(p.vx) > 10) frame = (Math.floor(p.anim) % 2) + 1;
        const drawY = p.crouch ? p.y - 18 : p.y - 6;
        A.drawSprite(ctx, 'player', frame, p.x - 5, drawY, 32, 48, p.dir < 0);
      }
    }

    // 4. DOORS Entities (Rush, Seek, Screech)
    if (lv.rush) {
      const r = lv.rush;
      A.drawSprite(ctx, 'doors_rush', Math.floor(r.anim) % 2, r.x, r.y, 58, 58);
    }
    if (lv.seek) {
      const sk = lv.seek;
      A.drawSprite(ctx, 'doors_seek', Math.floor(sk.anim) % 2, sk.x - 2, sk.y - 2, 34, 50, sk.dir < 0);
    }
    if (lv.screech) {
      const s = lv.screech;
      A.drawSprite(ctx, 'doors_screech', Math.floor(s.anim) % 2, s.x, s.y, 34, 34);
      ctx.fillStyle = '#8ef0ff';
      ctx.font = 'bold 12px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('ПСССТ!', s.x + 17, s.y - 6);
    }

    // 5. Particles
    for (const pt of lv.particles) {
      ctx.globalAlpha = Math.max(0, pt.life * 2);
      ctx.fillStyle = pt.color;
      ctx.fillRect(pt.x, pt.y, pt.size, pt.size);
    }
    ctx.globalAlpha = 1;
    ctx.restore();

    // 6. DOORS Dynamic Darkness + Flashlight + Flickering Torchlight
    this.drawLighting(ctx, lv, cam);
  },

  drawCustomEnemy(ctx, e) {
    const A = DG.Assets;
    const frame = Math.floor(e.anim) % 2;

    if (e.type === 'bone_watcher') {
      // Cyclops yellow/red scan beam
      ctx.fillStyle = e.alert > 0 ? 'rgba(255, 65, 85, 0.28)' : 'rgba(255, 225, 110, 0.14)';
      ctx.beginPath();
      const ex = e.x + e.w / 2;
      const ey = e.y + 14;
      ctx.moveTo(ex, ey);
      ctx.lineTo(ex + e.dir * e.beamRange, ey - 24);
      ctx.lineTo(ex + e.dir * e.beamRange, ey + 28);
      ctx.closePath();
      ctx.fill();
      A.drawSprite(ctx, 'bone_watcher', frame, e.x - 7, e.y - 6, 48, 64, e.dir < 0);
    } else if (e.type === 'ink_reaper') {
      if (e.alert > 0) {
        ctx.strokeStyle = 'rgba(130, 210, 255, 0.6)';
        ctx.beginPath();
        ctx.arc(e.x + e.w / 2, e.y + 16, 18 + (e.anim * 8) % 16, 0, Math.PI * 2);
        ctx.stroke();
      }
      A.drawSprite(ctx, 'ink_reaper', frame, e.x - 7, e.y - 6, 48, 64, e.dir < 0);
    } else if (e.type === 'spike_eye') {
      if (e.eyeOpen) {
        ctx.fillStyle = 'rgba(210, 45, 130, 0.16)';
        ctx.beginPath();
        ctx.arc(e.x + 20, e.y + 20, 44 + Math.sin(e.timer * 8) * 5, 0, Math.PI * 2);
        ctx.fill();
      }
      A.drawSprite(ctx, 'spike_eye', e.eyeOpen ? 0 : 1, e.x - 4, e.y - 4, 48, 48);
    } else if (e.type === 'star_stalker') {
      A.drawSprite(ctx, 'star_stalker', e.frozen ? 0 : frame, e.x - 5, e.y - 8, 40, 72, e.dir < 0);
      if (e.frozen) {
        ctx.fillStyle = 'rgba(180, 240, 255, 0.85)';
        ctx.font = 'bold 10px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('❄ ЗАМОРОЖЕН', e.x + e.w / 2, e.y - 12);
      }
    } else if (e.type === 'winged_eye') {
      ctx.fillStyle = e.alert > 0 ? 'rgba(255, 70, 70, 0.25)' : 'rgba(255, 210, 85, 0.14)';
      ctx.beginPath();
      ctx.moveTo(e.x + e.w / 2, e.y + 16);
      ctx.lineTo(e.x + e.w / 2 - 58, e.y + 235);
      ctx.lineTo(e.x + e.w / 2 + 58, e.y + 235);
      ctx.closePath();
      ctx.fill();
      A.drawSprite(ctx, 'winged_eye', frame, e.x - 4, e.y - 2, 56, 32, e.dir < 0);
    }
  },

  drawLighting(ctx, lv, cam) {
    const p = lv.player;
    const flick = lv.flickerTimer > 0 && Math.sin(lv.time * 42) > 0;
    const dark = Math.min(0.86, lv.def.darkness + (flick ? 0.24 : 0));

    // Offscreen light mask cached on RenderEntities
    if (!this.mask) {
      this.mask = document.createElement('canvas');
      this.mask.width = DG.CFG.W;
      this.mask.height = DG.CFG.H;
      this.mctx = this.mask.getContext('2d');
    }
    const mc = this.mctx;
    mc.globalCompositeOperation = 'source-over';
    mc.clearRect(0, 0, DG.CFG.W, DG.CFG.H);
    mc.fillStyle = `rgba(6, 4, 12, ${dark})`;
    mc.fillRect(0, 0, DG.CFG.W, DG.CFG.H);

    mc.globalCompositeOperation = 'destination-out';
    const cutLight = (sx, sy, r) => {
      const g = mc.createRadialGradient(sx, sy, r * 0.12, sx, sy, r);
      g.addColorStop(0, 'rgba(0,0,0,1)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      mc.fillStyle = g;
      mc.beginPath();
      mc.arc(sx, sy, r, 0, Math.PI * 2);
      mc.fill();
    };

    // Torch glows
    if (!flick) {
      for (const t of lv.torches) {
        cutLight(t.x - cam.x + 4, t.y - cam.y, 115 + Math.sin(lv.time * 9 + t.x) * 6);
      }
    }

    // Player ambient & directional flashlight cone
    const px = p.x + p.w / 2 - cam.x;
    const py = p.y + p.h * 0.45 - cam.y;
    cutLight(px, py, p.lightOn ? 110 : 62);
    if (p.lightOn && !p.hidingIn) {
      const bx = px + p.dir * DG.CFG.FLASH_RANGE;
      const g = mc.createLinearGradient(px, py, bx, py);
      g.addColorStop(0, 'rgba(0,0,0,0.95)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      mc.fillStyle = g;
      mc.beginPath();
      mc.moveTo(px, py - 8);
      mc.lineTo(bx, py - 68);
      mc.lineTo(bx, py + 68);
      mc.lineTo(px, py + 8);
      mc.closePath();
      mc.fill();
    }
    ctx.drawImage(this.mask, 0, 0);
  }
};

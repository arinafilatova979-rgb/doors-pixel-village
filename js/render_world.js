window.DG = window.DG || {};

DG.RenderWorld = {
  draw(ctx, lv, cam) {
    const T = DG.CFG.TILE;
    const A = DG.Assets;

    // 1. Atmospheric gothic night sky & distant silhouette pillars
    const grad = ctx.createLinearGradient(0, 0, 0, DG.CFG.H);
    grad.addColorStop(0, '#120e1c');
    grad.addColorStop(0.55, '#1d1629');
    grad.addColorStop(1, '#120f17');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, DG.CFG.W, DG.CFG.H);

    // Subtle parallax hotel-village arches & moon
    ctx.fillStyle = 'rgba(235, 224, 195, 0.12)';
    ctx.beginPath();
    ctx.arc(DG.CFG.W - 140 - cam.x * 0.08, 86, 36, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(255, 210, 140, 0.03)';
    for (let i = 0; i < 14; i++) {
      const bx = i * 160 - (cam.x * 0.25 % 160);
      ctx.fillRect(bx, 60, 26, DG.CFG.H);
    }

    ctx.save();
    ctx.translate(-Math.round(cam.x), -Math.round(cam.y));

    // 2. Background Village Props
    for (const pr of lv.props) {
      const def = DG.PROPS[pr.type];
      if (!def) continue;
      const x = pr.col * T;
      const y = pr.row * T - def.h;
      A.drawProp(ctx, pr.type, x, y);
    }

    // 3. Tiles (auto-tiled TX Tileset Ground.png + one-way platforms + ladders)
    const cStart = Math.max(0, Math.floor(cam.x / T) - 1);
    const cEnd = Math.min(lv.cols - 1, Math.ceil((cam.x + DG.CFG.W) / T) + 1);
    for (let r = 0; r < lv.rows; r++) {
      for (let c = cStart; c <= cEnd; c++) {
        const ch = lv.tiles[r][c];
        const x = c * T;
        const y = r * T;
        if (ch === '#') {
          const up = DG.LevelLoader.isSolid(lv, c, r - 1);
          const dn = DG.LevelLoader.isSolid(lv, c, r + 1);
          const lt = DG.LevelLoader.isSolid(lv, c - 1, r);
          const rt = DG.LevelLoader.isSolid(lv, c + 1, r);
          const tx = !lt ? 0 : (!rt ? 2 : 1);
          const ty = !up ? 0 : (!dn ? 2 : 1);
          A.drawTile(ctx, tx, ty, x, y, T);
        } else if (ch === '=') {
          const lt = DG.LevelLoader.isPlatform(lv, c - 1, r);
          const rt = DG.LevelLoader.isPlatform(lv, c + 1, r);
          const tx = !lt ? 0 : (!rt ? 2 : 1);
          A.drawTile(ctx, tx, 12, x, y, T);
        } else if (ch === 'H') {
          A.drawProp(ctx, 'ladder', x, y, 32, 32);
        }
      }
    }

    // 4. Wall Torches + Animated Flame (TX FX Torch Flame.png)
    const flickering = lv.flickerTimer > 0 && Math.sin(lv.time * 42) > 0;
    for (const t of lv.torches) {
      A.drawProp(ctx, 'torchWall', t.x, t.y, 10, 26);
      if (!flickering) {
        A.drawTorchFlame(ctx, Math.floor(lv.time * 16), t.x - 9, t.y - 18, 28);
      }
    }

    // 5. Wardrobes (DOORS closets)
    for (const w of lv.wardrobes) this.drawWardrobe(ctx, w);

    // 6. Numbered DOORS Hotel Doors
    for (const d of lv.doors) this.drawDoor(ctx, d, lv);

    // 7. Pressure Plates, Levers, Iron Gates, Spikes, Chests, Crates
    for (const pl of lv.plates) {
      ctx.fillStyle = pl.pressed ? '#5ad17a' : '#8a7e72';
      ctx.fillRect(pl.x, pl.y + (pl.pressed ? 4 : 0), pl.w, pl.pressed ? 4 : 8);
      ctx.strokeStyle = '#1b1721';
      ctx.strokeRect(pl.x, pl.y + (pl.pressed ? 4 : 0), pl.w, pl.pressed ? 4 : 8);
    }

    for (const l of lv.levers) {
      ctx.fillStyle = '#3b3347';
      ctx.fillRect(l.x + 2, l.y + 20, 20, 8);
      ctx.strokeStyle = l.on ? '#ffd257' : '#a89eb8';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(l.x + 12, l.y + 22);
      ctx.lineTo(l.x + (l.on ? 22 : 2), l.y + 4);
      ctx.stroke();
      ctx.lineWidth = 1;
      ctx.fillStyle = '#f6e7c1';
      ctx.font = 'bold 11px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(l.label, l.x + 12, l.y - 4);
    }

    for (const g of lv.gates) {
      if (g.open) {
        ctx.fillStyle = 'rgba(130, 220, 150, 0.25)';
        ctx.fillRect(g.x, g.y, g.w, 8);
      } else {
        ctx.fillStyle = '#3c384a';
        ctx.fillRect(g.x, g.y, g.w, g.h);
        ctx.fillStyle = '#8b83a1';
        for (let bx = g.x + 3; bx < g.x + g.w; bx += 6) ctx.fillRect(bx, g.y, 2, g.h);
        ctx.strokeStyle = '#14111a';
        ctx.strokeRect(g.x, g.y, g.w, g.h);
      }
    }

    for (const s of lv.spikes) {
      if (s.active) {
        for (let sx = s.x; sx < s.x + s.w; sx += 32) {
          A.drawProp(ctx, 'spikes', sx, s.y, 32, 12);
        }
      } else {
        ctx.fillStyle = '#2d2838';
        ctx.fillRect(s.x, s.y + 9, s.w, 3);
      }
    }

    for (const ch of lv.chests) {
      A.drawChest(ctx, ch.style, Math.floor(ch.anim), ch.x, ch.y, 44);
    }

    for (const c of lv.crates) {
      A.drawProp(ctx, 'crateSmall', c.x, c.y, c.w, c.h);
    }

    ctx.restore();
  },

  drawWardrobe(ctx, w) {
    ctx.fillStyle = w.occupied ? '#4a3122' : '#3a261a';
    ctx.fillRect(w.x, w.y, w.w, w.h);
    ctx.strokeStyle = '#1b110b';
    ctx.lineWidth = 2;
    ctx.strokeRect(w.x, w.y, w.w, w.h);
    // Double closet slats & handles
    ctx.fillStyle = '#251710';
    ctx.fillRect(w.x + w.w / 2 - 1, w.y + 4, 2, w.h - 8);
    ctx.fillStyle = '#cfa04c';
    ctx.fillRect(w.x + w.w / 2 - 5, w.y + 28, 3, 5);
    ctx.fillRect(w.x + w.w / 2 + 2, w.y + 28, 3, 5);
    if (w.occupied) {
      ctx.fillStyle = '#fff099';
      ctx.fillRect(w.x + w.w / 2 - 4, w.y + 15, 2, 2);
      ctx.fillRect(w.x + w.w / 2 + 2, w.y + 15, 2, 2);
    }
    ctx.lineWidth = 1;
  },

  drawDoor(ctx, d, lv) {
    ctx.fillStyle = d.dupeTriggered ? '#3d1018' : (d.finale ? '#4a2f18' : '#3d281c');
    ctx.fillRect(d.x, d.y, d.w, d.h);
    ctx.strokeStyle = d.finale ? '#f5cf6e' : '#7a5a3a';
    ctx.lineWidth = 2;
    ctx.strokeRect(d.x, d.y, d.w, d.h);
    // Brass DOORS number plaque
    ctx.fillStyle = d.dupeTriggered ? '#b82538' : '#d8ae5e';
    ctx.fillRect(d.x + 6, d.y + 8, d.w - 12, 15);
    ctx.fillStyle = '#191007';
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(d.code, d.x + d.w / 2, d.y + 19);
    // Knob & padlock indicator
    ctx.fillStyle = '#f2c86b';
    ctx.beginPath();
    ctx.arc(d.x + d.w - 9, d.y + 38, 3, 0, Math.PI * 2);
    ctx.fill();
    if (!d.dupe && lv.keysCollected < lv.keysRequired) {
      ctx.fillStyle = '#ff6b6b';
      ctx.fillText('🔒', d.x + d.w / 2, d.y - 6);
    }
    ctx.lineWidth = 1;
  }
};

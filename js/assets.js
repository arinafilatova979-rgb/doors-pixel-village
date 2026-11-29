window.DG = window.DG || {};

DG.Assets = {
  imgs: {},
  loaded: false,

  loadAll(onDone) {
    const entries = Object.entries(DG.IMG_PATHS);
    let left = entries.length;
    for (const [key, src] of entries) {
      const img = new Image();
      img.onload = img.onerror = () => {
        left -= 1;
        if (left <= 0) {
          this.loaded = true;
          onDone();
        }
      };
      img.src = src;
      this.imgs[key] = img;
    }
  },

  drawProp(ctx, name, x, y, w, h, flipX) {
    const img = this.imgs.props;
    const p = DG.PROPS[name];
    if (!img || !p) return;
    const dw = w || p.w;
    const dh = h || p.h;
    ctx.save();
    if (flipX) {
      ctx.translate(x + dw, y);
      ctx.scale(-1, 1);
      ctx.drawImage(img, p.x, p.y, p.w, p.h, 0, 0, dw, dh);
    } else {
      ctx.drawImage(img, p.x, p.y, p.w, p.h, x, y, dw, dh);
    }
    ctx.restore();
  },

  drawSprite(ctx, key, frame, x, y, dw, dh, flipX) {
    const img = this.imgs[key];
    const meta = DG.SPRITES[key];
    if (!img || !meta) return;
    const f = Math.max(0, Math.min(meta.frames - 1, frame | 0));
    const sx = f * meta.fw;
    const w = dw || meta.fw;
    const h = dh || meta.fh;
    ctx.save();
    if (flipX) {
      ctx.translate(x + w, y);
      ctx.scale(-1, 1);
      ctx.drawImage(img, sx, 0, meta.fw, meta.fh, 0, 0, w, h);
    } else {
      ctx.drawImage(img, sx, 0, meta.fw, meta.fh, x, y, w, h);
    }
    ctx.restore();
  },

  drawTile(ctx, tx, ty, dx, dy, size) {
    const img = this.imgs.tiles;
    if (!img) return;
    const s = size || 32;
    ctx.drawImage(img, tx * 32, ty * 32, 32, 32, dx, dy, s, s);
  },

  drawChest(ctx, styleRow, frameIdx, x, y, size) {
    const img = this.imgs.chest;
    if (!img) return;
    const f = Math.max(0, Math.min(6, frameIdx | 0));
    // TX Chest Animation.png is 512x512, 7 frames across (cell ~64x64 offset ~24,24)
    const sx = 24 + f * 64;
    const sy = 24 + styleRow * 64;
    const s = size || 44;
    ctx.drawImage(img, sx, sy, 56, 56, x, y, s, s);
  },

  drawTorchFlame(ctx, frameIdx, x, y, size) {
    const img = this.imgs.torchFlame;
    if (!img) return;
    // 128x128 sheet, 6x6 grid (~21x21) -> tint warm orange via additive blend
    const f = frameIdx % 24;
    const col = f % 6;
    const row = Math.floor(f / 6);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.drawImage(img, col * 21, row * 21, 21, 21, x, y, size, size);
    ctx.restore();
  }
};

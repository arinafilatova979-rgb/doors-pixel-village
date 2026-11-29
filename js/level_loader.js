window.DG = window.DG || {};

DG.LevelLoader = {
  build(index) {
    const def = DG.LEVELS[index];
    const T = DG.CFG.TILE;
    const rows = def.grid.length;
    const cols = def.grid[0].length;
    const tiles = def.grid.map((r) => r.split(''));

    const state = {
      index,
      def,
      rows,
      cols,
      width: cols * T,
      height: rows * T,
      tiles,
      time: 0,
      keysCollected: 0,
      keysRequired: def.keysRequired,
      flickerTimer: 0,
      nextRush: def.rushInterval ? def.rushInterval * 0.65 : 999,
      rush: null,
      screech: null,
      screechCooldown: 8,
      seek: null,
      seekTriggered: false,
      particles: [],
      props: def.props.map((p) => Object.assign({}, p)),
      torches: def.torches.map((t) => ({ x: t.col * T + 12, y: t.row * T + 4 })),
      wardrobes: def.wardrobes.map((w) => ({
        x: w.col * T, y: (w.row - 2) * T + 4, w: 38, h: 60, occupied: false
      })),
      crates: def.crates.map((c) => ({
        x: c.col * T, y: c.row * T - 2, w: 34, h: 34, vx: 0, vy: 0
      })),
      plates: def.plates.map((p) => ({
        id: p.id, x: p.col * T, y: p.row * T - 8, w: 36, h: 8, pressed: false
      })),
      levers: def.levers.map((l) => ({
        id: l.id, x: l.col * T + 4, y: l.row * T - 28, w: 24, h: 28, label: l.label, on: !!l.on
      })),
      gates: def.gates.map((g) => ({
        id: g.id, x: g.col * T + 6, y: g.row * T, w: 20, h: g.heightTiles * T,
        reqPlates: g.reqPlates || [], reqLevers: g.reqLevers || [],
        invert: !!g.invert, open: false
      })),
      spikes: def.spikes.map((s) => ({
        id: s.id, x: s.col * T, y: s.row * T - 12, w: s.widthTiles * T, h: 12,
        disableByPlate: s.disableByPlate || null,
        disableByLever: s.disableByLever || null,
        codeLevers: s.codeLevers || null,
        active: true
      })),
      chests: def.chests.map((c) => ({
        x: c.col * T - 4, y: c.row * T - 38, w: 42, h: 38,
        style: c.style || 0, loot: c.loot, opened: false, anim: 0
      })),
      keys: def.keys.map((k) => ({
        x: k.col * T + 4, y: k.row * T - 22, w: 24, h: 24,
        gold: !!k.gold, taken: false, bob: Math.random() * 6
      })),
      doors: def.doors.map((d) => ({
        x: d.col * T - 4, y: d.row * T - 64, w: 42, h: 64,
        code: d.code, dupe: !!d.dupe, finale: !!d.finale,
        opened: false, dupeTriggered: false
      })),
      enemies: def.enemies.map((e) => this.makeEnemy(e, T)),
      player: DG.Player.create(def.spawn.col * T, (def.spawn.row - 1) * T + 16)
    };
    return state;
  },

  makeEnemy(e, T) {
    const base = {
      type: e.type,
      x: e.col * T,
      y: e.row * T,
      vx: 0,
      vy: 0,
      dir: 1,
      minX: (e.minCol || e.col - 3) * T,
      maxX: (e.maxCol || e.col + 3) * T,
      timer: Math.random() * 2,
      anim: 0,
      alert: 0,
      frozen: false
    };
    if (e.type === 'bone_watcher') {
      base.w = 34; base.h = 56; base.y = e.row * T - base.h; base.speed = 62;
    } else if (e.type === 'ink_reaper') {
      base.w = 34; base.h = 56; base.y = e.row * T - base.h; base.speed = 55;
    } else if (e.type === 'spike_eye') {
      base.w = 40; base.h = 40; base.y = e.row * T - 20; base.baseY = base.y; base.eyeOpen = true;
    } else if (e.type === 'star_stalker') {
      base.w = 30; base.h = 64; base.y = e.row * T - base.h; base.speed = 92;
    } else if (e.type === 'winged_eye') {
      base.w = 48; base.h = 28; base.y = e.row * T; base.baseY = base.y; base.speed = 86;
    }
    return base;
  },

  isSolid(lv, col, row) {
    if (row < 0 || row >= lv.rows || col < 0 || col >= lv.cols) return true;
    return lv.tiles[row][col] === '#';
  },

  isPlatform(lv, col, row) {
    if (row < 0 || row >= lv.rows || col < 0 || col >= lv.cols) return false;
    const t = lv.tiles[row][col];
    return t === '=' || (t === 'H' && !this.isLadder(lv, col, row - 1));
  },

  isLadder(lv, col, row) {
    if (row < 0 || row >= lv.rows || col < 0 || col >= lv.cols) return false;
    return lv.tiles[row][col] === 'H';
  }
};

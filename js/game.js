window.DG = window.DG || {};

DG.Game = {
  canvas: null,
  ctx: null,
  lv: null,
  levelIdx: 0,
  running: false,
  paused: false,
  cam: { x: 0, y: 0, shake: 0 },
  toastTimer: 0,
  lastTs: 0,

  init() {
    this.canvas = document.getElementById('game-canvas');
    this.ctx = this.canvas.getContext('2d');
    this.ctx.imageSmoothingEnabled = false;
    DG.Input.init();
    this.bindUI();
    this.buildBestiary();
    DG.Assets.loadAll(() => {
      this.loadLevel(0, false);
      requestAnimationFrame((ts) => this.loop(ts));
    });
  },

  bindUI() {
    const byId = (id) => document.getElementById(id);
    const unfocus = () => { if (document.activeElement) document.activeElement.blur(); };
    byId('btn-play').onclick = () => {
      DG.Audio.resume(); unfocus();
      byId('overlay-title').classList.add('hidden');
      this.running = true;
      this.loadLevel(0, true);
    };
    byId('btn-guide').onclick = () => { unfocus(); this.toggleGuide(true); };
    byId('btn-close-guide').onclick = () => { unfocus(); this.toggleGuide(false); };
    byId('btn-restart').onclick = () => { unfocus(); if (this.running) this.loadLevel(this.levelIdx, true); };
    byId('btn-retry').onclick = () => {
      unfocus();
      byId('overlay-end').classList.add('hidden');
      this.running = true;
      this.loadLevel(this.levelIdx, true);
    };
    byId('btn-menu').onclick = () => {
      unfocus();
      byId('overlay-end').classList.add('hidden');
      byId('overlay-title').classList.remove('hidden');
      this.running = false;
    };
    byId('btn-mute').onclick = () => {
      unfocus();
      DG.Audio.muted = !DG.Audio.muted;
      byId('btn-mute').textContent = DG.Audio.muted ? '🔇' : '🔊';
    };
  },

  buildBestiary() {
    const box = document.getElementById('bestiary-list');
    box.innerHTML = DG.BESTIARY.map((b) => `
      <div class="bestiary-item">
        <img src="${DG.IMG_PATHS[b.key]}" alt="${b.name}" />
        <div><h4>${b.name}</h4><p>${b.tip}</p></div>
      </div>
    `).join('');
  },

  toggleGuide(force) {
    const el = document.getElementById('overlay-guide');
    const show = typeof force === 'boolean' ? force : el.classList.contains('hidden');
    el.classList.toggle('hidden', !show);
    this.paused = show;
  },

  loadLevel(idx, showToast) {
    this.levelIdx = idx;
    this.lv = DG.LevelLoader.build(idx);
    if (DG.Touch) DG.Touch.resetAll();
    this.cam.x = 0;
    this.cam.y = 0;
    this.syncHUD();
    if (showToast && this.lv.def.introToast) {
      this.toast(this.lv.def.introToast, 4.4);
    }
  },

  nextLevel() {
    if (this.levelIdx + 1 < DG.LEVELS.length) {
      this.loadLevel(this.levelIdx + 1, true);
    } else {
      DG.Audio.play('win');
      this.running = false;
      document.getElementById('end-title').textContent = '🏆 ВЫ СБЕЖАЛИ ЧЕРЕЗ ДВЕРЬ 005!';
      document.getElementById('end-reason').textContent =
        'Вы разгадали все логические ловушки и перехитрили всех монстров DOORS и нарисованных сущностей!';
      document.getElementById('btn-retry').textContent = 'СЫГРАТЬ СНОВА';
      this.levelIdx = 0;
      document.getElementById('overlay-end').classList.remove('hidden');
    }
  },

  onPlayerDeath(reason) {
    this.running = false;
    document.getElementById('end-title').textContent = '💀 ВЫ ПОГИБЛИ';
    document.getElementById('end-reason').textContent = reason;
    document.getElementById('btn-retry').textContent = `ПОВТОРИТЬ ДВЕРЬ ${this.lv.def.roomCode}`;
    document.getElementById('overlay-end').classList.remove('hidden');
  },

  toast(msg, sec) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.remove('hidden');
    this.toastTimer = sec || 2.5;
  },

  setPrompt(text) {
    const el = document.getElementById('prompt-badge');
    if (text) { el.textContent = text; el.classList.remove('hidden'); }
    else el.classList.add('hidden');
  },

  shake(amount) {
    this.cam.shake = Math.max(this.cam.shake, amount);
  },

  syncHUD() {
    if (!this.lv) return;
    const p = this.lv.player;
    document.getElementById('hud-room').textContent = this.lv.def.roomCode;
    document.getElementById('hud-hp-bar').style.width = `${(p.hp / p.maxHp) * 100}%`;
    document.getElementById('hud-hp-txt').textContent = `${Math.ceil(p.hp)} HP`;
    document.getElementById('hud-keys').textContent = `${this.lv.keysCollected}/${this.lv.keysRequired}`;
    document.getElementById('hud-light').textContent = p.lightOn ? 'ВКЛ' : 'ВЫКЛ';
  },

  loop(ts) {
    const dt = Math.min(0.05, (ts - (this.lastTs || ts)) / 1000);
    this.lastTs = ts;

    if (DG.Input.justGuide() && this.running) this.toggleGuide();
    if (DG.Input.justRestart() && this.running && !this.paused) this.loadLevel(this.levelIdx, true);

    if (this.lv && this.running && !this.paused) {
      DG.Input.tick(dt);
      this.lv.time += dt;
      DG.Player.update(this.lv, dt);
      DG.Traps.update(this.lv, dt);
      DG.CustomEnemies.update(this.lv, dt);
      DG.DoorsEnemies.update(this.lv, dt);
      this.updateParticles(dt);
      this.updateCamera(dt);
      this.syncHUD();
      if (this.toastTimer > 0) {
        this.toastTimer -= dt;
        if (this.toastTimer <= 0) document.getElementById('toast').classList.add('hidden');
      }
    }

    if (this.lv) {
      DG.RenderWorld.draw(this.ctx, this.lv, this.cam);
      DG.RenderEntities.draw(this.ctx, this.lv, this.cam);
    }

    DG.Input.endFrame();
    requestAnimationFrame((t) => this.loop(t));
  },

  updateParticles(dt) {
    for (let i = this.lv.particles.length - 1; i >= 0; i--) {
      const pt = this.lv.particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.life -= dt;
      if (pt.life <= 0) this.lv.particles.splice(i, 1);
    }
  },

  updateCamera(dt) {
    const p = this.lv.player;
    const tx = Math.max(0, Math.min(this.lv.width - DG.CFG.W, p.x - DG.CFG.W * 0.42));
    const ty = Math.max(0, Math.min(this.lv.height - DG.CFG.H, p.y - DG.CFG.H * 0.55));
    this.cam.x += (tx - this.cam.x) * Math.min(1, dt * 8);
    this.cam.y += (ty - this.cam.y) * Math.min(1, dt * 8);
    if (this.cam.shake > 0) {
      this.cam.x += (Math.random() - 0.5) * this.cam.shake;
      this.cam.y += (Math.random() - 0.5) * this.cam.shake;
      this.cam.shake = Math.max(0, this.cam.shake - dt * 22);
    }
  }
};

window.addEventListener('DOMContentLoaded', () => DG.Game.init());

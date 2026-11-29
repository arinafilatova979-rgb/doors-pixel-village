window.DG = window.DG || {};

DG.Input = {
  down: {},
  pressed: {},
  jumpBuffer: 0,

  init() {
    window.addEventListener('keydown', (e) => {
      const code = e.code;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(code)) {
        e.preventDefault();
      }
      if (!this.down[code]) {
        this.pressed[code] = true;
        if (code === 'Space' || code === 'KeyW' || code === 'ArrowUp') {
          this.jumpBuffer = DG.CFG.JUMP_BUF;
        }
      }
      this.down[code] = true;
      DG.Audio.resume();
    });
    window.addEventListener('keyup', (e) => {
      this.down[e.code] = false;
    });
    window.addEventListener('blur', () => {
      this.down = {};
      this.pressed = {};
    });
  },

  tick(dt) {
    if (this.jumpBuffer > 0) this.jumpBuffer = Math.max(0, this.jumpBuffer - dt);
  },

  endFrame() {
    this.pressed = {};
  },

  left() { return !!(this.down.KeyA || this.down.ArrowLeft); },
  right() { return !!(this.down.KeyD || this.down.ArrowRight); },
  up() { return !!(this.down.KeyW || this.down.ArrowUp); },
  downKey() { return !!(this.down.KeyS || this.down.ArrowDown); },
  justInteract() { return !!(this.pressed.KeyE || this.pressed.Enter); },
  consumeInteract() {
    if (this.pressed.KeyE || this.pressed.Enter) {
      this.pressed.KeyE = false;
      this.pressed.Enter = false;
      return true;
    }
    return false;
  },
  justFlash() { return !!this.pressed.KeyF; },
  justRestart() { return !!this.pressed.KeyR; },
  justGuide() { return !!this.pressed.KeyH || !!this.pressed.Escape; },

  consumeJump() {
    if (this.jumpBuffer > 0) {
      this.jumpBuffer = 0;
      return true;
    }
    return false;
  }
};

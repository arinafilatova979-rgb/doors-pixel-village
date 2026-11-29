window.DG = window.DG || {};

DG.Touch = {
  crouchToggled: false,

  init() {
    const inp = DG.Input;
    const isTouchDevice = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
    if (isTouchDevice) document.body.classList.add('touch-on');

    const toggleBtn = document.getElementById('btn-touch');
    if (toggleBtn) {
      toggleBtn.onclick = () => {
        if (document.activeElement) document.activeElement.blur();
        const isVis = getComputedStyle(document.getElementById('touch-controls')).display !== 'none';
        document.body.classList.toggle('touch-on', !isVis);
        document.body.classList.toggle('touch-off', isVis);
      };
    }

    // Allow tapping the on-screen prompt badge directly to interact (E)
    const badge = document.getElementById('prompt-badge');
    if (badge) {
      badge.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        DG.Audio.resume();
        inp.pressed.KeyE = true;
      });
    }

    // Bind hold buttons (left, right, up/ladder)
    this.bindHold('tb-left', 'KeyA');
    this.bindHold('tb-right', 'KeyD');
    this.bindHold('tb-up', 'KeyW');

    // Bind tap/jump/action buttons
    this.bindTap('tb-jump', 'Space', true);
    this.bindTap('tb-act', 'KeyE', false);
    this.bindTap('tb-flash', 'KeyF', false);

    // Crouch button toggles sneaky crouch so one thumb can sneak + walk smoothly
    const crouchBtn = document.getElementById('tb-crouch');
    if (crouchBtn) {
      crouchBtn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        DG.Audio.resume();
        this.crouchToggled = !this.crouchToggled;
        inp.down.KeyS = this.crouchToggled;
        crouchBtn.classList.toggle('active', this.crouchToggled);
      });
    }

    // Clear touch states when page loses focus
    window.addEventListener('blur', () => this.resetAll());
  },

  bindHold(id, code) {
    const el = document.getElementById(id);
    if (!el) return;
    const inp = DG.Input;

    const start = (e) => {
      e.preventDefault();
      DG.Audio.resume();
      if (el.setPointerCapture) {
        try { el.setPointerCapture(e.pointerId); } catch (_) {}
      }
      if (!inp.down[code]) inp.pressed[code] = true;
      inp.down[code] = true;
      el.classList.add('active');
    };

    const end = (e) => {
      e.preventDefault();
      inp.down[code] = false;
      el.classList.remove('active');
    };

    el.addEventListener('pointerdown', start);
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
    el.addEventListener('lostpointercapture', end);
  },

  bindTap(id, code, isJump) {
    const el = document.getElementById(id);
    if (!el) return;
    const inp = DG.Input;

    el.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      DG.Audio.resume();
      // Auto-uncrouch when tapping jump on mobile
      if (isJump && this.crouchToggled) {
        this.crouchToggled = false;
        inp.down.KeyS = false;
        const cb = document.getElementById('tb-crouch');
        if (cb) cb.classList.remove('active');
      }
      inp.pressed[code] = true;
      inp.down[code] = true;
      if (isJump) inp.jumpBuffer = DG.CFG.JUMP_BUF;
      el.classList.add('active');
    });

    const end = (e) => {
      e.preventDefault();
      inp.down[code] = false;
      el.classList.remove('active');
    };

    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
  },

  resetAll() {
    this.crouchToggled = false;
    DG.Input.down = {};
    DG.Input.pressed = {};
    document.querySelectorAll('.tbtn.active').forEach((b) => b.classList.remove('active'));
  }
};

window.addEventListener('DOMContentLoaded', () => DG.Touch.init());

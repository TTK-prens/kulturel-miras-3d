// Girdi (kontroller):
//  - Bilgisayar: W A S D veya ok tuşları ile yürü, Shift ile koş, fare ile etrafa bak.
//  - Telefon/tablet: sol alttaki yön çubuğu ile yürü, Koş düğmesiyle koş, ekranın geri kalanını kaydırarak bak.
//  - VR gözlüğü: sol kol çubuğu ile yürü, sağ kol çubuğu ile dön.

export const dokunmatikMi = () =>
  window.matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;

const JOY_R = 56;   // yön çubuğu düğmesinin gidebildiği en uzak mesafe (px)

export class Girdi {
  constructor(tuval) {
    this.tuval = tuval;
    this.tuslar = new Set();
    this.ileri = 0; this.yan = 0; this.kos = false;
    this.bakX = 0; this.bakY = 0;       // bu karede biriken bakış hareketi (radyan)
    this.kilitli = false;               // fare imleci kilitli mi
    this.etkin = false;                 // gezinti başladı mı
    this.surukle = null;
    this.joy = { id: null, x0: 0, y0: 0, x: 0, y: 0 };
    this.bakisDokunus = null;
    this.vrDonusBekle = 0;
    this.kosDokunmatik = false;         // telefondaki Koş düğmesi
    this.kilitDegisti = () => {};

    addEventListener('keydown', (e) => {
      if (!this.etkin) return;
      this.tuslar.add(e.code);
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
    });
    addEventListener('keyup', (e) => this.tuslar.delete(e.code));
    addEventListener('blur', () => this.tuslar.clear());

    // Fare ile bakış (imleç kilidi)
    document.addEventListener('pointerlockchange', () => {
      this.kilitli = document.pointerLockElement === this.tuval;
      this.kilitDegisti(this.kilitli);
    });
    document.addEventListener('mousemove', (e) => {
      if (this.kilitli) {
        this.bakX -= e.movementX * 0.0019;
        this.bakY -= e.movementY * 0.0019;
      } else if (this.surukle) {
        this.bakX -= (e.clientX - this.surukle.x) * 0.005;
        this.bakY -= (e.clientY - this.surukle.y) * 0.005;
        this.surukle = { x: e.clientX, y: e.clientY };
      }
    });
    // İmleç kilidi olmayan durumlar için: basılı tutup sürükleyerek bak
    tuval.addEventListener('mousedown', (e) => {
      if (!this.etkin || this.kilitli) return;
      this.surukle = { x: e.clientX, y: e.clientY };
    });
    addEventListener('mouseup', () => { this.surukle = null; });

    // Dokunmatik
    tuval.addEventListener('touchstart', (e) => this._dokunBasla(e), { passive: false });
    tuval.addEventListener('touchmove', (e) => this._dokunHareket(e), { passive: false });
    tuval.addEventListener('touchend', (e) => this._dokunBitti(e));
    tuval.addEventListener('touchcancel', (e) => this._dokunBitti(e));
  }

  kilitle() {
    if (dokunmatikMi()) return;
    try {
      const s = this.tuval.requestPointerLock();
      if (s && s.catch) s.catch(() => {});
    } catch (e) { /* desteklenmiyor: sürükleyerek bakılır */ }
  }
  kilidiAc() { if (document.pointerLockElement) document.exitPointerLock(); }

  // Duraklatınca basılı kalan tuş, yön çubuğu ve sürükleme bırakılır (menüden dönünce kendi kendine yürümesin)
  sifirla() {
    this.tuslar.clear(); this.surukle = null; this.bakisDokunus = null;
    this.joy.id = null; this.joy.x = this.joy.x0; this.joy.y = this.joy.y0;
    this.joystickGoster?.(false);
  }

  _dokunBasla(e) {
    if (!this.etkin) return;
    e.preventDefault();
    for (const d of e.changedTouches) {
      const solAlt = d.clientX < innerWidth * 0.45 && d.clientY > innerHeight * 0.35;
      if (solAlt && this.joy.id === null) {
        this.joy = { id: d.identifier, x0: d.clientX, y0: d.clientY, x: d.clientX, y: d.clientY };
        this.joystickGoster?.(true, d.clientX, d.clientY, 0, 0, JOY_R);
        if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(8);   // hafif titreşim (destekleyen telefonlarda)
      } else if (this.bakisDokunus === null) {
        this.bakisDokunus = { id: d.identifier, x: d.clientX, y: d.clientY };
      }
    }
  }
  _dokunHareket(e) {
    e.preventDefault();
    for (const d of e.changedTouches) {
      if (d.identifier === this.joy.id) {
        this.joy.x = d.clientX; this.joy.y = d.clientY;
        const dx = this.joy.x - this.joy.x0, dy = this.joy.y - this.joy.y0;
        const l = Math.min(1, Math.hypot(dx, dy) / JOY_R);
        const a = Math.atan2(dy, dx);
        this.joystickGoster?.(true, this.joy.x0, this.joy.y0, Math.cos(a) * l * JOY_R, Math.sin(a) * l * JOY_R, JOY_R);
      } else if (this.bakisDokunus && d.identifier === this.bakisDokunus.id) {
        this.bakX -= (d.clientX - this.bakisDokunus.x) * 0.006;
        this.bakY -= (d.clientY - this.bakisDokunus.y) * 0.006;
        this.bakisDokunus.x = d.clientX; this.bakisDokunus.y = d.clientY;
      }
    }
  }
  _dokunBitti(e) {
    for (const d of e.changedTouches) {
      if (d.identifier === this.joy.id) {
        this.joy.id = null; this.joy.x = this.joy.x0; this.joy.y = this.joy.y0;
        this.joystickGoster?.(false);
      }
      if (this.bakisDokunus && d.identifier === this.bakisDokunus.id) this.bakisDokunus = null;
    }
  }

  // Her karede çağrılır: tuş ve joystick durumunu "ileri / yan" değerlerine çevirir.
  oku(xrOturumu) {
    const T = this.tuslar;
    let ileri = 0, yan = 0;
    if (T.has('KeyW') || T.has('ArrowUp')) ileri += 1;
    if (T.has('KeyS') || T.has('ArrowDown')) ileri -= 1;
    if (T.has('KeyD') || T.has('ArrowRight')) yan += 1;
    if (T.has('KeyA') || T.has('ArrowLeft')) yan -= 1;
    this.kos = T.has('ShiftLeft') || T.has('ShiftRight') || this.kosDokunmatik;

    if (this.joy.id !== null) {
      const dx = this.joy.x - this.joy.x0, dy = this.joy.y - this.joy.y0;
      const l = Math.min(1, Math.hypot(dx, dy) / JOY_R);
      if (l > 0.12) {
        const a = Math.atan2(dy, dx);
        yan += Math.cos(a) * l; ileri -= Math.sin(a) * l;   // itme miktarı kadar hız (koşmak için Koş düğmesi)
      }
    }

    // VR kolları
    if (xrOturumu) {
      for (const kaynak of xrOturumu.inputSources) {
        const gp = kaynak.gamepad;
        if (!gp || gp.axes.length < 4) continue;
        const ax = gp.axes[2], ay = gp.axes[3];
        if (kaynak.handedness === 'left') {
          if (Math.abs(ax) > 0.15) yan += ax;
          if (Math.abs(ay) > 0.15) ileri -= ay;
          this.kos = this.kos || (gp.buttons[0] && gp.buttons[0].pressed);
        } else if (kaynak.handedness === 'right') {
          this.vrDonusBekle -= 1;
          if (Math.abs(ax) > 0.6 && this.vrDonusBekle <= 0) {
            this.bakX -= Math.sign(ax) * Math.PI / 6; // 30 derece adımlarla dön
            this.vrDonusBekle = 25;
          }
          if (Math.abs(ax) < 0.3) this.vrDonusBekle = 0;
        }
      }
    }
    const l = Math.hypot(ileri, yan);
    if (l > 1) { ileri /= l; yan /= l; }
    this.ileri = ileri; this.yan = yan;
  }

  bakisAl() {
    const r = [this.bakX, this.bakY];
    this.bakX = 0; this.bakY = 0;
    return r;
  }
}

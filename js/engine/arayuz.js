// Ekran üstü arayüz: geri düğmesi, dil seçimi, yükleniyor ekranı, başlangıç paneli,
// bilgi kartı, mini harita ve dokunmatik joystick.
import { t, vurgula, bindLangToggle, onLangChange, applyLang } from '../i18n.js';
import { dokunmatikMi } from './girdi.js';

const el = (etiket, sinif, html) => {
  const e = document.createElement(etiket);
  if (sinif) e.className = sinif;
  if (html != null) e.innerHTML = html;
  return e;
};

export class Arayuz {
  constructor(ad) {
    this.ad = ad;
    this.kok = el('div', 'hud');
    this.kok.innerHTML = `
      <header class="hud-ust">
        <a class="dugme geri" href="index.html">
          <span aria-hidden="true">←</span>
          <span data-tr="Ana sayfaya dön" data-en="Back to home">Ana sayfaya dön</span>
        </a>
        <div class="hud-yer"><span data-tr="${ad.tr}" data-en="${ad.en}">${ad.tr}</span></div>
        <div class="dil-secici" role="group" aria-label="Dil / Language">
          <button type="button" data-dil="tr">TR</button>
          <button type="button" data-dil="en">EN</button>
        </div>
      </header>
      <div class="nisangah" aria-hidden="true"></div>
      <div class="bolge-etiketi" aria-live="polite"></div>
      <div class="bildirim" role="status" aria-live="polite"></div>
      <aside class="bilgi-karti" aria-live="polite">
        <div class="kart-ust"><span class="kart-simge" aria-hidden="true">i</span><h2 class="kart-baslik"></h2></div>
        <p class="kart-metin"></p>
        <div class="kart-steam"><strong>STEAM</strong><p></p></div>
      </aside>
      <canvas class="mini-harita" width="200" height="200" aria-label="Mini harita"></canvas>
      <div class="joystick" aria-hidden="true"><div class="joystick-top"></div></div>
      <button type="button" class="dugme yardim-dugme" data-tr-title="Kontroller" data-en-title="Controls" title="Kontroller">?</button>
      <button type="button" class="dugme vr-dugme" hidden><span data-tr="VR gözlükle gez" data-en="Enter VR">VR gözlükle gez</span></button>
      <div class="perde yukleniyor">
        <div class="perde-kutu">
          <div class="logo-kubbe" aria-hidden="true"></div>
          <h1><span data-tr="${ad.tr}" data-en="${ad.en}">${ad.tr}</span></h1>
          <div class="ilerleme"><div class="ilerleme-dolu"></div></div>
          <p class="ilerleme-yazi" data-tr="Hazırlanıyor…" data-en="Preparing…">Hazırlanıyor…</p>
        </div>
      </div>
      <div class="perde baslangic" hidden>
        <div class="perde-kutu">
          <h1><span data-tr="${ad.tr}" data-en="${ad.en}">${ad.tr}</span></h1>
          <div class="kontrol-listesi masaustu">
            <div><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> <span data-tr="yürü" data-en="walk">yürü</span></div>
            <div><kbd>Shift</kbd> <span data-tr="koş" data-en="run">koş</span></div>
            <div><span class="fare" aria-hidden="true"></span> <span data-tr="fare ile etrafına bak" data-en="look around with the mouse">fare ile etrafına bak</span></div>
            <div><kbd>Esc</kbd> <span data-tr="duraklat / imleci serbest bırak" data-en="pause / release the cursor">duraklat / imleci serbest bırak</span></div>
          </div>
          <div class="kontrol-listesi dokunmatik">
            <div><span class="ikon-joy" aria-hidden="true"></span> <span data-tr="Sol alttaki daireyle yürü" data-en="Walk with the circle at the bottom left">Sol alttaki daireyle yürü</span></div>
            <div><span class="ikon-kaydir" aria-hidden="true"></span> <span data-tr="Ekranı kaydırarak etrafına bak" data-en="Swipe the screen to look around">Ekranı kaydırarak etrafına bak</span></div>
          </div>
          <p class="ipucu"><span data-tr="Parlayan" data-en="Walk up to the glowing">Parlayan</span> <span class="ipucu-i">i</span> <span data-tr="işaretli tabelalara yaklaşınca bilgi kartı açılır." data-en="signs to open an info card.">işaretli tabelalara yaklaşınca bilgi kartı açılır.</span></p>
          <div class="perde-dugmeler">
            <button type="button" class="dugme buyuk basla"><span data-tr="Gezintiye başla" data-en="Start the tour">Gezintiye başla</span></button>
            <button type="button" class="dugme vr-perde"><span aria-hidden="true">🥽</span> <span data-tr="VR gözlükle gez" data-en="Enter VR">VR gözlükle gez</span></button>
          </div>
          <p class="vr-mesaj" role="status" hidden></p>
        </div>
      </div>`;
    document.body.appendChild(this.kok);
    this.$ = (s) => this.kok.querySelector(s);
    this.kart = this.$('.bilgi-karti');
    this.harita = this.$('.mini-harita');
    this.joy = this.$('.joystick');
    this.kok.classList.toggle('dokunmatik-cihaz', dokunmatikMi());
    bindLangToggle(this.kok);
    this.sonKart = null;
    // dil değişince ekrandaki bildirim ve sayfa başlığı da çevrilsin
    const baslik = () => { document.title = t(ad) + ' — ' + t({ tr: 'Kültürel Miras 3D Gezi', en: 'Cultural Heritage 3D Tour' }); };
    baslik();
    onLangChange(() => {
      if (this.sonBolge) this.bolgeGoster(this.sonBolge, true);
      if (this.sonBildirim) this.$('.bildirim').innerHTML = vurgula(t(this.sonBildirim));
      baslik();
    });
  }

  ilerleme(oran, yazi) {
    this.$('.ilerleme-dolu').style.width = Math.round(oran * 100) + '%';
    if (yazi) {
      const p = this.$('.ilerleme-yazi');
      p.dataset.tr = yazi.tr; p.dataset.en = yazi.en; p.textContent = t(yazi);
    }
  }

  hata(yazi) {
    const p = this.$('.ilerleme-yazi');
    p.classList.add('hata');
    p.dataset.tr = yazi.tr; p.dataset.en = yazi.en; p.textContent = t(yazi);
  }

  hazir(baslaFn) {
    this.$('.yukleniyor').hidden = true;
    const b = this.$('.baslangic');
    b.hidden = false;
    const dugme = this.$('.basla');
    dugme.onclick = () => { b.hidden = true; baslaFn(); };
    dugme.focus();
    this.$('.yardim-dugme').onclick = () => {
      this.$('.basla span').dataset.tr = 'Devam et';
      this.$('.basla span').dataset.en = 'Continue';
      applyLang(this.kok);
      b.hidden = false;
    };
  }

  duraklat(gorunur) {
    const b = this.$('.baslangic');
    if (gorunur) {
      this.$('.basla span').dataset.tr = 'Devam et';
      this.$('.basla span').dataset.en = 'Continue';
      applyLang(this.kok);
    }
    b.hidden = !gorunur;
  }

  kartGoster(tanim) {
    this.$('.kart-baslik').textContent = t(tanim.baslik);
    this.$('.kart-metin').innerHTML = vurgula(t(tanim.metin));
    const st = this.$('.kart-steam');
    st.hidden = !tanim.steam;
    if (tanim.steam) st.querySelector('p').innerHTML = vurgula(t(tanim.steam));
    this.kart.classList.add('acik');
  }
  kartGizle() { this.kart.classList.remove('acik'); }

  bildirim(yazi, sure = 4200) {
    const b = this.$('.bildirim');
    this.sonBildirim = yazi;
    b.innerHTML = vurgula(t(yazi));
    b.classList.add('acik');
    clearTimeout(this._bz);
    this._bz = setTimeout(() => b.classList.remove('acik'), sure);
  }

  bolgeGoster(yazi, hemen) {
    this.sonBolge = yazi;
    const b = this.$('.bolge-etiketi');
    b.textContent = t(yazi);
    if (!hemen) {
      b.classList.remove('acik'); void b.offsetWidth; b.classList.add('acik');
      clearTimeout(this._bg);
      this._bg = setTimeout(() => b.classList.remove('acik'), 3200);
    }
  }

  joystickGoster(gorunur, x, y, dx = 0, dy = 0) {
    this.joy.classList.toggle('aktif', gorunur);
    if (gorunur) {
      this.joy.style.left = x + 'px'; this.joy.style.top = y + 'px';
      this.joy.firstElementChild.style.transform = `translate(${dx}px, ${dy}px)`;
    }
  }

  vrHazir(fn) {
    const b = this.$('.vr-dugme');
    b.hidden = false;
    b.onclick = fn;
    this.$('.vr-perde').onclick = fn;
  }

  vrMesaj(yazi) {
    const p = this.$('.vr-mesaj');
    p.hidden = false; p.dataset.tr = yazi.tr; p.dataset.en = yazi.en; p.textContent = t(yazi);
    this.bildirim(yazi, 9000);
  }
}

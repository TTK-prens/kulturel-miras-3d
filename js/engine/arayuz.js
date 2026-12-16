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
        <button type="button" class="dugme ses-dugme" hidden aria-pressed="true" data-tr-title="Sesli anlatım (M)" data-en-title="Audio narration (M)" title="Sesli anlatım">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path class="hoparlor" d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path class="dalga" d="M15.5 8.8a4.5 4.5 0 0 1 0 6.4M18 6.4a8 8 0 0 1 0 11.2"/><path class="carpi" d="M16 9.5l5 5M21 9.5l-5 5"/></svg>
          <span class="ses-cubuk" aria-hidden="true"><i></i><i></i><i></i></span>
        </button>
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
        <button type="button" class="kart-dinle" hidden><span aria-hidden="true">🔊</span> <span data-tr="Dinle (L)" data-en="Listen (L)">Dinle (L)</span></button>
      </aside>
      <canvas class="mini-harita" width="200" height="200" aria-label="Mini harita"></canvas>
      <div class="joystick" aria-hidden="true">
        <svg class="joy-oklar" viewBox="0 0 160 160">
          <path data-yon="u" d="M66 30 L80 16 L94 30" /><path data-yon="r" d="M130 66 L144 80 L130 94" />
          <path data-yon="d" d="M66 130 L80 144 L94 130" /><path data-yon="l" d="M30 66 L16 80 L30 94" />
        </svg>
        <div class="joystick-top"></div>
      </div>
      <button type="button" class="mk-dugme kos-dugme" aria-pressed="false" data-tr-title="Koş" data-en-title="Run" title="Koş">
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="14.5" cy="4" r="2.2"/><path d="M9 21l2.6-6.2 2.9 2.5V22M7 11.5l3-3.2h3.6l2.3 3.4 3 .9M11.4 8.6l-1.6 6.1-4.3.8"/></svg>
        <span data-tr="Koş" data-en="Run">Koş</span>
      </button>
      <button type="button" class="mk-dugme menu-dugme" data-tr-title="Menü" data-en-title="Menu" title="Menü">
        <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6.5" y="5" width="3.6" height="14" rx="1.2"/><rect x="13.9" y="5" width="3.6" height="14" rx="1.2"/></svg>
      </button>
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
            <div class="ses-satir"><kbd>L</kbd> <span data-tr="anlatımı yeniden dinle" data-en="replay the narration">anlatımı yeniden dinle</span> · <kbd>M</kbd> <span data-tr="sesi aç / kapat" data-en="sound on / off">sesi aç / kapat</span></div>
          </div>
          <div class="kontrol-listesi dokunmatik">
            <div><span class="ikon-joy" aria-hidden="true"></span> <span data-tr="Sol alttaki daireyle yürü" data-en="Walk with the circle at the bottom left">Sol alttaki daireyle yürü</span></div>
            <div><span class="ikon-kaydir" aria-hidden="true"></span> <span data-tr="Ekranı kaydırarak etrafına bak" data-en="Swipe the screen to look around">Ekranı kaydırarak etrafına bak</span></div>
            <div><span class="ikon-kos" aria-hidden="true"></span> <span data-tr="Sağ alttaki Koş düğmesiyle koş" data-en="Run with the Run button at the bottom right">Sağ alttaki Koş düğmesiyle koş</span></div>
            <div><span class="ikon-menu" aria-hidden="true"></span> <span data-tr="Sağ üstteki düğmeyle duraklat" data-en="Pause with the button at the top right">Sağ üstteki düğmeyle duraklat</span></div>
          </div>
          <p class="ipucu"><span data-tr="Parlayan" data-en="Walk up to the glowing">Parlayan</span> <span class="ipucu-i">i</span> <span data-tr="işaretli tabelalara yaklaşınca bilgi kartı açılır." data-en="signs to open an info card.">işaretli tabelalara yaklaşınca bilgi kartı açılır.</span></p>
          <div class="perde-dugmeler">
            <button type="button" class="dugme buyuk basla"><span data-tr="Gezintiye başla" data-en="Start the tour">Gezintiye başla</span></button>
            <button type="button" class="dugme vr-perde"><span aria-hidden="true">🥽</span> <span data-tr="VR gözlükle gez" data-en="Enter VR">VR gözlükle gez</span></button>
          </div>
          <a class="dugme ana-sayfa-dugme" href="index.html" hidden>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 11.2 12 4l8.5 7.2M6 9.6V20h4.4v-5.6h3.2V20H18V9.6"/></svg>
            <span data-tr="Ana sayfaya dön" data-en="Back to home">Ana sayfaya dön</span>
          </a>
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
    dugme.onclick = () => { b.hidden = true; this.gezintide(true); baslaFn(); };
    dugme.focus();
    this.$('.yardim-dugme').onclick = () => this.duraklatIste?.();
  }

  // Duraklatma menüsü (Esc, telefonda Menü düğmesi): Devam et, VR, Ana sayfaya dön
  duraklat(gorunur) {
    const b = this.$('.baslangic');
    if (gorunur) {
      this.$('.basla span').dataset.tr = 'Devam et';
      this.$('.basla span').dataset.en = 'Continue';
      this.$('.ana-sayfa-dugme').hidden = false;
      applyLang(this.kok);
    }
    b.hidden = !gorunur;
    this.gezintide(!gorunur);
    if (gorunur) this.$('.basla').focus();
  }

  // Telefon kontrolleri yalnızca gezinti sırasında görünür
  gezintide(acik) { this.kok.classList.toggle('gezintide', acik); }

  // Telefon düğmeleri: Koş (aç/kapa) ve Menü (duraklat)
  dokunmatikDugmeler({ kos, menu }) {
    const k = this.$('.kos-dugme');
    k.onclick = () => {
      const acik = k.getAttribute('aria-pressed') !== 'true';
      k.setAttribute('aria-pressed', String(acik));
      if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(12);
      kos(acik);
    };
    this.$('.menu-dugme').onclick = () => menu();
    this.duraklatIste = menu;
  }

  // Sağ üstteki hoparlör düğmesi: anlatımı açar/kapatır, konuşurken çubuklar hareket eder
  sesDugmesi(anlatici) {
    this.anlatici = anlatici;
    const b = this.$('.ses-dugme');
    b.hidden = false;
    b.onclick = () => anlatici.kapat();
    const guncelle = () => {
      b.setAttribute('aria-pressed', String(!anlatici.kapali));
      b.classList.toggle('kapali', anlatici.kapali);
      b.classList.toggle('konusuyor', anlatici.caliyor);
    };
    anlatici.degisince(guncelle); guncelle();
    const d = this.$('.kart-dinle');
    d.hidden = false;
    d.onclick = () => { if (this.sonKart) anlatici.oynat(this.sonKart.id, true); };
  }

  kartGoster(tanim) {
    this.sonKart = tanim;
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

  // Yön çubuğu: dururken sol altta görünür; dokununca parmağın altına gelir, bırakınca yerine döner.
  // İtilen yöndeki ok altın rengiyle yanar.
  joystickGoster(gorunur, x, y, dx = 0, dy = 0, r = 1) {
    const j = this.joy, top = j.querySelector('.joystick-top');
    j.classList.toggle('aktif', gorunur);
    if (gorunur) {
      j.style.left = x + 'px'; j.style.top = y + 'px';
      top.style.transform = `translate(${dx}px, ${dy}px)`;
      const l = Math.hypot(dx, dy) / r;
      j.dataset.yon = l < 0.3 ? '' : Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'r' : 'l') : (dy > 0 ? 'd' : 'u');
    } else {
      j.style.left = ''; j.style.top = ''; top.style.transform = ''; j.dataset.yon = '';
    }
  }

  vrHazir(fn) {
    const b = this.$('.vr-dugme');
    b.hidden = false;
    b.onclick = fn;
    this.$('.vr-perde').onclick = fn;
    addEventListener('keydown', (e) => { if (e.code === 'Escape') this.vrPanelKapat(); });
  }

  // "VR'a nasıl bağlanılır" paneli: adımlar + en altta gözlük durumu
  vrPanelAc(durumFn, baslatFn) {
    let p = this.$('.vr-yardim');
    if (!p) {
      p = el('div', 'perde vr-yardim');
      p.innerHTML = `
        <div class="perde-kutu vr-kutu" role="dialog" aria-modal="true" aria-labelledby="vr-baslik">
          <h2 id="vr-baslik"><span aria-hidden="true">🥽</span> <span data-tr="VR gözlüğe nasıl bağlanılır?" data-en="How to connect a VR headset">VR gözlüğe nasıl bağlanılır?</span></h2>
          <ol class="vr-adimlar">
            <li><b data-tr="Meta Quest (en kolayı)" data-en="Meta Quest (easiest)">Meta Quest (en kolayı)</b>
              <span data-tr="Gözlüğü tak, Meta Quest Tarayıcısı'nı (Browser) aç, adres çubuğuna ttk-prens.github.io/kulturel-miras-3d yaz. Bir yapı seç ve &quot;VR gözlükle gez&quot; düğmesine bas." data-en="Put on the headset, open the Meta Quest Browser and type ttk-prens.github.io/kulturel-miras-3d. Pick a building and press &quot;Enter VR&quot;.">Gözlüğü tak, Meta Quest Tarayıcısı'nı aç.</span></li>
            <li><b data-tr="Bilgisayara bağlı gözlük" data-en="Headset connected to a computer">Bilgisayara bağlı gözlük</b>
              <span data-tr="Quest'i kabloyla (Quest Link) ya da kablosuz (Air Link) bilgisayara bağla, veya SteamVR / Windows Mixed Reality'yi aç. Siteyi bilgisayarda Chrome ya da Edge ile aç ve &quot;VR gözlükle gez&quot;e bas." data-en="Connect the Quest by cable (Quest Link) or wirelessly (Air Link), or start SteamVR / Windows Mixed Reality. Open the site in Chrome or Edge on the computer and press &quot;Enter VR&quot;.">Quest Link / Air Link, SteamVR ya da Windows Mixed Reality.</span></li>
            <li><b data-tr="Telefon" data-en="Phone">Telefon</b>
              <span data-tr="Telefon tarayıcılarının çoğu VR modunu desteklemez; telefonda normal gezinti (yön çubuğu) kullanılır." data-en="Most phone browsers do not support VR mode; on a phone use the normal tour (joystick).">Telefonda normal gezinti kullanılır.</span></li>
          </ol>
          <p class="vr-kontrol" data-tr="VR'da: sol kol çubuğuyla yürü, sağ kol çubuğuyla dön. Tabelalara yaklaşınca bilgi paneli ve sesli anlatım açılır." data-en="In VR: walk with the left thumbstick, turn with the right one. Info panels and narration open when you walk up to the signs.">VR'da: sol kol çubuğuyla yürü, sağ kol çubuğuyla dön.</p>
          <div class="vr-durum" role="status"></div>
          <div class="perde-dugmeler">
            <button type="button" class="dugme buyuk vr-baslat" hidden><span data-tr="VR'ı başlat" data-en="Start VR">VR'ı başlat</span></button>
            <button type="button" class="dugme vr-kapat"><span data-tr="Kapat" data-en="Close">Kapat</span></button>
          </div>
        </div>`;
      this.kok.appendChild(p);
      p.querySelector('.vr-kapat').onclick = () => this.vrPanelKapat();
      onLangChange(() => { if (this._vrDurum) this.vrPanelDurum(this._vrDurum); });
    }
    applyLang(p);
    p.hidden = false;
    p.querySelector('.vr-baslat').onclick = baslatFn;
    this.vrPanelDurum({ bekliyor: true, yazi: { tr: 'VR gözlük aranıyor…', en: 'Looking for a VR headset…' } });
    Promise.resolve(durumFn()).then((d) => this.vrPanelDurum(d));
  }

  vrPanelDurum(d) {
    const p = this.$('.vr-yardim'); if (!p) return;
    this._vrDurum = d;
    const k = p.querySelector('.vr-durum');
    k.className = 'vr-durum ' + (d.bekliyor ? 'bekliyor' : d.tamam ? 'bulundu' : 'yok');
    k.textContent = (d.bekliyor ? '⏳ ' : d.tamam ? '✅ ' : '⚠️ ') + t(d.yazi);
    p.querySelector('.vr-baslat').hidden = !d.tamam;
  }

  vrPanelKapat() { const p = this.$('.vr-yardim'); if (p) p.hidden = true; }

  vrMesaj(yazi) {
    const p = this.$('.vr-mesaj');
    p.hidden = false; p.dataset.tr = yazi.tr; p.dataset.en = yazi.en; p.textContent = t(yazi);
    this.bildirim(yazi, 9000);
  }
}

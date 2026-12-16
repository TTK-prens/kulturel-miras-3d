// Sesli anlatım: bir bilgi tabelasına yaklaşınca o yerin anlatımı kendiliğinden başlar.
// Ses dosyaları: assets/ses/<sahne>/<tabela-id>.<tr|en>.mp3  (araclar/ses-uret.py ile üretilir)
// Gezintiye başlarken "karsilama" anlatımı çalar. Dil değişince anlatım o dilde baştan başlar.
// Sağ üstteki hoparlör düğmesiyle anlatım kapatılabilir; seçim tarayıcıda hatırlanır.
import { getLang, onLangChange } from '../i18n.js';

const ANAHTAR = 'kmg-ses-kapali';
const TEKRAR_SURESI = 90; // saniye: aynı tabela bu süreden önce yeniden anlatılmaz (biterse)

export class Anlatici {
  constructor(sahne) {
    this.sahne = sahne;
    this.ses = new Audio();
    this.ses.preload = 'auto';
    this.id = null;              // şu an çalan / son çalan anlatım
    this.dinlenen = new Map();   // id -> bitiş zamanı (performance.now)
    this.dinleyiciler = [];
    try { this.kapali = localStorage.getItem(ANAHTAR) === '1'; } catch (e) { this.kapali = false; }
    this.ses.addEventListener('ended', () => { this.dinlenen.set(this.id, performance.now()); this._bildir(); });
    this.ses.addEventListener('play', () => this._bildir());
    this.ses.addEventListener('pause', () => this._bildir());
    this.ses.addEventListener('error', () => this._bildir());
    onLangChange(() => { if (this.caliyor) this.oynat(this.id, true); });
  }

  get caliyor() { return !!this.id && !this.ses.paused && !this.ses.ended; }

  _yol(id) { return `assets/ses/${this.sahne}/${id}.${getLang()}.mp3`; }
  _bildir() { this.dinleyiciler.forEach((f) => f(this)); }
  degisince(f) { this.dinleyiciler.push(f); }

  // zorla: kullanıcı "Dinle"ye bastı ya da dil değişti
  oynat(id, zorla = false) {
    if (!id || (this.kapali && !zorla)) return;
    if (!zorla) {
      if (id === this.id && this.caliyor) return;
      const bitis = this.dinlenen.get(id);
      if (bitis && performance.now() - bitis < TEKRAR_SURESI * 1000) return;
    }
    if (zorla && this.kapali) this.kapat(false);
    this.id = id;
    clearInterval(this._sonum);
    this.ses.volume = 1;
    this.ses.src = this._yol(id);
    this.ses.currentTime = 0;
    this.ses.play().catch(() => { /* dosya yoksa ya da tarayıcı izin vermezse sessiz kal */ });
  }

  // Yumuşakça kıs ve durdur
  durdur() {
    if (!this.caliyor) return;
    clearInterval(this._sonum);
    this._sonum = setInterval(() => {
      this.ses.volume = Math.max(0, this.ses.volume - 0.1);
      if (this.ses.volume <= 0.01) { clearInterval(this._sonum); this.ses.pause(); this.ses.volume = 1; }
    }, 40);
  }

  kapat(kapali = !this.kapali) {
    this.kapali = kapali;
    try { localStorage.setItem(ANAHTAR, kapali ? '1' : '0'); } catch (e) { /* önemli değil */ }
    if (kapali) { clearInterval(this._sonum); this.ses.pause(); }
    this._bildir();
  }
}

// Oyuncu: insan gibi yürüme, bakış, duvarlara çarpma ve zemin yüksekliğini takip etme.
// - Hızlar: tempolu yürüme ~2,2 m/sn, koşma ~5 m/sn (sanal gezide gerçek yürüyüşten biraz hızlı).
// - Hareket ani başlamaz/durmaz: hız birkaç adımda artar ve azalır.
// - Gövde 0,35 m yarıçaplı bir silindir gibidir; çevresi 16 noktadan denetlenir, böylece kamera
//   duvara yapışıp duvarın arkasını göstermez.
// - Baş sallanması adımlarla uyumludur ve çok hafiftir.
import * as THREE from 'three';

const ILERI = new THREE.Vector3();
const HALKA = Array.from({ length: 16 }, (_, i) => [Math.cos(i * Math.PI / 8), Math.sin(i * Math.PI / 8)]);

export class Oyuncu {
  constructor(rig, kamera) {
    this.rig = rig;          // ayak hizasındaki "taşıyıcı" grup
    this.kamera = kamera;    // gözler (rig'in çocuğu)
    this.yaw = 0;            // sağa-sola bakış açısı
    this.pitch = 0;          // yukarı-aşağı bakış açısı
    this.goz = 1.62;         // göz yüksekliği (m)
    this.yaricap = 0.35;     // gövde yarıçapı (m)
    this.adim = 0.55;        // çıkılabilecek en yüksek basamak (m)
    this.dusme = 2.5;        // inilebilecek en büyük yükseklik farkı (m)
    this.yuruHiz = 2.2;      // m/sn (tempolu yürüyüş)
    this.kosHiz = 5.0;       // m/sn (koşu)
    this.ivme = 7;           // hızlanma / yavaşlama çabukluğu
    this.hiz = new THREE.Vector2();   // anlık yatay hız (m/sn)
    this.zeminY = 0;
    this.hedefY = null;
    this.yurume = () => 0;   // sahne tarafından verilir: (x, z, y) => zemin yüksekliği ya da null (engel)
    this.ucus = false;       // hata ayıklama için serbest uçuş
    this.adimSayaci = 0;
    this.sallanma = 0;
  }

  yerlestir(x, z, bakisDerece = 0) {
    const y = this.yurume(x, z, 999) ?? 0;
    this.rig.position.set(x, y, z);
    this.zeminY = y; this.hedefY = y;
    this.hiz.set(0, 0);
    this.yaw = THREE.MathUtils.degToRad(bakisDerece);
    this.pitch = 0;
  }

  // (x, z) noktasında durulabilir mi? Durulabiliyorsa zemin yüksekliğini döndürür.
  durulur(x, z, y0) {
    const g = this.yurume(x, z, y0);
    if (g == null || g - y0 > this.adim || y0 - g > this.dusme) return null;
    const r = this.yaricap;
    for (const [c, s] of HALKA) {
      const gi = this.yurume(x + c * r, z + s * r, y0);
      // derin bir düşüş de engel sayılır: altında zindan/bodrum olan duvarlarda "zemin" aşağıda bulunur, gövde duvara girmesin
      if (gi == null || gi - y0 > this.adim || y0 - gi > this.dusme) return null;
    }
    return g;
  }

  guncelle(dt, girdi, xrAcik) {
    const [bx, by] = girdi.bakisAl();
    this.yaw += bx;
    if (!xrAcik) this.pitch = THREE.MathUtils.clamp(this.pitch + by, -1.4, 1.4);

    // Yürüme yönü: VR'da başın baktığı yön, diğerlerinde yaw açısı
    let yon = this.yaw;
    if (xrAcik) {
      this.kamera.getWorldDirection(ILERI);
      yon = Math.atan2(-ILERI.x, -ILERI.z);
    }
    const hedefHiz = girdi.kos ? this.kosHiz : this.yuruHiz;
    const fx = -Math.sin(yon), fz = -Math.cos(yon);
    const rx = Math.cos(yon), rz = -Math.sin(yon);
    const hx = (fx * girdi.ileri + rx * girdi.yan) * hedefHiz;
    const hz = (fz * girdi.ileri + rz * girdi.yan) * hedefHiz;
    // yumuşak hızlanma / durma
    const k = 1 - Math.exp(-this.ivme * dt);
    this.hiz.x += (hx - this.hiz.x) * k;
    this.hiz.y += (hz - this.hiz.y) * k;
    if (Math.hypot(this.hiz.x, this.hiz.y) < 0.02 && !hx && !hz) this.hiz.set(0, 0);
    let mx = this.hiz.x * dt, mz = this.hiz.y * dt;

    const p = this.rig.position;
    if (this.ucus) {
      p.x += mx * 6; p.z += mz * 6;
      if (girdi.tuslar.has('KeyE')) this.zeminY += 4 * dt;
      if (girdi.tuslar.has('KeyQ')) this.zeminY -= 4 * dt;
      p.y = this.zeminY;
    } else if (mx || mz) {
      // Hareketi küçük parçalara böl (ince duvarların içinden geçmemek için)
      const parca = Math.max(1, Math.ceil(Math.hypot(mx, mz) / 0.08));
      mx /= parca; mz /= parca;
      let yol = 0;
      for (let i = 0; i < parca; i++) {
        const y0 = this.hedefY ?? this.zeminY;
        let g = this.durulur(p.x + mx, p.z + mz, y0);
        if (g != null) { p.x += mx; p.z += mz; yol += Math.hypot(mx, mz); }
        else if ((g = this.durulur(p.x + mx, p.z, y0)) != null) { p.x += mx; yol += Math.abs(mx); }   // duvar boyunca kay
        else if ((g = this.durulur(p.x, p.z + mz, y0)) != null) { p.z += mz; yol += Math.abs(mz); }
        else { this.hiz.multiplyScalar(0.5); break; }                                                 // duvara çarptı
        this.hedefY = g;
      }
      this.adimSayaci += yol;
    }
    if (!this.ucus) {
      if (this.hedefY == null) this.hedefY = this.yurume(p.x, p.z, this.zeminY) ?? this.zeminY;
      // Zemine yumuşak geçiş: basamak çıkarken hızlı, inerken biraz daha yavaş (düşme hissi olmasın)
      const fark = this.hedefY - this.zeminY;
      this.zeminY += fark * Math.min(1, dt * (fark > 0 ? 12 : 8));
      p.y = this.zeminY;
    }

    this.rig.rotation.y = this.yaw;
    if (!xrAcik) {
      // Adımlarla uyumlu, çok hafif baş sallanması (yürürken ~2 adım/sn)
      const hizOran = Math.min(1, Math.hypot(this.hiz.x, this.hiz.y) / this.yuruHiz);
      this.sallanma += (hizOran - this.sallanma) * Math.min(1, dt * 6);
      const faz = this.adimSayaci * Math.PI / 0.85;           // her 0,85 m'de bir adım
      const dikey = Math.abs(Math.sin(faz)) * 0.028 * this.sallanma;
      this.kamera.position.set(0, this.goz - 0.014 * this.sallanma + dikey, 0);
      this.kamera.rotation.set(this.pitch, 0, Math.sin(faz) * 0.004 * this.sallanma);
    }
  }
}

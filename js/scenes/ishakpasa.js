// İSHAK PAŞA SARAYI — gezinti sahnesi
// Yapı: proje ekibinin hazırladığı 1:1 ölçekli 3B model (assets/models/ishak_pasa_sarayi_115x50m.obj,
// 115 m × 50 m, 1 birim = 1 metre). Modelde malzeme bilgisi olmadığı için her parça biçimine göre
// sınıflandırılır (duvar, zemin, dam, kubbe/külah, minare, süsleme, ahşap kapı) ve sitenin kodla
// çizilen dokularıyla kaplanır. Yürüme ve çarpışma modelin kendi geometrisinden hesaplanır:
// 25 cm'lik her hücre için düşey bir ışınla "dolu" aralıklar bulunur; yalnızca üstünde yeterli
// boşluk olan yüzeylere basılabilir, duvarların içine girilemez.
import * as THREE from 'three';
import { gezintiBaslat } from '../engine/motor.js';
import * as D from '../engine/dokular.js';
import { agaclar } from '../engine/dogal.js';
import { patina } from '../engine/patina.js';
import { TABELALAR, BOLGELER, UYARI } from '../veri/ishakpasa.js';
import { hamamKur, HAMAM_DELIKLERI, ATLANAN_PENCERELER, HAMAM_CATISI, caprazDoseme, molozDuvar } from './ishakpasa-hamam.js';

const MODEL = 'assets/models/ishak_pasa_sarayi_115x50m.obj';
const PLATO = 0.42;                                   // sarayın oturduğu düzlüğün yüksekliği
const SARAY = { x0: -58.5, x1: 57.6, z0: -26.6, z1: 26.7 };
// Kışlanın altındaki zindan (modelde -4 m'de); üstündeki arazi açılır ki merdivenden inilebilsin
const ZINDAN = { x0: 20, x1: 56, z0: -24, z1: -8 };
const zindanda = (x, z) => x > 20.6 && x < 53.4 && z > -23.7 && z < -9.4;
// Hamamdaki çukur ve havuz: döşeme ve altındaki arazi açıktır
const hamamDeliginde = (x, z) => HAMAM_DELIKLERI.some((d) => x > d.x0 && x < d.x1 && z > d.z0 && z < d.z1);

// ---- Arazi: saray bir düzlükte; kuzeyde (−z) kayalık yamaçlar yükselir, güneyde ova aşağıdadır ----
function araziY(x, z) {
  const ss = THREE.MathUtils.smoothstep;
  const dx = Math.max(0, Math.abs(x) - 68), kuzey = Math.max(0, -z - 40), guney = Math.max(0, z - 50);
  let y = PLATO;
  y += 5 * ss(dx, 0, 60) + 22 * ss(dx, 60, 420);                                   // doğu-batı: yavaşça yükselen omuzlar
  // kuzey: sarayın arkasındaki kayalık tepeler (kuzeydoğuda alçalır; Ağrı Dağı görünsün)
  y += (9 * ss(kuzey, 0, 35) + 48 * ss(kuzey, 35, 320)) * (1 - 0.8 * ss(x, -20, 240));
  y += (D.fbm(x / 60 + 0.5, z / 60 + 0.5, 4, 4, 17) - 0.5) * 9 * ss(kuzey, 0, 40);
  y -= 26 * ss(guney, 0, 140) + 12 * ss(guney, 140, 420);                          // güney: ovaya inen yamaç
  y += (D.fbm(x / 25 + 0.5, z / 25 + 0.5, 4, 3, 5) - 0.5) * 1.2 * ss(Math.max(dx, kuzey, guney), 4, 20);
  return y;
}

gezintiBaslat({
  ad: { tr: 'İshak Paşa Sarayı', en: 'İshak Paşa Palace' },
  ses: 'ishakpasa',
  gunes: { yukseklik: 40, yon: 220 },
  gunesGucu: 3.1,
  yarimKure: 0.75,
  yarimKureGok: 0xe9dfcf, yarimKureYer: 0xa8907a,   // gölgeler ılık kalsın (mavi değil)
  gok: { turbidity: 1.8, rayleigh: 1.6 },
  sisRengi: 0xcfd8de,
  sis: [800, 9000],
  golgeAlani: 70,
  baslangic: { x: 51, z: 44, bakis: 0 },
  harita: { x0: -80, x1: 80, z0: -60, z1: 70, olcek: 1.5 },

  async kur(ortam) {
    const { sahne } = ortam;
    ortam.ilerleme(0.03, { tr: 'Saray modeli indiriliyor…', en: 'Downloading the palace model…' });
    const metin = await indir(MODEL, (o) => ortam.ilerleme(0.03 + 0.42 * o));
    ortam.ilerleme(0.48, { tr: 'Model okunuyor…', en: 'Reading the model…' });
    await bekle();
    const okunan = objOku(metin), V = okunan.V;
    // Gerçekte olmayan parçaları çıkar: yazısız tabelalar, taştan koni "ağaçlar", zindandaki piramitler
    kapilarAc(V, okunan.nesneler);
    ustaElden(V, okunan.nesneler);
    const hamam = hamamKur(V, okunan.nesneler);          // haremdeki hamam fotoğraflara göre yeniden kurulur
    const nesneler = okunan.nesneler.filter((o) => !o.gizli);

    ortam.ilerleme(0.58, { tr: 'Taşlar yerine konuyor…', en: 'Laying the stones…' });
    await bekle();
    sarayKur(sahne, V, nesneler);
    const ekler = bugunkuHali(sahne, V, nesneler);
    ekler.engeller.push(...hamam.engeller);
    disPencereler(sahne, ATLANAN_PENCERELER);

    ortam.ilerleme(0.72, { tr: 'Yürüme haritası çıkarılıyor…', en: 'Mapping where you can walk…' });
    await bekle();
    const izgara = carpismaIzgarasi(V, nesneler);

    ortam.ilerleme(0.82, { tr: 'Dağlar ve ova hazırlanıyor…', en: 'Shaping the mountains and the plain…' });
    await bekle();
    araziKur(sahne, ZINDAN, HAMAM_DELIKLERI);
    dogaKur(sahne);

    // ---- Yürüme kuralı ----
    function zeminBul(x, z, y0) {
      if (Math.hypot(x, z) > 240) return null;
      const g = zindanda(x, z) || hamamDeliginde(x, z) ? null : araziY(x, z), a = izgara.al(x, z);   // zindanın ve hamam çukurlarının üstünde toprak yok
      for (const e of ekler.engeller) if (x > e.x0 && x < e.x1 && z > e.z0 && z < e.z1 && y0 < e.y1) return null;
      if (!a) {
        const e = 0.6, eg = Math.hypot(araziY(x + e, z) - araziY(x - e, z), araziY(x, z + e) - araziY(x, z - e)) / (2 * e);
        if (eg > 0.9) return null;                                   // çok dik yamaç
        for (const [ax, az, r] of engeller) if ((x - ax) ** 2 + (z - az) ** 2 < r * r) return null;
        return g;
      }
      let enIyi = null;
      const dene = (c) => {
        if (c > y0 + 0.6 || (enIyi != null && c <= enIyi)) return;
        for (let k = 0; k < a.length; k += 2) if (a[k] < c + 1.85 && a[k + 1] > c + 0.05) return;   // tavan / duvar
        enIyi = c;
      };
      if (g != null) dene(g);
      for (let k = 1; k < a.length; k += 2) dene(a[k]);
      return enIyi;
    }
    ortam.yurumeKurali(zeminBul);

    // ---- Tabelalar ----
    for (const t of TABELALAR) {
      const [x, y, z] = t.konum;
      const yy = y === 'otomatik' ? (zeminBul(x, z, 1.2) ?? araziY(x, z)) : y;
      ortam.tabelaEkle({ ...t, konum: [x, yy, z] });
    }

    // ---- Bölge etiketi ----
    let bolge = null, uyari = false;
    ortam.herKare(() => {
      const p = ortam.rig.position;
      const ic = p.x > SARAY.x0 && p.x < SARAY.x1 && p.z > SARAY.z0 && p.z < SARAY.z1;
      const yeni = !ic ? 'dis' : p.x > 20.5 ? 'birinci' : p.x > -16 ? 'ikinci' : 'harem';
      if (yeni !== bolge) {
        if (bolge !== null) ortam.arayuz.bolgeGoster(BOLGELER[yeni]);
        bolge = yeni;
        if (yeni !== 'dis' && !uyari) { uyari = true; ortam.bildirim(UYARI, 8000); }
      }
    });
    ortam.ilerleme(1, { tr: 'Hazır!', en: 'Ready!' });
  },
});

const engeller = []; // [x, z, yarıçap] (ağaçlar)
const bekle = () => new Promise((c) => setTimeout(c, 16));

async function indir(url, ilerle) {
  const yanit = await fetch(url);
  if (!yanit.ok) throw new Error(url + ' (' + yanit.status + ')');
  const toplam = +yanit.headers.get('content-length') || 0;
  if (!yanit.body || !toplam) return yanit.text();
  const okuyucu = yanit.body.getReader(), parcalar = [];
  let alinan = 0;
  for (;;) {
    const { done, value } = await okuyucu.read();
    if (done) break;
    parcalar.push(value); alinan += value.length; ilerle(Math.min(1, alinan / toplam));
  }
  return new TextDecoder().decode(await new Blob(parcalar).arrayBuffer());
}

// ---- OBJ okuyucu: "v" satırlarıyla başlayıp "f" satırlarıyla biten her blok ayrı bir nesnedir ----
function objOku(metin) {
  const V = [], nesneler = [];
  let nesne = null, kip = 'v';
  let i = 0;
  const n = metin.length;
  while (i < n) {
    let son = metin.indexOf('\n', i); if (son < 0) son = n;
    const c0 = metin.charCodeAt(i), c1 = metin.charCodeAt(i + 1);
    if (c0 === 118 && c1 === 32) {            // "v "
      if (kip !== 'v' || !nesne) { nesne = { f: [], nv: 0 }; nesneler.push(nesne); }
      nesne.nv++;
      kip = 'v';
      const p = metin.slice(i + 2, son).trim().split(/\s+/);
      V.push(+p[0], +p[1], +p[2]);
    } else if (c0 === 102 && c1 === 32) {     // "f "
      kip = 'f';
      const p = metin.slice(i + 2, son).trim().split(/\s+/).map((t) => parseInt(t, 10) - 1);
      for (let k = 1; k < p.length - 1; k++) nesne.f.push(p[0], p[k], p[k + 1]);
    }
    i = son + 1;
  }
  for (const o of nesneler) {
    const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
    for (const v of o.f) for (let k = 0; k < 3; k++) { const d = V[v * 3 + k]; if (d < mn[k]) mn[k] = d; if (d > mx[k]) mx[k] = d; }
    o.mn = mn; o.mx = mx; o.anahtar = o.nv + '/' + (o.f.length / 3);
  }
  gizlenecekleriBul(nesneler);
  return { V, nesneler };
}

// ---- Modelde olup gerçekte bulunmayan parçalar ----
// - Yazısız tabelalar: ince direk + taban + tepe topuzu + boş pano (9 tane)
// - Harem avlusundaki taştan koni "ağaçlar" (4 tane) ve gövdeleri
// - Zindan hücrelerinin dibindeki büyük piramitler (5 tane; ne olduğu belli değil, gerçekte hücreler boştur)
function gizlenecekleriBul(nesneler) {
  const merkez = (o) => [(o.mn[0] + o.mx[0]) / 2, (o.mn[2] + o.mx[2]) / 2];
  const boy = (o, k) => o.mx[k] - o.mn[k];
  const direkler = nesneler.filter((o) => boy(o, 0) < 0.15 && boy(o, 2) < 0.15 && boy(o, 1) > 1.9 && boy(o, 1) < 2.4);   // her katta (zindandaki dahil)
  const koniler = nesneler.filter((o) => o.anahtar === '39/27');
  for (const d of direkler) {
    d.gizli = true;
    const [cx, cz] = merkez(d);
    for (const o of nesneler) {
      const [ox, oz] = merkez(o);
      if (Math.hypot(ox - cx, oz - cz) > 1.4) continue;
      const taban = o.anahtar === '52/32' && o.mn[1] > d.mn[1] - 0.25 && o.mx[1] < d.mx[1] + 0.3 && Math.max(boy(o, 0), boy(o, 2)) < 1;
      const pano = o.anahtar === '24/12' && boy(o, 1) > 1.1 && boy(o, 1) < 1.25 && o.mn[1] > d.mn[1] + 0.7 && o.mx[1] < d.mx[1] + 0.3 && Math.max(boy(o, 0), boy(o, 2)) < 2.4;
      if (taban || pano) o.gizli = true;
    }
  }
  for (const k of koniler) {
    k.gizli = true;
    const [cx, cz] = merkez(k);
    for (const o of nesneler) { const [ox, oz] = merkez(o); if (o.anahtar === '52/32' && Math.hypot(ox - cx, oz - cz) < 0.5 && o.mx[1] < 2.1) o.gizli = true; }
  }
  for (const o of nesneler) if (o.anahtar === '26/24' && o.mn[1] < -4) o.gizli = true;
  // Döşeme altındaki ısıtma kanalları (modelde -1 m'de uzun borular) zindanın içinden havada geçiyor; orada çıkarılır
  for (const o of nesneler) {
    const uzun = Math.max(o.mx[0] - o.mn[0], o.mx[2] - o.mn[2]) > 15;
    if (o.anahtar === '64/40' && uzun && o.mx[1] < -0.4 && o.mx[0] > 20.6 && o.mn[0] < 53.4 && o.mx[2] > -23.7 && o.mn[2] < -9.4) o.gizli = true;
  }
}

// ---- Selamlık odaları: modelde iki sıra halinde 10 oda var ama hiçbirinin kapısı yok (içine girilemiyor).
// Avluya bakan duvar ile iki sırayı ayıran duvar, her odanın ortasında kapı boşluğu bırakılarak yeniden örülür.
function kapilarAc(V, nesneler) {
  const kutuEkle = (x0, x1, y0, y1, z0, z1) => {
    const b = V.length / 3;
    for (const [x, y, z] of [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]]) V.push(x, y, z);
    const f = [0, 2, 1, 0, 3, 2, 4, 5, 6, 4, 6, 7, 0, 1, 5, 0, 5, 4, 3, 7, 6, 3, 6, 2, 0, 4, 7, 0, 7, 3, 1, 2, 6, 1, 6, 5].map((i) => i + b);
    nesneler.push({ f, nv: 8, mn: [x0, y0, z0], mx: [x1, y1, z1], anahtar: '8/12' });
  };
  const aralar = [-14.0, -8.8, -3.6, 1.6, 6.8, 12.0];              // odaları ayıran duvarların ekseni
  for (const o of nesneler) {
    const ince = o.mx[2] - o.mn[2] < 0.7, uzun = o.mx[0] - o.mn[0] > 27;
    const yer = Math.abs(o.mn[2] - 10.2) < 0.05 || Math.abs(o.mn[2] - 16.2) < 0.05;
    if (!(o.anahtar === '24/12' && ince && uzun && yer && o.mn[0] < -14.9 && o.mx[0] > 12.9)) continue;
    o.gizli = true;
    const [x0, y0, z0] = o.mn, [x1, y1, z1] = o.mx, KG = 0.65, KY = 2.6;   // kapı yarı genişliği, kapı yüksekliği
    let bas = x0;
    for (let i = 0; i < aralar.length - 1; i++) {
      const m = (aralar[i] + aralar[i + 1]) / 2;
      kutuEkle(bas, m - KG, y0, y1, z0, z1);                         // kapının solundaki duvar
      kutuEkle(m - KG, m + KG, y0 + KY, y1, z0, z1);                 // kapı üstü (lento)
      bas = m + KG;
    }
    kutuEkle(bas, x1, y0, y1, z0, z1);
  }
  // Zindan merdiveninin başı, avlunun kenarındaki alçak korkulukla kapatılmıştı: merdiven başında geçit açılır
  for (const o of nesneler) {
    const [x0, y0, z0] = o.mn, [x1, y1, z1] = o.mx;
    if (o.anahtar === '24/12' && !o.gizli && Math.abs(x0 - 21.4) < 0.15 && x1 > 30 && y0 > 0.4 && y1 < 1.5 && z0 > -10 && z1 < -9.4) {
      o.gizli = true;
      kutuEkle(23.2, x1, y0, y1, z0, z1);
      kutuEkle(21.4, 23.2, -4.0, 0.28, -10.25, -9.85);   // duvar ile ilk basamak arasındaki 30 cm'lik boşluk doldurulur
    }
  }
  // Zindana inen merdivenin üstünden geçen kiriş baş hizasına geliyor (inilemiyordu): merdiven boşluğunda kesilir
  for (const o of nesneler) {
    if (o.anahtar !== '24/12' || o.gizli) continue;
    const [x0, y0, z0] = o.mn, [x1, y1, z1] = o.mx;
    if (x0 > 25.6 && x1 < 26.4 && y0 < -0.5 && y1 < 0.3 && z0 < -23 && z1 > -10) {
      o.gizli = true;
      kutuEkle(x0, x1, y0, y1, z0, -14.4);
      kutuEkle(x0, x1, y0, y1, -10.2, z1);
    }
  }
}

// ---- Ustalık geçişi ----
// 1) Kapı kanatları: modelde taş gibi duruyordu; üzerlerindeki çivilerden tanınır, ahşap ve demir yapılır.
// 2) Duvar, çatı ve döşeme blokları arasında kalan 35 cm'den dar boşluklar (ışık sızan yarıklar) taşla doldurulur.
function ustaElden(V, nesneler) {
  const boy = (o, i) => o.mx[i] - o.mn[i];
  const merkez = (o) => [0, 1, 2].map((k) => (o.mn[k] + o.mx[k]) / 2);
  const civiler = nesneler.filter((o) => !o.gizli && o.anahtar === '81/112' && Math.max(boy(o, 0), boy(o, 1), boy(o, 2)) < 0.15);
  for (const o of nesneler) {
    if (o.gizli || o.anahtar !== '24/12' || boy(o, 1) < 1.5 || boy(o, 1) > 6) continue;
    const icindeki = civiler.filter((c) => { const m = merkez(c); return m[0] > o.mn[0] - 0.15 && m[0] < o.mx[0] + 0.15 && m[2] > o.mn[2] - 0.15 && m[2] < o.mx[2] + 0.15 && m[1] > o.mn[1] && m[1] < o.mx[1]; });
    if (icindeki.length < 3) continue;
    o.kanat = true;
    for (const c of icindeki) c.demir = true;
    for (const b of nesneler) {                                          // kanat üzerindeki demir kuşaklar
      if (b === o || b.anahtar !== '24/12' || boy(b, 1) > 0.16) continue;
      const m = merkez(b);
      if (m[0] > o.mn[0] - 0.1 && m[0] < o.mx[0] + 0.1 && m[2] > o.mn[2] - 0.1 && m[2] < o.mx[2] + 0.1 && m[1] > o.mn[1] && m[1] < o.mx[1]) b.demir = true;
    }
  }
  const kutuEkle = (mn, mx) => {
    const [x0, y0, z0] = mn, [x1, y1, z1] = mx, b = V.length / 3;
    for (const [x, y, z] of [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]]) V.push(x, y, z);
    const f = [0, 2, 1, 0, 3, 2, 4, 5, 6, 4, 6, 7, 0, 1, 5, 0, 5, 4, 3, 7, 6, 3, 6, 2, 0, 4, 7, 0, 7, 3, 1, 2, 6, 1, 6, 5].map((i) => i + b);
    nesneler.push({ f, nv: 8, mn: [x0, y0, z0], mx: [x1, y1, z1], anahtar: '8/12', dolgu: true });
  };
  // Her parçanın altı dış yüzü (x/y/z en küçük ve en büyük) düz ve dikdörtgen mi? Kemerli duvarların
  // üstü gibi düz yüzler boşluk doldurmada kullanılır; yuvarlak sütun, kubbe gibi yüzler kullanılmaz.
  const yuzler = (o) => {
    if (o.anahtar === '24/12' || o.anahtar === '8/12') return null;           // kutu: her yüzü tam dikdörtgen
    const sonuc = [];
    for (let ax = 0; ax < 3; ax++) for (const uc of [0, 1]) {
      const d = uc ? o.mx[ax] : o.mn[ax], o1 = (ax + 1) % 3, o2 = (ax + 2) % 3;
      const mn = [1e9, 1e9], mx = [-1e9, -1e9]; let alan = 0;
      for (let t = 0; t < o.f.length; t += 3) {
        const p = [o.f[t], o.f[t + 1], o.f[t + 2]];
        if (p.some((v) => Math.abs(V[v * 3 + ax] - d) > 0.01)) continue;
        for (const v of p) { const a = V[v * 3 + o1], b = V[v * 3 + o2]; mn[0] = Math.min(mn[0], a); mx[0] = Math.max(mx[0], a); mn[1] = Math.min(mn[1], b); mx[1] = Math.max(mx[1], b); }
        const [a0, a1, a2] = p.map((v) => V[v * 3 + o1]), [b0, b1, b2] = p.map((v) => V[v * 3 + o2]);
        alan += Math.abs((a1 - a0) * (b2 - b0) - (a2 - a0) * (b1 - b0)) / 2;
      }
      const kutuAlan = (mx[0] - mn[0]) * (mx[1] - mn[1]);
      sonuc.push(kutuAlan > 0 && alan > 0.95 * kutuAlan ? { mn, mx } : null);   // yüz, kendi sınır dikdörtgenini dolduruyor
    }
    return sonuc;
  };
  const kutular = nesneler.filter((o) => !o.gizli && !o.kanat && !o.demir && o.nv >= 8 && Math.min(boy(o, 0), boy(o, 2)) >= 0.25 && boy(o, 1) >= 0.25);
  for (const o of kutular) o.yuz = yuzler(o);
  // o parçasının ax ekseni yönündeki (uc: 0 alt, 1 üst) yüzü, diğer iki eksende [mn, mx] dikdörtgenini kaplıyor mu?
  const kaplar = (o, ax, uc, mn, mx) => {
    if (!o.yuz) return true;
    const y = o.yuz[ax * 2 + uc]; if (!y) return false;
    const o1 = (ax + 1) % 3, o2 = (ax + 2) % 3;
    return y.mn[0] <= mn[o1] + 0.02 && y.mx[0] >= mx[o1] - 0.02 && y.mn[1] <= mn[o2] + 0.02 && y.mx[1] >= mx[o2] - 0.02;
  };
  // Düz damlar duvara kadar uzanmalı: dam ile duvar arasında 60 cm'ye kadar yatay boşluk da kapatılır (harem cam çatısı hariç)
  const cati = (o) => o.mx[1] - o.mn[1] < 1.1 && o.mn[1] > 3 && o.mx[0] - o.mn[0] > 2.5 && o.mx[2] - o.mn[2] > 2.5 && !((o.mn[0] + o.mx[0]) / 2 < -16 && o.mn[1] > 8 && o.mx[1] < 11.5);
  const buyuk = (o) => Math.max(o.mx[0] - o.mn[0], o.mx[2] - o.mn[2]) >= 2.5 && o.mx[1] - o.mn[1] >= 1.0;   // duvar boyutunda parça
  let n = 0;
  for (let a = 0; a < kutular.length; a++) for (let b = a + 1; b < kutular.length; b++) {
    const A = kutular[a], B = kutular[b];
    for (let ax = 0; ax < 3; ax++) {
      const o1 = (ax + 1) % 3, o2 = (ax + 2) % 3;
      if (Math.min(A.mx[o1], B.mx[o1]) - Math.max(A.mn[o1], B.mn[o1]) < 0.3) continue;
      if (Math.min(A.mx[o2], B.mx[o2]) - Math.max(A.mn[o2], B.mn[o2]) < 0.3) continue;
      let g0, g1, alt, ust;
      if (A.mx[ax] <= B.mn[ax]) { g0 = A.mx[ax]; g1 = B.mn[ax]; alt = A; ust = B; } else if (B.mx[ax] <= A.mn[ax]) { g0 = B.mx[ax]; g1 = A.mn[ax]; alt = B; ust = A; } else continue;
      // İki büyük duvar arasında (ör. oda bölmesinin dış duvara 45–75 cm ulaşmadığı yerler) ve dam kenarlarında
      // daha geniş boşluklar da kapatılır; bu genişlikte bir aralıktan zaten insan geçemez.
      const genisAralik = ax !== 1 && ((buyuk(A) && buyuk(B)) || cati(A) || cati(B));
      if (g1 - g0 < 0.005 || g1 - g0 > (genisAralik ? 0.76 : 0.4)) continue;
      const mn = [0, 0, 0], mx = [0, 0, 0];
      mn[ax] = g0 - 0.003; mx[ax] = g1 + 0.003;
      for (const k of [o1, o2]) { mn[k] = Math.max(A.mn[k], B.mn[k]); mx[k] = Math.min(A.mx[k], B.mx[k]); }
      if (!kaplar(alt, ax, 1, mn, mx) || !kaplar(ust, ax, 0, mn, mx)) continue;   // karşılıklı yüzler düz değil
      kutuEkle(mn, mx); n++;
    }
  }
  for (const o of kutular) delete o.yuz;
  // 3) Kapı nişlerindeki mukarnaslar (sarkıt taşları): modelde birbirinden ayrı 39 taş, arkaları boş.
  //    İçeriden bakınca aralarından gök görünüyordu. Gerçekte mukarnas kavsarası taş bir yarım kubbeye
  //    yaslanır; her mukarnasın arkasına (nişin içine bakan yüzün tersine) taş bir ayna duvarı örülür.
  const hucreler = nesneler.filter((o) => !o.gizli && o.anahtar === '40/24' && o.mn[1] > 3);
  const kullanildi = new Set();
  for (const h of hucreler) {
    if (kullanildi.has(h)) continue;
    const kume = [h]; kullanildi.add(h);
    for (let i = 0; i < kume.length; i++) for (const k of hucreler) {
      if (kullanildi.has(k)) continue;
      const a = merkez(kume[i]), b = merkez(k);
      if (Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < 1.2) { kume.push(k); kullanildi.add(k); }
    }
    if (kume.length < 20) continue;
    const mn = [0, 1, 2].map((k) => Math.min(...kume.map((o) => o.mn[k]))), mx = [0, 1, 2].map((k) => Math.max(...kume.map((o) => o.mx[k])));
    const ince = mx[0] - mn[0] < mx[2] - mn[2] ? 0 : 2, genis = 2 - ince;           // nişin derinlik ekseni / genişlik ekseni
    // en alt sıranın ortadaki taşı nişin dışına doğru çıkıntılıdır: ayna duvarı ters tarafa konur
    const alt = kume.filter((o) => o.mn[1] < mn[1] + 0.05), orta = (mn[genis] + mx[genis]) / 2;
    const ortaTas = alt.reduce((e, o) => (Math.abs(merkez(o)[genis] - orta) < Math.abs(merkez(e)[genis] - orta) ? o : e));
    const uc = alt.reduce((e, o) => (Math.abs(merkez(o)[genis] - orta) > Math.abs(merkez(e)[genis] - orta) ? o : e));
    const disa = merkez(ortaTas)[ince] > merkez(uc)[ince];
    const p0 = [0, 0, 0], p1 = [0, 0, 0];
    p0[genis] = mn[genis] - 0.05; p1[genis] = mx[genis] + 0.05;
    p0[1] = mn[1] + 0.02; p1[1] = mx[1] + 0.6;
    if (disa) { p0[ince] = mn[ince] - 0.18; p1[ince] = mn[ince] + 0.02; } else { p0[ince] = mx[ince] - 0.02; p1[ince] = mx[ince] + 0.18; }
    kutuEkle(p0, p1); n++;
    // Her sıranın üstüne, taşlarla ayna duvarı arasını kapatan kademeli bir taş tavan (aşağıdan bakınca
    // taşların arasından gökyüzü değil mukarnasın kendisi görünür)
    const ayna = disa ? mn[ince] : mx[ince];
    // Arkadaki geçidin tavan döşemesi nişin içine taşıp mukarnasın önünde havada bir raf gibi duruyordu:
    // döşeme ayna duvarında bitirilir
    for (const o of nesneler) {
      if (o.gizli || o.anahtar !== '24/12' || o.mx[1] < mn[1] || o.mn[1] > mx[1]) continue;
      if (Math.min(o.mx[genis], mx[genis]) - Math.max(o.mn[genis], mn[genis]) < 1) continue;
      const tasma = disa ? o.mx[ince] - ayna : ayna - o.mn[ince], arka = disa ? ayna - o.mn[ince] : o.mx[ince] - ayna;
      if (!(tasma > 0.05 && tasma < 2 && arka > 2)) continue;
      const sinirDeger = disa ? o.mx[ince] : o.mn[ince];
      for (const v of new Set(o.f)) if (Math.abs(V[v * 3 + ince] - sinirDeger) < 1e-4) V[v * 3 + ince] = ayna + (disa ? -0.17 : 0.17);
      if (disa) o.mx[ince] = ayna - 0.17; else o.mn[ince] = ayna + 0.17;
    }
    const siralar = [];
    for (const o of [...kume].sort((a, b) => a.mn[1] - b.mn[1])) {
      const s = siralar.find((q) => Math.abs(q.y0 - o.mn[1]) < 0.05);
      if (s) { s.taslar.push(o); s.y1 = Math.max(s.y1, o.mx[1]); } else siralar.push({ y0: o.mn[1], y1: o.mx[1], taslar: [o] });
    }
    siralar.forEach((s, i) => {
      const nk = [];
      let g0 = 1e9, g1 = -1e9;
      for (const o of s.taslar) for (const v of o.f) { const p = [V[v * 3], V[v * 3 + 1], V[v * 3 + 2]]; nk.push([p[genis], p[ince]]); g0 = Math.min(g0, p[genis]); g1 = Math.max(g1, p[genis]); }
      nk.push([g0, ayna], [g1, ayna]);
      const ust = i + 1 < siralar.length ? siralar[i + 1].y0 + 0.02 : s.y1 + 0.25;
      prizmaEkle(nk, genis, ince, s.y1 - 0.04, ust); n++;
      if (i === 0) { prizmaEkle(nk, genis, ince, s.y0 - 0.1, s.y0 + 0.12); n++; }   // en alt sıranın oturduğu taş kuşak
    });
  }
  return n;

  // Düzlemdeki noktaların dışbükey zarfını alıp (y0..y1) arasında dik bir prizma olarak ekler
  function prizmaEkle(nk, eA, eB, y0, y1) {
    const p = [...new Map(nk.map((q) => [q[0].toFixed(3) + ',' + q[1].toFixed(3), q])).values()].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const capraz = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const alt = [], ust = [];
    for (const q of p) { while (alt.length >= 2 && capraz(alt[alt.length - 2], alt[alt.length - 1], q) <= 0) alt.pop(); alt.push(q); }
    for (const q of [...p].reverse()) { while (ust.length >= 2 && capraz(ust[ust.length - 2], ust[ust.length - 1], q) <= 0) ust.pop(); ust.push(q); }
    const zarf = alt.slice(0, -1).concat(ust.slice(0, -1));
    const m = zarf.length, b = V.length / 3, nokta = (q, y) => { const r = [0, y, 0]; r[eA] = q[0]; r[eB] = q[1]; return r; };
    for (const q of zarf) V.push(...nokta(q, y0));
    for (const q of zarf) V.push(...nokta(q, y1));
    const f = [];
    for (let i = 1; i < m - 1; i++) f.push(b, b + i, b + i + 1, b + m, b + m + i, b + m + i + 1);
    for (let i = 0; i < m; i++) { const j = (i + 1) % m; f.push(b + i, b + j, b + m + j, b + i, b + m + j, b + m + i); }
    // yüzleri dışa çevir (prizmanın ortasından üçgenin ortasına doğru)
    const o = [0, 0, 0]; for (let i = 0; i < 2 * m; i++) for (let k = 0; k < 3; k++) o[k] += V[(b + i) * 3 + k] / (2 * m);
    for (let t = 0; t < f.length; t += 3) {
      const [A, B, C] = [f[t], f[t + 1], f[t + 2]].map((v) => [V[v * 3], V[v * 3 + 1], V[v * 3 + 2]]);
      const u = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], w = [C[0] - A[0], C[1] - A[1], C[2] - A[2]];
      const nrm = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
      const d = [0, 1, 2].reduce((s, k) => s + nrm[k] * ((A[k] + B[k] + C[k]) / 3 - o[k]), 0);
      if (d < 0) { const g = f[t + 1]; f[t + 1] = f[t + 2]; f[t + 2] = g; }
    }
    const mnK = [0, 1, 2].map((k) => Math.min(...Array.from({ length: 2 * m }, (_, i) => V[(b + i) * 3 + k])));
    const mxK = [0, 1, 2].map((k) => Math.max(...Array.from({ length: 2 * m }, (_, i) => V[(b + i) * 3 + k])));
    nesneler.push({ f, nv: 2 * m, mn: mnK, mx: mxK, anahtar: 'raf', mukarnas: true });
  }
}

// ---- Parçaları biçimlerine göre sınıflandır ----
function sinif(o) {
  if (o.sinifAd) return o.sinifAd;                                                 // hamamda elle verilen sınıf
  if (o.kanat) return 'ahsap';
  if (o.demir) return 'demir';
  if (o.mukarnas) return 'sus';
  const [x0, y0, z0] = o.mn, [x1, y1, z1] = o.mx, dx = x1 - x0, dy = y1 - y0, dz = z1 - z0;
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  if (Math.hypot(cx - 1.8, cz + 21.8) < 2.2 && y1 > 8) return 'minare';            // caminin minaresi (iki renk taş)
  if (y1 < 0.3) return 'temel';                                                    // toprağın altında kalan temeller
  if (dy < 0.75 && y1 < 1.6 && Math.max(dx, dz) > 1.2) return 'zemin';             // avlu ve oda zeminleri
  if (y0 > 9 && o.f.length > 36) return 'kubbe';                                   // kubbeler, külahlar, kasnaklar
  if (dy < 1.1 && y0 > 3 && dx > 2.5 && dz > 2.5) return cx < -16 && y0 > 8 && y1 < 11.5 ? 'camCati' : (dx > 6 && dz > 6 ? 'dam' : 'sacak');   // düz damlar; haremde cam çatı
  const ince = Math.min(dx, dz), gen = Math.max(dx, dz);
  if (ince < 0.2 && gen > 0.7 && gen < 3.2 && dy > 1.8 && dy < 6 && y0 < 1.5) return 'ahsap';   // kapı kanatları
  if (Math.max(dx, dy, dz) < 1.3 && y0 > -0.5) return 'sus';                        // küçük süsler, başlıklar
  return 'tas';
}

// ---- Saray: sınıflara göre birleştirilmiş, düz gölgeli ağlar ----
function sarayKur(sahne, V, nesneler) {
  const gruplar = {};
  nesneler.forEach((o, i) => { o.sira = i; });
  for (const o of nesneler) (gruplar[sinif(o)] = gruplar[sinif(o)] || []).push(o);
  const geoYap = (liste, olcek = 1) => {
    let say = 0; for (const o of liste) say += o.f.length;
    const P = new Float32Array(say * 3), N = new Float32Array(say * 3), U = new Float32Array(say * 2);
    const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3(), e1 = new THREE.Vector3(), e2 = new THREE.Vector3();
    let k = 0;
    const m = new THREE.Vector3();
    for (const o of liste) {
      // Aynı düzlemde çakışan yüzler (ör. iki duvarın birleştiği yer) ekranda çizgili titreşir.
      // Her kutu, sırasına göre farklı ve çok küçük (2–22 mm) bir miktar dışa büyütülür; böylece biri hep önde kalır.
      const kutu = o.anahtar === '24/12' || o.anahtar === '8/12';
      const eps = kutu ? 0.002 + 0.0005 * (o.sira % 41) : 0;
      m.set((o.mn[0] + o.mx[0]) / 2, (o.mn[1] + o.mx[1]) / 2, (o.mn[2] + o.mx[2]) / 2);
      const it = (p) => { if (!eps) return p; for (const k of ['x', 'y', 'z']) { const d = p[k] - m[k]; if (Math.abs(d) > 1e-4) p[k] += Math.sign(d) * eps; } return p; };
      for (let t = 0; t < o.f.length; t += 3) {
      it(a.fromArray(V, o.f[t] * 3)); it(b.fromArray(V, o.f[t + 1] * 3)); it(c.fromArray(V, o.f[t + 2] * 3));
      n.crossVectors(e1.subVectors(b, a), e2.subVectors(c, a)).normalize();
      const ax = Math.abs(n.x), ay = Math.abs(n.y), az = Math.abs(n.z);
      for (const p of [a, b, c]) {
        P[k * 3] = p.x; P[k * 3 + 1] = p.y; P[k * 3 + 2] = p.z;
        N[k * 3] = n.x; N[k * 3 + 1] = n.y; N[k * 3 + 2] = n.z;
        if (ay > 0.6) { U[k * 2] = p.x * olcek; U[k * 2 + 1] = p.z * olcek; }
        else if (ax > az) { U[k * 2] = p.z * olcek; U[k * 2 + 1] = p.y * olcek; }
        else { U[k * 2] = p.x * olcek; U[k * 2 + 1] = p.y * olcek; }
        k++;
      }
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(P, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(N, 3));
    g.setAttribute('uv', new THREE.BufferAttribute(U, 2));
    g.computeBoundingSphere();
    return g;
  };

  // Malzemeler: İshak Paşa'nın sarımsı-kızıl kesme taşı (fotoğraflardaki genel ton), iki renkli minare
  // Fotoğraflarda saray taşı sıcak, kızıla çalan açık kahve; yüzyılların yağmuruyla lekeli, alt kısımları koyu
  const kesme = D.kesmeTas({ tohum: 41, sira: 7, sutun: 3, renkA: [170, 116, 84], renkB: [214, 162, 120], derz: [128, 90, 66] });
  kesme.renk.repeat.set(1 / 3.6, 1 / 3.6); kesme.normal.repeat.set(1 / 3.6, 1 / 3.6);
  const P = { leke: 0.65, akinti: 0.85, nem: 0.7, zemin: PLATO, renk: [0.36, 0.28, 0.22], guc: 1.8 };
  const ikiYuz = { side: THREE.DoubleSide };
  const mTas = patina(new THREE.MeshStandardMaterial({ map: kesme.renk, normalMap: kesme.normal, normalScale: new THREE.Vector2(1.1, 1.1), roughness: 0.95, ...ikiYuz }), P);
  eskit(mTas, true);
  const doseme = D.dosemeTasi({ tohum: 23, renk1: [158, 140, 118], renk2: [200, 184, 160] });   // avlularda gri-bej büyük taş levhalar
  doseme.repeat.set(1 / 4, 1 / 4);
  const mZemin = patina(new THREE.MeshStandardMaterial({ map: doseme, roughness: 0.97, envMapIntensity: 0.04, color: 0xfff0dc, ...ikiYuz }), { leke: 0.5, akinti: 0, nem: 0, zemin: -9 });
  eskit(mZemin, false);
  const kubbeTas = D.kesmeTas({ tohum: 43, sira: 10, sutun: 4, renkA: [168, 100, 84], renkB: [204, 140, 112], derz: [122, 76, 62] });   // kubbe: pembemsi kırmızı
  kubbeTas.renk.repeat.set(1 / 2.4, 1 / 2.4); kubbeTas.normal.repeat.set(1 / 2.4, 1 / 2.4);
  const mKubbe = patina(new THREE.MeshStandardMaterial({ map: kubbeTas.renk, normalMap: kubbeTas.normal, normalScale: new THREE.Vector2(0.6, 0.6), roughness: 0.9, ...ikiYuz }), { leke: 0.45, akinti: 0.6, nem: 0, zemin: 0 });
  const mDam = patina(new THREE.MeshStandardMaterial({ color: 0x8b8d8c, roughness: 0.6, metalness: 0.2, ...ikiYuz }), { leke: 0.5, akinti: 0.2, nem: 0, zemin: 0, renk: [0.4, 0.4, 0.4] });   // bugün odaların üstü gri metal örtülü
  const mSus = patina(new THREE.MeshStandardMaterial({ map: kesme.renk, color: 0xe6cdb6, roughness: 0.9, ...ikiYuz }), { leke: 0.5, akinti: 0.5, nem: 0, zemin: 0 });
  eskit(mSus, false);
  const mAhsap = new THREE.MeshStandardMaterial({ map: ahsapDokusu(), roughness: 0.8, ...ikiYuz });
  const mDemir = new THREE.MeshStandardMaterial({ color: 0x2b2826, roughness: 0.55, metalness: 0.6, ...ikiYuz });
  const mMinare = patina(new THREE.MeshStandardMaterial({ map: kubbeTas.renk, roughness: 0.85, ...ikiYuz }), { leke: 0.35, akinti: 0.4, nem: 0, zemin: 0 });
  {
    const onceki = mMinare.onBeforeCompile;
    mMinare.onBeforeCompile = (sh, r) => {
      onceki?.(sh, r);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vMinY;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvMinY = (modelMatrix * vec4(transformed, 1.0)).y;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vMinY;')
        .replace('#include <map_fragment>', `#include <map_fragment>
          float bant = step(0.5, fract(vMinY / 0.9));
          diffuseColor.rgb *= mix(vec3(1.08, 1.0, 0.9), vec3(0.78, 0.42, 0.33), bant);`);
    };
    mMinare.customProgramCacheKey = () => 'minare-bant';
  }
  const grup = new THREE.Group(); grup.name = 'saray'; sahne.add(grup);
  const mSacak = patina(new THREE.MeshStandardMaterial({ map: kesme.renk, normalMap: kesme.normal, color: 0xd8c4b0, roughness: 0.95, ...ikiYuz }), { leke: 0.6, akinti: 0.6, nem: 0, zemin: 0 });
  // Hamam (fotoğraflara göre): içi açık krem-beyaz kesme taş, alt kısımları nemden kahverengi lekeli;
  // çapraz döşenmiş kare taş zemin; koyu bazalt çukur ve havuz kenarları; havuz odasında moloz taş duvar
  const acik = D.kesmeTas({ tohum: 61, sira: 8, sutun: 3, renkA: [206, 192, 168], renkB: [234, 223, 202], derz: [164, 150, 130] });
  acik.renk.repeat.set(1 / 3.2, 1 / 3.2); acik.normal.repeat.set(1 / 3.2, 1 / 3.2);
  const hamamLeke = { leke: 0.55, akinti: 0.35, nem: 1.0, zemin: PLATO + 0.15, renk: [0.58, 0.42, 0.28], guc: 1.4 };
  const mHTas = patina(new THREE.MeshStandardMaterial({ map: acik.renk, normalMap: acik.normal, normalScale: new THREE.Vector2(0.8, 0.8), color: 0xfff6ea, roughness: 0.92, ...ikiYuz }), hamamLeke);
  eskit(mHTas, false);
  const mHSus = patina(new THREE.MeshStandardMaterial({ map: acik.renk, color: 0xfffaf0, roughness: 0.9, ...ikiYuz }), { ...hamamLeke, akinti: 0.2 });
  const capraz = caprazDoseme(D); capraz.repeat.set(1 / 2.4, 1 / 2.4);
  const mHZemin = patina(new THREE.MeshStandardMaterial({ map: capraz, color: 0xfff0dc, roughness: 0.96, ...ikiYuz }), { leke: 0.55, akinti: 0, nem: 0, zemin: -9 });
  const bazaltT = D.kesmeTas({ tohum: 67, sira: 5, sutun: 2, renkA: [58, 56, 55], renkB: [96, 92, 88], derz: [38, 36, 35] });
  bazaltT.renk.repeat.set(1 / 1.6, 1 / 1.6); bazaltT.normal.repeat.set(1 / 1.6, 1 / 1.6);
  const mBazalt = new THREE.MeshStandardMaterial({ map: bazaltT.renk, normalMap: bazaltT.normal, normalScale: new THREE.Vector2(1.4, 1.4), color: 0xffeedd, roughness: 0.96, ...ikiYuz });
  const moloz = molozDuvar(D); moloz.repeat.set(1 / 4.8, 1 / 4.8);
  const mMoloz = patina(new THREE.MeshStandardMaterial({ map: moloz, roughness: 0.98, ...ikiYuz }), { leke: 0.4, akinti: 0.3, nem: 0.5, zemin: PLATO + 0.1 });
  // Mutfak: aynı açık renk taş, ama yüzyılların isi ve nemiyle sarı-kahve lekeli (fotoğraflardaki gibi)
  const mMutfak = patina(new THREE.MeshStandardMaterial({ map: acik.renk, normalMap: acik.normal, normalScale: new THREE.Vector2(0.8, 0.8), color: 0xffeedd, roughness: 0.93, ...ikiYuz }), { leke: 0.95, akinti: 0.9, nem: 0.6, zemin: PLATO + 0.1, renk: [0.6, 0.38, 0.17], guc: 1.7 });
  eskit(mMutfak, false);
  // Hamam ayrıntıları: cehennemlik tuğlaları, fil gözü camları, pişmiş toprak künkler, isli çukur tabanı
  const tuglaT = D.kesmeTas({ tohum: 71, sira: 14, sutun: 5, renkA: [140, 66, 46], renkB: [178, 96, 68], derz: [176, 160, 140] });
  tuglaT.renk.repeat.set(1 / 1.2, 1 / 1.2); tuglaT.normal.repeat.set(1 / 1.2, 1 / 1.2);
  const mTugla = new THREE.MeshStandardMaterial({ map: tuglaT.renk, normalMap: tuglaT.normal, color: 0xd8c0b0, roughness: 0.95, ...ikiYuz });
  const mFilGozu = new THREE.MeshStandardMaterial({ color: 0xe8f6ff, emissive: 0xd6ecff, emissiveIntensity: 1.6, roughness: 0.15, ...ikiYuz });
  const mKunk = patina(new THREE.MeshStandardMaterial({ color: 0x9c6a50, roughness: 0.95, ...ikiYuz }), { leke: 0.7, akinti: 0.4, nem: 0, zemin: 0 });
  const mIs = new THREE.MeshStandardMaterial({ color: 0x2a2420, roughness: 1, ...ikiYuz });
  const malzeme = { sacak: mSacak, tas: mTas, temel: mTas, zemin: mZemin, kubbe: mKubbe, dam: mDam, sus: mSus, ahsap: mAhsap, demir: mDemir, minare: mMinare, hTas: mHTas, hSus: mHSus, hZemin: mHZemin, bazalt: mBazalt, moloz: mMoloz, mutfak: mMutfak, tugla: mTugla, filgozu: mFilGozu, kunk: mKunk, is: mIs };
  if (gruplar.camCati) { camCatiKur(grup, [...gruplar.camCati, HAMAM_CATISI]); delete gruplar.camCati; }
  // Gök yansıması gölgede kalan yüzleri (özellikle yukarı bakan döşemeleri) maviye boyuyordu.
  // Not: Three.js, sahnenin ortam haritasını kullanan malzemede envMapIntensity'yi yok sayar ve sahnenin
  // genel değerini (0,8) uygular; bu yüzden harita her malzemeye açıkça verilir, azaltma böylece işler.
  for (const m of [mTas, mSus, mSacak, mKubbe, mZemin, mMinare, mDam, mAhsap, mHTas, mHSus, mHZemin, mBazalt, mMoloz, mMutfak, mTugla, mKunk, mIs]) {
    m.envMap = sahne.environment;
    m.envMapIntensity = m === mDam ? 0.6 : 0.4;
  }
  for (const m of [mHTas, mHSus, mHZemin, mMoloz, mMutfak]) m.envMapIntensity = 0.32;   // hamam ve mutfak içi: sıcak krem
  mBazalt.envMapIntensity = 0.2;
  for (const [ad, liste] of Object.entries(gruplar)) {
    const m = new THREE.Mesh(geoYap(liste), malzeme[ad]);
    m.castShadow = ad !== 'zemin' && ad !== 'temel'; m.receiveShadow = true; m.name = 'saray-' + ad;
    grup.add(m);
  }
}

// ---- Çarpışma ızgarası: her hücrede düşey ışının kestiği "dolu" aralıklar ----
function carpismaIzgarasi(V, nesneler) {
  const H = 0.25, X0 = -61, Z0 = -29, NX = Math.ceil(122 / H), NZ = Math.ceil(58 / H);
  const vurus = new Array(NX * NZ);
  nesneler.forEach((o, oi) => {
    const f = o.f;
    for (let t = 0; t < f.length; t += 3) {
      const ax = V[f[t] * 3], ay = V[f[t] * 3 + 1], az = V[f[t] * 3 + 2];
      const bx = V[f[t + 1] * 3], by = V[f[t + 1] * 3 + 1], bz = V[f[t + 1] * 3 + 2];
      const cx = V[f[t + 2] * 3], cy = V[f[t + 2] * 3 + 1], cz = V[f[t + 2] * 3 + 2];
      const alan = (bx - ax) * (cz - az) - (cx - ax) * (bz - az);
      if (Math.abs(alan) < 1e-7) continue;                               // düşey yüzler ışını kesmez
      const i0 = Math.max(0, Math.floor((Math.min(ax, bx, cx) - X0) / H)), i1 = Math.min(NX - 1, Math.floor((Math.max(ax, bx, cx) - X0) / H));
      const j0 = Math.max(0, Math.floor((Math.min(az, bz, cz) - Z0) / H)), j1 = Math.min(NZ - 1, Math.floor((Math.max(az, bz, cz) - Z0) / H));
      for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
        const px = X0 + (i + 0.5) * H, pz = Z0 + (j + 0.5) * H;
        const w0 = ((bx - px) * (cz - pz) - (cx - px) * (bz - pz)) / alan;
        const w1 = ((cx - px) * (az - pz) - (ax - px) * (cz - pz)) / alan;
        const w2 = 1 - w0 - w1;
        if (w0 < -1e-6 || w1 < -1e-6 || w2 < -1e-6) continue;
        const k = j * NX + i;
        (vurus[k] = vurus[k] || []).push(oi, w0 * ay + w1 * by + w2 * cy);
      }
    }
  });
  // nesne başına vuruşları ikişer ikişer eşle (giriş-çıkış) → aralıklar; sonra birleştir
  const araliklar = new Array(NX * NZ);
  for (let k = 0; k < vurus.length; k++) {
    const v = vurus[k]; if (!v) continue;
    const nes = new Map();
    for (let q = 0; q < v.length; q += 2) { const l = nes.get(v[q]); if (l) l.push(v[q + 1]); else nes.set(v[q], [v[q + 1]]); }
    const ar = [];
    for (const ys of nes.values()) {
      ys.sort((p, q) => p - q);
      const u = []; for (const y of ys) if (!u.length || y - u[u.length - 1] > 0.004) u.push(y);
      for (let q = 0; q + 1 < u.length; q += 2) ar.push([u[q], u[q + 1]]);
      if (u.length % 2) ar.push([u[u.length - 1] - 0.08, u[u.length - 1]]);   // açık yüzey: ince levha say
    }
    ar.sort((p, q) => p[0] - q[0]);
    const bir = [];
    for (const a of ar) { const s = bir[bir.length - 1]; if (s && a[0] <= s[1] + 0.02) s[1] = Math.max(s[1], a[1]); else bir.push([a[0], a[1]]); }
    araliklar[k] = Float32Array.from(bir.flat());
  }
  return {
    al(x, z) {
      const i = Math.floor((x - X0) / H), j = Math.floor((z - Z0) / H);
      if (i < 0 || j < 0 || i >= NX || j >= NZ) return null;
      return araliklar[j * NX + i] || null;
    },
  };
}

// ---- Arazi, uzak dağlar ve Ağrı Dağı ----
function araziKur(sahne, delik, ekDelikler = []) {
  const cimen = D.kuruCimen(); cimen.repeat.set(1, 1);
  const kaya = D.kaya(9);
  const geo = new THREE.PlaneGeometry(1200, 1200, 300, 300);
  geo.rotateX(-Math.PI / 2);
  const p = geo.attributes.position, renk = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), y = araziY(x, z);
    p.setY(i, y);
    const n = D.fbm(x / 150 + 0.5, z / 150 + 0.5, 5, 3, 3);
    renk.set([1.0 + n * 0.15, 0.95 + n * 0.1, 0.82 + n * 0.05], i * 3);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(renk, 3));
  geo.computeVertexNormals();
  const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / 12, p.getZ(i) / 12);
  // zindanın üstündeki araziyi aç (kışladaki merdiven boşluğundan aşağısı görünsün)
  if (delik) {
    const I = geo.index.array, kalan = [];
    for (let t = 0; t < I.length; t += 3) {
      const cx = (p.getX(I[t]) + p.getX(I[t + 1]) + p.getX(I[t + 2])) / 3, cz = (p.getZ(I[t]) + p.getZ(I[t + 1]) + p.getZ(I[t + 2])) / 3;
      if (cx > delik.x0 && cx < delik.x1 && cz > delik.z0 && cz < delik.z1) continue;
      // hamamın çukur ve havuzu küçük: onlara değen üçgenler kaldırılır (yalnızca tamamı sarayın döşemesi altındaysa)
      const xs = [p.getX(I[t]), p.getX(I[t + 1]), p.getX(I[t + 2])], zs = [p.getZ(I[t]), p.getZ(I[t + 1]), p.getZ(I[t + 2])];
      const [ax0, ax1, az0, az1] = [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)];
      const sarayAltinda = ax0 > -57 && ax1 < 21 && az0 > -24.9 && az1 < 24.9;
      if (sarayAltinda && ekDelikler.some((d) => ax1 > d.x0 && ax0 < d.x1 && az1 > d.z0 && az0 < d.z1)) continue;
      kalan.push(I[t], I[t + 1], I[t + 2]);
    }
    geo.setIndex(kalan);
  }
  const mat = new THREE.MeshStandardMaterial({ map: cimen, vertexColors: true, roughness: 0.97 });
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.kayaHarita = { value: kaya.renk };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vDN; varying vec3 vDP;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvDN = normalize(mat3(modelMatrix) * objectNormal); vDP = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D kayaHarita; varying vec3 vDN; varying vec3 vDP;')
      .replace('#include <map_fragment>', `#include <map_fragment>
        {
          vec3 an = abs(vDN) + 1e-3;
          vec3 k = (texture2D(kayaHarita, vDP.zy * 0.05).rgb * an.x + texture2D(kayaHarita, vDP.xz * 0.05).rgb * an.y + texture2D(kayaHarita, vDP.xy * 0.05).rgb * an.z) / (an.x + an.y + an.z);
          float egim = 1.0 - smoothstep(0.72, 0.9, vDN.y);
          diffuseColor.rgb = mix(diffuseColor.rgb, k * vec3(1.05, 0.92, 0.82), egim);
        }`);
  };
  const arazi = new THREE.Mesh(geo, mat); arazi.receiveShadow = true; sahne.add(arazi);

  // Uzak arazi ve dağ halkası
  const g2 = new THREE.PlaneGeometry(9000, 9000, 160, 160); g2.rotateX(-Math.PI / 2);
  const q = g2.attributes.position, k2 = new Float32Array(q.count * 3);
  for (let i = 0; i < q.count; i++) {
    const x = q.getX(i), z = q.getZ(i), r = Math.hypot(x, z);
    let y = r < 560 ? araziY(x, z) - 30 : araziY(Math.sign(x) * Math.min(Math.abs(x), 600), Math.sign(z) * Math.min(Math.abs(z), 600)) * 0.3 - 40;
    y += THREE.MathUtils.smoothstep(r, 900, 3200) * 520 * Math.pow(D.fbm(x / 7000 + 0.5, z / 7000 + 0.5, 4, 5, 63), 1.7);
    // Ağrı Dağı (büyük ve küçük) — kuzeydoğuda, karlı tepeler
    const agri = (ax, az, R, H) => { const t = Math.max(0, 1 - Math.hypot(x - ax, z - az) / R); return H * Math.pow(t, 1.35) * (0.86 + 0.28 * D.fbm(x / 900 + 0.5, z / 900 + 0.5, 5, 4, 71)); };
    y = Math.max(y, -40 + agri(2700, -3100, 2100, 950), -40 + agri(1200, -3500, 1200, 430));
    q.setY(i, y);
    const kar = THREE.MathUtils.smoothstep(y, 520, 640);
    const n = D.fbm(x / 1500 + 0.5, z / 1500 + 0.5, 4, 3, 64);
    k2.set([THREE.MathUtils.lerp(0.9 + n * 0.15, 2.2, kar), THREE.MathUtils.lerp(0.84 + n * 0.1, 2.25, kar), THREE.MathUtils.lerp(0.72, 2.35, kar)], i * 3);
  }
  g2.setAttribute('color', new THREE.BufferAttribute(k2, 3)); g2.computeVertexNormals();
  const uv2 = g2.attributes.uv; for (let i = 0; i < uv2.count; i++) uv2.setXY(i, q.getX(i) / 40, q.getZ(i) / 40);
  const uzakMat = new THREE.MeshStandardMaterial({ map: cimen.clone(), vertexColors: true, roughness: 1 });
  // yüksek kesimler karlı (Ağrı Dağı'nın beyaz tepesi): haritadan bağımsız beyaz
  uzakMat.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vUY; varying float vUN;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvUY = (modelMatrix * vec4(transformed, 1.0)).y; vUN = normalize(mat3(modelMatrix) * objectNormal).y;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vUY; varying float vUN;')
      .replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.95, 0.96, 1.0), smoothstep(470.0, 560.0, vUY + 40.0 * (vUN - 0.7)));');
  };
  const uzak = new THREE.Mesh(g2, uzakMat);
  uzak.material.map.needsUpdate = true; uzak.position.y = -0.6; sahne.add(uzak);
}

function dogaKur(sahne) {
  const r = D.rastgele(19), kavak = [], cali = [];
  for (let i = 0; i < 260 && (kavak.length < 26 || cali.length < 90); i++) {
    const x = (r() - 0.5) * 260, z = 40 + r() * 120;
    if (Math.abs(x - 51) < 18 && z < 75) continue;            // giriş yolu ve manzara açık kalsın
    const y = araziY(x, z);
    if (z > 70 && kavak.length < 26 && r() < 0.4) kavak.push([x, y, z, 1.0 + r() * 0.5]);
    else if (cali.length < 90) cali.push([x, y, z, 0.25 + r() * 0.3]);
  }
  for (const [x, , z, o] of kavak) engeller.push([x, z, 0.4 * o + 0.2]);
  sahne.add(agaclar(kavak, 'servi', 31), agaclar(cali, 'yaprakli', 32));
}

// ---- Eskitme: taş kenarlarında aşınma, dış duvarların alt kısmında koyu bant, rastgele kararmış taşlar ----
function eskit(mat, disBant) {
  const onceki = mat.onBeforeCompile;
  mat.onBeforeCompile = (sh, r) => {
    onceki?.(sh, r);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vEsP; varying vec3 vEsN;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvEsP = (modelMatrix * vec4(transformed, 1.0)).xyz; vEsN = normalize(mat3(modelMatrix) * objectNormal);');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vEsP; varying vec3 vEsN;
      float es_h(vec3 p) { p = fract(p * 0.1031); p += dot(p, p.yzx + 33.33); return fract((p.x + p.y) * p.z); }`)
      .replace('#include <map_fragment>', `#include <map_fragment>
      {
        // taş blok kimliği (yaklaşık 0,9 × 0,45 m bloklar): her taş biraz farklı ton, bazıları belirgin koyu ya da kırık yüzlü
        vec3 bp = floor(vec3(vEsP.x / 0.9, vEsP.y / 0.45, vEsP.z / 0.9));
        float t = es_h(bp + 7.0);
        diffuseColor.rgb *= 0.86 + 0.24 * t;
        if (t > 0.93) diffuseColor.rgb *= 0.72;                  // kararmış / yenilenmemiş taşlar
        if (t < 0.05) diffuseColor.rgb *= vec3(1.08, 1.02, 0.95); // sonradan yerleştirilmiş açık renk taşlar (restorasyon)
        // zindan: gün ışığı girmeyen yeraltı daha karanlık ve nemli
        float yeralti = step(vEsP.y, 0.05) * step(20.4, vEsP.x) * step(vEsP.x, 53.6) * step(-24.0, vEsP.z) * step(vEsP.z, -9.0);
        diffuseColor.rgb *= mix(1.0, 0.42, yeralti);
${disBant ? `        // dış cephelerde alt kısım daha koyu kahve (fotoğraflardaki gibi)
        vec2 dis = vec2(abs(vEsP.x) > 55.0 ? sign(vEsP.x) : 0.0, abs(vEsP.z) > 24.4 ? sign(vEsP.z) : 0.0);
        float disYuz = step(0.5, dot(vEsN.xz, dis));
        float alt = 1.0 - smoothstep(4.6, 5.4, vEsP.y);
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.66, 0.56, 0.5), disYuz * alt);` : ''}
      }`);
  };
  const ad = 'eskit' + (disBant ? '1' : '0');
  const oncekiAnahtar = mat.customProgramCacheKey?.bind(mat);
  mat.customProgramCacheKey = () => (oncekiAnahtar ? oncekiAnahtar() : '') + ad;
}

// ---- Harem bölümünün cam koruma çatısı (bugünkü hali): eğri ahşap kemerler + cam ----
function camCatiKur(grup, damlar) {
  const mCam = new THREE.MeshStandardMaterial({ color: 0xdfeef2, transparent: true, opacity: 0.22, roughness: 0.05, metalness: 0.1, side: THREE.DoubleSide, depthWrite: false });
  const mKiris = new THREE.MeshStandardMaterial({ color: 0xb8662e, roughness: 0.55 });
  const mCelik = new THREE.MeshStandardMaterial({ color: 0x9aa0a3, roughness: 0.4, metalness: 0.7 });
  const camlar = [], kirisler = [], celikler = [];
  for (const o of damlar) {
    const [x0, , z0] = o.mn, [x1, y1, z1] = o.mx;
    const xUzun = (x1 - x0) >= (z1 - z0);
    const L = xUzun ? x1 - x0 : z1 - z0, S = xUzun ? z1 - z0 : x1 - x0;   // uzun ve kısa kenar
    const yT = y1 + 0.02, kabar = Math.min(1.4, S * 0.12);   // çatı duvarın üstüne oturur (arada boşluk kalmaz)
    const nokta = (u, v, yEk = 0) => {                                     // u: uzun eksen 0..L, v: kısa eksen 0..S
      const y = yT + kabar * Math.sin(Math.PI * v / S) + yEk;
      return xUzun ? new THREE.Vector3(x0 + u, y, z0 + v) : new THREE.Vector3(x0 + v, y, z0 + u);
    };
    // cam yüzey
    const nu = Math.max(2, Math.round(L / 2)), nv = 12, P = [], I = [];
    for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const p = nokta(L * i / nu, S * j / nv); P.push(p.x, p.y, p.z); }
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j; I.push(a, a + 1, a + nv + 1, a + 1, a + nv + 2, a + nv + 1); }
    const cg = new THREE.BufferGeometry(); cg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); cg.setIndex(I); cg.computeVertexNormals(); camlar.push(cg);
    // ahşap kemerler (her 2,4 m'de) ve kenar kirişleri
    for (let u = 0; u <= L + 0.01; u += Math.min(2.4, L / Math.max(1, Math.round(L / 2.4)))) {
      const yol = []; for (let j = 0; j <= 16; j++) yol.push(nokta(u, S * j / 16, -0.12));
      kirisler.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(yol), 20, 0.13, 5, false));
    }
    for (const v of [0, S]) {
      const a = nokta(0, v, -0.1), b = nokta(L, v, -0.1);
      const k = new THREE.BoxGeometry(xUzun ? L : 0.3, 0.32, xUzun ? 0.3 : L); k.translate((a.x + b.x) / 2, a.y, (a.z + b.z) / 2); kirisler.push(k);
      // çatının duvar üstüne oturduğu çelik plakalar (4,8 m arayla)
      for (let u = 0; u <= L + 0.01; u += Math.max(2.4, L / Math.max(1, Math.round(L / 4.8)))) {
        const p = nokta(u, v, 0); const c = new THREE.BoxGeometry(0.35, 0.12, 0.35); c.translate(p.x, y1 + 0.06, p.z); celikler.push(c);   // duvar üstündeki çelik oturma plakası
      }
    }
  }
  const cam = new THREE.Mesh(birlestirG(camlar), mCam); cam.renderOrder = 2; grup.add(cam);
  const kir = new THREE.Mesh(birlestirG(kirisler), mKiris); kir.castShadow = true; kir.receiveShadow = true; grup.add(kir);
  if (celikler.length) grup.add(new THREE.Mesh(birlestirG(celikler), mCelik));
}

// basit birleştirici (yalnızca konum + normal)
function birlestirG(liste) {
  let n = 0; const hazir = liste.map((g) => { const h = g.index ? g.toNonIndexed() : g; if (!h.attributes.normal) h.computeVertexNormals(); n += h.attributes.position.count; return h; });
  const P = new Float32Array(n * 3), N = new Float32Array(n * 3); let k = 0;
  for (const h of hazir) { P.set(h.attributes.position.array, k * 3); N.set(h.attributes.normal.array, k * 3); k += h.attributes.position.count; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3));
  g.computeBoundingSphere(); return g;
}

// Oyma taş parçası dokusu (sergilenen mimari parçalar: rumi ve bitkisel kabartma)
function oymaDokusu(tohum) {
  const W = 512, H = 192, c = D.tuval(W, H), g = c.getContext('2d'), r = D.rastgele(tohum);
  g.fillStyle = '#c4946c'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 2500; i++) { g.fillStyle = 'rgba(' + (90 + r() * 80 | 0) + ',' + (60 + r() * 60 | 0) + ',40,' + (r() * 0.18).toFixed(2) + ')'; g.fillRect(r() * W, r() * H, 2 + r() * 3, 2 + r() * 3); }
  g.strokeStyle = 'rgba(80,52,34,0.75)'; g.lineWidth = 6; g.strokeRect(14, 14, W - 28, H - 28);
  const ciz = (dx, dy, renk, kal) => {
    g.strokeStyle = renk; g.lineWidth = kal; g.lineCap = 'round';
    g.beginPath(); for (let x = 30; x <= W - 30; x += 4) { const y = H / 2 + Math.sin(x / 38 + tohum) * 40; x === 30 ? g.moveTo(x + dx, y + dy) : g.lineTo(x + dx, y + dy); } g.stroke();
    for (let x = 60; x < W - 40; x += 76) {
      const y = H / 2 + Math.sin(x / 38 + tohum) * 40;
      g.beginPath(); g.ellipse(x + dx, y - 26 + dy, 16, 30, 0.6, 0, Math.PI * 2); g.stroke();
      g.beginPath(); g.ellipse(x + 38 + dx, y + 26 + dy, 16, 30, -0.6, 0, Math.PI * 2); g.stroke();
      g.beginPath(); g.arc(x + 19 + dx, y + dy, 9, 0, Math.PI * 2); g.stroke();
    }
  };
  ciz(3, 4, 'rgba(70,45,28,0.55)', 8); ciz(0, 0, '#d6ad86', 6);
  // kırık köşeler
  g.fillStyle = 'rgba(60,40,26,0.55)'; for (let i = 0; i < 4; i++) { g.beginPath(); const x = r() < 0.5 ? 0 : W, y = r() * H; g.arc(x, y, 18 + r() * 30, 0, Math.PI * 2); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

// ---- Bugünkü hali: müze düzeni (bilet / güvenlik kulübesi, banklar, sergilenen oyma taş parçaları) ----
function bugunkuHali(sahne) {
  const grup = new THREE.Group(); grup.name = 'bugun'; sahne.add(grup);
  const engeller = [];
  const ekle = (geo, mat, x, y, z, ry = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = true; m.receiveShadow = true; grup.add(m); return m; };
  const zemin = 0.5;
  // bilet ve güvenlik kulübesi (birinci avluda, fotoğraflardaki beyaz kabin)
  {
    const mBeyaz = new THREE.MeshStandardMaterial({ color: 0xf1f1ee, roughness: 0.5 });
    const mCam = new THREE.MeshStandardMaterial({ color: 0x334a55, roughness: 0.15, metalness: 0.3 });
    const x = 27, z = 9.5;
    ekle(new THREE.BoxGeometry(2.2, 2.5, 2.2), mBeyaz, x, zemin + 1.25, z);
    ekle(new THREE.BoxGeometry(2.5, 0.15, 2.5), mBeyaz, x, zemin + 2.58, z);
    ekle(new THREE.BoxGeometry(1.4, 0.9, 0.04), mCam, x, zemin + 1.5, z - 1.11);
    ekle(new THREE.BoxGeometry(0.04, 0.9, 1.2), mCam, x + 1.11, zemin + 1.5, z);
    ekle(new THREE.BoxGeometry(0.8, 1.9, 0.04), mCam, x - 0.5, zemin + 0.95, z + 1.11);
    engeller.push({ x0: x - 1.45, x1: x + 1.45, z0: z - 1.45, z1: z + 1.45, y1: 99 });
  }
  // ahşap banklar
  {
    const mAhsap = new THREE.MeshStandardMaterial({ color: 0x8a5a36, roughness: 0.8 });
    const mDemir = new THREE.MeshStandardMaterial({ color: 0x2c2f31, roughness: 0.5, metalness: 0.6 });
    for (const [x, z, ry] of [[36, 13.2, 0], [46, 13.2, 0], [-4, 5.5, 0], [3, 6.5, 0]]) {
      for (let i = 0; i < 3; i++) ekle(new THREE.BoxGeometry(1.8, 0.05, 0.12), mAhsap, x, zemin + 0.45, z - 0.15 + i * 0.15, ry);
      for (let i = 0; i < 2; i++) ekle(new THREE.BoxGeometry(1.8, 0.1, 0.04), mAhsap, x, zemin + 0.68 + i * 0.16, z + 0.22, ry);
      for (const dx of [-0.75, 0.75]) ekle(new THREE.BoxGeometry(0.06, 0.45, 0.45), mDemir, x + dx, zemin + 0.22, z, ry);
      engeller.push({ x0: x - 1.0, x1: x + 1.0, z0: z - 0.35, z1: z + 0.35, y1: 99 });
    }
  }
  // sergilenen oyma taş parçaları (ikinci avluda duvar dibinde; fotoğraflarda yerde dizili)
  {
    const yan = new THREE.MeshStandardMaterial({ color: 0xb48460, roughness: 0.95 });
    // selamlık odalarının kapıları arasındaki duvar önlerine (kapıları kapatmadan)
    const yerler = [-13.4, -8.8, -3.6, 1.6, 6.8];
    for (let i = 0; i < yerler.length; i++) {
      const x = yerler[i], z = 9.25, w = 1.25 + (i % 3) * 0.15, h = 0.5 + (i % 2) * 0.12;
      const on = new THREE.MeshStandardMaterial({ map: oymaDokusu(i + 3), roughness: 0.9 });
      const m = ekle(new THREE.BoxGeometry(w, h, 0.55), [yan, yan, yan, yan, on, yan], x, zemin + h / 2, z, Math.PI + (i % 2 ? 0.04 : -0.03));
      m.userData.sergi = true;
      engeller.push({ x0: x - w / 2 - 0.25, x1: x + w / 2 + 0.25, z0: z - 0.5, z1: z + 0.5, y1: 99 });
    }
  }
  camiHalisi(grup);
  // zindan hücrelerinin demir parmaklıkları ve açık kapı kanatları (ince çubuklar yürüme haritasına girmez; elle eklenir)
  for (let k = 0; k < 5; k++) {
    const b = 26.4 + 5 * k;
    engeller.push({ x0: b - 0.1, x1: b + 1.35, z0: -16.4, z1: -16.0, y1: -1 }, { x0: b + 2.95, x1: b + 4.4, z0: -16.4, z1: -16.0, y1: -1 });
    engeller.push({ x0: b + 1.3, x1: b + 2.0, z0: -16.3, z1: -14.85, y1: -1 });
  }
  return { grup, engeller };
}

// ---- Cami halısı ----
// Caminin harim döşemesi (modelde x 2,1…15,9; z −22,1…−6,9; üstü 0,62 m). Mihrap ve minber güney duvarındadır
// (kıble güneye düşer), bu yüzden saflar doğu-batı doğrultusunda uzanır ve seccade nişlerinin ucu mihraba bakar.
// Bugün Türkiye'deki camilerin çoğunda olduğu gibi: kırmızı zemin, her safta yan yana sivri kemerli seccadeler,
// lacivert ve altın sarısı bordür. Saf derinliği 1,2 m, seccade genişliği 0,75 m.
function camiHalisi(grup) {
  const X0 = 2.18, X1 = 15.82, Z0 = -22.02, Z1 = -7.12, Y = 0.655, SAF = 1.2, SEC = 0.75, KENAR = 0.32;
  // 1) Saf dokusu: bir seccade (0,75 × 1,2 m) — tuvalin üstü kuzey, altı güney (mihrap tarafı)
  const W = 192, H = 304, c = D.tuval(W, H), g = c.getContext('2d'), r = D.rastgele(88);
  g.fillStyle = '#8e1622'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 2600; i++) { const t = r(); g.fillStyle = `rgba(${t < 0.5 ? '60,6,12' : '190,60,60'},${(r() * 0.12).toFixed(2)})`; g.fillRect(r() * W, r() * H, 1 + r() * 2, 1 + r() * 2); }   // ilmek dokusu
  // saf çizgisi (her safın başında altın sarısı + lacivert şerit)
  g.fillStyle = '#1c2a5c'; g.fillRect(0, 0, W, 14);
  g.fillStyle = '#d2a64a'; g.fillRect(0, 14, W, 4); g.fillRect(0, H - 4, W, 4);
  // seccadeyi ayıran ince dikey çizgi
  g.fillStyle = '#5e0c16'; g.fillRect(0, 18, 3, H - 22); g.fillRect(W - 3, 18, 3, H - 22);
  // sivri kemerli niş (ucu güneye, mihraba bakar)
  const nis = (k, renk, cizgi) => {
    const x0 = 20 + k, x1 = W - 20 - k, yb = 30 + k, ys = H * 0.6, yt = H - 22 - k, m = W / 2;
    g.beginPath(); g.moveTo(x0, yb); g.lineTo(x1, yb); g.lineTo(x1, ys);
    g.quadraticCurveTo(x1, yt - 30, m, yt); g.quadraticCurveTo(x0, yt - 30, x0, ys); g.closePath();
    if (renk) { g.fillStyle = renk; g.fill(); }
    if (cizgi) { g.strokeStyle = cizgi; g.lineWidth = 4; g.stroke(); }
  };
  nis(0, '#b3242f', '#d2a64a'); nis(10, null, '#1c2a5c'); nis(18, '#a01d29', null);
  // nişin içinde lale ve karanfil motifli orta göbek
  g.save(); g.translate(W / 2, H * 0.5);
  for (let k = 0; k < 8; k++) { g.rotate(Math.PI / 4); g.fillStyle = k % 2 ? '#d2a64a' : '#21346b'; g.beginPath(); g.ellipse(0, -15, 6, 15, 0, 0, Math.PI * 2); g.fill(); }
  g.fillStyle = '#efe0bd'; g.beginPath(); g.arc(0, 0, 7, 0, Math.PI * 2); g.fill(); g.restore();
  const lale = (x, y, s) => { g.fillStyle = '#d2a64a'; g.beginPath(); g.moveTo(x, y + 10 * s); g.quadraticCurveTo(x - 9 * s, y, x - 6 * s, y - 10 * s); g.lineTo(x - 2 * s, y - 4 * s); g.lineTo(x, y - 12 * s); g.lineTo(x + 2 * s, y - 4 * s); g.lineTo(x + 6 * s, y - 10 * s); g.quadraticCurveTo(x + 9 * s, y, x, y + 10 * s); g.fill(); g.fillRect(x - 1, y + 10 * s, 2, 12 * s); };
  lale(W / 2, H * 0.74, -1); lale(W / 2 - 40, H * 0.68, -0.7); lale(W / 2 + 40, H * 0.68, -0.7);   // lalelerin başı mihraba
  // nişin ucunun iki yanında küçük köşe motifleri
  g.fillStyle = '#21346b'; for (const x of [16, W - 16]) { g.beginPath(); g.arc(x, H - 34, 7, 0, Math.PI * 2); g.fill(); }
  const doku = D.doku(c, { tekrar: [1, 1] });
  doku.repeat.set(1, 1);
  // 2) Halı yüzeyi: UV'ler metre cinsinden, bir seccade = 1 doku tekrarı. Saflar kıble duvarından (güney) başlar.
  const ix0 = X0 + KENAR, ix1 = X1 - KENAR, iz0 = Z0 + KENAR, iz1 = Z1 - KENAR;
  const yuzey = new THREE.BufferGeometry();
  const P = [ix0, Y, iz0, ix1, Y, iz0, ix1, Y, iz1, ix0, Y, iz1];
  const u = (x) => (x - (ix0 + ix1) / 2) / SEC + 0.5, v = (z) => (iz1 - z) / SAF;   // v = 0 güneyde (mihrap önünde ilk saf)
  const UV = [u(ix0), v(iz0), u(ix1), v(iz0), u(ix1), v(iz1), u(ix0), v(iz1)];   // dokunun alt kenarı (niş ucu) güneye
  yuzey.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  yuzey.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2));
  yuzey.setAttribute('normal', new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3));
  yuzey.setIndex([0, 2, 1, 0, 3, 2]);
  const mHali = new THREE.MeshStandardMaterial({ map: doku, roughness: 1, envMapIntensity: 0.2 });
  const hali = new THREE.Mesh(yuzey, mHali); hali.receiveShadow = true; hali.name = 'cami-halisi'; grup.add(hali);
  // 3) Bordür: lacivert zemin üzerinde altın sarısı çizgiler ve tekrar eden küçük çiçekler (dört kenar)
  const bc = D.tuval(256, 64), bg = bc.getContext('2d');
  bg.fillStyle = '#1c2a5c'; bg.fillRect(0, 0, 256, 64);
  bg.fillStyle = '#d2a64a'; bg.fillRect(0, 6, 256, 4); bg.fillRect(0, 54, 256, 4);
  bg.fillStyle = '#8e1622'; bg.fillRect(0, 0, 256, 6); bg.fillRect(0, 58, 256, 6);
  for (let x = 16; x < 256; x += 32) {
    bg.fillStyle = '#c23a3e'; bg.beginPath(); bg.moveTo(x, 18); bg.lineTo(x + 12, 32); bg.lineTo(x, 46); bg.lineTo(x - 12, 32); bg.closePath(); bg.fill();
    bg.fillStyle = '#efe0bd'; bg.beginPath(); bg.arc(x, 32, 4, 0, Math.PI * 2); bg.fill();
  }
  const bDoku = D.doku(bc, { tekrar: [1, 1] });
  const mBordur = new THREE.MeshStandardMaterial({ map: bDoku, roughness: 1, envMapIntensity: 0.2 });
  const seritler = [];
  // her şerit: uzunluk boyunca 0,8 m'de bir tekrar; köşeler üst üste biner
  const serit = (ax, bx, az, bz, boyuncaX) => {
    const L = boyuncaX ? bx - ax : bz - az, t = L / 0.8;
    const p = boyuncaX ? [ax, Y, bz, bx, Y, bz, bx, Y, az, ax, Y, az] : [ax, Y, az, ax, Y, bz, bx, Y, bz, bx, Y, az];
    const s = new THREE.BufferGeometry();
    s.setAttribute('position', new THREE.Float32BufferAttribute(p.map((q, i) => (i % 3 === 1 ? q + 0.001 : q)), 3));
    s.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, t, 0, t, 1, 0, 1], 2));
    s.setAttribute('normal', new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3));
    s.setIndex([0, 1, 2, 0, 2, 3]); seritler.push(s);
  };
  serit(X0, X1, Z0, iz0, true); serit(X0, X1, iz1, Z1, true);
  serit(X0, ix0, iz0, iz1, false); serit(ix1, X1, iz0, iz1, false);
  for (const s of seritler) { const m = new THREE.Mesh(s, mBordur); m.receiveShadow = true; grup.add(m); }
  // 4) Halının kalınlığı: kenarlarda 3 cm'lik koyu kırmızı yan yüz (döşemeden kalkık durmasın diye)
  const mYan = new THREE.MeshStandardMaterial({ color: 0x4a0d14, roughness: 1 });
  for (const [x0, x1, z0, z1] of [[X0, X1, Z0, Z0 + 0.01], [X0, X1, Z1 - 0.01, Z1], [X0, X0 + 0.01, Z0, Z1], [X1 - 0.01, X1, Z0, Z1]]) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, 0.035, z1 - z0), mYan); b.position.set((x0 + x1) / 2, Y - 0.017, (z0 + z1) / 2); grup.add(b);
  }
}

// Eski kapı kanadı ahşabı: dikey tahtalar, yaşlanmış koyu kahve
function ahsapDokusu() {
  const W = 256, H = 256, c = D.tuval(W, H), g = c.getContext('2d'), r = D.rastgele(17);
  g.fillStyle = '#4a3322'; g.fillRect(0, 0, W, H);
  for (let x = 0; x < W; x += 32) {
    const t = 0.8 + r() * 0.35; g.fillStyle = 'rgb(' + (92 * t | 0) + ',' + (64 * t | 0) + ',' + (42 * t | 0) + ')'; g.fillRect(x + 1, 0, 30, H);
    for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(30,18,10,' + (r() * 0.25).toFixed(2) + ')'; g.fillRect(x + 2 + r() * 26, 0, 1, H); }
    g.fillStyle = 'rgba(20,12,6,0.8)'; g.fillRect(x, 0, 2, H);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(0.8, 0.8); return t;
}

// ---- Dış cephe pencereleri (fotoğraflarda harem ve selamlığın uzun dış duvarlarında sıra sıra küçük pencereler,
// üst katta dışa taşan cumbalar görülür). Modelde duvarlar boştu; pencereler duvarın iki yüzüne işlenir. Yerleri temsilîdir.
function disPencereler(sahne, atla = []) {
  const mKoyu = new THREE.MeshStandardMaterial({ color: 0x15100c, roughness: 1 });
  const mCerceve = patina(new THREE.MeshStandardMaterial({ color: 0xc9a07c, roughness: 0.85 }), { leke: 0.5, akinti: 0.6, nem: 0, zemin: 0 });
  const mDemir = new THREE.MeshStandardMaterial({ color: 0x2b2826, roughness: 0.55, metalness: 0.6 });
  const koyu = [], cerceve = [], demir = [];
  // yuz: z düzleminde (yon +1: +z'ye bakan yüz, -1: -z'ye bakan yüz)
  const pencere = (x, y0, w, h, z, yon) => {
    const zz = z + yon * 0.03;   // duvarlar 2 cm'ye kadar büyütüldüğü için biraz önde
    const p = new THREE.PlaneGeometry(w, h); if (yon < 0) p.rotateY(Math.PI); p.translate(x, y0 + h / 2, zz); koyu.push(p);
    for (const [bw, bh, bx, by] of [[w + 0.3, 0.15, 0, y0 - 0.075], [w + 0.3, 0.15, 0, y0 + h + 0.075], [0.15, h, -w / 2 - 0.075, y0 + h / 2], [0.15, h, w / 2 + 0.075, y0 + h / 2]]) {
      const b = new THREE.BoxGeometry(bw, bh, 0.1); b.translate(x + bx, by, z + yon * 0.07); cerceve.push(b);
    }
    const n = Math.max(2, Math.round(w / 0.22));
    for (let i = 1; i < n; i++) { const c = new THREE.BoxGeometry(0.025, h, 0.025); c.translate(x - w / 2 + i * w / n, y0 + h / 2, z + yon * 0.05); demir.push(c); }
    const c2 = new THREE.BoxGeometry(w, 0.025, 0.025); c2.translate(x, y0 + h / 2, z + yon * 0.05); demir.push(c2);
  };
  const cumbalar = [[-45.7, -42.3], [-34.7, -31.3], [-23.7, -20.3]];
  const uzak = (x) => cumbalar.every(([a, b]) => x < a - 1.4 || x > b + 1.4) && Math.abs(x + 18) > 1.6;
  // duvar yüzleri (modelden ölçüldü): üst kat dış 24,95 / iç 23,45; alt kat dış 25,0 / iç 23,4
  for (const [yon, disZ, icZ, son] of [[1, 24.95, 23.45, 4.5], [-1, -24.95, -23.45, 16.5]]) {
    for (let x = -55; x <= son; x += 3.1) {
      if (!uzak(x)) continue;
      pencere(x, 6.4, 0.85, 1.15, disZ, yon); pencere(x, 6.4, 0.85, 1.15, icZ, -yon);        // üst kat
      if (atla.some(([ax, ay]) => Math.abs(ax - x) < 0.1 && ay === yon)) continue;               // yerine gerçek pencere açıldı (hamam)
      pencere(x, 2.7, 0.5, 0.7, yon * 25.0, yon); pencere(x, 2.7, 0.5, 0.7, yon * 23.4, -yon);   // alt kat (küçük, mazgal gibi)
    }
    // cumbalar: ön yüzde iki pencere, yanlarda birer
    for (const [a, b] of cumbalar) {
      const on = yon * 26.5, m = (a + b) / 2;
      for (const dx of [-0.8, 0.8]) pencere(m + dx, 6.2, 0.75, 1.3, on, yon);
    }
  }
  const birlestirB = (liste) => birlestirG(liste);
  const g = new THREE.Group(); g.name = 'pencereler'; sahne.add(g);
  g.add(new THREE.Mesh(birlestirB(koyu), mKoyu));
  const cm = new THREE.Mesh(birlestirB(cerceve), mCerceve); cm.castShadow = true; cm.receiveShadow = true; g.add(cm);
  g.add(new THREE.Mesh(birlestirB(demir), mDemir));
}

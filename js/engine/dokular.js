// Dokular (texture): Hepsi kodla, <canvas> üzerine çizilerek üretilir.
// Böylece internetten ek resim dosyası indirmemize gerek kalmaz.
import * as THREE from 'three';

// ---------- Yardımcılar ----------
export function tuval(w, h = w) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c;
}

// Tekrarlanabilir (dikişsiz) gürültü: aynı tohumla hep aynı desen çıkar.
function karma(x, y, s) {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(s, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
const mod = (a, n) => ((a % n) + n) % n;
function degerGurultu(x, y, px, py, s) {
  const ix = Math.floor(x), iy = Math.floor(y);
  const fx = x - ix, fy = y - iy;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = karma(mod(ix, px), mod(iy, py), s), b = karma(mod(ix + 1, px), mod(iy, py), s);
  const c = karma(mod(ix, px), mod(iy + 1, py), s), d = karma(mod(ix + 1, px), mod(iy + 1, py), s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
// x, y: 0..1 arası doku koordinatı; f: temel sıklık (tam sayı olmalı ki dikiş olmasın)
export function fbm(x, y, f = 4, oktav = 4, tohum = 1) {
  let top = 0, genlik = 0.5, norm = 0, fr = f;
  for (let i = 0; i < oktav; i++) {
    top += genlik * degerGurultu(x * fr, y * fr, fr, fr, tohum + i * 17);
    norm += genlik; genlik *= 0.5; fr *= 2;
  }
  return top / norm;
}
export function rastgele(tohum = 1) {
  let a = tohum >>> 0;
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pikselBoya(c, fn) {
  const g = c.getContext('2d');
  const im = g.createImageData(c.width, c.height);
  const d = im.data;
  for (let y = 0; y < c.height; y++) {
    for (let x = 0; x < c.width; x++) {
      const i = (y * c.width + x) * 4;
      const r = fn(x / c.width, y / c.height, x, y);
      d[i] = r[0]; d[i + 1] = r[1]; d[i + 2] = r[2]; d[i + 3] = r[3] ?? 255;
    }
  }
  g.putImageData(im, 0, 0);
  return g;
}

export function doku(c, { tekrar = [1, 1], renk = true, anizotropi = 8 } = {}) {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(tekrar[0], tekrar[1]);
  t.colorSpace = renk ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.anisotropy = anizotropi;
  t.needsUpdate = true;
  return t;
}

// Yükseklik tuvalinden normal haritası üretir (taşlara kabartma hissi verir).
export function normalHaritasi(yukseklikTuvali, guc = 2) {
  const w = yukseklikTuvali.width, h = yukseklikTuvali.height;
  const src = yukseklikTuvali.getContext('2d').getImageData(0, 0, w, h).data;
  const H = (x, y) => src[(mod(y, h) * w + mod(x, w)) * 4] / 255;
  const c = tuval(w, h);
  pikselBoya(c, (u, v, x, y) => {
    const dx = (H(x + 1, y) - H(x - 1, y)) * guc;
    const dy = (H(x, y + 1) - H(x, y - 1)) * guc;
    const l = Math.hypot(dx, dy, 1);
    return [(-dx / l * 0.5 + 0.5) * 255, (dy / l * 0.5 + 0.5) * 255, (1 / l * 0.5 + 0.5) * 255];
  });
  return c;
}

const karistir = (a, b, t) => a + (b - a) * t;
const renkKaristir = (a, b, t) => [karistir(a[0], b[0], t), karistir(a[1], b[1], t), karistir(a[2], b[2], t)];

// ---------- Doğa ----------
export function cimen() {
  const c = tuval(512);
  const g = pikselBoya(c, (u, v) => {
    const n = fbm(u, v, 6, 5, 3), m = fbm(u, v, 24, 3, 9);
    const k = renkKaristir([56, 80, 38], [98, 120, 60], n);
    const t = (m - 0.5) * 40;
    return [k[0] + t, k[1] + t * 1.2, k[2] + t * 0.5];
  });
  const r = rastgele(5);
  for (let i = 0; i < 2600; i++) {
    const x = r() * 512, y = r() * 512, l = 3 + r() * 6;
    g.strokeStyle = r() > 0.5 ? 'rgba(150,175,90,0.35)' : 'rgba(40,64,25,0.35)';
    g.lineWidth = 1;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 3, y - l); g.stroke();
  }
  return doku(c, { tekrar: [1, 1] });
}

export function toprak() {
  const c = tuval(512);
  pikselBoya(c, (u, v) => {
    const n = fbm(u, v, 5, 5, 21), m = fbm(u, v, 40, 2, 4);
    const k = renkKaristir([118, 96, 70], [160, 136, 100], n);
    const t = (m - 0.5) * 30;
    return [k[0] + t, k[1] + t, k[2] + t];
  });
  return doku(c);
}

// Taş döşeme (yürüyüş yolları)
export function dosemeTasi({ tohum = 2, renk1 = [170, 162, 148], renk2 = [205, 198, 184] } = {}) {
  const S = 512, c = tuval(S), r = rastgele(tohum);
  const g = c.getContext('2d');
  pikselBoya(c, (u, v) => {
    const n = fbm(u, v, 8, 4, tohum);
    return renkKaristir(renk1, renk2, n);
  });
  // taş sıraları
  const sira = 8, yuk = S / sira;
  g.strokeStyle = 'rgba(70,64,58,0.55)'; g.lineWidth = 3;
  for (let i = 0; i < sira; i++) {
    const y = i * yuk;
    g.beginPath(); g.moveTo(0, y); g.lineTo(S, y); g.stroke();
    let x = (i % 2) * yuk * 0.6;
    while (x < S + yuk) {
      const gen = yuk * (0.9 + r() * 0.9);
      g.fillStyle = r() > 0.5 ? `rgba(255,248,235,${0.05 + r() * 0.08})` : `rgba(40,34,28,${0.04 + r() * 0.08})`;
      g.fillRect(x, y, gen, yuk);
      g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + yuk); g.stroke();
      x += gen;
    }
  }
  return doku(c);
}

// ---------- Taş ve mermer ----------
export function mermer({ tohum = 7, taban = [236, 233, 226], damar = [150, 150, 152] } = {}) {
  const c = tuval(512);
  pikselBoya(c, (u, v) => {
    const w = fbm(u, v, 3, 5, tohum);
    const s = Math.abs(Math.sin((u * 3 + v * 2 + w * 4) * Math.PI));
    const d = Math.pow(1 - s, 10) * 0.7 + Math.pow(1 - s, 40) * 0.3;
    const n = fbm(u, v, 12, 3, tohum + 5) * 14 - 7;
    const k = renkKaristir(taban, damar, d);
    return [k[0] + n, k[1] + n, k[2] + n];
  });
  return doku(c);
}

// Kesme taş duvar (Malabadi için): renk + normal haritası
export function kesmeTas({ tohum = 11, sira = 6, sutun = 3, renkA = [178, 150, 112], renkB = [214, 190, 150], derz = [118, 102, 84] } = {}) {
  const S = 1024, c = tuval(S), hc = tuval(S), r = rastgele(tohum);
  const g = c.getContext('2d'), hg = hc.getContext('2d');
  pikselBoya(c, (u, v) => {
    const n = fbm(u, v, 6, 5, tohum);
    const k = renkKaristir(renkA, renkB, n);
    const m = (fbm(u, v, 48, 2, tohum + 3) - 0.5) * 26;
    return [k[0] + m, k[1] + m, k[2] + m];
  });
  pikselBoya(hc, (u, v) => { const n = fbm(u, v, 24, 4, tohum + 8) * 120 + 90; return [n, n, n]; });
  const yuk = S / sira;
  for (let i = 0; i < sira; i++) {
    const y = i * yuk;
    // bir sıradaki taş genişlikleri: toplamı tam doku genişliği olsun (dikişsiz tekrar için)
    const genler = [];
    for (let k = 0; k < sutun; k++) genler.push(0.75 + r() * 0.5);
    const top = genler.reduce((a, b) => a + b, 0);
    let x = r() * S;
    for (const gk of genler) {
      const gen = (gk / top) * S;
      const ton = (r() - 0.5) * 34;
      for (const kx of [x, x - S]) { // taş sağ kenardan taşarsa sol kenarda devam eder
        g.fillStyle = ton > 0 ? `rgba(255,240,215,${ton / 140})` : `rgba(60,40,20,${-ton / 140})`;
        g.fillRect(kx, y, gen, yuk);
        g.fillStyle = `rgb(${derz.join(',')})`;
        g.fillRect(kx, y, 5, yuk); g.fillRect(kx, y, gen, 5);
        hg.fillStyle = '#000';
        hg.fillRect(kx - 2, y, 9, yuk); hg.fillRect(kx, y - 2, gen, 9);
        const grd = hg.createLinearGradient(0, y, 0, y + yuk);
        grd.addColorStop(0, 'rgba(0,0,0,0.5)'); grd.addColorStop(0.08, 'rgba(0,0,0,0)');
        grd.addColorStop(0.92, 'rgba(0,0,0,0)'); grd.addColorStop(1, 'rgba(0,0,0,0.5)');
        hg.fillStyle = grd; hg.fillRect(kx, y, gen, yuk);
      }
      x = (x + gen) % S;
    }
  }
  return { renk: doku(c), normal: doku(normalHaritasi(hc, 3), { renk: false }) };
}

// ---------- Cami iç mekânı ----------
// Halı: kırmızı zemin, saf saf dizilmiş mihrap (niş) motifleri
export function hali() {
  const S = 1024, c = tuval(S);
  const g = pikselBoya(c, (u, v) => {
    const n = fbm(u, v, 32, 3, 31) * 26 - 13;
    return [150 + n, 22 + n * 0.4, 30 + n * 0.4];
  });
  const sutun = 4, sira = 4, w = S / sutun, h = S / sira;
  for (let j = 0; j < sira; j++) {
    for (let i = 0; i < sutun; i++) {
      const x = i * w, y = j * h;
      g.save(); g.translate(x, y);
      // dış çerçeve
      g.strokeStyle = '#c99a3e'; g.lineWidth = 5;
      g.strokeRect(8, 6, w - 16, h - 12);
      g.strokeStyle = '#1d2c5a'; g.lineWidth = 3;
      g.strokeRect(16, 14, w - 32, h - 28);
      // sivri kemerli niş
      g.beginPath();
      g.moveTo(34, h - 26); g.lineTo(34, h * 0.42);
      g.quadraticCurveTo(34, h * 0.16, w / 2, 26);
      g.quadraticCurveTo(w - 34, h * 0.16, w - 34, h * 0.42);
      g.lineTo(w - 34, h - 26); g.closePath();
      g.fillStyle = '#86182a'; g.fill();
      g.strokeStyle = '#c99a3e'; g.lineWidth = 3; g.stroke();
      // orta madalyon
      g.translate(w / 2, h * 0.55);
      for (let k = 0; k < 8; k++) {
        g.rotate(Math.PI / 4);
        g.fillStyle = k % 2 ? '#e0b84f' : '#2a4a8a';
        g.beginPath(); g.ellipse(0, -16, 6, 16, 0, 0, Math.PI * 2); g.fill();
      }
      g.fillStyle = '#f1e3c0'; g.beginPath(); g.arc(0, 0, 7, 0, Math.PI * 2); g.fill();
      g.restore();
      // alt bordür
      g.fillStyle = '#1d2c5a'; g.fillRect(x, y + h - 6, w, 6);
    }
  }
  return doku(c);
}

// İznik çinisi: beyaz zemin üzerinde kobalt mavisi, firuze, mercan kırmızısı ve yeşil
export function iznikCini(tohum = 1) {
  const S = 512, c = tuval(S), g = c.getContext('2d');
  const n = 2, a = S / n;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    g.save(); g.translate(i * a, j * a);
    g.fillStyle = '#f4f1ea'; g.fillRect(0, 0, a, a);
    // kenar mavi süslemeler (komşu çinilerle birleşince madalyon oluşur)
    g.fillStyle = '#1f4fa0';
    for (const [cx, cy] of [[0, 0], [a, 0], [0, a], [a, a]]) {
      g.beginPath(); g.arc(cx, cy, a * 0.26, 0, Math.PI * 2); g.fill();
    }
    g.fillStyle = '#3aa3a0';
    for (const [cx, cy] of [[0, 0], [a, 0], [0, a], [a, a]]) {
      g.beginPath(); g.arc(cx, cy, a * 0.15, 0, Math.PI * 2); g.fill();
    }
    g.fillStyle = '#f4f1ea';
    for (const [cx, cy] of [[0, 0], [a, 0], [0, a], [a, a]]) {
      g.beginPath(); g.arc(cx, cy, a * 0.06, 0, Math.PI * 2); g.fill();
    }
    // ortada lale ve karanfil
    g.translate(a / 2, a / 2);
    for (let k = 0; k < 4; k++) {
      g.save(); g.rotate(k * Math.PI / 2);
      // saz yaprağı
      g.fillStyle = '#2f7d4f';
      g.beginPath(); g.moveTo(0, 0);
      g.quadraticCurveTo(a * 0.22, -a * 0.08, a * 0.36, -a * 0.32);
      g.quadraticCurveTo(a * 0.12, -a * 0.2, 0, 0); g.fill();
      // lale
      g.translate(0, -a * 0.25);
      g.fillStyle = '#c8322b';
      g.beginPath(); g.moveTo(-a * 0.06, 0);
      g.quadraticCurveTo(-a * 0.08, -a * 0.1, -a * 0.03, -a * 0.15);
      g.lineTo(0, -a * 0.08); g.lineTo(a * 0.03, -a * 0.15);
      g.quadraticCurveTo(a * 0.08, -a * 0.1, a * 0.06, 0); g.closePath(); g.fill();
      g.strokeStyle = '#1f4fa0'; g.lineWidth = 2; g.stroke();
      g.restore();
    }
    g.fillStyle = '#1f4fa0'; g.beginPath(); g.arc(0, 0, a * 0.07, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#c8322b'; g.beginPath(); g.arc(0, 0, a * 0.035, 0, Math.PI * 2); g.fill();
    g.restore();
    // derz
    g.strokeStyle = 'rgba(120,120,120,0.5)'; g.lineWidth = 2;
    g.strokeRect(i * a, j * a, a, a);
  }
  // sır parıltısı ve hafif düzensizlik
  const im = g.getImageData(0, 0, S, S), d = im.data;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const k = (y * S + x) * 4, nn = (fbm(x / S, y / S, 16, 2, tohum) - 0.5) * 18;
    d[k] += nn; d[k + 1] += nn; d[k + 2] += nn;
  }
  g.putImageData(im, 0, 0);
  return doku(c);
}

// Kalem işi bordür (rumi / palmet motifli şerit)
export function kalemIsi({ zemin = '#efe4cc', a = '#9c2a22', b = '#1f3f7a', c2 = '#c79a3b' } = {}) {
  const W = 1024, H = 128, c = tuval(W, H), g = c.getContext('2d');
  g.fillStyle = zemin; g.fillRect(0, 0, W, H);
  g.fillStyle = b; g.fillRect(0, 0, W, 12); g.fillRect(0, H - 12, W, 12);
  g.fillStyle = c2; g.fillRect(0, 12, W, 4); g.fillRect(0, H - 16, W, 4);
  const adim = 128;
  for (let x = 0; x < W; x += adim) {
    g.save(); g.translate(x + adim / 2, H / 2);
    // palmet
    g.fillStyle = a;
    g.beginPath(); g.moveTo(0, -38);
    g.bezierCurveTo(30, -30, 30, 20, 0, 34);
    g.bezierCurveTo(-30, 20, -30, -30, 0, -38); g.fill();
    g.fillStyle = zemin;
    g.beginPath(); g.moveTo(0, -22);
    g.bezierCurveTo(14, -16, 14, 12, 0, 20);
    g.bezierCurveTo(-14, 12, -14, -16, 0, -22); g.fill();
    g.fillStyle = b; g.beginPath(); g.arc(0, 0, 8, 0, Math.PI * 2); g.fill();
    // kıvrık dallar (rumi)
    g.strokeStyle = c2; g.lineWidth = 5;
    for (const s of [-1, 1]) {
      g.beginPath(); g.moveTo(s * 26, 0);
      g.bezierCurveTo(s * 44, -34, s * 64, -10, s * 64, 0);
      g.bezierCurveTo(s * 64, 10, s * 44, 34, s * 26, 0); g.stroke();
    }
    g.restore();
  }
  return doku(c);
}

// Duvar dokusu: alt kısım mermer, üstü sıva; belirli yüksekliklerde süs bantları.
// Doku 4 m genişlik x 20 m yükseklik temsil eder (UV = metre).
export function camiDuvari() {
  const W = 512, H = 4096, c = tuval(W, H);
  const pxM = H / 20; // metre başına piksel (dikey)
  const g = pikselBoya(c, (u, v) => {
    const yM = (1 - v) * 20; // alttan yükseklik (m)
    const n = fbm(u, v * 5, 4, 4, 41);
    if (yM < 1.35) { // mermer panolar
      const w2 = fbm(u * 2, v * 10, 3, 4, 42);
      const s = Math.abs(Math.sin((u * 6 + yM * 2 + w2 * 3) * Math.PI));
      const d = Math.pow(1 - s, 12) * 0.5;
      return renkKaristir([232, 228, 220], [150, 148, 145], d + (n - 0.5) * 0.1);
    }
    const k = renkKaristir([226, 216, 196], [242, 235, 220], n);
    return k;
  });
  const y = (m) => H - m * pxM;
  // mermer pano çizgileri
  g.strokeStyle = 'rgba(120,115,105,0.6)'; g.lineWidth = 3;
  for (let x = 0; x <= W; x += W / 2) { g.beginPath(); g.moveTo(x, y(0)); g.lineTo(x, y(1.35)); g.stroke(); }
  g.fillStyle = '#d9d3c6'; g.fillRect(0, y(1.42), W, 0.07 * pxM);
  // çini şerit
  const bant = (m1, m2, renkler) => {
    const h = (m2 - m1) * pxM, yy = y(m2);
    g.fillStyle = renkler[0]; g.fillRect(0, yy, W, h);
    g.fillStyle = renkler[1]; g.fillRect(0, yy, W, h * 0.12); g.fillRect(0, yy + h * 0.88, W, h * 0.12);
    for (let x = 0; x < W; x += h * 1.2) {
      g.fillStyle = renkler[2];
      g.beginPath(); g.ellipse(x + h * 0.6, yy + h / 2, h * 0.38, h * 0.26, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = renkler[3];
      g.beginPath(); g.arc(x + h * 0.6, yy + h / 2, h * 0.12, 0, Math.PI * 2); g.fill();
    }
  };
  bant(1.42, 1.72, ['#f1ede4', '#1f4fa0', '#3aa3a0', '#c8322b']);
  bant(7.0, 7.45, ['#efe4cc', '#9c2a22', '#1f3f7a', '#c79a3b']);
  bant(13.0, 13.5, ['#efe4cc', '#9c2a22', '#1f3f7a', '#c79a3b']);
  bant(19.7, 20.0, ['#efe4cc', '#1f3f7a', '#9c2a22', '#c79a3b']);
  return doku(c, { tekrar: [1 / 4, 1 / 20] });
}

// Kubbe içi: tepe madalyonu, ışınsal dilimler, kenar bandı.
// SphereGeometry yarım küre UV'sine uygun: üst kenar = kubbe tepesi, alt kenar = kubbe eteği.
export function kubbeIci() {
  const W = 2048, H = 1024, c = tuval(W, H);
  const dilim = 16;
  pikselBoya(c, (u, v) => {
    const t = v; // 0 tepe, 1 etek
    const a = u * dilim; const fa = a - Math.floor(a); const tek = Math.floor(a) % 2;
    const n = fbm(u, v, 16, 3, 51) * 16 - 8;
    let k = [238 + n, 230 + n, 212 + n];
    // tepe madalyonu (dilimli rozet)
    const petal = 0.13 + 0.035 * Math.abs(Math.sin(u * Math.PI * dilim));
    if (t < 0.02) k = [200, 160, 70];
    else if (t < 0.06) k = [24, 52, 110];
    else if (t < petal) {
      const iz = Math.abs(Math.sin(u * Math.PI * dilim * 2)) * 0.5 + 0.5;
      k = tek ? [160, 40, 34] : [28, 60, 124];
      if (Math.abs(t - (petal - 0.012)) < 0.006) k = [210, 168, 70];
      k = renkKaristir(k, [236, 226, 200], (1 - iz) * 0.25);
    } else if (t < petal + 0.012) k = [210, 168, 70];
    else if (t < 0.78) {
      // ışınsal ince süs çizgileri ve dilim ortası motif
      if (fa < 0.012 || fa > 0.988) k = [150, 52, 40];
      const orta = Math.abs(fa - 0.5);
      const yuk = (t - 0.3) / 0.25;
      if (yuk > 0 && yuk < 1 && orta < 0.12 * Math.sin(yuk * Math.PI)) k = tek ? [40, 70, 130] : [176, 60, 46];
      if (yuk > 0 && yuk < 1 && orta < 0.05 * Math.sin(yuk * Math.PI)) k = [222, 186, 96];
    } else if (t < 0.80) k = [210, 168, 70];
    else if (t < 0.90) {
      // kenar bandı: zikzak ve madalyonlar
      const s = (u * 64) % 1, yy = (t - 0.80) / 0.10;
      k = [28, 52, 104];
      if (Math.abs(yy - 0.5) < 0.38 * (1 - Math.abs(s - 0.5) * 2) + 0.06) k = [236, 220, 180];
      if (Math.hypot((s - 0.5) * 1.6, yy - 0.5) < 0.16) k = [176, 46, 38];
    } else if (t < 0.915) k = [210, 168, 70];
    else k = [228, 218, 198];
    return k;
  });
  const tx = doku(c);
  tx.wrapT = THREE.ClampToEdgeWrapping;
  return tx;
}

// Renkli cam (revzen): beyaz cam üzerinde ortada çiçek (gül) ve kurşun çizgiler — fotoğraflardaki üst pencereler gibi
export function renkliCam(tohum = 3) {
  const W = 128, H = 256, c = tuval(W, H), g = c.getContext('2d'), r = rastgele(tohum);
  g.fillStyle = '#eef0ec'; g.fillRect(0, 0, W, H);
  // küçük daire camlar (göz göz)
  g.strokeStyle = 'rgba(60,56,50,0.8)'; g.lineWidth = 2;
  for (let y = 8; y < H; y += 16) for (let x = 8; x < W; x += 16) { g.beginPath(); g.arc(x, y, 7, 0, Math.PI * 2); g.stroke(); }
  // ortada çiçek
  const cx = W / 2, cy = H * 0.42, renkler = ['#c0392b', '#2c5fb3', '#e0b84a', '#2f8a57'];
  for (let k = 0; k < 8; k++) {
    const a = k * Math.PI / 4;
    g.fillStyle = renkler[k % 2 === 0 ? 0 : 2];
    g.beginPath(); g.ellipse(cx + Math.cos(a) * 22, cy + Math.sin(a) * 22, 13, 7, a, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#3c3832'; g.lineWidth = 2; g.stroke();
  }
  g.fillStyle = '#2c5fb3'; g.beginPath(); g.arc(cx, cy, 11, 0, Math.PI * 2); g.fill(); g.stroke();
  // yapraklar ve sap
  g.fillStyle = '#2f8a57';
  for (const s2 of [-1, 1]) { g.beginPath(); g.ellipse(cx + s2 * 16, cy + 62, 7, 16, s2 * 0.6, 0, Math.PI * 2); g.fill(); g.stroke(); }
  g.strokeStyle = '#2f8a57'; g.lineWidth = 4; g.beginPath(); g.moveTo(cx, cy + 12); g.lineTo(cx, cy + 90); g.stroke();
  // kenar bordürü
  g.strokeStyle = renkler[Math.floor(r() * 2) + 0]; g.lineWidth = 6; g.strokeRect(3, 3, W - 6, H - 6);
  return doku(c);
}

// Nakışlı sıva (tonoz ve küçük kubbeler için): krem zemin, kırmızı-siyah ince geometrik çizgiler
export function nakisliSiva() {
  const S = 512, c = tuval(S), g = c.getContext('2d');
  g.fillStyle = '#ece4d2'; g.fillRect(0, 0, S, S);
  g.strokeStyle = '#a2392c'; g.lineWidth = 3;
  for (let k = 0; k < 2; k++) {
    g.save(); g.translate(S / 2, S / 2); g.rotate(k * Math.PI / 4);
    g.strokeRect(-150, -150, 300, 300); g.restore();
  }
  g.strokeStyle = '#2a2a2a'; g.lineWidth = 1.5;
  g.beginPath(); g.arc(S / 2, S / 2, 100, 0, Math.PI * 2); g.stroke();
  g.beginPath(); g.arc(S / 2, S / 2, 40, 0, Math.PI * 2); g.stroke();
  g.strokeStyle = '#a2392c'; g.lineWidth = 2;
  for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8; g.beginPath(); g.moveTo(S / 2 + Math.cos(a) * 40, S / 2 + Math.sin(a) * 40); g.lineTo(S / 2 + Math.cos(a) * 100, S / 2 + Math.sin(a) * 100); g.stroke(); }
  return doku(c);
}

// Kafes (ahşap/mermer delikli pano) için alfa haritası: 8 kollu yıldız örgüsü.
export function kafes(kalinlik = 0.09) {
  const S = 256, c = tuval(S);
  pikselBoya(c, (u, v) => {
    const x = (u * 4) % 1 - 0.5, y = (v * 4) % 1 - 0.5;
    const a1 = Math.abs(x) + Math.abs(y), a2 = Math.max(Math.abs(x), Math.abs(y)) * 1.414;
    const yildiz = Math.min(a1, a2);
    const cizgi = Math.abs(yildiz - 0.42) < kalinlik || Math.abs(Math.abs(x) - 0.5) < kalinlik * 0.6 || Math.abs(Math.abs(y) - 0.5) < kalinlik * 0.6;
    const o = cizgi ? 255 : 0;
    return [o, o, o, 255];
  });
  return doku(c, { renk: false });
}

// Kapı kanadı: yeşil-firuze boyalı ahşap, geometrik göbekli paneller
export function ahsapKapi() {
  const W = 256, H = 512, c = tuval(W, H);
  const g = pikselBoya(c, (u, v) => {
    const lif = fbm(u * 0.3, v * 3, 8, 4, 61);
    const n = (lif - 0.5) * 30;
    return [36 + n * 0.5, 104 + n, 96 + n];
  });
  g.strokeStyle = '#d2b468'; g.lineWidth = 4;
  g.strokeRect(10, 10, W - 20, H - 20);
  const panel = (x, y, w, h) => {
    g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(x, y, w, h);
    g.strokeStyle = '#d2b468'; g.lineWidth = 3; g.strokeRect(x, y, w, h);
    g.save(); g.translate(x + w / 2, y + h / 2);
    const r = Math.min(w, h) * 0.32;
    g.beginPath();
    for (let i = 0; i < 16; i++) {
      const rr = i % 2 ? r * 0.55 : r, a = i * Math.PI / 8;
      g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
    }
    g.closePath(); g.fillStyle = '#c9a85a'; g.fill();
    g.fillStyle = '#245c57'; g.beginPath(); g.arc(0, 0, r * 0.3, 0, Math.PI * 2); g.fill();
    g.restore();
  };
  panel(28, 28, W - 56, 130);
  panel(28, 176, W - 56, 170);
  panel(28, 364, W - 56, 120);
  return doku(c);
}

// Hat levhası yerine süsleme madalyonu (yazı uydurmamak için sadece bezeme)
export function madalyon(tohum = 1) {
  const S = 512, c = tuval(S), g = c.getContext('2d');
  g.translate(S / 2, S / 2);
  g.fillStyle = '#c9a24a'; g.beginPath(); g.arc(0, 0, 250, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#123a2c'; g.beginPath(); g.arc(0, 0, 232, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#c9a24a'; g.lineWidth = 3;
  g.beginPath(); g.arc(0, 0, 214, 0, Math.PI * 2); g.stroke();
  const r = rastgele(tohum);
  const kol = 8 + Math.floor(r() * 2) * 4;
  for (let i = 0; i < kol; i++) {
    g.save(); g.rotate(i * Math.PI * 2 / kol);
    g.strokeStyle = '#d8b35a'; g.lineWidth = 6; g.lineCap = 'round';
    g.beginPath(); g.moveTo(0, -40);
    g.bezierCurveTo(60, -90, 20, -160, 70, -190);
    g.stroke();
    g.lineWidth = 3;
    g.beginPath(); g.moveTo(30, -120); g.bezierCurveTo(70, -120, 80, -150, 60, -165); g.stroke();
    g.fillStyle = '#b8323a';
    g.beginPath(); g.ellipse(70, -190, 10, 6, 0.6, 0, Math.PI * 2); g.fill();
    g.restore();
  }
  g.fillStyle = '#c9a24a'; g.beginPath(); g.arc(0, 0, 40, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#123a2c'; g.beginPath(); g.arc(0, 0, 24, 0, Math.PI * 2); g.fill();
  return doku(c);
}

// Tavan: kalem işi göbekli bezeme
export function tavanBezemesi() {
  const S = 512, c = tuval(S);
  const g = pikselBoya(c, (u, v) => {
    const n = fbm(u, v, 6, 3, 71) * 14 - 7;
    return [232 + n, 222 + n, 200 + n];
  });
  g.translate(S / 2, S / 2);
  for (let i = 0; i < 12; i++) {
    g.save(); g.rotate(i * Math.PI / 6);
    g.fillStyle = i % 2 ? '#1f3f7a' : '#9c2a22';
    g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(40, -90, 0, -150); g.quadraticCurveTo(-40, -90, 0, 0); g.fill();
    g.restore();
  }
  g.fillStyle = '#c79a3b'; g.beginPath(); g.arc(0, 0, 26, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#c79a3b'; g.lineWidth = 6; g.strokeRect(-250, -250, 500, 500);
  return doku(c);
}

// Su yüzeyi için dikişsiz normal haritası
export function suNormali(tohum = 5) {
  const S = 512, c = tuval(S);
  pikselBoya(c, (u, v) => {
    const n = fbm(u, v, 8, 5, tohum) * 0.7 + fbm(u, v, 3, 3, tohum + 9) * 0.3;
    const k = n * 255;
    return [k, k, k];
  });
  return doku(normalHaritasi(c, 5), { renk: false });
}

// Kaba taş / kaya
export function kaya(tohum = 13) {
  const S = 512, c = tuval(S), hc = tuval(S);
  pikselBoya(c, (u, v) => {
    const n = fbm(u, v, 5, 6, tohum), m = fbm(u, v, 30, 3, tohum + 2);
    const k = renkKaristir([92, 84, 74], [150, 140, 124], n);
    const t = (m - 0.5) * 40;
    return [k[0] + t, k[1] + t, k[2] + t];
  });
  pikselBoya(hc, (u, v) => { const n = fbm(u, v, 10, 6, tohum + 4) * 255; return [n, n, n]; });
  return { renk: doku(c), normal: doku(normalHaritasi(hc, 4), { renk: false }) };
}

// Arnavut kaldırımı: düzensiz yuvarlak taşlar (renk + normal), Voronoi hücreleriyle
export function parkeTasi({ tohum = 19, renkA = [120, 106, 88], renkB = [170, 154, 128] } = {}) {
  const S = 512, c = tuval(S), hc = tuval(S), r = rastgele(tohum);
  const n = 90, nok = [];
  for (let i = 0; i < n; i++) nok.push([r(), r(), r()]);
  const enYakin = (u, v) => {
    let d1 = 9, d2 = 9, id = 0;
    for (let i = 0; i < n; i++) {
      let dx = Math.abs(u - nok[i][0]), dy = Math.abs(v - nok[i][1]);
      if (dx > 0.5) dx = 1 - dx; if (dy > 0.5) dy = 1 - dy; // dikişsiz
      const d = dx * dx + dy * dy;
      if (d < d1) { d2 = d1; d1 = d; id = i; } else if (d < d2) d2 = d;
    }
    return [Math.sqrt(d1), Math.sqrt(d2), id];
  };
  const kenar = [];
  pikselBoya(c, (u, v, x, y) => {
    const [d1, d2, id] = enYakin(u, v);
    const s = Math.min(1, (d2 - d1) * 28);
    kenar[y * S + x] = s;
    const t = nok[id][2], g = fbm(u, v, 24, 2, tohum) * 30 - 15;
    const k = renkKaristir(renkA, renkB, t);
    const derz = 0.35 + 0.65 * Math.pow(s, 0.5);
    return [k[0] * derz + g, k[1] * derz + g, k[2] * derz + g];
  });
  pikselBoya(hc, (u, v, x, y) => { const h = Math.pow(kenar[y * S + x], 0.6) * 255; return [h, h, h]; });
  return { renk: doku(c), normal: doku(normalHaritasi(hc, 4), { renk: false }) };
}

// Kemer taşları (voussoir): sadece dikey derzler; UV'si kemer boyunca açılır
export function kemerTaslari({ tohum = 23, renkA = [168, 138, 98], renkB = [206, 176, 132] } = {}) {
  const W = 512, H = 128, c = tuval(W, H), r = rastgele(tohum), g = c.getContext('2d');
  pikselBoya(c, (u, v) => {
    const n = fbm(u, v, 8, 4, tohum), m = (fbm(u, v, 40, 2, tohum + 1) - 0.5) * 24;
    const k = renkKaristir(renkA, renkB, n);
    return [k[0] + m, k[1] + m, k[2] + m];
  });
  let x = 0;
  while (x < W) {
    const w = 50 + r() * 30;
    const ton = (r() - 0.5) * 40;
    g.fillStyle = ton > 0 ? `rgba(255,240,215,${ton / 150})` : `rgba(60,40,20,${-ton / 150})`;
    g.fillRect(x, 0, Math.min(w, W - x), H);
    g.fillStyle = 'rgb(110,94,76)'; g.fillRect(x, 0, 4, H);
    x += w;
  }
  g.fillStyle = 'rgb(110,94,76)'; g.fillRect(0, 0, W, 4); g.fillRect(0, H - 4, W, 4);
  return doku(c);
}

// Kuru çimen (Güneydoğu Anadolu bozkırı): sarımsı-haki, yer yer yeşil lekeler
export function kuruCimen() {
  const c = tuval(512);
  const g = pikselBoya(c, (u, v) => {
    const n = fbm(u, v, 6, 5, 33), m = fbm(u, v, 24, 3, 34), y = fbm(u, v, 3, 3, 35);
    let k = renkKaristir([128, 112, 66], [182, 162, 104], n);
    k = renkKaristir(k, [96, 112, 60], Math.max(0, y - 0.55) * 1.6); // yeşil lekeler
    const t = (m - 0.5) * 34;
    return [k[0] + t, k[1] + t, k[2] + t * 0.7];
  });
  const r = rastgele(36);
  for (let i = 0; i < 3200; i++) {
    const x = r() * 512, y = r() * 512, l = 3 + r() * 7;
    g.strokeStyle = r() > 0.5 ? 'rgba(214,196,140,0.35)' : 'rgba(84,72,40,0.3)';
    g.lineWidth = 1;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 4, y - l); g.stroke();
  }
  return doku(c);
}

// ---------- Avlu (gerçek fotoğraflara bakılarak) ----------
// Almaşık kemer: kırmızı ve beyaz taşlar sırayla (u ekseni kemer boyunca)
export function almasik({ kirmizi = [150, 62, 52], beyaz = [232, 224, 208] } = {}) {
  const W = 512, H = 64, c = tuval(W, H);
  const g = pikselBoya(c, (u, v) => {
    const n = (fbm(u, v, 16, 3, 71) - 0.5) * 26;
    const k = Math.floor(u * 8) % 2 ? kirmizi : beyaz;
    return [k[0] + n, k[1] + n, k[2] + n];
  });
  g.fillStyle = 'rgba(80,60,50,0.55)';
  for (let i = 0; i <= 8; i++) g.fillRect(i * W / 8 - 1, 0, 3, H);
  return doku(c);
}

// Kurşun kaplama (kubbe ve çatılar): gri levhalar, dikiş çizgileri
export function kursun() {
  const S = 256, c = tuval(S);
  const g = pikselBoya(c, (u, v) => {
    const n = fbm(u, v, 8, 4, 81) * 30 - 15;
    return [134 + n, 140 + n, 146 + n];
  });
  g.strokeStyle = 'rgba(70,74,80,0.6)'; g.lineWidth = 3;
  for (let x = 0; x <= S; x += S / 8) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, S); g.stroke(); }
  g.strokeStyle = 'rgba(70,74,80,0.3)'; g.lineWidth = 2;
  for (let y = 0; y <= S; y += S / 4) { g.beginPath(); g.moveTo(0, y); g.lineTo(S, y); g.stroke(); }
  return doku(c);
}

// Revak kubbelerinin içi: beyaz zemin, ortada kalem işi göbek, kenarda bordür.
// dilimli: true ise orta kubbe gibi ışınsal dilimli ve altın tonlu.
export function kubbeNakis({ dilimli = false, tohum = 1 } = {}) {
  const W = 1024, H = 512, c = tuval(W, H);
  const dilim = dilimli ? 24 : 16;
  pikselBoya(c, (u, v) => {
    const n = fbm(u, v, 12, 3, tohum) * 14 - 7;
    if (dilimli) {
      const a = (u * dilim) % 1, kenar = Math.abs(a - 0.5) > 0.46;
      let k = [176 + n, 140 + n, 82 + n];
      if (kenar) k = [96, 62, 40];
      if (v < 0.05) k = [120, 40, 30];
      const ic = Math.abs(a - 0.5) < 0.18 * Math.sin(Math.min(1, v * 1.4) * Math.PI);
      if (ic && v > 0.08 && v < 0.85) k = [200 + n, 170 + n, 104 + n];
      if (v > 0.9) k = [222, 214, 196];
      return k;
    }
    let k = [236 + n, 230 + n, 216 + n];
    const t = v;
    const petal = 0.2 + 0.05 * Math.abs(Math.sin(u * Math.PI * dilim));
    if (t < 0.025) k = [150, 40, 34];
    else if (t < petal) {
      const iz = Math.abs(Math.sin(u * Math.PI * dilim * 3));
      k = (Math.floor(u * dilim) % 2) ? [40, 40, 44] : [160, 48, 40];
      if (iz > 0.8) k = [214, 178, 92];
    } else if (t < petal + 0.015) k = [40, 40, 44];
    else if (t > 0.82 && t < 0.9) {
      const s = (u * 48) % 1;
      k = Math.abs(s - 0.5) < 0.22 ? [150, 46, 38] : [40, 40, 44];
      if (Math.abs(s - 0.5) < 0.08) k = [214, 178, 92];
    }
    return k;
  });
  const t = doku(c); t.wrapT = THREE.ClampToEdgeWrapping;
  return t;
}

// Pencere üstü lünet çinisi: kobalt zemin üzerinde beyaz ve firuze bitkisel kıvrımlar (temsilî)
export function ciniLunet(tohum = 5) {
  const W = 512, H = 256, c = tuval(W, H), g = c.getContext('2d'), r = rastgele(tohum);
  g.fillStyle = '#1d3f8f'; g.fillRect(0, 0, W, H);
  g.strokeStyle = '#46b3ad'; g.lineWidth = 10; g.strokeRect(5, 5, W - 10, H - 10);
  g.strokeStyle = '#f2efe6'; g.lineWidth = 3; g.strokeRect(14, 14, W - 28, H - 28);
  g.lineCap = 'round';
  for (let i = 0; i < 9; i++) {
    const x0 = 40 + r() * (W - 80), y0 = 50 + r() * (H - 100);
    g.strokeStyle = '#f2efe6'; g.lineWidth = 7 + r() * 5;
    g.beginPath(); g.moveTo(x0, y0);
    g.bezierCurveTo(x0 + 40 + r() * 60, y0 - 70, x0 + 90, y0 + 70, x0 + 130 + r() * 40, y0 - 10);
    g.stroke();
    g.fillStyle = r() > 0.5 ? '#46b3ad' : '#f2efe6';
    g.beginPath(); g.arc(x0 + 130, y0 - 10, 8 + r() * 6, 0, Math.PI * 2); g.fill();
  }
  return doku(c);
}

// Pencere demir parmaklığı (koyu cam üzerinde)
export function demirParmaklik() {
  const S = 256, c = tuval(S, S * 1.6), g = c.getContext('2d');
  const grd = g.createLinearGradient(0, 0, 0, c.height);
  grd.addColorStop(0, '#2b2a28'); grd.addColorStop(1, '#151413');
  g.fillStyle = grd; g.fillRect(0, 0, S, c.height);
  g.strokeStyle = '#4c4a46'; g.lineWidth = 7;
  for (let x = 18; x < S; x += 36) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, c.height); g.stroke(); }
  for (let y = 18; y < c.height; y += 36) { g.beginPath(); g.moveTo(0, y); g.lineTo(S, y); g.stroke(); }
  g.fillStyle = '#5a5751';
  for (let x = 18; x < S; x += 36) for (let y = 18; y < c.height; y += 36) { g.beginPath(); g.arc(x, y, 6, 0, Math.PI * 2); g.fill(); }
  return doku(c);
}

// ---------- Harim (iç mekân), gerçek fotoğraflara bakılarak ----------
// Duvar: bal rengi kesme taş; ~6,8 m'de lacivert kuşak (temsilî süsleme, gerçek yazı değil).
// Doku 4 m genişlik x 20 m yükseklik (UV metre).
export function icDuvarTas() {
  const W = 512, H = 4096, c = tuval(W, H), r = rastgele(57);
  const pxM = H / 20;
  const g = pikselBoya(c, (u, v) => {
    const n = fbm(u, v * 5, 4, 4, 58), m = (fbm(u, v * 5, 32, 2, 59) - 0.5) * 18;
    const k = renkKaristir([206, 188, 152], [230, 216, 184], n);
    return [k[0] + m, k[1] + m, k[2] + m];
  });
  // taş sıraları (0,5 m)
  for (let y = 0; y < H; y += pxM * 0.5) {
    g.fillStyle = 'rgba(150,132,100,0.55)'; g.fillRect(0, y, W, 3);
    let x = r() * 128;
    while (x < W + 128) {
      const w = (0.9 + r() * 0.7) * pxM;
      g.fillStyle = 'rgba(150,132,100,0.55)';
      g.fillRect(x % W, y, 3, pxM * 0.5);
      const ton = (r() - 0.5) * 30;
      g.fillStyle = ton > 0 ? 'rgba(255,245,225,' + (ton / 160) + ')' : 'rgba(90,70,40,' + (-ton / 160) + ')';
      g.fillRect(x % W, y + 3, w, pxM * 0.5 - 3);
      x += w;
    }
  }
  const yy = (m) => H - m * pxM;
  // mermer süpürgelik
  g.fillStyle = '#ece7dc'; g.fillRect(0, yy(0.45), W, 0.45 * pxM);
  g.fillStyle = '#d9d1c0'; g.fillRect(0, yy(0.5), W, 0.05 * pxM);
  // lacivert kuşak (beyaz kıvrımlı bezeme)
  const bant = (m1, m2) => {
    const h = (m2 - m1) * pxM, y0 = yy(m2);
    g.fillStyle = '#1d3a86'; g.fillRect(0, y0, W, h);
    g.fillStyle = '#c9a24a'; g.fillRect(0, y0, W, h * 0.07); g.fillRect(0, y0 + h * 0.93, W, h * 0.07);
    g.strokeStyle = '#efeadf'; g.lineCap = 'round';
    for (let x = 0; x < W; x += h * 1.3) {
      g.lineWidth = h * 0.08;
      g.beginPath(); g.moveTo(x + h * 0.1, y0 + h * 0.75);
      g.bezierCurveTo(x + h * 0.4, y0 + h * 0.1, x + h * 0.7, y0 + h * 0.9, x + h * 1.2, y0 + h * 0.3); g.stroke();
      g.lineWidth = h * 0.05;
      g.beginPath(); g.moveTo(x + h * 0.55, y0 + h * 0.25); g.lineTo(x + h * 0.55, y0 + h * 0.8); g.stroke();
    }
  };
  bant(6.6, 7.4);
  g.fillStyle = '#e4dccb'; g.fillRect(0, yy(13.15), W, 0.25 * pxM);
  g.fillRect(0, yy(18.9), W, 0.3 * pxM);
  return doku(c, { tekrar: [1 / 4, 1 / 20] });
}

// Fil ayağı: düşey panelli kesme taş (24 m yükseklik)
export function ayakTas() {
  const W = 256, H = 2048, c = tuval(W, H), pxM = H / 24;
  const g = pikselBoya(c, (u, v) => {
    const n = fbm(u, v * 8, 4, 4, 61);
    return renkKaristir([204, 186, 150], [228, 214, 182], n);
  });
  g.fillStyle = 'rgba(150,132,100,0.5)';
  for (let y = 0; y < H; y += pxM * 0.55) g.fillRect(0, y, W, 2);
  g.fillStyle = 'rgba(120,104,78,0.45)'; g.fillRect(8, 0, 4, H); g.fillRect(W - 12, 0, 4, H);
  g.fillStyle = 'rgba(255,248,230,0.35)'; g.fillRect(14, 0, 3, H);
  return doku(c, { tekrar: [1, 1 / 24] });
}

// Ana kubbe içi: mavi-mor zemin, kırmızı/altın rumiler, ortada lacivert göbek,
// çevresinde 8 bordo madalyon, eteğe yakın açık renkli bant.
export function kubbeIci2() {
  const W = 2048, H = 1024, c = tuval(W, H);
  const madalyonlar = [];
  for (let i = 0; i < 8; i++) madalyonlar.push((i + 0.5) / 8);
  pikselBoya(c, (u, v) => {
    const n = fbm(u, v, 24, 3, 63) * 16 - 8;
    const desen = Math.abs(Math.sin(u * Math.PI * 64 + Math.sin(v * 40) * 2)) * Math.abs(Math.sin(v * 70 + Math.cos(u * Math.PI * 32) * 1.5));
    let k = [150 + n, 158 + n, 196 + n];
    if (desen > 0.82) k = [176, 64, 54];
    else if (desen > 0.7) k = [210, 176, 98];
    if (v < 0.17) {
      k = [26 + n * 0.5, 44 + n * 0.5, 110 + n];
      if (Math.abs(v - 0.13) < 0.008) k = [212, 176, 92];
      if (v < 0.09 && Math.abs(Math.sin(u * Math.PI * 24)) > 0.85) k = [226, 214, 180];
      if (v < 0.03) k = [212, 176, 92];
    } else if (v < 0.185) k = [212, 176, 92];
    const mv = 0.36;
    for (const mu of madalyonlar) {
      let du = Math.abs(u - mu); if (du > 0.5) du = 1 - du;
      const d = Math.hypot(du * 2 * Math.PI * Math.sin(mv * Math.PI / 2) * 0.55, v - mv);
      if (d < 0.07) {
        k = [110 + n, 34, 34];
        if (d > 0.062) k = [212, 176, 92];
        else if (d < 0.04 && Math.abs(Math.sin((u * 6 + v) * 120)) > 0.7) k = [226, 200, 140];
      }
    }
    if (v > 0.74 && v < 0.77) k = [212, 176, 92];
    else if (v >= 0.77 && v < 0.86) {
      const s = (u * 40) % 1;
      k = [236, 230, 214];
      if (Math.abs(s - 0.5) < 0.18 && v > 0.79 && v < 0.84) k = [176, 64, 54];
    } else if (v >= 0.86) k = [226, 218, 200];
    return k;
  });
  const t = doku(c); t.wrapT = THREE.ClampToEdgeWrapping;
  return t;
}

// Yarım kubbe: nakış + alt kısımda iki sıra kemerli pencere (ışıklı harita ile parlar)
export function yarimKubbe() {
  const W = 1024, H = 512, c = tuval(W, H), e = tuval(W, H);
  const ge = e.getContext('2d'); ge.fillStyle = '#000'; ge.fillRect(0, 0, W, H);
  const g = pikselBoya(c, (u, v) => {
    const n = fbm(u, v, 16, 3, 66) * 16 - 8;
    const desen = Math.abs(Math.sin(u * Math.PI * 32 + Math.sin(v * 30) * 2)) * Math.abs(Math.sin(v * 50 + Math.cos(u * Math.PI * 16) * 1.5));
    let k = [228 + n, 222 + n, 206 + n];
    if (v < 0.5) { k = [150 + n, 158 + n, 196 + n]; if (desen > 0.8) k = [176, 64, 54]; else if (desen > 0.68) k = [210, 176, 98]; }
    if (v < 0.08) k = [26, 44, 110];
    if (Math.abs(v - 0.5) < 0.012) k = [212, 176, 92];
    return k;
  });
  for (const [vy, adet, ph] of [[0.6, 12, 0.12], [0.8, 16, 0.12]]) {
    for (let i = 0; i < adet; i++) {
      const x = (i + 0.5) / adet * W, w = W / adet * 0.42, y = vy * H, h = ph * H;
      for (const [gg, renk, cer] of [[g, '#f7f6f0', '#b33a2e'], [ge, '#fff8ea', null]]) {
        if (cer) { gg.fillStyle = cer; gg.beginPath(); gg.moveTo(x - w / 2 - 4, y + h + 4); gg.lineTo(x - w / 2 - 4, y); gg.arc(x, y, w / 2 + 4, Math.PI, 0); gg.lineTo(x + w / 2 + 4, y + h + 4); gg.fill(); }
        gg.fillStyle = renk; gg.beginPath(); gg.moveTo(x - w / 2, y + h); gg.lineTo(x - w / 2, y); gg.arc(x, y, w / 2, Math.PI, 0); gg.lineTo(x + w / 2, y + h); gg.fill();
      }
    }
  }
  const t = doku(c), te = doku(e);
  t.wrapT = te.wrapT = THREE.ClampToEdgeWrapping;
  return { renk: t, isik: te };
}

// Küçük kemerli açıklıklı taş korkuluk (alfa haritası)
export function kemerliKorkuluk() {
  const W = 256, H = 128, c = tuval(W, H), g = c.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#000';
  for (let i = 0; i < 4; i++) {
    const x = (i + 0.5) * W / 4, w = W / 4 * 0.55, y = H * 0.38, h = H * 0.42;
    g.beginPath(); g.moveTo(x - w / 2, y + h); g.lineTo(x - w / 2, y); g.arc(x, y, w / 2, Math.PI, 0); g.lineTo(x + w / 2, y + h); g.fill();
  }
  return doku(c, { renk: false });
}

// İznik çini panosu: beyaz zemin, kemerli çerçeve, ortada lacivert-kırmızı madalyon, çiçekler
export function iznikPano(tohum = 3) {
  const W = 512, H = 1024, c = tuval(W, H), g = c.getContext('2d'), r = rastgele(tohum);
  g.fillStyle = '#1f4fa0'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#f3f0e8'; g.fillRect(34, 34, W - 68, H - 68);
  for (let y = 17; y < H; y += 34) for (const x of [17, W - 17]) {
    g.fillStyle = '#f3f0e8'; g.beginPath(); g.arc(x, y, 9, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#c8322b'; g.beginPath(); g.arc(x, y, 4, 0, Math.PI * 2); g.fill();
  }
  g.strokeStyle = '#1f4fa0'; g.lineWidth = 14;
  g.beginPath(); g.moveTo(70, H - 60); g.lineTo(70, 300); g.quadraticCurveTo(70, 110, W / 2, 80); g.quadraticCurveTo(W - 70, 110, W - 70, 300); g.lineTo(W - 70, H - 60); g.stroke();
  for (let i = 0; i < 140; i++) {
    const x = 90 + r() * (W - 180), y = 140 + r() * (H - 220), t = r();
    if (t < 0.4) {
      g.fillStyle = r() > 0.5 ? '#1f4fa0' : '#3aa3a0'; g.beginPath(); g.arc(x, y, 7 + r() * 6, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#c8322b'; g.beginPath(); g.arc(x, y, 3, 0, Math.PI * 2); g.fill();
    } else if (t < 0.75) {
      g.strokeStyle = '#2f7d4f'; g.lineWidth = 4; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 20, y - 18, x + 34, y - 4); g.stroke();
    } else { g.fillStyle = '#c8322b'; g.beginPath(); g.ellipse(x, y, 5, 9, r() * 3, 0, Math.PI * 2); g.fill(); }
  }
  const my = H * 0.55;
  g.fillStyle = '#c8322b'; g.beginPath(); g.ellipse(W / 2, my, 120, 170, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#1f4fa0'; g.beginPath(); g.ellipse(W / 2, my, 108, 156, 0, 0, Math.PI * 2); g.fill();
  for (let i = 0; i < 30; i++) {
    g.strokeStyle = r() > 0.5 ? '#3aa3a0' : '#f3f0e8'; g.lineWidth = 3; g.beginPath();
    const a = r() * 6.28; g.moveTo(W / 2, my);
    g.quadraticCurveTo(W / 2 + Math.cos(a) * 60, my + Math.sin(a) * 90, W / 2 + Math.cos(a + 0.6) * 90, my + Math.sin(a + 0.6) * 130); g.stroke();
  }
  g.fillStyle = '#c8322b'; g.beginPath(); g.ellipse(W / 2, my, 26, 40, 0, 0, Math.PI * 2); g.fill();
  return doku(c);
}

// Boyalı ahşap (müezzin mahfili): koyu zemin, kırmızı şerit, bitkisel motifler
export function boyaliAhsap() {
  const W = 512, H = 256, c = tuval(W, H), g = c.getContext('2d'), r = rastgele(71);
  g.fillStyle = '#4a4636'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 260; i++) {
    g.fillStyle = r() > 0.5 ? 'rgba(200,190,160,0.35)' : 'rgba(150,60,50,0.4)';
    g.beginPath(); g.arc(r() * W, r() * H, 3 + r() * 6, 0, Math.PI * 2); g.fill();
  }
  g.fillStyle = '#a3463a'; g.fillRect(0, H * 0.36, W, H * 0.28);
  g.strokeStyle = '#efe2c6'; g.lineWidth = 4;
  for (let x = 0; x < W; x += 64) { g.beginPath(); g.moveTo(x, H * 0.6); g.bezierCurveTo(x + 20, H * 0.36, x + 44, H * 0.64, x + 64, H * 0.42); g.stroke(); }
  g.fillStyle = '#2b2416'; g.fillRect(0, 0, W, 8); g.fillRect(0, H - 8, W, 8);
  return doku(c);
}

// Minber külahı çinisi: lacivert-beyaz-firuze zikzak
export function ciniKulah() {
  const S = 256, c = tuval(S), g = c.getContext('2d');
  g.fillStyle = '#f2efe6'; g.fillRect(0, 0, S, S);
  for (let y = 0; y < S; y += 32) {
    g.fillStyle = (y / 32) % 2 ? '#1f4fa0' : '#3aa3a0';
    g.beginPath(); g.moveTo(0, y + 24);
    for (let x = 0; x <= S; x += 16) g.lineTo(x, y + ((x / 16) % 2 ? 8 : 24));
    g.lineTo(S, y + 32); g.lineTo(0, y + 32); g.fill();
  }
  return doku(c);
}

// Halı: lacivert desenli zemin üzerinde kırmızı saf (namaz sırası) nişleri
export function hali2() {
  const S = 1024, c = tuval(S);
  const g = pikselBoya(c, (u, v) => {
    const n = fbm(u, v, 64, 2, 75) * 30 - 15;
    const desen = Math.abs(Math.sin(u * Math.PI * 96)) * Math.abs(Math.sin(v * Math.PI * 96));
    let k = [34 + n * 0.4, 44 + n * 0.4, 92 + n];
    if (desen > 0.75) k = [160, 140, 96];
    return k;
  });
  const sutun = 6, sira = 4, w = S / sutun, h = S / sira;
  for (let j = 0; j < sira; j++) for (let i = 0; i < sutun; i++) {
    const x = i * w, y = j * h;
    g.fillStyle = '#a3302b';
    g.beginPath(); g.moveTo(x + 18, y + h - 14); g.lineTo(x + 18, y + h * 0.4);
    g.quadraticCurveTo(x + 18, y + h * 0.12, x + w / 2, y + 16); g.quadraticCurveTo(x + w - 18, y + h * 0.12, x + w - 18, y + h * 0.4);
    g.lineTo(x + w - 18, y + h - 14); g.closePath(); g.fill();
    g.strokeStyle = '#e0c27a'; g.lineWidth = 3; g.stroke();
    g.fillStyle = '#8f1f1d'; g.fillRect(x + 30, y + h * 0.55, w - 60, 8);
  }
  return doku(c);
}

// =====================================================================
// AYRINTILI DOKULAR (2. sürüm) — renkler Wikimedia Commons fotoğraflarından ölçüldü
// =====================================================================
export const RENK = {
  // avlu (gün ışığı)
  avluTasA: [186, 174, 152], avluTasB: [216, 206, 186], avluDerz: [146, 136, 118],
  kemerKirmizi: [158, 104, 96], kemerBeyaz: [228, 222, 212],
  granit: [112, 109, 106], mermer: [230, 226, 218],
  kursun: [134, 140, 148], zemin: [150, 150, 146],
  // harim (iç mekân, sıcak ışık)
  icTasA: [204, 186, 152], icTasB: [228, 214, 184],
  icKemerKirmizi: [150, 84, 62], icKemerBeyaz: [232, 222, 202],
  kubbeZemin: [176, 176, 190], lacivert: [26, 36, 82], bordo: [112, 34, 34], altin: [204, 166, 84],
};
const rgb = (k, a = 1) => `rgba(${k[0] | 0},${k[1] | 0},${k[2] | 0},${a})`;

// İnce almaşık kemer taşları: kırmızı (benekli, granit gibi) ve beyaz (damarlı mermer). 8 taş / doku.
export function almasikInce({ kirmizi = RENK.kemerKirmizi, beyaz = RENK.kemerBeyaz, tohum = 81 } = {}) {
  const W = 512, H = 64, c = tuval(W, H), r = rastgele(tohum);
  const g = pikselBoya(c, (u, v, x, y) => {
    const i = Math.floor(u * 8), kir = i % 2 === 0;
    const n = fbm(u, v, 32, 3, tohum + i) - 0.5;
    if (kir) {
      const benek = karma(x, y, tohum) > 0.86 ? -38 : karma(x, y, tohum + 1) > 0.9 ? 30 : 0;
      return [kirmizi[0] + n * 30 + benek, kirmizi[1] + n * 24 + benek * 0.8, kirmizi[2] + n * 22 + benek * 0.8];
    }
    const damar = Math.pow(1 - Math.abs(Math.sin((u * 30 + v * 3 + fbm(u, v, 6, 3, tohum + 9) * 6) * Math.PI)), 14) * 40;
    return [beyaz[0] + n * 14 - damar, beyaz[1] + n * 14 - damar, beyaz[2] + n * 14 - damar * 0.9];
  });
  g.fillStyle = 'rgba(70,60,56,0.7)';
  for (let i = 0; i <= 8; i++) g.fillRect(i * W / 8 - 1, 0, 2, H);
  void r;
  return doku(c);
}

// Granit sütun gövdesi: gri, siyah-beyaz benekli
export function granit(tohum = 91) {
  const S = 256, c = tuval(S);
  pikselBoya(c, (u, v, x, y) => {
    const n = (fbm(u, v, 8, 3, tohum) - 0.5) * 22;
    const h = karma(x, y, tohum);
    const b = h > 0.82 ? -46 : h < 0.08 ? 40 : 0;
    const k = RENK.granit;
    return [k[0] + n + b, k[1] + n + b, k[2] + n + b * 0.95];
  });
  return doku(c);
}

// Büyük, düzensiz taş döşeme (avlu zemini): gri mermer plakalar, aşınmış kenarlar
export function buyukDoseme(tohum = 95) {
  const S = 1024, c = tuval(S), r = rastgele(tohum), hc = tuval(S);
  const g = c.getContext('2d'), hg = hc.getContext('2d');
  pikselBoya(c, (u, v) => { const n = fbm(u, v, 12, 4, tohum) * 30 - 15; const k = RENK.zemin; return [k[0] + n, k[1] + n, k[2] + n * 0.9]; });
  hg.fillStyle = '#fff'; hg.fillRect(0, 0, S, S);
  // sıralar halinde farklı boyda plakalar (1 doku = 6 m)
  const pxM = S / 6;
  let y = 0;
  while (y < S) {
    const h = (0.8 + r() * 0.9) * pxM;
    let x = -r() * pxM;
    while (x < S) {
      const w = (0.9 + r() * 1.4) * pxM;
      const ton = (r() - 0.5) * 34;
      g.fillStyle = ton > 0 ? `rgba(240,240,236,${ton / 120})` : `rgba(40,40,40,${-ton / 120})`;
      g.fillRect(x, y, w, h);
      // damarlar
      if (r() > 0.5) {
        g.strokeStyle = 'rgba(90,92,96,0.25)'; g.lineWidth = 1.5;
        g.beginPath(); g.moveTo(x + r() * w, y); g.bezierCurveTo(x + r() * w, y + h * 0.3, x + r() * w, y + h * 0.6, x + r() * w, y + h); g.stroke();
      }
      g.strokeStyle = 'rgba(60,60,58,0.75)'; g.lineWidth = 3; g.strokeRect(x, y, w, h);
      hg.strokeStyle = '#000'; hg.lineWidth = 6; hg.strokeRect(x, y, w, h);
      x += w;
    }
    y += h;
  }
  return { renk: doku(c), normal: doku(normalHaritasi(hc, 3), { renk: false }) };
}

// Kesme taş duvar (avlu): gri-krem, yer yer daha açık renkli taşlar (fotoğraflardaki gibi)
export function avluDuvarTas(tohum = 97) {
  const t = kesmeTas({ tohum, sira: 8, sutun: 3, renkA: RENK.avluTasA, renkB: RENK.avluTasB, derz: RENK.avluDerz });
  return t;
}

// Lünet: 8 kollu yıldızlı geometrik geçme (r27 fotoğrafındaki gibi) + beyaz rumili bordür
export function yildizLunet(tohum = 99) {
  const W = 512, H = 256, c = tuval(W, H), g = c.getContext('2d');
  g.fillStyle = '#ddd5c8'; g.fillRect(0, 0, W, H);
  const renkler = ['#9a3a30', '#7d7d7b', '#c9a23c', '#2f2f33'];
  const a = 46;
  for (let j = -1; j < H / a + 1; j++) for (let i = -1; i < W / a + 1; i++) {
    const cx = i * a + (j % 2 ? a / 2 : 0), cy = j * a * 0.87;
    // sekiz kollu yıldız
    g.beginPath();
    for (let k = 0; k < 16; k++) { const rr = k % 2 ? a * 0.2 : a * 0.42, an = k * Math.PI / 8; g.lineTo(cx + Math.cos(an) * rr, cy + Math.sin(an) * rr); }
    g.closePath(); g.fillStyle = renkler[(i + j * 3 + 400) % 4]; g.fill();
    g.strokeStyle = '#3a3532'; g.lineWidth = 2; g.stroke();
    // aradaki küçük sekizgenler
    g.beginPath();
    for (let k = 0; k < 8; k++) { const an = k * Math.PI / 4 + Math.PI / 8; g.lineTo(cx + a / 2 + Math.cos(an) * a * 0.12, cy + a * 0.43 + Math.sin(an) * a * 0.12); }
    g.closePath(); g.fillStyle = '#9a3a30'; g.fill(); g.stroke();
  }
  // bordür: koyu zemin üzerine beyaz kıvrım
  const b = 26;
  g.fillStyle = '#2b2b30'; g.fillRect(0, 0, W, b); g.fillRect(0, H - b, W, b); g.fillRect(0, 0, b, H); g.fillRect(W - b, 0, b, H);
  g.strokeStyle = '#e8e2d6'; g.lineWidth = 4;
  for (let x = 0; x < W; x += 30) { g.beginPath(); g.arc(x + 15, H - b / 2, 8, Math.PI, 0); g.stroke(); g.beginPath(); g.arc(x + 15, b / 2, 8, 0, Math.PI); g.stroke(); }
  for (let y = 0; y < H; y += 30) { g.beginPath(); g.arc(b / 2, y + 15, 8, -Math.PI / 2, Math.PI / 2); g.stroke(); g.beginPath(); g.arc(W - b / 2, y + 15, 8, Math.PI / 2, Math.PI * 1.5); g.stroke(); }
  void tohum;
  return doku(c);
}

// Çini lünet (son cemaat yeri): lacivert zemin, beyaz kalın hat benzeri kıvrımlar (temsilî), firuze çerçeve
export function ciniLunet2(tohum = 7) {
  const W = 512, H = 256, c = tuval(W, H), g = c.getContext('2d'), r = rastgele(tohum);
  g.fillStyle = '#1b2f7a'; g.fillRect(0, 0, W, H);
  g.strokeStyle = '#2fa3a0'; g.lineWidth = 12; g.strokeRect(6, 6, W - 12, H - 12);
  g.strokeStyle = '#f2efe6'; g.lineWidth = 3; g.strokeRect(16, 16, W - 32, H - 32);
  g.strokeStyle = '#f4f1ea'; g.lineCap = 'round'; g.lineJoin = 'round';
  // dikey "elif" benzeri çizgiler ve yatay kıvrımlar: yazı izlenimi veren soyut bezeme
  for (let i = 0; i < 11; i++) {
    const x = 50 + i * 40 + (r() - 0.5) * 10;
    g.lineWidth = 7; g.beginPath(); g.moveTo(x, 60 + r() * 30); g.lineTo(x + (r() - 0.5) * 6, 200); g.stroke();
  }
  for (let i = 0; i < 6; i++) {
    const x = 40 + r() * (W - 140), y = 150 + r() * 50;
    g.lineWidth = 6; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + 40, y + 30, x + 90, y + 20, x + 110, y - 10); g.stroke();
  }
  for (let i = 0; i < 18; i++) { g.fillStyle = '#f4f1ea'; g.beginPath(); g.ellipse(40 + r() * (W - 80), 40 + r() * 60, 5, 3, r() * 3, 0, Math.PI * 2); g.fill(); }
  return doku(c);
}

// Şebeke (petek desenli delikli taş pencere): alfa haritası
export function sebeke() {
  const W = 256, H = 384, c = tuval(W, H), g = c.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#000';
  const r = 13, dx = r * 2.25, dy = r * 1.95;
  for (let j = 0; j * dy < H + dy; j++) for (let i = -1; i * dx < W + dx; i++) {
    const x = i * dx + (j % 2 ? dx / 2 : 0), y = j * dy;
    g.beginPath(); for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3 + Math.PI / 6; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.closePath(); g.fill();
  }
  return doku(c, { renk: false });
}

// Pandantif / geçiş bölgesi: beyaz alçı, kırmızı-kahve çizgilerle çizilmiş baklava (mukarnas) yüzeyleri
export function pandantifDoku() {
  const W = 1024, H = 256, c = tuval(W, H), g = c.getContext('2d');
  const gg = pikselBoya(c, (u, v) => { const n = fbm(u, v, 16, 3, 101) * 12 - 6; return [228 + n, 222 + n, 214 + n]; });
  gg.strokeStyle = 'rgba(146,62,50,0.9)'; gg.lineWidth = 3;
  const n = 16;
  for (let i = 0; i < n; i++) {
    const x = (i + 0.5) * W / n, w = W / n;
    // her dilimde iç içe baklavalar (yukarıdan aşağı)
    for (const [yy, s] of [[H * 0.25, 0.42], [H * 0.6, 0.32], [H * 0.86, 0.22]]) {
      gg.beginPath(); gg.moveTo(x, yy - w * s); gg.lineTo(x + w * s, yy); gg.lineTo(x, yy + w * s); gg.lineTo(x - w * s, yy); gg.closePath(); gg.stroke();
      gg.fillStyle = 'rgba(160,150,140,0.18)'; gg.beginPath(); gg.moveTo(x, yy - w * s); gg.lineTo(x + w * s, yy); gg.lineTo(x, yy); gg.closePath(); gg.fill();
    }
    gg.beginPath(); gg.moveTo(i * W / n, 0); gg.lineTo(i * W / n, H); gg.stroke();
  }
  void g;
  const t = doku(c); t.wrapT = THREE.ClampToEdgeWrapping;
  return t;
}

// ---------- Kubbe nakışları (üstten bakış / kutupsal çizim) ----------
// Doku, kubbeye yukarıdan izdüşümle (planar) giydirilir: merkez = kubbe tepesi, kenar = kubbe eteği.
function polar(S, ciz) {
  const c = tuval(S), g = c.getContext('2d');
  g.translate(S / 2, S / 2);
  ciz(g, S / 2);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}
function rumiDal(g, r0, r1, adet, renk, kalin) {
  g.strokeStyle = renk; g.lineWidth = kalin; g.lineCap = 'round';
  for (let i = 0; i < adet; i++) {
    g.save(); g.rotate(i * Math.PI * 2 / adet);
    g.beginPath(); g.moveTo(r0, 0);
    g.bezierCurveTo(r0 + (r1 - r0) * 0.3, (r1 - r0) * 0.35, r0 + (r1 - r0) * 0.7, -(r1 - r0) * 0.35, r1, 0); g.stroke();
    g.beginPath(); g.moveTo(r0 + (r1 - r0) * 0.5, 0);
    g.quadraticCurveTo(r0 + (r1 - r0) * 0.55, (r1 - r0) * 0.25, r0 + (r1 - r0) * 0.72, (r1 - r0) * 0.22); g.stroke();
    g.restore();
  }
}
function palmetHalka(g, r, adet, boy, dolgu, kenar) {
  for (let i = 0; i < adet; i++) {
    g.save(); g.rotate(i * Math.PI * 2 / adet); g.translate(r, 0); g.rotate(Math.PI / 2);
    g.beginPath(); g.moveTo(0, -boy); g.bezierCurveTo(boy * 0.7, -boy * 0.6, boy * 0.6, boy * 0.5, 0, boy * 0.35); g.bezierCurveTo(-boy * 0.6, boy * 0.5, -boy * 0.7, -boy * 0.6, 0, -boy);
    g.fillStyle = dolgu; g.fill(); if (kenar) { g.strokeStyle = kenar; g.lineWidth = 2; g.stroke(); }
    g.restore();
  }
}
function halka(g, r, kalin, renk) { g.strokeStyle = renk; g.lineWidth = kalin; g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.stroke(); }

// Avlu revak kubbeleri: krem zemin, ortada kırmızı-siyah rozet, eteğe yakın bordür (temsilî kalem işi)
export function kubbeAvlu(tohum = 1) {
  return polar(1024, (g, R) => {
    g.fillStyle = '#e9e2d4'; g.fillRect(-R, -R, 2 * R, 2 * R);
    const r = rastgele(tohum);
    for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(120,100,80,${r() * 0.05})`; g.fillRect((r() - 0.5) * 2 * R, (r() - 0.5) * 2 * R, 6, 6); }
    // etek bordürü
    halka(g, R * 0.96, R * 0.05, '#2c2a2c'); halka(g, R * 0.9, 4, '#8f2f26');
    palmetHalka(g, R * 0.95, 48, R * 0.025, '#e9e2d4', null);
    // göbek: dilimli rozet
    palmetHalka(g, R * 0.2, 16, R * 0.09, '#8f2f26', '#2c2a2c');
    palmetHalka(g, R * 0.11, 8, R * 0.06, '#2c2a2c', null);
    g.fillStyle = '#8f2f26'; g.beginPath(); g.arc(0, 0, R * 0.05, 0, Math.PI * 2); g.fill();
    halka(g, R * 0.32, 4, '#2c2a2c');
    rumiDal(g, R * 0.33, R * 0.6, 12, 'rgba(143,47,38,0.9)', 5);
    palmetHalka(g, R * 0.62, 12, R * 0.05, '#2c2a2c', null);
    halka(g, R * 0.7, 3, '#8f2f26');
  });
}

// Son cemaat yeri kubbeleri: aşı boyası / altın tonları, ışınsal kaburgalar, koyu rumiler (r26 fotoğrafı)
export function kubbeSonCemaat({ dilimli = false, tohum = 3 } = {}) {
  return polar(1024, (g, R) => {
    const n = dilimli ? 16 : 24;
    g.fillStyle = '#b8954e'; g.fillRect(-R, -R, 2 * R, 2 * R);
    for (let i = 0; i < n; i++) {
      g.save(); g.rotate(i * Math.PI * 2 / n);
      // dilim zemini: koyu kahve kenarlı, ortası altın
      const a = Math.PI / n;
      g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, R * 0.97, -a, a); g.closePath();
      g.fillStyle = i % 2 ? '#a9843f' : '#c19e55'; g.fill();
      // kaburga (ince koyu şerit)
      g.strokeStyle = '#3b2a1c'; g.lineWidth = R * 0.012;
      g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * R * 0.97, Math.sin(a) * R * 0.97); g.stroke();
      // dilim içinde ince bitkisel kalem işi: orta dal, iki yana küçük yapraklar ve çiçekler
      const yar = (rr) => rr * Math.tan(a) * 0.8;
      g.strokeStyle = '#3b2a1c'; g.lineWidth = R * 0.006;
      g.beginPath(); for (let t = 0.12; t <= 0.95; t += 0.01) { const rr = R * t; g.lineTo(rr, Math.sin(t * 40) * yar(rr) * 0.25); } g.stroke();
      for (let t = 0.16; t < 0.93; t += 0.045) {
        const rr = R * t, w = yar(rr), y0 = Math.sin(t * 40) * w * 0.25, yon = (Math.round(t * 100) % 2) ? 1 : -1;
        g.fillStyle = '#4a3020'; g.beginPath(); g.ellipse(rr, y0 + yon * w * 0.35, R * 0.012, w * 0.22, yon * 0.6, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#efe2bd'; g.beginPath(); g.arc(rr + R * 0.01, y0 - yon * w * 0.3, R * 0.006, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#7a2e22'; g.beginPath(); g.arc(rr + R * 0.01, y0 - yon * w * 0.3, R * 0.003, 0, Math.PI * 2); g.fill();
      }
      // dilim kenarlarında koyu bordür ve krem nokta dizisi
      g.strokeStyle = '#2c2016'; g.lineWidth = R * 0.02; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(-a) * R * 0.97, Math.sin(-a) * R * 0.97); g.stroke();
      for (let t = 0.15; t < 0.95; t += 0.03) { g.fillStyle = '#e8d9b0'; g.beginPath(); g.arc(Math.cos(-a) * R * t, Math.sin(-a) * R * t, R * 0.004, 0, Math.PI * 2); g.fill(); }
      g.restore();
    }
    if (dilimli) { // dalgalı (dilimli) kenar
      g.strokeStyle = '#efe8da'; g.lineWidth = R * 0.05;
      g.beginPath();
      for (let i = 0; i <= 160; i++) { const t = i / 160 * Math.PI * 2; const rr = R * (0.93 + 0.04 * Math.cos(t * n)); g.lineTo(Math.cos(t) * rr, Math.sin(t) * rr); }
      g.stroke();
    }
    halka(g, R * 0.99, R * 0.04, '#efe8da');
    g.fillStyle = '#3b2a1c'; g.beginPath(); g.arc(0, 0, R * 0.08, 0, Math.PI * 2); g.fill();
    palmetHalka(g, R * 0.06, 8, R * 0.03, '#c19e55', null);
    void tohum;
  });
}

// Ana kubbe (harim): lacivert göbek + beyaz yazı halkası izlenimi (soyut), açık lila-gri zemin,
// bordo/lacivert rumi örgü, 8 bordo madalyon, eteğe doğru bantlar (r4, r31, r32 fotoğrafları)
export function kubbeAna() {
  return polar(2048, (g, R) => {
    const r = rastgele(5);
    const L = rgb(RENK.lacivert), B = rgb(RENK.bordo), A = rgb(RENK.altin);
    g.fillStyle = rgb(RENK.kubbeZemin); g.fillRect(-R, -R, 2 * R, 2 * R);
    // 1) sık rumi örgüsü: birbirine geçen yaprak kıvrımları (çok katmanlı, iki renk)
    for (let kat = 0; kat < 14; kat++) {
      const r0 = R * (0.19 + kat * 0.046), adet = Math.round(24 + kat * 5);
      for (let i = 0; i < adet; i++) {
        g.save(); g.rotate((i + (kat % 2) * 0.5) * Math.PI * 2 / adet); g.translate(r0, 0);
        const w = R * 0.022;
        g.strokeStyle = kat % 2 ? 'rgba(112,34,34,0.9)' : 'rgba(26,36,82,0.85)'; g.lineWidth = 2.2;
        g.beginPath(); g.moveTo(-w, -w * 0.6); g.bezierCurveTo(-w * 0.2, -w * 1.6, w * 1.1, -w * 0.8, w * 0.6, w * 0.4); g.stroke();
        g.beginPath(); g.moveTo(w * 0.6, w * 0.4); g.quadraticCurveTo(w * 1.4, w * 0.8, w * 1.8, w * 0.1); g.stroke();
        g.fillStyle = kat % 3 === 0 ? A : (kat % 2 ? B : L);
        g.beginPath(); g.ellipse(w * 0.3, -w * 0.5, w * 0.35, w * 0.18, 0.8, 0, Math.PI * 2); g.fill();
        if (i % 2 === 0) { g.fillStyle = '#f1ece0'; g.beginPath(); g.arc(-w * 0.6, w * 0.5, w * 0.12, 0, Math.PI * 2); g.fill(); }
        g.restore();
      }
    }
    // 2) ince altın noktalar
    for (let i = 0; i < 6000; i++) { const a = r() * Math.PI * 2, rr = R * (0.19 + r() * 0.64); g.fillStyle = r() > 0.6 ? 'rgba(204,166,84,0.9)' : 'rgba(26,36,82,0.6)'; g.fillRect(Math.cos(a) * rr, Math.sin(a) * rr, 2.5, 2.5); }
    // 3) sekiz büyük bordo madalyon (altın çerçeveli, içinde yazı izlenimi veren beyaz kıvrımlar)
    for (let i = 0; i < 8; i++) {
      g.save(); g.rotate(i * Math.PI / 4 + Math.PI / 8); g.translate(R * 0.5, 0);
      g.fillStyle = A; g.beginPath(); g.arc(0, 0, R * 0.098, 0, Math.PI * 2); g.fill();
      palmetHalka(g, R * 0.098, 20, R * 0.012, A, null);
      g.fillStyle = B; g.beginPath(); g.arc(0, 0, R * 0.086, 0, Math.PI * 2); g.fill();
      g.strokeStyle = 'rgba(236,222,186,0.95)'; g.lineCap = 'round';
      for (let k = 0; k < 7; k++) { g.lineWidth = 4; const x = -R * 0.05 + k * R * 0.017; g.beginPath(); g.moveTo(x, -R * 0.05); g.lineTo(x, R * 0.035); g.stroke(); }
      g.lineWidth = 4; g.beginPath(); g.moveTo(-R * 0.06, R * 0.04); g.bezierCurveTo(-R * 0.02, R * 0.07, R * 0.03, R * 0.06, R * 0.06, R * 0.03); g.stroke();
      g.restore();
    }
    // 4) göbek: lacivert, altın çerçeve, beyaz yazı halkası izlenimi, ortada altın rozet
    palmetHalka(g, R * 0.2, 36, R * 0.022, A, L);
    g.fillStyle = L; g.beginPath(); g.arc(0, 0, R * 0.19, 0, Math.PI * 2); g.fill();
    halka(g, R * 0.19, R * 0.008, A);
    g.strokeStyle = '#efeadf'; g.lineCap = 'round';
    for (let i = 0; i < 48; i++) {
      g.save(); g.rotate(i * Math.PI * 2 / 48);
      g.lineWidth = 4; g.beginPath(); g.moveTo(R * 0.105, 0); g.lineTo(R * 0.17, 0); g.stroke();
      if (i % 3 === 0) { g.lineWidth = 3; g.beginPath(); g.arc(R * 0.115, R * 0.012, R * 0.012, 0, Math.PI); g.stroke(); }
      g.restore();
    }
    halka(g, R * 0.095, R * 0.006, A);
    g.fillStyle = A; g.beginPath(); g.arc(0, 0, R * 0.06, 0, Math.PI * 2); g.fill();
    palmetHalka(g, R * 0.05, 12, R * 0.02, L, null);
    // 5) dış bantlar: altın çizgi, sarkık palmet (lale) dizisi, lacivert-bordo şerit
    halka(g, R * 0.83, R * 0.01, A);
    g.fillStyle = '#e8e0d0'; g.beginPath(); g.arc(0, 0, R, 0, Math.PI * 2); g.arc(0, 0, R * 0.845, 0, Math.PI * 2, true); g.fill();
    palmetHalka(g, R * 0.875, 64, R * 0.026, B, L);
    palmetHalka(g, R * 0.92, 96, R * 0.014, L, null);
    halka(g, R * 0.955, R * 0.012, A);
    halka(g, R * 0.98, R * 0.025, L);
  });
}

// Yarım kubbe ve mihrap yarım kubbesi (aynı palet)
export function kubbeYarim() {
  return polar(1024, (g, R) => {
    g.fillStyle = rgb(RENK.kubbeZemin); g.fillRect(-R, -R, 2 * R, 2 * R);
    rumiDal(g, R * 0.2, R * 0.55, 24, 'rgba(112,34,34,0.85)', 4);
    rumiDal(g, R * 0.3, R * 0.7, 24, 'rgba(26,36,82,0.7)', 3);
    palmetHalka(g, R * 0.6, 24, R * 0.03, rgb(RENK.bordo), null);
    g.fillStyle = rgb(RENK.lacivert); g.beginPath(); g.arc(0, 0, R * 0.18, 0, Math.PI * 2); g.fill();
    halka(g, R * 0.18, R * 0.02, rgb(RENK.altin));
    palmetHalka(g, R * 0.1, 10, R * 0.04, rgb(RENK.altin), null);
    g.fillStyle = '#e8e0d0'; g.beginPath(); g.arc(0, 0, R, 0, Math.PI * 2); g.arc(0, 0, R * 0.74, 0, Math.PI * 2, true); g.fill();
    halka(g, R * 0.745, R * 0.015, rgb(RENK.altin));
  });
}

// Mermer madalyon (son cemaat cephesi): kabartma geçme süslemeli beyaz disk (yazı yerine soyut örgü)
export function mermerMadalyon(tohum = 13) {
  const S = 1024, c = tuval(S), hc = tuval(S), r = rastgele(tohum);
  const g = c.getContext('2d'), hg = hc.getContext('2d');
  pikselBoya(c, (u, v) => { const n = fbm(u, v, 6, 4, tohum) * 16 - 8; return [222 + n, 222 + n, 224 + n]; });
  hg.fillStyle = '#777'; hg.fillRect(0, 0, S, S);
  const R = S / 2;
  for (const [gg, cizgi, dolgu] of [[g, 'rgba(150,150,156,0.9)', null], [hg, '#fff', null]]) {
    gg.save(); gg.translate(R, R);
    gg.lineCap = 'round'; gg.lineJoin = 'round';
    gg.strokeStyle = cizgi; gg.lineWidth = 22; gg.beginPath(); gg.arc(0, 0, R * 0.94, 0, Math.PI * 2); gg.stroke();
    gg.lineWidth = 8; gg.beginPath(); gg.arc(0, 0, R * 0.84, 0, Math.PI * 2); gg.stroke();
    // iç içe örgü (kabartma şeritler)
    const rr = rastgele(tohum);
    for (let i = 0; i < 26; i++) {
      gg.lineWidth = 10 + rr() * 8;
      const a = rr() * Math.PI * 2, b = a + 1 + rr() * 2.5, r1 = R * (0.15 + rr() * 0.6), r2 = R * (0.15 + rr() * 0.6);
      gg.beginPath(); gg.moveTo(Math.cos(a) * r1, Math.sin(a) * r1);
      gg.bezierCurveTo(Math.cos(a + 0.6) * R * 0.75, Math.sin(a + 0.6) * R * 0.75, Math.cos(b - 0.6) * R * 0.2, Math.sin(b - 0.6) * R * 0.2, Math.cos(b) * r2, Math.sin(b) * r2);
      gg.stroke();
    }
    gg.restore();
    void dolgu;
  }
  void r;
  return { renk: doku(c), normal: doku(normalHaritasi(hc, 6), { renk: false }) };
}

// Kitabe (son cemaat cephesi üstündeki mermer yazı panoları): kabartma soyut örgü
export function mermerKitabe(tohum = 17) {
  const W = 1024, H = 192, c = tuval(W, H), hc = tuval(W, H);
  const g = c.getContext('2d'), hg = hc.getContext('2d');
  pikselBoya(c, (u, v) => { const n = fbm(u, v, 8, 4, tohum) * 14 - 7; return [214 + n, 212 + n, 206 + n]; });
  hg.fillStyle = '#666'; hg.fillRect(0, 0, W, H);
  const rr = rastgele(tohum);
  for (const [gg, renk] of [[g, 'rgba(120,118,114,0.9)'], [hg, '#fff']]) {
    gg.strokeStyle = renk; gg.lineWidth = 10; gg.strokeRect(10, 10, W - 20, H - 20);
    gg.lineCap = 'round';
    for (let i = 0; i < 40; i++) {
      const x = 40 + (i / 40) * (W - 80);
      gg.lineWidth = 7; gg.beginPath(); gg.moveTo(x, 40 + rr() * 30); gg.lineTo(x + (rr() - 0.5) * 10, H - 44); gg.stroke();
      if (i % 3 === 0) { gg.lineWidth = 6; gg.beginPath(); gg.moveTo(x - 20, H - 60); gg.bezierCurveTo(x, H - 30, x + 30, H - 40, x + 50, H - 70); gg.stroke(); }
    }
  }
  return { renk: doku(c), normal: doku(normalHaritasi(hc, 5), { renk: false }) };
}

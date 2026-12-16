// ANKARA KALESİ — tamamen kodla kurulan temsilî canlandırma.
// İç Kale: andezit surlar (14–16 m), beşgen burçlar, Hisar Kapısı, devşirme mermer taşlar,
// Ak Kale (en yüksek nokta, merdivenle çıkılır), Alâeddin Camii (içine girilir) ve renkli Ankara evleri.
// Dış Kale: yer yer yıkık dış surlar ve yuvarlak kuleler. Çevrede Ankara'nın evleri.
// Ölçek: 1 birim = 1 m. Plan küçültülmüştür (gerçek İç Kale yaklaşık 350 × 150 m).
import * as THREE from 'three';
import { gezintiBaslat } from '../engine/motor.js';
import * as D from '../engine/dokular.js';
import { agaclar, uzakEvler } from '../engine/dogal.js';
import { duvar, birlestir } from '../engine/mimari.js';
import { patina } from '../engine/patina.js';
import { TABELALAR, BOLGELER, UYARI, KARSILAMA } from '../veri/ankara.js';

// ---------- Plan ----------
const KAL = 3;        // sur kalınlığı
const SUR_H = 13;     // surun iç zeminden yüksekliği (kaynak: 14–16 m, dış yüzde arazi daha alçak)
const TABAN = -13;    // sur ve burçların temel alt seviyesi
// İç Kale'nin iç sınırı (saat yönünde değil; sıra önemli değil). İlk köşe Hisar Kapısı.
const P = [
  [0, 38], [12, 37], [24, 35], [36, 32], [48, 27], [58, 20], [66, 11], [70, 0], [68, -10], [62, -19],
  [52, -26], [40, -31], [27, -34], [14, -36], [0, -37], [-14, -36], [-28, -34], [-41, -30], [-52, -24],
  [-61, -16], [-67, -6], [-69, 4], [-66, 14], [-59, 22], [-49, 28], [-37, 32], [-24, 35], [-12, 37],
];
const KAPI = { x0: -1.7, x1: 1.7, z0: 36.4, z1: 42.6 };       // geçit (yürünebilir)
const KAPI_EVI = { x0: -6, x1: 6, z0: 37, z1: 42 };           // kapı yapısının gövdesi
const YOL_Z = 42.5;                                            // kapının dış ağzı
const AK = { x0: 50, x1: 62, z0: -7, z1: 7, y: 17 };           // surlardan (13 m) yüksek: kalenin en yüksek noktası           // Ak Kale üst düzlüğü
const MERDIVEN = { x0: 31, x1: 50, z0: -1.6, z1: 1.6, basamak: 0.475 };
const CAMI = { x0: -38, x1: -22, z0: -14, z1: 6, k: 0.9, h: 7.5, kapiZ0: -5.1, kapiZ1: -2.9 };
const EVLER = [
  // [x, z, en, derinlik, dönüş (rad), renk]
  [14, 20, 8, 7, 0, 0], [26, 22, 9, 7, 0.06, 1], [-12, 22, 8, 8, -0.05, 2], [-24, 24, 8, 7, 0.1, 3],
  [16, -14, 9, 8, 0, 4], [28, -17, 8, 7, -0.08, 5], [4, -23, 8, 7, 0.05, 1], [-9, -16, 8, 8, 0, 0],
  [36, 13, 8, 7, 0.12, 2], [42, -14, 8, 8, -0.04, 3], [-48, 10, 8, 7, 0.08, 4], [-50, -7, 7, 8, 0, 5],
  [-12, 6, 7, 7, 0.03, 5], [26, 4, 8, 6, 0, 0],
];
const EV_RENK = [0xf2cf63, 0xec8d6f, 0x96d3c4, 0xf4ede2, 0xc6a3dc, 0x8fb9e0];

// ---------- Geometri yardımcıları ----------
const smooth = THREE.MathUtils.smoothstep;
const kenarlar = P.map((a, i) => [a, P[(i + 1) % P.length]]);
function icindeMi(x, z) {
  let ic = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const [xi, zi] = P[i], [xj, zj] = P[j];
    if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) ic = !ic;
  }
  return ic;
}
function parcaUzaklik(x, z, [ax, az], [bx, bz]) {
  const dx = bx - ax, dz = bz - az;
  const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
  return Math.hypot(x - ax - t * dx, z - az - t * dz);
}
// İç sınıra işaretli uzaklık (içeride eksi)
function sd(x, z) {
  let d = Infinity;
  for (const [a, b] of kenarlar) d = Math.min(d, parcaUzaklik(x, z, a, b));
  return icindeMi(x, z) ? -d : d;
}
function disNormal(a, b) {
  const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz);
  let nx = dz / l, nz = -dx / l;
  const mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2;
  if (nx * mx + nz * mz < 0) { nx = -nx; nz = -nz; }
  return [nx, nz];
}

function araziY(x, z) {
  const s = sd(x, z);
  if (s < 0) return -0.6;
  let y = -1.2 - 7.5 * smooth(s - KAL, 0, 28) - 0.09 * Math.max(0, s - 34);
  y += (D.fbm(x / 400 + 0.5, z / 400 + 0.5, 4, 4, 7) - 0.5) * 7 * smooth(s, 8, 40);
  y = Math.max(y, -40);
  // kapıdan aşağı inen yokuş yol
  if (z > YOL_Z - 4 && Math.abs(x) < 9) {
    const ry = z < YOL_Z ? 0 : -(z - YOL_Z) * 0.2;
    const w = 1 - smooth(Math.abs(x), 3.5, 8.5);
    y = THREE.MathUtils.lerp(y, ry, w * smooth(z, YOL_Z - 4, YOL_Z - 1) + (z > YOL_Z - 1 ? 0 : 0));
    if (Math.abs(x) < 3.5 && z >= YOL_Z - 1) y = ry;
  }
  return y;
}

// Dünya koordinatına göre UV (taş derzleri bütün parçalarda aynı boyda görünsün)
function dunyaUV(g, sx = 3, sy = sx, oy = 0) {
  g = g.index ? g.toNonIndexed() : g;
  if (!g.attributes.normal) g.computeVertexNormals();
  const p = g.attributes.position, n = g.attributes.normal;
  const uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), nx = n.getX(i), ny = n.getY(i), nz = n.getZ(i);
    if (Math.abs(ny) > 0.7) { uv[i * 2] = x / sx; uv[i * 2 + 1] = z / sx; }
    else { const h = Math.hypot(nx, nz) || 1; uv[i * 2] = (x * -nz + z * nx) / h / sx; uv[i * 2 + 1] = (y - oy) / sy; }
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return g;
}
const kutu = (w, h, d, x, y, z, ry = 0) => {
  const g = new THREE.BoxGeometry(w, h, d);
  g.rotateY(ry); g.translate(x, y, z);
  return g;
};
const yerlesik = (g, x, y, z, ry = 0) => { g.rotateY(ry); g.translate(x, y, z); return g; };

// ---------- Dokular ----------
function tuvalDoku(w, h, ciz, tekrar = true) {
  const c = D.tuval(w, h); ciz(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  if (tekrar) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}
// Ankara evi üst kat cephesi: ahşap çatkı (dikme, kuşak, çapraz payanda) ve pencere. 3,2 m × 3 m
function cepheDokusu() {
  return tuvalDoku(256, 256, (g, W, H) => {
    g.fillStyle = '#f7f3ea'; g.fillRect(0, 0, W, H);
    const r = D.rastgele(5);
    for (let i = 0; i < 1400; i++) { g.fillStyle = `rgba(${r() > 0.5 ? '255,255,255' : '160,150,130'},0.08)`; g.fillRect(r() * W, r() * H, 3, 3); }
    g.fillStyle = '#6b4a2e'; g.strokeStyle = '#6b4a2e';
    g.fillRect(0, 0, W, 12); g.fillRect(0, H - 14, W, 14);        // kuşaklar
    g.fillRect(0, 0, 10, H); g.fillRect(W - 10, 0, 10, H);         // dikmeler
    g.lineWidth = 9;
    g.beginPath(); g.moveTo(10, H - 14); g.lineTo(62, 12); g.stroke();
    g.beginPath(); g.moveTo(W - 10, H - 14); g.lineTo(W - 62, 12); g.stroke();
    // pencere
    g.fillStyle = '#5a3c22'; g.fillRect(78, 46, 100, 150);
    g.fillStyle = '#ffffff'; g.fillRect(84, 52, 88, 138);
    const cam = g.createLinearGradient(0, 56, 0, 186);
    cam.addColorStop(0, '#2c4f63'); cam.addColorStop(1, '#14232d');
    g.fillStyle = cam; g.fillRect(90, 58, 76, 126);
    g.fillStyle = '#ffffff'; g.fillRect(126, 58, 4, 126); g.fillRect(90, 104, 76, 4);
    g.fillStyle = 'rgba(255,255,255,0.18)'; g.beginPath(); g.moveTo(92, 60); g.lineTo(120, 60); g.lineTo(92, 100); g.fill();
    g.fillStyle = '#5a3c22'; g.fillRect(70, 196, 116, 10);          // pencere denizliği
  });
}
// Zemin kat: kireç sıvalı taş, küçük kafesli pencere
function zeminKatDokusu() {
  return tuvalDoku(256, 256, (g, W, H) => {
    g.fillStyle = '#d9cdb8'; g.fillRect(0, 0, W, H);
    const r = D.rastgele(9);
    for (let i = 0; i < 90; i++) {
      g.fillStyle = `rgba(${110 + r() * 40},${100 + r() * 30},${90 + r() * 20},0.35)`;
      g.beginPath(); g.ellipse(r() * W, r() * H, 10 + r() * 14, 6 + r() * 8, 0, 0, Math.PI * 2); g.fill();
    }
    g.fillStyle = '#4a3420'; g.fillRect(96, 70, 64, 70);
    g.strokeStyle = '#c9b48c'; g.lineWidth = 3;
    for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(96 + i * 16, 70); g.lineTo(96 + i * 16, 140); g.stroke(); }
    g.fillStyle = '#6b4a2e'; g.fillRect(0, 0, W, 8);
  });
}
function kiremitDokusu() {
  return tuvalDoku(256, 256, (g, W, H) => {
    g.fillStyle = '#a3412c'; g.fillRect(0, 0, W, H);
    const r = D.rastgele(3);
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
      const o = (y % 2) * 16;
      g.fillStyle = `hsl(${10 + r() * 10}, ${55 + r() * 15}%, ${32 + r() * 14}%)`;
      g.beginPath(); g.ellipse(x * 32 + o + 16, y * 32 + 18, 15, 17, 0, 0, Math.PI); g.fill();
      g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(x * 32 + o, y * 32 + 30, 32, 2);
    }
  });
}
function ahsapDokusu() {
  return tuvalDoku(256, 256, (g, W, H) => {
    g.fillStyle = '#7a5232'; g.fillRect(0, 0, W, H);
    const r = D.rastgele(8);
    for (let i = 0; i < 8; i++) {
      g.fillStyle = `rgba(${90 + r() * 40},${55 + r() * 25},${30 + r() * 15},0.6)`; g.fillRect(0, i * 32, W, 30);
      g.fillStyle = 'rgba(40,24,12,0.6)'; g.fillRect(0, i * 32 + 30, W, 2);
    }
    for (let i = 0; i < 300; i++) { g.fillStyle = 'rgba(50,30,15,0.18)'; g.fillRect(r() * W, r() * H, 20 + r() * 40, 1); }
  });
}
// Bizans dönemi yazıtlı taş (yazı temsilîdir)
function yazitDokusu() {
  return tuvalDoku(512, 192, (g, W, H) => {
    g.fillStyle = '#e9e4d8'; g.fillRect(0, 0, W, H);
    const r = D.rastgele(12);
    for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(120,110,95,${r() * 0.15})`; g.fillRect(r() * W, r() * H, 4, 4); }
    g.strokeStyle = '#b9b09c'; g.lineWidth = 6; g.strokeRect(10, 10, W - 20, H - 20);
    g.fillStyle = '#6f6656'; g.font = 'bold 34px Georgia, serif'; g.textAlign = 'center';
    ['ΑΓΚΥΡΑ ΜΗΤΡΟΠΟΛΙΣ', 'ΤΗΣ ΓΑΛΑΤΙΑΣ ✝ ΙΩ', 'ΚΑΙ ΛΕΟΝΤΟΣ ΒΑΣΙΛ'].forEach((s, i) => g.fillText(s, W / 2, 62 + i * 46));
  }, false);
}
// Türk bayrağı (oranlar TS 2864 / 2893 sayılı Kanun'a yakın)
function bayrakDokusu() {
  return tuvalDoku(600, 400, (g, W, H) => {
    g.fillStyle = '#e30a17'; g.fillRect(0, 0, W, H);
    const G = H; // bayrağın eni
    const ax = 0.5 * G, r1 = 0.25 * G, bx = ax + 0.0625 * G, r2 = 0.2 * G;
    g.fillStyle = '#fff'; g.beginPath(); g.arc(ax, H / 2, r1, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#e30a17'; g.beginPath(); g.arc(bx, H / 2, r2, 0, Math.PI * 2); g.fill();
    const yx = bx + r2 + 0.0333 * G + 0.125 * G, yr = 0.125 * G;
    g.fillStyle = '#fff'; g.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = Math.PI + (i * Math.PI) / 5, rr = i % 2 ? yr * 0.382 : yr;
      g.lineTo(yx + Math.cos(a) * rr, H / 2 + Math.sin(a) * rr);
    }
    g.closePath(); g.fill();
  }, false);
}

const engeller = [];      // dairesel: [x, z, r]
const kutuEngeller = [];  // dikdörtgen: {x0, x1, z0, z1, merkez:[x,z], ry}
const disSurlar = [];     // dış sur parçaları: [a, b]

gezintiBaslat({
  ad: { tr: 'Ankara Kalesi', en: 'Ankara Castle' },
  ses: 'ankara',
  karsilama: KARSILAMA,
  gunes: { yukseklik: 42, yon: 215 },
  gunesGucu: 3.3,
  yarimKure: 0.75,
  gok: { turbidity: 2.4, rayleigh: 2.4 },
  sisRengi: 0xd2d9df,
  sis: [220, 1500],
  golgeAlani: 85,
  baslangic: { x: 0, z: 86, bakis: 0 },
  harita: { x0: -150, x1: 150, z0: -110, z1: 140, olcek: 1.7 },

  async kur(ortam) {
    const { sahne } = ortam;
    ortam.ilerleme(0.05, { tr: 'Tepe şekilleniyor…', en: 'Shaping the hill…' });
    await new Promise((c) => setTimeout(c, 20));

    // ---- Arazi ----
    const cimen = D.kuruCimen();
    const kaya = D.kaya(17);
    {
      const geo = new THREE.PlaneGeometry(700, 700, 280, 280);
      geo.rotateX(-Math.PI / 2);
      const p = geo.attributes.position, renk = new Float32Array(p.count * 3);
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), z = p.getZ(i), y = araziY(x, z);
        p.setY(i, y);
        const n = D.fbm(x / 160 + 0.5, z / 160 + 0.5, 5, 3, 21);
        const yol = Math.abs(x) < 4 && z > YOL_Z - 1 ? 1 : 0;
        renk.set(yol ? [1.05, 0.95, 0.85] : [0.98 + n * 0.15, 0.98 + n * 0.1, 0.82], i * 3);
      }
      geo.setAttribute('color', new THREE.BufferAttribute(renk, 3));
      geo.computeVertexNormals();
      const uv = geo.attributes.uv;
      for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / 12, p.getZ(i) / 12);
      const mat = new THREE.MeshStandardMaterial({ map: cimen, vertexColors: true, roughness: 0.97 });
      mat.onBeforeCompile = (sh) => {
        sh.uniforms.kayaHarita = { value: kaya.renk };
        sh.vertexShader = sh.vertexShader
          .replace('#include <common>', '#include <common>\nvarying vec3 vDN; varying vec3 vDP;')
          .replace('#include <begin_vertex>', '#include <begin_vertex>\nvDN = normalize(mat3(modelMatrix) * objectNormal); vDP = (modelMatrix * vec4(transformed, 1.0)).xyz;');
        sh.fragmentShader = sh.fragmentShader
          .replace('#include <common>', '#include <common>\nuniform sampler2D kayaHarita; varying vec3 vDN; varying vec3 vDP;')
          .replace('#include <map_fragment>', `#include <map_fragment>
            {
              vec3 k = texture2D(kayaHarita, vDP.xz * 0.08 + vDP.y * 0.05).rgb * vec3(0.95, 0.88, 0.84);
              float egim = 1.0 - smoothstep(0.8, 0.95, vDN.y);
              diffuseColor.rgb = mix(diffuseColor.rgb, k * 1.1, egim * 0.9);
            }`);
      };
      const arazi = new THREE.Mesh(geo, mat);
      arazi.receiveShadow = true;
      sahne.add(arazi);
      // uzak düzlük (şehrin yayıldığı ova)
      const g2 = new THREE.PlaneGeometry(6000, 6000, 60, 60);
      g2.rotateX(-Math.PI / 2);
      const q = g2.attributes.position;
      for (let i = 0; i < q.count; i++) {
        const x = q.getX(i), z = q.getZ(i), r = Math.hypot(x, z);
        q.setY(i, -40 - 30 * (1 - smooth(r, 320, 420)) + smooth(r, 1200, 2800) * 260 * D.fbm(x / 8000 + 0.5, z / 8000 + 0.5, 4, 4, 31));
      }
      g2.computeVertexNormals();
      const uv2 = g2.attributes.uv;
      for (let i = 0; i < uv2.count; i++) uv2.setXY(i, q.getX(i) / 40, q.getZ(i) / 40);
      const uzakC = cimen.clone(); uzakC.needsUpdate = true;
      sahne.add(new THREE.Mesh(g2, new THREE.MeshStandardMaterial({ map: uzakC, color: 0xd8ccb0, roughness: 1 })));
    }

    // Kapıya çıkan Arnavut kaldırımlı yokuş
    {
      const L = 100, g = new THREE.PlaneGeometry(7.4, L, 6, 200);
      g.rotateX(-Math.PI / 2); g.translate(0, 0, YOL_Z - 0.5 + L / 2);
      const p = g.attributes.position, uv = g.attributes.uv;
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), z = p.getZ(i);
        p.setY(i, araziY(x, z) + 0.04);
        uv.setXY(i, x / 3, z / 3);
      }
      g.computeVertexNormals();
      const pt = D.parkeTasi({ tohum: 43, renkA: [112, 102, 92], renkB: [160, 148, 132] });
      const yol = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: pt.renk, normalMap: pt.normal, roughness: 0.92, polygonOffset: true, polygonOffsetFactor: -2 }));
      yol.receiveShadow = true; sahne.add(yol);
    }

    // İç Kale zemini: Arnavut kaldırımı
    {
      const sekil = new THREE.Shape(P.map(([x, z]) => new THREE.Vector2(x, -z)));
      const g = new THREE.ShapeGeometry(sekil);
      g.rotateX(-Math.PI / 2);
      const p = g.attributes.position, uv = g.attributes.uv;
      for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 2.4, p.getZ(i) / 2.4);
      const pt = D.parkeTasi({ tohum: 41, renkA: [118, 110, 102], renkB: [168, 158, 142] });
      const zemin = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: pt.renk, normalMap: pt.normal, roughness: 0.92 }));
      zemin.receiveShadow = true;
      sahne.add(zemin);
    }

    // ---- Malzemeler ----
    ortam.ilerleme(0.25, { tr: 'Andezit surlar örülüyor…', en: 'Building the andesite walls…' });
    await new Promise((c) => setTimeout(c, 20));
    const andezit = D.kesmeTas({ tohum: 51, sira: 6, sutun: 4, renkA: [96, 88, 84], renkB: [140, 128, 118], derz: [66, 60, 56] });
    const mSur = patina(new THREE.MeshStandardMaterial({ map: andezit.renk, normalMap: andezit.normal, roughness: 0.93 }), { leke: 0.4, akinti: 0.35, nem: 0.3, zemin: -2 });
    const mMermer = new THREE.MeshStandardMaterial({ map: D.mermer({ tohum: 3 }), roughness: 0.55 });
    const mTas = (() => {
      const t = D.kesmeTas({ tohum: 63, sira: 8, sutun: 4, renkA: [176, 160, 136], renkB: [206, 192, 168], derz: [128, 116, 98] });
      return patina(new THREE.MeshStandardMaterial({ map: t.renk, normalMap: t.normal, roughness: 0.9 }), { leke: 0.3, akinti: 0.3, nem: 0.3 });
    })();
    const mAhsap = new THREE.MeshStandardMaterial({ map: ahsapDokusu(), roughness: 0.8 });
    const mKiremit = new THREE.MeshStandardMaterial({ map: kiremitDokusu(), roughness: 0.85 });
    const mZeminKat = new THREE.MeshStandardMaterial({ map: zeminKatDokusu(), roughness: 0.95 });
    const cephe = cepheDokusu();
    const mCepheler = EV_RENK.map((r) => new THREE.MeshStandardMaterial({ map: cephe, color: r, roughness: 0.9 }));
    const ekle = (geolar, mat, golge = true) => {
      const m = new THREE.Mesh(birlestir(geolar), mat);
      m.castShadow = golge; m.receiveShadow = true;
      sahne.add(m);
      return m;
    };

    // ---- İç Kale surları ----
    const surGeo = [], mermerGeo = [];
    kenarlar.forEach(([a, b], i) => {
      const [nx, nz] = disNormal(a, b);
      const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz);
      const ux = dx / L, uz = dz / L;
      let t0 = -KAL * 0.4, t1 = L + KAL * 0.4;
      if (i === 0) t0 = KAPI_EVI.x1 - a[0];          // kapı yapısına yer bırak
      if (i === kenarlar.length - 1) t1 = L - (b[0] - KAPI_EVI.x0) * 1.0;
      const tm = (t0 + t1) / 2, ry = -Math.atan2(dz, dx);
      const cx = a[0] + ux * tm + nx * KAL / 2, cz = a[1] + uz * tm + nz * KAL / 2;
      surGeo.push(dunyaUV(kutu(t1 - t0, SUR_H - TABAN, KAL, cx, (SUR_H + TABAN) / 2, cz, ry)));
      // mazgallı siper (dış yarıda)
      for (let t = t0 + 1; t < t1 - 0.6; t += 2.1) {
        const mx = a[0] + ux * t + nx * (KAL - 0.35), mz = a[1] + uz * t + nz * (KAL - 0.35);
        surGeo.push(dunyaUV(kutu(1.1, 1.3, 0.7, mx, SUR_H + 0.65, mz, ry)));
      }
    });
    // Burçlar: kapı dışındaki her köşede, sivri ucu dışarı bakan beşgen
    const burcGeo = [];
    P.forEach((v, i) => {
      if (i === 0) return;
      const n1 = disNormal(P[(i - 1 + P.length) % P.length], v), n2 = disNormal(v, P[(i + 1) % P.length]);
      let nx = n1[0] + n2[0], nz = n1[1] + n2[1];
      const l = Math.hypot(nx, nz); nx /= l; nz /= l;
      const R = i % 3 === 0 ? 4.6 : 4;
      const cx = v[0] + nx * (KAL + 2.2), cz = v[1] + nz * (KAL + 2.2);
      const aci = Math.atan2(nx, nz);
      const H = SUR_H + 2.4;
      const g = new THREE.CylinderGeometry(R, R * 1.08, H - TABAN, 5);
      burcGeo.push(dunyaUV(yerlesik(g, cx, (H + TABAN) / 2, cz, aci)));
      const korniz = new THREE.CylinderGeometry(R + 0.25, R + 0.25, 0.5, 5);
      burcGeo.push(dunyaUV(yerlesik(korniz, cx, H - 0.25, cz, aci)));
      for (let k = 0; k < 10; k++) {
        const a = aci + (k * Math.PI) / 5, rr = k % 2 ? R * 0.78 : R * 0.95;
        burcGeo.push(dunyaUV(kutu(0.9, 1.2, 0.6, cx + Math.sin(a) * rr, H + 0.6, cz + Math.cos(a) * rr, a)));
      }
      engeller.push([cx, cz, R * 1.08 + 0.2]);
      // kapıya yakın burçlarda devşirme mermerler
      if (Math.abs(cx) < 30 && cz > 30) {
        const r = D.rastgele(i * 7 + 1);
        for (let k = 0; k < 4; k++) {
          const a = aci + (r() - 0.5) * 1.6, rr = R * Math.cos(Math.PI / 5) + 0.02;
          const g2 = kutu(0.9 + r() * 0.9, 0.5 + r() * 0.4, 0.1, cx + Math.sin(a) * rr, 1 + r() * 9, cz + Math.cos(a) * rr, a);
          mermerGeo.push(g2);
        }
      }
    });
    ekle(surGeo, mSur);
    ekle(burcGeo, mSur);

    // ---- Hisar Kapısı ----
    {
      const k = KAPI_EVI;
      const { geo } = duvar({ uzunluk: k.x1 - k.x0, yukseklik: SUR_H + 2, kalinlik: k.z1 - k.z0, acikliklar: [{ u: (k.x1 - k.x0) / 2, alt: 0, gen: 3.8, yuk: 6.4, tip: 'yuvarlak' }] });
      geo.translate(k.x0, 0, k.z0);
      const kapiGeo = [dunyaUV(geo), dunyaUV(kutu(k.x1 - k.x0, -TABAN, k.z1 - k.z0, 0, TABAN / 2, (k.z0 + k.z1) / 2))];
      for (let x = k.x0 + 0.6; x < k.x1; x += 2.2) kapiGeo.push(dunyaUV(kutu(1.1, 1.3, 0.7, x, SUR_H + 2.65, k.z1 - 0.35)));
      ekle(kapiGeo, mSur);
      // kemer çevresi ve kitabe (mermer)
      const kemer = new THREE.TorusGeometry(2.15, 0.28, 8, 24, Math.PI);
      mermerGeo.push(yerlesik(kemer, 0, 4.5, k.z1 + 0.05));
      const kitabe = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 1.35), new THREE.MeshStandardMaterial({ map: yazitDokusu(), roughness: 0.6 }));
      kitabe.position.set(0, 8.1, k.z1 + 0.04); sahne.add(kitabe);
      // devşirme: yan yatırılmış sütun gövdeleri ve mermer bloklar
      const r = D.rastgele(77);
      for (const [x, y, l] of [[-3.8, 10.4, 3.2], [3.6, 11.5, 2.6], [-2.5, 2.2, 1.8], [4.2, 1.4, 1.6]]) {
        const s = new THREE.CylinderGeometry(0.34, 0.34, l, 16); s.rotateZ(Math.PI / 2);
        mermerGeo.push(yerlesik(s, x, y, k.z1 - 0.05));
      }
      for (let i = 0; i < 14; i++) {
        const x = k.x0 + 0.7 + r() * (k.x1 - k.x0 - 1.4);
        const y = 0.8 + r() * 12;
        if (Math.abs(x) < 2.8 && y < 8.9) continue; // kemerin ve kitabenin yerini kapatma
        mermerGeo.push(kutu(0.8 + r() * 1.1, 0.45 + r() * 0.4, 0.12, x, y, k.z1 + 0.02));
      }
      // açık duran ahşap kapı kanatları (geçidin iç yüzlerine yaslı)
      const kanat = new THREE.MeshStandardMaterial({ map: ahsapDokusu(), roughness: 0.7, color: 0x8a6a4a });
      for (const s of [-1, 1]) {
        const m = new THREE.Mesh(new THREE.BoxGeometry(0.12, 4.6, 1.85), kanat);
        m.position.set(s * 1.82, 2.3, k.z0 + 1.1); m.castShadow = true; sahne.add(m);
      }
    }
    // surların dış yüzünde dağınık devşirme taşlar
    {
      const r = D.rastgele(91);
      kenarlar.forEach(([a, b], i) => {
        if (i > 3 && i < kenarlar.length - 4) return; // kapı çevresindeki surlar
        const [nx, nz] = disNormal(a, b);
        const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), ry = -Math.atan2(dz, dx);
        for (let k = 0; k < 6; k++) {
          const t = 1 + r() * (L - 2);
          const x = a[0] + dx / L * t + nx * (KAL + 0.03), z = a[1] + dz / L * t + nz * (KAL + 0.03);
          if (Math.abs(x) < KAPI_EVI.x1 + 0.5) continue;
          mermerGeo.push(kutu(0.8 + r() * 1.2, 0.45 + r() * 0.45, 0.12, x, 0.5 + r() * 11, z, ry));
        }
      });
    }
    ekle(mermerGeo, mMermer);

    // ---- Dış Kale (yer yer yıkık) ----
    ortam.ilerleme(0.45, { tr: 'Dış surlar ve Ak Kale…', en: 'Outer walls and Ak Kale…' });
    await new Promise((c) => setTimeout(c, 20));
    {
      const O = P.map(([x, z]) => [x * 1.75, z * 1.75 + 2]);
      const geo = [], r = D.rastgele(5);
      O.forEach((a, i) => {
        const b = O[(i + 1) % O.length];
        const mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2;
        if (Math.abs(mx) < 16 && mz > 0) return;          // yolun geçtiği yer
        if (i % 4 === 2) return;                         // tamamen yıkılmış parça
        const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), ry = -Math.atan2(dz, dx);
        const parca = i % 4 === 3 ? 0.45 : 1;            // yarısı kalmış parça
        const l = L * parca;
        const cx = a[0] + dx / L * l / 2, cz = a[1] + dz / L * l / 2;
        let alt = Infinity;
        for (let t = 0; t <= 1; t += 0.1) alt = Math.min(alt, araziY(a[0] + dx * parca * t, a[1] + dz * parca * t));
        const ust = alt + 6 + r() * 3;
        geo.push(dunyaUV(kutu(l + 1, ust - alt + 4, 2.2, cx, (ust + alt - 4) / 2, cz, ry)));
        for (let t = 1; t < l - 1; t += 2.3) {
          if (r() < 0.25) continue;
          geo.push(dunyaUV(kutu(1, 1, 0.6, a[0] + dx / L * t, ust + 0.5, a[1] + dz / L * t, ry)));
        }
        disSurlar.push([a, [a[0] + dx * parca, a[1] + dz * parca]]);
        if (i % 2 === 0) {
          const ty = araziY(a[0], a[1]);
          const kule = new THREE.CylinderGeometry(3, 3.3, 14, 14);
          geo.push(dunyaUV(yerlesik(kule, a[0], ty + 3, a[1])));
          engeller.push([a[0], a[1], 3.6]);
        }
      });
      ekle(geo, mSur);
    }

    // ---- Ak Kale ----
    {
      const g = [];
      g.push(dunyaUV(kutu(AK.x1 - AK.x0, AK.y + 2, AK.z1 - AK.z0, (AK.x0 + AK.x1) / 2, AK.y / 2 - 1, (AK.z0 + AK.z1) / 2)));
      // siper (merdivenin geldiği yer açık)
      for (let x = AK.x0 + 0.5; x < AK.x1; x += 1.6) for (const z of [AK.z0 + 0.25, AK.z1 - 0.25]) g.push(dunyaUV(kutu(0.7, 0.85, 0.45, x, AK.y + 0.42, z)));
      for (let z = AK.z0 + 0.5; z < AK.z1; z += 1.6) {
        g.push(dunyaUV(kutu(0.45, 0.85, 0.7, AK.x1 - 0.25, AK.y + 0.42, z)));
        if (Math.abs(z) > 2.2) g.push(dunyaUV(kutu(0.45, 0.85, 0.7, AK.x0 + 0.25, AK.y + 0.42, z)));
      }
      // merdiven basamakları
      const M = MERDIVEN;
      const n = Math.round((M.x1 - M.x0) / M.basamak);
      for (let k = 0; k < n; k++) {
        const yuk = AK.y / n, x0 = M.x0 + k * M.basamak, h = (k + 1) * yuk;
        g.push(dunyaUV(kutu(M.x1 - x0, yuk, M.z1 - M.z0, (x0 + M.x1) / 2, h - yuk / 2, 0)));
      }
      g.push(dunyaUV(kutu(M.x1 - M.x0, 0.01, M.z1 - M.z0, (M.x0 + M.x1) / 2, -0.3, 0)));
      ekle(g, mSur);
      // bayrak direği ve dalgalanan bayrak
      const direk = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 9, 10), new THREE.MeshStandardMaterial({ color: 0xd8d8d8, metalness: 0.7, roughness: 0.3 }));
      direk.position.set(59, AK.y + 4.5, -4); direk.castShadow = true; sahne.add(direk);
      const bg = new THREE.PlaneGeometry(3.6, 2.4, 24, 8); bg.translate(1.8, 0, 0);
      const bayrak = new THREE.Mesh(bg, new THREE.MeshStandardMaterial({ map: bayrakDokusu(), side: THREE.DoubleSide, roughness: 0.7 }));
      bayrak.position.set(59.05, AK.y + 7.6, -4); bayrak.rotation.y = -0.4; bayrak.castShadow = true;
      sahne.add(bayrak);
      const bp = bg.attributes.position, x0 = Float32Array.from({ length: bp.count }, (_, i) => bp.getX(i));
      let sure = 0;
      ortam.herKare((dt) => {
        sure += dt;
        for (let i = 0; i < bp.count; i++) {
          const x = x0[i];
          bp.setZ(i, Math.sin(x * 1.6 - sure * 5) * 0.16 * (x / 3.6) + Math.sin(x * 3.1 - sure * 7.3) * 0.05 * (x / 3.6));
        }
        bp.needsUpdate = true; bg.computeVertexNormals();
      });
    }

    // ---- Alâeddin Camii ----
    ortam.ilerleme(0.6, { tr: 'Alâeddin Camii ve Ankara evleri…', en: 'The Alaeddin Mosque and Ankara houses…' });
    await new Promise((c) => setTimeout(c, 20));
    {
      const C = CAMI, uzX = C.x1 - C.x0, uzZ = C.z1 - C.z0;
      const pencereler = (L) => {
        const a = [];
        for (let u = 2.5; u < L - 1.5; u += 3.6) a.push({ u, alt: 2.6, gen: 1.0, yuk: 2.0, tip: 'sivri', cam: false });
        return a;
      };
      const g = [];
      const kuzey = duvar({ uzunluk: uzX, yukseklik: C.h, kalinlik: C.k, acikliklar: pencereler(uzX) }).geo;
      g.push(dunyaUV(yerlesik(kuzey, C.x0, 0, C.z0)));
      const guney = duvar({ uzunluk: uzX, yukseklik: C.h, kalinlik: C.k, acikliklar: [] }).geo;
      g.push(dunyaUV(yerlesik(guney, C.x0, 0, C.z1 - C.k)));
      const bati = duvar({ uzunluk: uzZ, yukseklik: C.h, kalinlik: C.k, acikliklar: pencereler(uzZ) }).geo;
      bati.rotateY(-Math.PI / 2); bati.translate(C.x0 + C.k, 0, C.z0); g.push(dunyaUV(bati));
      const dogu = duvar({ uzunluk: uzZ, yukseklik: C.h, kalinlik: C.k, acikliklar: [
        { u: (C.kapiZ0 + C.kapiZ1) / 2 - C.z0, alt: 0, gen: C.kapiZ1 - C.kapiZ0, yuk: 3.4, tip: 'sivri' },
        { u: 3, alt: 2.6, gen: 1.0, yuk: 2.0, tip: 'sivri', cam: false }, { u: 16, alt: 2.6, gen: 1.0, yuk: 2.0, tip: 'sivri', cam: false },
      ] }).geo;
      dogu.rotateY(-Math.PI / 2); dogu.translate(C.x1, 0, C.z0); g.push(dunyaUV(dogu));
      // düz toprak dam ve parapet
      g.push(dunyaUV(kutu(uzX + 0.6, 0.6, uzZ + 0.6, (C.x0 + C.x1) / 2, C.h + 0.3, (C.z0 + C.z1) / 2)));
      ekle(g, mTas);
      // ahşap tavan (içeriden)
      const tavan = new THREE.Mesh(new THREE.PlaneGeometry(uzX - 2 * C.k, uzZ - 2 * C.k), mAhsap);
      tavan.rotation.x = Math.PI / 2; tavan.position.set((C.x0 + C.x1) / 2, C.h - 0.01, (C.z0 + C.z1) / 2);
      mAhsap.map.repeat.set(1, 1); sahne.add(tavan);
      // halı
      const hali = new THREE.Mesh(new THREE.PlaneGeometry(uzX - 2 * C.k - 0.4, uzZ - 2 * C.k - 0.4), new THREE.MeshStandardMaterial({ map: D.hali2(), roughness: 1 }));
      hali.material.map.repeat.set(2, 3);
      hali.rotation.x = -Math.PI / 2; hali.position.set((C.x0 + C.x1) / 2, 0.02, (C.z0 + C.z1) / 2); hali.receiveShadow = true;
      sahne.add(hali);
      // ahşap sütunlar, devşirme mermer başlıklar
      const sutun = [], baslik = [];
      for (const x of [-33.2, -26.8]) for (const z of [-8.5, -3.5, 1.5]) {
        sutun.push(yerlesik(new THREE.CylinderGeometry(0.22, 0.26, C.h - 0.9, 12), x, (C.h - 0.9) / 2 + 0.3, z));
        baslik.push(kutu(0.75, 0.6, 0.75, x, C.h - 0.3, z), kutu(0.6, 0.3, 0.6, x, 0.15, z));
        engeller.push([x, z, 0.5]);
      }
      // kirişler
      for (const x of [-33.2, -26.8]) sutun.push(kutu(0.3, 0.35, uzZ - 2 * C.k, x, C.h - 0.18, (C.z0 + C.z1) / 2));
      ekle(sutun, mAhsap);
      ekle(baslik, mMermer);
      // mihrap (güney duvarında) ve minber
      const mihrap = new THREE.Group();
      const cerceve = new THREE.Mesh(new THREE.BoxGeometry(2.6, 4.2, 0.3), mMermer);
      cerceve.position.set(-30, 2.1, C.z1 - C.k - 0.15); mihrap.add(cerceve);
      const nis = new THREE.Shape();
      nis.moveTo(-0.7, 0); nis.lineTo(0.7, 0); nis.lineTo(0.7, 2.2); nis.quadraticCurveTo(0.7, 3.2, 0, 3.4); nis.quadraticCurveTo(-0.7, 3.2, -0.7, 2.2); nis.closePath();
      const nisM = new THREE.Mesh(new THREE.ShapeGeometry(nis), new THREE.MeshStandardMaterial({ color: 0x2c4a6e, roughness: 0.6 }));
      nisM.position.set(-30, 0.2, C.z1 - C.k - 0.31); nisM.rotation.y = Math.PI; mihrap.add(nisM);
      sahne.add(mihrap);
      const minber = new THREE.Mesh(new THREE.BoxGeometry(1.0, 3.2, 3.4), new THREE.MeshStandardMaterial({ map: ahsapDokusu(), color: 0xa07850 }));
      minber.position.set(-27.3, 1.6, C.z1 - C.k - 1.8); minber.castShadow = true; sahne.add(minber);
      kutuEngeller.push({ x0: -27.9, x1: -26.7, z0: C.z1 - C.k - 3.6, z1: C.z1 - C.k });
      kutuEngeller.push({ x0: -31.4, x1: -28.6, z0: C.z1 - C.k - 0.4, z1: C.z1 - C.k });
      // içeride sıcak ışık
      const isik = new THREE.PointLight(0xffd8a0, 30, 22, 1.6);
      isik.position.set(-30, 5.5, -4); sahne.add(isik);
      // kapı çevresi mermer çerçeve
      {
        const zm = (C.kapiZ0 + C.kapiZ1) / 2, yg = (C.kapiZ1 - C.kapiZ0) / 2;
        ekle([kutu(0.2, 4.4, 0.7, C.x1 + 0.1, 2.2, zm - yg - 0.35), kutu(0.2, 4.4, 0.7, C.x1 + 0.1, 2.2, zm + yg + 0.35),
          kutu(0.2, 1.0, 2 * yg, C.x1 + 0.1, 3.9, zm)], mMermer);
      }
      // minare (kuzeydoğu köşesinde, tuğla)
      const minare = [];
      minare.push(yerlesik(new THREE.CylinderGeometry(1.5, 1.5, 3, 8), -20.6, 1.5, -15.4));
      minare.push(yerlesik(new THREE.CylinderGeometry(1.05, 1.2, 15, 16), -20.6, 10.5, -15.4));
      minare.push(yerlesik(new THREE.CylinderGeometry(1.6, 1.3, 0.6, 16), -20.6, 15.2, -15.4));
      minare.push(yerlesik(new THREE.CylinderGeometry(0.9, 0.9, 3, 16), -20.6, 17, -15.4));
      ekle(minare, new THREE.MeshStandardMaterial({ color: 0xb4664a, map: D.kesmeTas({ tohum: 5, sira: 16, sutun: 8, renkA: [176, 96, 70], renkB: [200, 120, 88], derz: [220, 210, 190] }).renk, roughness: 0.9 }));
      const kulah = new THREE.Mesh(new THREE.ConeGeometry(1.0, 3.6, 16), new THREE.MeshStandardMaterial({ color: 0x8b98a6, metalness: 0.5, roughness: 0.45 }));
      kulah.position.set(-20.6, 20.3, -15.4); kulah.castShadow = true; sahne.add(kulah);
      engeller.push([-20.6, -15.4, 1.9]);
    }

    // ---- Ankara evleri ----
    {
      const zemin = [], ust = EV_RENK.map(() => []), cati = [], cumbaAlt = [];
      for (const [x, z, w, d, ry, ri] of EVLER) {
        const yer = (g) => { g.rotateY(ry); g.translate(x, 0, z); return g; };
        zemin.push(dunyaUV(yer(kutu(w, 3, d, 0, 1.5, 0)), 3.2, 3));
        ust[ri].push(dunyaUV(yer(kutu(w + 0.6, 2.9, d + 0.6, 0, 4.45, 0)), 3.2, 3, 3));
        // cumba (sokağa taşan çıkma)
        ust[ri].push(dunyaUV(yer(kutu(w * 0.55, 2.6, 0.8, 0, 4.4, d / 2 + 0.7)), 3.2, 3, 3.1));
        cumbaAlt.push(yer(kutu(w * 0.55, 0.2, 0.8, 0, 3.05, d / 2 + 0.7)));
        for (const s of [-1, 1]) cumbaAlt.push(yer(new THREE.BoxGeometry(0.16, 0.16, 1.1).rotateX(0.75).translate(s * w * 0.24, 2.6, d / 2 + 0.55)));
        // kırma çatı
        const c = new THREE.ConeGeometry(Math.SQRT1_2, 1, 4, 1); c.rotateY(Math.PI / 4); c.scale(w + 1.8, 2.2, d + 1.8);
        cati.push(yer(c.translate(0, 5.9 + 1.1, 0)));
        // kapı
        cumbaAlt.push(yer(kutu(1.2, 2.2, 0.1, -w / 4, 1.1, d / 2 + 0.04)));
        // engel: zemin kat
        const kx = Math.abs(Math.cos(ry)) * w / 2 + Math.abs(Math.sin(ry)) * d / 2, kz = Math.abs(Math.sin(ry)) * w / 2 + Math.abs(Math.cos(ry)) * d / 2;
        kutuEngeller.push({ x0: x - kx - 0.05, x1: x + kx + 0.05, z0: z - kz - 0.05, z1: z + kz + 0.05 });
      }
      ekle(zemin, mZeminKat);
      ust.forEach((g, i) => { if (g.length) ekle(g, mCepheler[i]); });
      const kiremit = birlestir(cati);
      { const p = kiremit.attributes.position, uv = kiremit.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + p.getZ(i)) / 3, p.getY(i) / 1.2); }
      const cm = new THREE.Mesh(kiremit, mKiremit); cm.castShadow = cm.receiveShadow = true; sahne.add(cm);
      ekle(cumbaAlt, new THREE.MeshStandardMaterial({ map: ahsapDokusu(), color: 0x9a7050, roughness: 0.8 }));
    }

    // ---- Ağaçlar, şehir ----
    ortam.ilerleme(0.8, { tr: 'Şehir çevreye yayılıyor…', en: 'Spreading the city around…' });
    await new Promise((c) => setTimeout(c, 20));
    {
      const r = D.rastgele(19), noktalar = [];
      for (const [x, z] of [[-4, 10], [8, -4], [-18, -22], [32, -4], [-56, 4], [20, 30], [-30, 18], [48, 16]]) {
        noktalar.push([x, 0, z, 0.8 + r() * 0.4]); engeller.push([x, z, 0.6]);
      }
      for (let i = 0; i < 160; i++) {
        const a = r() * Math.PI * 2, d = 90 + r() * 140, x = Math.cos(a) * d, z = Math.sin(a) * d;
        if (Math.abs(x) < 10 && z > 30) continue;
        if (disSuraYakin(x, z, 4)) continue;
        noktalar.push([x, araziY(x, z), z, 0.8 + r() * 0.6]);
        engeller.push([x, z, 0.6]);
      }
      sahne.add(agaclar(noktalar, 'yaprakli', 7));
      const evler = [];
      for (let i = 0; i < 1400; i++) {
        const a = r() * Math.PI * 2, d = 175 + Math.pow(r(), 0.7) * 520, x = Math.cos(a) * d, z = Math.sin(a) * d;
        evler.push([x, d < 340 ? araziY(x, z) : -70 + 30 * (1 - smooth(d, 320, 420)), z]);
      }
      sahne.add(uzakEvler(evler, 11));
    }

    // ---- Yürüme kuralı ----
    function yurume(x, z, y) {
      if (Math.hypot(x, z) > 160) return null;
      for (const e of kutuEngeller) if (x > e.x0 && x < e.x1 && z > e.z0 && z < e.z1) return null;
      for (const [ex, ez, r] of engeller) if ((x - ex) ** 2 + (z - ez) ** 2 < r * r) return null;
      // Ak Kale ve merdiveni
      const M = MERDIVEN;
      if (x >= M.x0 && x < M.x1 && z > M.z0 && z < M.z1) return Math.min(AK.y, Math.max(0.02, (x - M.x0) / (M.x1 - M.x0) * AK.y)); // basamaklar rampa gibi yürünür
      if (x >= AK.x0 && x <= AK.x1 && z >= AK.z0 && z <= AK.z1) {
        if (y < AK.y - 3) return null;
        const kenar = x > AK.x1 - 0.65 || z < AK.z0 + 0.65 || z > AK.z1 - 0.65 || (x < AK.x0 + 0.65 && Math.abs(z) > 2.0);
        return kenar ? null : AK.y;
      }
      // kapı
      if (x > KAPI.x0 && x < KAPI.x1 && z > KAPI.z0 && z < KAPI.z1) return 0;
      if (x > KAPI_EVI.x0 && x < KAPI_EVI.x1 && z > KAPI_EVI.z0 && z < KAPI_EVI.z1) return null;
      const s = sd(x, z);
      if (s < 0) {
        // cami
        const C = CAMI;
        if (x > C.x0 && x < C.x1 && z > C.z0 && z < C.z1) {
          const ic = x > C.x0 + C.k && x < C.x1 - C.k && z > C.z0 + C.k && z < C.z1 - C.k;
          const kapi = z > C.kapiZ0 && z < C.kapiZ1 && x > C.x1 - C.k - 0.1;
          return ic || kapi ? 0 : null;
        }
        return 0;
      }
      if (s < KAL + 0.05) return null;
      if (disSuraYakin(x, z, 1.5)) return null;
      const g = araziY(x, z), e = 0.6;
      const eg = Math.hypot(araziY(x + e, z) - araziY(x - e, z), araziY(x, z + e) - araziY(x, z - e)) / (2 * e);
      if (eg > 1.0) return null;
      return g;
    }
    ortam.yurumeKurali(yurume);

    // ---- Tabelalar ----
    for (const t of TABELALAR) {
      const [x, y, z] = t.konum;
      const yy = y === 'otomatik' ? (yurume(x, z, 999) ?? araziY(x, z)) : y;
      ortam.tabelaEkle({ ...t, konum: [x, yy, z] });
    }

    // ---- Bölge etiketi ----
    let bolge = null, uyari = false;
    ortam.herKare(() => {
      const r = ortam.rig.position;
      let yeni = 'diskale';
      if (r.x > AK.x0 && r.x < AK.x1 && r.z > AK.z0 && r.z < AK.z1 && r.y > 6) yeni = 'akkale';
      else if (r.x > CAMI.x0 && r.x < CAMI.x1 && r.z > CAMI.z0 && r.z < CAMI.z1) yeni = 'cami';
      else if (sd(r.x, r.z) < 0) yeni = 'ickale';
      if (yeni !== bolge) {
        if (bolge !== null) ortam.arayuz.bolgeGoster(BOLGELER[yeni]);
        bolge = yeni;
        if (yeni === 'ickale' && !uyari) { uyari = true; ortam.bildirim(UYARI, 7000); }
      }
    });
    ortam.ilerleme(1, { tr: 'Hazır!', en: 'Ready!' });
  },
});

function disSuraYakin(x, z, r) {
  for (const [a, b] of disSurlar) if (parcaUzaklik(x, z, a, b) < r) return true;
  return false;
}

// SELİMİYE CAMİİ — DIŞ CEPHE VE MİNARELER (tamamı kodla)
// Bütün ölçüler FSMVÜ KURAM'ın fotogrametrik taramasından (gerçek boyut) tek tek alındı;
// cephe ayrıntıları Wikimedia Commons fotoğraflarına bakılarak yapıldı.
// TDV İslâm Ansiklopedisi: "Dört minare yivli gövdelidir; her minarenin üç şerefesi vardır",
// "kubbenin etrafında sekiz ağırlık kulesi vardır", yan cephelerde iki katlı galeriler bulunur.
import * as THREE from 'three';
import * as D from '../engine/dokular.js';
import { duvar, birlestir, kemerKusagi, kemerYuzUV, kemerIci, parmaklik, sivriKemer } from '../engine/mimari.js';
import { patina } from '../engine/patina.js';

// Kütleler (dünya koordinatı, metre). -x doğu (hünkâr tarafı), +x batı, +z kuzey (avlu), -z kıble.
export const DY = {
  MB: { x0: -24.4, x1: 24.4, z0: -20.8, z1: 24.45, H: 21.0 },     // ana kütle
  GAL: { ic: 24.4, dis: 31.1, z0: -20.8, z1: 18.6, P: 1.9, R: 7.4, H: 13.4 }, // yan galeriler: podyum, revak üstü, çatı
  GRUP: [[-19.6, -9.8], [-6.0, 4.7], [8.5, 17.4]],                // galeride üçer kemerli bölmeler
  AYAK: [[-9.8, -6.0], [4.7, 8.5]],                                // bölmeler arasındaki yüksek payandalar
  KB: { z0: 18.6, z1: 24.45, H: 16.0 },                            // kuzey köşe blokları
  SE: { z0: -22.4, z1: -20.8, H: 14.3 },                           // kıble cephesi şeridi
  KK: { z0: -26.4, z1: -22.4, H: 7.2 },                            // kıble kanatları
  KX: [[-24.4, -9.6], [9.9, 24.4]],                                // şerit ve kanatların x aralığı
  MA: { x0: -8.9, x1: 9.4, z0: -30.8, z1: -20.8, H: 14.6 },        // mihrap çıkıntısı (yarım kubbeli)
  OCT: { ap: 19.5, y0: 20.8, y1: 29.6 },                           // kubbe kasnağının altındaki sekizgen
  KAPI: { x0: -2.4, x1: 2.1, y0: 1.6, y1: 10.3, z0: 22.95 },       // ana kapı geçidi (iç mekânla birleşir)
};
export const MINARELER = [
  { x: -27.88, z: -21.72, kaide: 14.6 }, { x: 28.88, z: -21.66, kaide: 14.6 },
  { x: -28.71, z: 21.17, kaide: 16.6 }, { x: 28.41, z: 21.57, kaide: 16.6 },
];
// Minare kesiti (taramadan): gövde yarıçapları, şerefe altı mukarnas başlangıçları, külah
const MN = {
  R0: 2.4, R1: 2.08, R2: 1.97, R3: 1.87, RU: 1.79,
  SEREFE: [35.6, 47.6, 59.6], KORBEL: 1.7, BALKON: 0.85, KORKULUK: 1.05,
  KULAH0: 71.9, KULAH1: 81.4,
};

const matris = (x, y, z, ry = 0) => new THREE.Matrix4().makeTranslation(x, y, z).multiply(new THREE.Matrix4().makeRotationY(ry));
const kaydir = (m, x) => m.clone().multiply(new THREE.Matrix4().makeTranslation(x, 0, 0));
function metreUV(geo) {
  const p = geo.attributes.position, n = geo.attributes.normal, uv = geo.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const nx = Math.abs(n.getX(i)), ny = Math.abs(n.getY(i));
    if (ny > 0.5) uv.setXY(i, p.getX(i), p.getZ(i)); else if (nx > 0.5) uv.setXY(i, p.getZ(i), p.getY(i)); else uv.setXY(i, p.getX(i), p.getY(i));
  }
  return geo;
}
const kutu = (x0, x1, y0, y1, z0, z1) => {
  const b = new THREE.BoxGeometry(Math.abs(x1 - x0), y1 - y0, Math.abs(z1 - z0));
  b.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); return metreUV(b);
};
// Dikdörtgen bir kütlenin yüzünde bir nokta: yerel x yüz boyunca, y yukarı, z dışarı.
// yon: 'zn' (güney), 'zp' (kuzey), 'xn' (doğu), 'xp' (batı); t: yüz boyunca dünya koordinatı
const DONME = { zn: Math.PI, zp: 0, xn: -Math.PI / 2, xp: Math.PI / 2 };
const yuzM = (yon, sabit, t) => (yon[0] === 'z' ? matris(t, 0, sabit, DONME[yon]) : matris(sabit, 0, t, DONME[yon]));
// Silindirik yüzlere: u = çevre (metre), v = yükseklik
function silindirUV(g, cx, cz, r) {
  const P = g.attributes.position, U = g.attributes.uv;
  for (let i = 0; i < P.count; i++) U.setXY(i, Math.atan2(P.getZ(i) - cz, P.getX(i) - cx) * r, P.getY(i));
  return g;
}
// Merkezden bakınca dikdörtgenin / sekizgenin sınırına uzaklık
function dikdortgenR(a, b) {
  const c = Math.cos(a), s = Math.sin(a);
  return Math.min(c > 1e-6 ? b.x1 / c : c < -1e-6 ? b.x0 / c : 1e9, s > 1e-6 ? b.z1 / s : s < -1e-6 ? b.z0 / s : 1e9);
}
function sekizgenR(a, ap) {
  const q = Math.PI / 4;
  let d = ((a % q) + q) % q; if (d > q / 2) d -= q;
  return ap / Math.cos(d);
}
// İki sınır arasında halka biçimli çatı (iç kenar yIc, dış kenar yDis)
function halkaCati(icR, disR, yIc, yDis, ekAcilar) {
  const acilar = new Set();
  for (let i = 0; i < 144; i++) acilar.add(+(i * Math.PI * 2 / 144).toFixed(6));
  for (const a of ekAcilar) acilar.add(+(((a % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)).toFixed(6));
  const A = [...acilar].sort((p, q) => p - q);
  const P = [], U = [], I = [];
  A.forEach((a, i) => {
    const ri = icR(a), rd = disR(a), c = Math.cos(a), s = Math.sin(a);
    P.push(c * ri, yIc, s * ri, c * rd, yDis, s * rd);
    U.push(c * ri, s * ri, c * rd, s * rd);
    const j = (i + 1) % A.length;
    I.push(i * 2, j * 2, i * 2 + 1, i * 2 + 1, j * 2, j * 2 + 1);
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
  g.setIndex(I); g.computeVertexNormals();
  return g;
}

// Yivli (oluklu) silindir gövde
function yivliGovde(r0, r1, y0, y1, yiv = 18, derinlik = 0.075) {
  const g = new THREE.CylinderGeometry(1, 1, 1, yiv * 6, Math.max(2, Math.round((y1 - y0) / 2)), true);
  const P = g.attributes.position;
  for (let i = 0; i < P.count; i++) {
    const x = P.getX(i), z = P.getZ(i), y = P.getY(i) + 0.5;
    const a = Math.atan2(z, x), r = r0 + (r1 - r0) * y;
    const oluk = 0.5 - 0.5 * Math.cos(a * yiv);
    const rr = r * (1 - derinlik * Math.pow(oluk, 0.6));
    P.setXYZ(i, Math.cos(a) * rr, y0 + y * (y1 - y0), Math.sin(a) * rr);
  }
  g.computeVertexNormals();
  return g;
}

// Şerefe altı mukarnas: yukarı doğru genişleyen kademeler ve aşağı sarkan sivri hücreler
function serefeKorbel(r, y0, h, cikinti, parcalar) {
  const kat = 4, kh = h / kat;
  for (let k = 0; k < kat; k++) {
    const ra = r + cikinti * (k / kat), rb = r + cikinti * ((k + 1) / kat), yy = y0 + k * kh;
    const c = new THREE.CylinderGeometry(rb, ra + 0.02, kh * 0.35, 40, 1); c.translate(0, yy + kh * 0.825, 0); parcalar.push(c);
    const adet = 16 + k * 4;
    for (let i = 0; i < adet; i++) {
      const a = (i + (k % 2) * 0.5) / adet * Math.PI * 2;
      const hc = new THREE.ConeGeometry(Math.PI * rb / adet * 0.95, kh * 0.75, 4, 1);
      hc.rotateX(Math.PI); hc.rotateY(-a + Math.PI / 4);
      hc.translate(Math.cos(a) * (rb - 0.08), yy + kh * 0.4, Math.sin(a) * (rb - 0.08));
      parcalar.push(hc);
    }
  }
}

export function disYapiKur(ortam) {
  const grup = new THREE.Group(); grup.name = 'disYapi'; ortam.sahne.add(grup);
  const R = D.RENK;
  const ekle = (g, m, golge = true) => { const me = new THREE.Mesh(g, m); me.castShadow = golge; me.receiveShadow = true; me.userData.golge = golge; grup.add(me); return me; };

  // ---------- Malzemeler (avluyla aynı taş ve kurşun, renkler fotoğraflardan) ----------
  const tas = D.avluDuvarTas(131);
  tas.renk.repeat.set(1 / 3.6, 1 / 3.6); tas.normal.repeat.set(1 / 3.6, 1 / 3.6);
  const mTas = patina(new THREE.MeshStandardMaterial({ map: tas.renk, normalMap: tas.normal, normalScale: new THREE.Vector2(0.7, 0.7), roughness: 0.92 }),
    { leke: 0.45, akinti: 0.65, nem: 0.5, zemin: 0 });
  const mTasIc = patina(new THREE.MeshStandardMaterial({ map: tas.renk, normalMap: tas.normal, normalScale: new THREE.Vector2(0.7, 0.7), roughness: 0.92, side: THREE.DoubleSide }),
    { leke: 0.3, akinti: 0.1, nem: 0.3, zemin: 1.6 });
  const minTas = D.kesmeTas({ tohum: 73, sira: 10, sutun: 2, renkA: R.avluTasA, renkB: R.avluTasB, derz: R.avluDerz });
  minTas.renk.repeat.set(1 / 2.0, 1 / 4.5); minTas.normal.repeat.set(1 / 2.0, 1 / 4.5);
  const mMinare = patina(new THREE.MeshStandardMaterial({ map: minTas.renk, normalMap: minTas.normal, normalScale: new THREE.Vector2(0.5, 0.5), roughness: 0.9 }),
    { leke: 0.4, akinti: 0.6, nem: 0.35, zemin: 0 });
  const mermerD = D.mermer({ tohum: 72, taban: R.mermer, damar: [150, 148, 146] }); mermerD.repeat.set(0.6, 0.6);
  const mAcikTas = patina(new THREE.MeshStandardMaterial({ map: mermerD, roughness: 0.65 }), { leke: 0.45, akinti: 0.55, nem: 0, zemin: 0 });
  const kd = D.kursun(); kd.repeat.set(0.5, 0.5);
  const mKursun = patina(new THREE.MeshStandardMaterial({ map: kd, roughness: 0.85, metalness: 0.05, envMapIntensity: 0.5, color: new THREE.Color(R.kursun[0] / 140, R.kursun[1] / 140, R.kursun[2] / 140) }),
    { leke: 0.35, akinti: 0.3, nem: 0, zemin: 0, renk: [0.55, 0.56, 0.58] });
  const mCati = patina(new THREE.MeshStandardMaterial({ map: kd, roughness: 0.75, metalness: 0.1, color: 0xc6cacd }), { leke: 0.4, akinti: 0, nem: 0, zemin: 0 });
  const mKirmizi = patina(new THREE.MeshStandardMaterial({ color: new THREE.Color(R.kemerKirmizi[0] / 255, R.kemerKirmizi[1] / 255, R.kemerKirmizi[2] / 255), roughness: 0.8 }), { leke: 0.4 });
  const mAlmasik = patina(new THREE.MeshStandardMaterial({ map: D.almasikInce(), roughness: 0.65 }), { leke: 0.35, akinti: 0.3, nem: 0, zemin: 0 });
  const mAlmasikIc = patina(new THREE.MeshStandardMaterial({ map: D.almasikInce(), roughness: 0.65, side: THREE.DoubleSide }), { leke: 0.3 });
  const mKaranlik = new THREE.MeshStandardMaterial({ color: 0x1c1a18, roughness: 1 });
  const mDemir = new THREE.MeshStandardMaterial({ color: 0x3e4440, roughness: 0.55, metalness: 0.5 });
  const mPetek = patina(new THREE.MeshStandardMaterial({ map: mermerD, color: 0xe6ddcc, alphaMap: D.sebeke(), alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.75 }), { leke: 0.3 });
  const mKorkuluk = patina(new THREE.MeshStandardMaterial({ map: mermerD, color: 0xe2dccf, alphaMap: D.kafes(0.07), alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.7 }), { leke: 0.35 });
  const mAltin = new THREE.MeshStandardMaterial({ color: 0xd2a447, roughness: 0.25, metalness: 1.0 });

  // Parça listeleri (malzemeye göre birleştirilir)
  const T = [], ACIK = [], KUR = [], CATI = [], KIR = [], ALM = [], ALMI = [], KAR = [], DEM = [], PET = [], KOR = [], TIC = [];

  // ---------- Cephe süsleri (m: yüz matrisi; yerel x yüz boyunca, z dışarı) ----------
  // Alt kat penceresi: dikdörtgen, kırmızı taş çerçeveli, demir parmaklıklı; üstünde kırmızı-beyaz kemerli alınlık
  function altPencere(m, y0, w = 1.25, h = 2.0) {
    const p = new THREE.PlaneGeometry(w, h); p.translate(0, y0 + h / 2, 0.03); p.applyMatrix4(m); KAR.push(p);
    const pg = parmaklik(w, h, { aralik: 0.2 }); pg.translate(0, y0, 0.09); pg.applyMatrix4(m); DEM.push(pg);
    for (const [bw, bh, bx, by] of [[w + 0.44, 0.22, 0, y0 - 0.11], [w + 0.44, 0.22, 0, y0 + h + 0.11], [0.22, h, -w / 2 - 0.11, y0 + h / 2], [0.22, h, w / 2 + 0.11, y0 + h / 2]]) {
      const b = new THREE.BoxGeometry(bw, bh, 0.14); b.translate(bx, by, 0.07); b.applyMatrix4(m); KIR.push(metreUV(b));
    }
    const lw = w + 0.44, lh = lw * 0.55, ly = y0 + h + 0.3;
    const s = new THREE.Shape([new THREE.Vector2(-lw / 2, 0), new THREE.Vector2(lw / 2, 0), ...sivriKemer(lw / 2, lh, 8).map(([x, y]) => new THREE.Vector2(x, y))]);
    const lg = new THREE.ShapeGeometry(s, 6); lg.translate(0, ly, 0.035); lg.applyMatrix4(m); ACIK.push(lg);
    const rk = kemerYuzUV(kemerKusagi({ s: lw / 2, h: lh, kalinlik: 0.24, derinlik: 0.08, ayak: 0 }), lw / 2, 0.24, 0.2); rk.translate(0, ly, 0); rk.applyMatrix4(m); ALM.push(rk);
  }
  // Üst pencere: sivri kemerli, petek şebekeli; kemeri kırmızı-beyaz (almaşık) ya da açık renk taş
  function ustPencere(m, y0, w = 1.15, h = 2.4, almasik = true) {
    const ks = w * 0.62;
    const s = new THREE.Shape([new THREE.Vector2(-w / 2, 0), new THREE.Vector2(w / 2, 0), ...sivriKemer(w / 2, ks, 10).map(([x, y]) => new THREE.Vector2(x, h - ks + y))]);
    const k = new THREE.ShapeGeometry(s, 6); k.translate(0, y0, 0.03); k.applyMatrix4(m); KAR.push(k);
    const pt = new THREE.ShapeGeometry(s, 6); const P = pt.attributes.position, U = pt.attributes.uv;
    for (let i = 0; i < P.count; i++) U.setXY(i, P.getX(i) / 1.0 + 0.5, P.getY(i) / 1.5);
    pt.translate(0, y0, 0.06); pt.applyMatrix4(m); PET.push(pt);
    const rk = kemerYuzUV(kemerKusagi({ s: w / 2 + 0.02, h: ks, kalinlik: 0.22, derinlik: 0.08, ayak: h - ks }), w / 2, 0.22, 0.18);
    rk.translate(0, y0 + h - ks, 0); rk.applyMatrix4(m); (almasik ? ALM : ACIK).push(rk);
    const b = new THREE.BoxGeometry(w + 0.5, 0.16, 0.18); b.translate(0, y0 - 0.08, 0.09); b.applyMatrix4(m); ACIK.push(metreUV(b));
  }
  // Kör (sağır) kemer: duvardan hafif çıkıntılı açık renk taş kemer
  function korKemer(m, s, yKalkis, h, kal = 0.45, ayak = 0) {
    const g = kemerYuzUV(kemerKusagi({ s, h, kalinlik: kal, derinlik: 0.12, ayak }), s, kal, 0.3); g.translate(0, yKalkis, 0); g.applyMatrix4(m); ACIK.push(g);
  }
  // Kör kemerin içinde iki sıra pencere
  function kemerPencereleri(m, sk, y0, alt, ust) {
    for (let i = 0; i < 5; i++) ustPencere(kaydir(m, (i - 2) * sk * 0.36), y0, 0.85, alt, false);
    for (let i = 0; i < 3; i++) ustPencere(kaydir(m, (i - 1) * sk * 0.36), y0 + alt + 0.4, 0.75, ust, false);
  }
  // Silme (saçak kornişi) — dikdörtgen kütlenin çevresinde
  function silme(x0, x1, z0, z1, y, cik = 0.3) {
    T.push(kutu(x0 - cik, x1 + cik, y, y + 0.22, z0 - cik, z1 + cik));
    ACIK.push(kutu(x0 - cik - 0.12, x1 + cik + 0.12, y + 0.22, y + 0.4, z0 - cik - 0.12, z1 + cik + 0.12));
  }
  // Kırmızı çerçeveli taş pano (payandalarda)
  function pano(m, y, w, h) {
    for (const [bw, bh, bx, by] of [[w, 0.16, 0, y], [w, 0.16, 0, y + h], [0.16, h, -w / 2 + 0.08, y + h / 2], [0.16, h, w / 2 - 0.08, y + h / 2]]) {
      const b = new THREE.BoxGeometry(bw, bh, 0.06); b.translate(bx, by, 0.03); b.applyMatrix4(m); KIR.push(metreUV(b));
    }
  }
  // Çörten (yağmur oluğu): duvardan çıkan taş oluk
  function corten(m, y) { const c = new THREE.BoxGeometry(0.28, 0.26, 0.9); c.translate(0, y, 0.45); c.applyMatrix4(m); ACIK.push(metreUV(c)); }
  // Babalı korkuluk: sık dizilmiş küçük taş dikmeler, alt kaide ve küpeşte (r45)
  function babaKorkuluk(m, L, y, h = 0.95) {
    const alt = new THREE.BoxGeometry(L, 0.2, 0.42); alt.translate(0, y + 0.1, -0.15); alt.applyMatrix4(m); ACIK.push(metreUV(alt));
    const ust = new THREE.BoxGeometry(L, 0.16, 0.46); ust.translate(0, y + h + 0.08, -0.15); ust.applyMatrix4(m); ACIK.push(metreUV(ust));
    const n = Math.round(L / 0.36);
    for (let i = 0; i <= n; i++) {
      const u = -L / 2 + i * L / n, buyuk = i % 8 === 0;
      const d = new THREE.BoxGeometry(buyuk ? 0.34 : 0.13, h - 0.2, buyuk ? 0.4 : 0.13); d.translate(u, y + 0.2 + (h - 0.2) / 2, -0.15); d.applyMatrix4(m); ACIK.push(metreUV(d));
      if (!buyuk) { const t = new THREE.CylinderGeometry(0.1, 0.05, 0.22, 6); t.translate(u, y + 0.31, -0.15); t.applyMatrix4(m); ACIK.push(t); }
    }
  }

  // ---------- Ana kütle: dört yüz (kuzeyde kapı geçidi açık bırakılır) ----------
  const MB = DY.MB, K = DY.KAPI;
  {
    const yuzDuz = (L, H, m) => { const p = new THREE.PlaneGeometry(L, H); p.translate(0, H / 2, 0); p.applyMatrix4(m); return metreUV(p); };
    T.push(yuzDuz(MB.x1 - MB.x0, MB.H, yuzM('zn', MB.z0, (MB.x0 + MB.x1) / 2)));
    T.push(yuzDuz(MB.z1 - MB.z0, MB.H, yuzM('xn', MB.x0, (MB.z0 + MB.z1) / 2)));
    T.push(yuzDuz(MB.z1 - MB.z0, MB.H, yuzM('xp', MB.x1, (MB.z0 + MB.z1) / 2)));
    // kuzey yüzü: kapı geçidi deliği
    const s = new THREE.Shape([[MB.x0, 0], [MB.x1, 0], [MB.x1, MB.H], [MB.x0, MB.H]].map(([x, y]) => new THREE.Vector2(x, y)));
    s.holes.push(new THREE.Path([[K.x0, K.y0], [K.x0, K.y1], [K.x1, K.y1], [K.x1, K.y0]].map(([x, y]) => new THREE.Vector2(x, y))));
    const kg = new THREE.ShapeGeometry(s); kg.translate(0, 0, MB.z1); T.push(metreUV(kg));
    // geçidin yanları ve tavanı (iç mekândaki kapı duvarına kadar)
    const d = MB.z1 - K.z0;
    const yan = (x, ry) => { const p = new THREE.PlaneGeometry(d, K.y1 - K.y0); p.rotateY(ry); p.translate(x, (K.y0 + K.y1) / 2, (K.z0 + MB.z1) / 2); TIC.push(metreUV(p)); };
    yan(K.x0, Math.PI / 2); yan(K.x1, -Math.PI / 2);
    const tv = new THREE.PlaneGeometry(K.x1 - K.x0, d); tv.rotateX(Math.PI / 2); tv.translate((K.x0 + K.x1) / 2, K.y1, (K.z0 + MB.z1) / 2); TIC.push(metreUV(tv));
    silme(MB.x0, MB.x1, MB.z0, MB.z1, MB.H - 0.15, 0.28);
    // çatı: kenarlardan sekizgene doğru hafif yükselen kurşun örtü (taramada 21,1 → 22,0 m)
    const ek = [];
    for (const [x, z] of [[MB.x0, MB.z0], [MB.x1, MB.z0], [MB.x1, MB.z1], [MB.x0, MB.z1]]) ek.push(Math.atan2(z, x));
    for (let k = 0; k < 8; k++) ek.push((k + 0.5) * Math.PI / 4);
    CATI.push(halkaCati((a) => sekizgenR(a, DY.OCT.ap) - 0.05, (a) => dikdortgenR(a, MB) + 0.25, 22.0, MB.H + 0.3, ek));

    // Yan yüzler (galerilerin üstü): her bölmede büyük kör kemer, içinde iki sıra pencere (r42 fotoğrafı)
    for (const [yon, x] of [['xn', MB.x0], ['xp', MB.x1]]) {
      for (const [g0, g1] of DY.GRUP) {
        const m = yuzM(yon, x, (g0 + g1) / 2), sk = (g1 - g0) / 2 - 0.5;
        korKemer(m, sk, 17.4, 3.0, 0.45, 2.6);
        kemerPencereleri(m, sk, 15.0, 1.9, 1.5);
      }
    }
    // Kuzey yüzü (son cemaat çatısının üstü) ve güney yüzü (kıble şeridinin üstü)
    for (const [yon, z, y0] of [['zp', MB.z1, 16.6], ['zn', MB.z0, 14.8]]) {
      for (const [x0, x1] of DY.KX) {
        const m = yuzM(yon, z, (x0 + x1) / 2), sk = (x1 - x0) / 2 - 0.9;
        korKemer(m, sk, 18.0, 2.4, 0.45, 18.0 - y0);
        kemerPencereleri(m, sk, y0 + 0.3, 1.7, 1.3);
      }
    }
    for (const x of [-4.6, 4.3]) ustPencere(yuzM('zp', MB.z1, x), 17.0, 0.9, 2.2, false);
  }

  // ---------- Yan galeriler: podyum + sivri kemerli revak, üstte iki sıra pencere, delikli korkuluk ----------
  const G = DY.GAL;
  for (const sx of [-1, 1]) {
    const xd = sx * G.dis, xi = sx * G.ic, KAL = 0.9, L = G.z1 - G.z0;
    const yon = sx < 0 ? 'xn' : 'xp';
    const uZ = (z) => (sx < 0 ? z - G.z0 : G.z1 - z);                                    // dünya z → duvar boyunca u
    const mBas = sx < 0 ? matris(xd, 0, G.z0, DONME.xn) : matris(xd, 0, G.z1, DONME.xp); // u = 0 noktası
    // podyum
    T.push(kutu(xi, xd, 0, G.P, G.z0, G.z1));
    ACIK.push(kutu(xd - sx * 0.12, xd + sx * 0.12, G.P - 0.12, G.P + 0.08, G.z0, G.z1));
    // revak dış duvarı (kemer açıklıklı)
    const ac = [];
    for (const [g0, g1] of DY.GRUP) {
      const w = (g1 - g0) / 3;
      for (let i = 0; i < 3; i++) {
        const z = g0 + w * (i + 0.5), s = (w - 0.06) / 2; // kemerler sütun başlıklarına oturur (r44)
        ac.push({ u: uZ(z), z, alt: 0, gen: 2 * s, yuk: G.R - 0.5 - G.P, tip: 'sivri', sivrilik: 1.15, cam: false, s, orta: i === 1 });
      }
    }
    const { geo: rv } = duvar({ uzunluk: L, yukseklik: G.R - G.P, kalinlik: KAL, acikliklar: ac });
    rv.translate(0, G.P, -KAL); rv.applyMatrix4(mBas); rv.computeVertexNormals(); T.push(metreUV(rv));
    for (const a of ac) {
      const m = yuzM(yon, xd, a.z), ky = G.P + a.yuk - a.s * 1.15;
      const rk = kemerYuzUV(kemerKusagi({ s: a.s, h: a.s * 1.15, kalinlik: 0.42, derinlik: 0.07, ayak: 0 }), a.s, 0.42, 0.24);
      rk.translate(0, ky, 0); rk.applyMatrix4(m); ALM.push(rk);
      const ki = kemerIci({ s: a.s, h: a.s * 1.15, derinlik: KAL, tasBoyu: 0.24 }); ki.translate(0, ky, -KAL); ki.applyMatrix4(m); ALMI.push(ki);
      // revakın arka duvarında (ana kütle yüzü) pencere ya da kapı
      const mArka = yuzM(yon, xi, a.z);
      if (a.orta) {
        const kp = new THREE.PlaneGeometry(1.5, 3.0); kp.translate(0, G.P + 1.5, 0.03); kp.applyMatrix4(mArka); KAR.push(kp);
        for (const [bw, bh, bx, by] of [[1.9, 0.2, 0, G.P + 3.1], [0.2, 3.0, -0.85, G.P + 1.5], [0.2, 3.0, 0.85, G.P + 1.5]]) { const b = new THREE.BoxGeometry(bw, bh, 0.12); b.translate(bx, by, 0.06); b.applyMatrix4(mArka); ACIK.push(metreUV(b)); }
      } else altPencere(mArka, G.P + 0.9, 1.1, 1.8);
      if (a.orta) {
        // ortadaki kemer kapıdır: önünde basamaklar
        for (let k = 0; k < 4; k++) { const b = new THREE.BoxGeometry(2 * a.s + 0.6, G.P * (k + 1) / 4, 0.38); b.translate(0, G.P * (k + 1) / 8, 0.38 * (4 - k) - 0.19); b.applyMatrix4(m); ACIK.push(metreUV(b)); }
      } else {
        // yandaki kemerlerde delikli taş korkuluk
        const kg = new THREE.PlaneGeometry(2 * a.s, 1.15); const U = kg.attributes.uv; for (let i = 0; i < U.count; i++) U.setXY(i, U.getX(i) * 2 * a.s / 1.1, U.getY(i) * 1.15 / 1.1);
        kg.translate(0, G.P + 0.575, -KAL / 2); kg.applyMatrix4(m); KOR.push(kg);
        const kp = new THREE.BoxGeometry(2 * a.s, 0.14, KAL * 0.7); kp.translate(0, G.P + 1.22, -KAL / 2); kp.applyMatrix4(m); ACIK.push(metreUV(kp));
      }
    }
    // kemerlerin oturduğu mermer sütunlar: kaide, gövde, başlık (bölme uçlarında yarısı duvara gömülü)
    for (const [g0, g1] of DY.GRUP) {
      const w = (g1 - g0) / 3, ky = G.P + (G.R - 0.5 - G.P) - (w - 0.06) / 2 * 1.15;
      for (let i = 0; i <= 3; i++) {
        const m = yuzM(yon, xd, g0 + w * i);
        const kd = new THREE.BoxGeometry(0.78, 0.32, 0.78); kd.translate(0, G.P + 0.16, -KAL / 2); kd.applyMatrix4(m); ACIK.push(metreUV(kd));
        const gv = new THREE.CylinderGeometry(0.29, 0.32, ky - 0.32 - G.P - 0.32, 20); gv.translate(0, (G.P + 0.32 + ky - 0.32) / 2, -KAL / 2); gv.applyMatrix4(m); ACIK.push(gv);
        const bs = new THREE.CylinderGeometry(0.5, 0.31, 0.34, 8); bs.rotateY(Math.PI / 8); bs.translate(0, ky - 0.32 + 0.17 - 0.01, -KAL / 2); bs.applyMatrix4(m); ACIK.push(bs);
        const tb = new THREE.BoxGeometry(0.95, 0.14, KAL + 0.12); tb.translate(0, ky - 0.07 + 0.02, -KAL / 2); tb.applyMatrix4(m); ACIK.push(metreUV(tb));
      }
    }
    // revak tavanı ve üst kat (kapalı galeri), uç duvarlar
    T.push(kutu(xi, xd, G.R, G.H, G.z0, G.z1));
    T.push(kutu(xi, xd, G.P, G.R, G.z0, G.z0 + KAL), kutu(xi, xd, G.P, G.R, G.z1 - KAL, G.z1));
    silme(Math.min(xd, xd - sx * 0.01), Math.max(xd, xd - sx * 0.01), G.z0, G.z1, G.R, 0.14);
    // üst katta: kırmızı çerçeveli dikdörtgen pencere + üstte petek şebekeli kemerli pencere; aralarda çörten
    for (const [g0, g1] of DY.GRUP) {
      const w = (g1 - g0) / 3;
      for (let i = 0; i < 3; i++) {
        const m = yuzM(yon, xd, g0 + w * (i + 0.5));
        altPencere(m, 7.95, 1.2, 1.95);
        ustPencere(m, 10.95, 1.3, 1.95);
      }
      for (let i = 1; i < 3; i++) corten(yuzM(yon, xd, g0 + w * i), 12.45);
    }
    // saçak, kurşun çatı, delikli korkuluk
    silme(Math.min(xi, xd), Math.max(xi, xd), G.z0, G.z1, G.H - 0.2, 0.12);
    CATI.push(kutu(xi, xd, G.H + 0.2, G.H + 0.28, G.z0, G.z1));
    babaKorkuluk(yuzM(yon, xd, (G.z0 + G.z1) / 2), L, G.H + 0.2, 0.95);
    // bölmeler arasındaki yüksek payandalar (taramada 17,5 m)
    for (const [a0, a1] of DY.AYAK) {
      T.push(kutu(xi, xd + sx * 0.35, 0, 17.3, a0, a1));
      ACIK.push(kutu(xi, xd + sx * 0.5, 17.3, 17.55, a0 - 0.15, a1 + 0.15));
      const tep = new THREE.CylinderGeometry(0.01, (a1 - a0) / 2 * 1.05, 0.9, 4, 1); tep.rotateY(Math.PI / 4); tep.scale(Math.abs(xd - xi) / (a1 - a0) * 1.1, 1, 1);
      tep.translate((xi + xd) / 2 + sx * 0.2, 17.55 + 0.45, (a0 + a1) / 2); CATI.push(tep);
      const m = yuzM(yon, xd + sx * 0.35, (a0 + a1) / 2);
      pano(m, 9.1, 1.6, 1.3); ustPencere(m, 11.6, 0.8, 1.6);
      pano(m, 14.2, 2.0, 1.6); ustPencere(m, 14.45, 0.7, 1.1, false);
      // zeminde sivri kemerli mihrabiye nişi
      const ns = new THREE.Shape([new THREE.Vector2(-0.6, 0), new THREE.Vector2(0.6, 0), ...sivriKemer(0.6, 0.7, 8).map(([x, y]) => new THREE.Vector2(x, 2.2 + y))]);
      const n = new THREE.ShapeGeometry(ns, 6); n.translate(0, G.P + 0.3, 0.03); n.applyMatrix4(m); ACIK.push(n);
      const nc = kemerYuzUV(kemerKusagi({ s: 0.62, h: 0.72, kalinlik: 0.2, derinlik: 0.08, ayak: 2.2 }), 0.62, 0.2, 0.2); nc.translate(0, G.P + 2.5, 0); nc.applyMatrix4(m); ALM.push(nc);
    }
    // kuzey köşe bloğu (minare kaidesine yaslanır)
    const KB = DY.KB;
    T.push(kutu(xi, xd, 0, KB.H, KB.z0, KB.z1));
    silme(Math.min(xi, xd), Math.max(xi, xd), KB.z0, KB.z1, KB.H - 0.2, 0.15);
    CATI.push(kutu(xi, xd, KB.H + 0.2, KB.H + 0.28, KB.z0, KB.z1));
  }

  // ---------- Kıble tarafı: şerit, kanatlar, mihrap çıkıntısı (r43 fotoğrafı) ----------
  {
    const { SE, KK, MA } = DY;
    for (const [x0, x1] of DY.KX) {
      T.push(kutu(x0, x1, 0, SE.H, SE.z0, SE.z1)); silme(x0, x1, SE.z0, SE.z1, SE.H - 0.15, 0.2);
      CATI.push(kutu(x0, x1, SE.H + 0.25, SE.H + 0.32, SE.z0, SE.z1));
      T.push(kutu(x0, x1, 0, KK.H, KK.z0, KK.z1)); silme(x0, x1, KK.z0, KK.z1, KK.H - 0.15, 0.2);
      CATI.push(kutu(x0, x1, KK.H + 0.25, KK.H + 0.32, KK.z0, KK.z1));
      const n = Math.round((x1 - x0) / 3.3);
      for (let i = 0; i < n; i++) {
        const x = x0 + (x1 - x0) * (i + 0.5) / n;
        altPencere(yuzM('zn', KK.z0, x), 1.5, 1.15, 1.9);
        ustPencere(yuzM('zn', SE.z0, x), 8.9, 1.0, 2.1);
      }
      const yx = x0 < 0 ? x0 : x1, yy = x0 < 0 ? 'xn' : 'xp';
      altPencere(yuzM(yy, yx, (KK.z0 + KK.z1) / 2), 1.5, 1.15, 1.9);
    }
    // mihrap çıkıntısı
    // Kuzey yüzü (caminin içine bakan yüz) çizilmez: içerideki mihrap bölümü bu kütlenin içindedir
    {
      const kb = kutu(MA.x0, MA.x1, 0, MA.H, MA.z0, MA.z1).toNonIndexed(), Pk = kb.attributes.position, Nk = kb.attributes.normal, Uk = kb.attributes.uv;
      const p = [], n = [], u = [];
      for (let i = 0; i < Pk.count; i += 3) {
        if (Nk.getZ(i) > 0.9) continue;
        for (let j = i; j < i + 3; j++) { p.push(Pk.getX(j), Pk.getY(j), Pk.getZ(j)); n.push(Nk.getX(j), Nk.getY(j), Nk.getZ(j)); u.push(Uk.getX(j), Uk.getY(j)); }
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2));
      T.push(g);
    }
    silme(MA.x0, MA.x1, MA.z0, MA.z1, MA.H - 0.15, 0.25);
    const cx = (MA.x0 + MA.x1) / 2;
    for (const dx of [-4.4, 4.4]) { altPencere(yuzM('zn', MA.z0, cx + dx), 2.0); ustPencere(yuzM('zn', MA.z0, cx + dx), 7.2, 1.35, 3.2); }
    for (const [yon, x] of [['xn', MA.x0], ['xp', MA.x1]]) {
      altPencere(yuzM(yon, x, -28.4), 2.0); ustPencere(yuzM(yon, x, -28.4), 7.2, 1.2, 2.8);
      ustPencere(yuzM(yon, x, -24.6), 8.0, 1.1, 2.4);
    }
    // ortadaki büyük payanda
    T.push(kutu(cx - 1.25, cx + 1.25, 0, 12.4, MA.z0 - 1.5, MA.z0));
    ACIK.push(kutu(cx - 1.4, cx + 1.4, 12.4, 12.65, MA.z0 - 1.65, MA.z0));
    // yarım kubbe (taramada 14,6 → 21,2 m)
    const yk = new THREE.SphereGeometry(1, 48, 16, 0, Math.PI, 0, Math.PI / 2);
    yk.scale(8.1, 6.5, 8.0); yk.rotateY(Math.PI); yk.translate(cx, MA.H + 0.3, MA.z1 - 0.2); KUR.push(yk);
    const kas = new THREE.CylinderGeometry(1, 1, 0.5, 48, 1, false, Math.PI / 2, Math.PI); kas.scale(8.3, 1, 8.2); kas.translate(cx, MA.H + 0.3, MA.z1 - 0.2); ACIK.push(kas);
    CATI.push(kutu(MA.x0, MA.x1, MA.H + 0.25, MA.H + 0.32, MA.z0, MA.z1));
  }

  // ---------- Sekizgen kasnak altı: büyük kemerli yüzler, köşe yarım kubbeleri, payandalar ----------
  {
    const o = DY.OCT, ap = o.ap, kenar = 2 * ap * Math.tan(Math.PI / 8), H = o.y1 - o.y0;
    for (let k = 0; k < 8; k++) {
      const a = k * Math.PI / 4, nx = Math.cos(a), nz = Math.sin(a);
      const m = matris(nx * ap, 0, nz * ap, Math.PI / 2 - a);
      const g = new THREE.BoxGeometry(kenar + 0.05, H, 1.5); g.translate(0, o.y0 + H / 2, -0.75); g.applyMatrix4(m); T.push(metreUV(g));
      const sl = new THREE.BoxGeometry(kenar + 0.5, 0.36, 0.55); sl.translate(0, o.y1 - 0.25, 0.1); sl.applyMatrix4(m); ACIK.push(metreUV(sl));
      if (k % 2 === 0) {
        // ana eksenlerde: büyük kemer ve iki sıra pencere
        korKemer(m, kenar / 2 - 2.2, 24.2, 4.3, 0.55, 3.0);
        for (let i = 0; i < 5; i++) ustPencere(kaydir(m, (i - 2) * 1.75), 22.1, 0.95, 2.1, false);
        for (let i = 0; i < 3; i++) ustPencere(kaydir(m, (i - 1) * 1.75), 24.9, 0.85, 1.8, false);
      } else {
        // köşelerde eksedra yarım kubbesi (taramada 22 → 27,7 m, yüzden 4,6 m dışarı taşar)
        const yk = new THREE.SphereGeometry(1, 40, 12, 0, Math.PI, 0, Math.PI / 2); yk.scale(7.3, 5.7, 4.6); yk.translate(0, 22.0, 0); yk.applyMatrix4(m); KUR.push(yk);
        const kas = new THREE.CylinderGeometry(1, 1, 1.2, 40, 1, false, -Math.PI / 2, Math.PI); kas.scale(7.45, 1, 4.75); kas.translate(0, 21.4, 0); kas.applyMatrix4(m); T.push(kas);
        const sk = new THREE.CylinderGeometry(1, 1, 0.22, 40, 1, false, -Math.PI / 2, Math.PI); sk.scale(7.65, 1, 4.95); sk.translate(0, 22.05, 0); sk.applyMatrix4(m); ACIK.push(sk);
      }
    }
    // kasnak çevresindeki düz kurşun çatı (sekizgenin üstü)
    const ek = []; for (let k = 0; k < 8; k++) ek.push((k + 0.5) * Math.PI / 4);
    CATI.push(halkaCati(() => 18.1, (a) => sekizgenR(a, ap) + 0.35, o.y1 + 0.02, o.y1 - 0.08, ek));
    // ağırlık kuleleri altındaki taş ayaklar ve dışa doğru eğimle inen payandalar
    for (let k = 0; k < 8; k++) {
      const a = (22.5 + 45 * k - 0.5) * Math.PI / 180, cx = Math.cos(a) * 19.72, cz = Math.sin(a) * 19.72;
      const ay = new THREE.CylinderGeometry(1.95, 2.1, 29.5 - o.y0, 8); ay.rotateY(Math.PI / 8 - a); ay.translate(cx, (29.5 + o.y0) / 2, cz);
      T.push(silindirUV(ay, cx, cz, 2.0));
      const xEks = Math.abs(Math.cos(a)) > Math.abs(Math.sin(a));
      const yonS = xEks ? Math.sign(Math.cos(a)) : Math.sign(Math.sin(a));
      const son = xEks ? yonS * (MB.x1 + 0.3) : (yonS > 0 ? MB.z1 - 0.15 : DY.SE.z0 - 0.2);
      const Lp = Math.abs(son - (xEks ? cx : cz)), yb = (!xEks && yonS < 0) ? DY.SE.H : MB.H;
      const ry = xEks ? (yonS > 0 ? 0 : Math.PI) : (yonS > 0 ? -Math.PI / 2 : Math.PI / 2);
      const s = new THREE.Shape([[0, yb], [Lp, yb], [Lp, 26.9], [Lp - 0.5, 27.15], [0, 29.4]].map(([u, y]) => new THREE.Vector2(u, y)));
      const pg = new THREE.ExtrudeGeometry(s, { depth: 2.9, bevelEnabled: false }); pg.translate(0, 0, -1.45);
      pg.applyMatrix4(matris(cx, 0, cz, ry)); pg.computeVertexNormals(); T.push(metreUV(pg));
      // payandanın eğik sırtında kurşun kaplama
      const sir = new THREE.BoxGeometry(Math.hypot(Lp, 2.25) + 0.1, 0.1, 3.15); sir.rotateZ(-Math.atan2(2.25, Lp)); sir.translate(Lp / 2, 28.33, 0);
      sir.applyMatrix4(matris(cx, 0, cz, ry)); CATI.push(sir);
      const uc = new THREE.BoxGeometry(0.3, 0.3, 3.2); uc.translate(Lp - 0.05, 26.95, 0); uc.applyMatrix4(matris(cx, 0, cz, ry)); ACIK.push(metreUV(uc));
    }
  }

  // ---------- Minareler ----------
  for (const mn of MINARELER) {
    const parca = [], acik = [], kul = [], al = [], kor = [], kap = [];
    const yP = mn.kaide - 5.6;
    // on iki kenarlı kaide ve kaide silmeleri
    // köşeli görünsün diye yüzler düz gölgelenir
    const kaide = new THREE.CylinderGeometry(3.1, 3.15, yP, 12, 1).toNonIndexed(); kaide.computeVertexNormals(); kaide.translate(0, yP / 2, 0); parca.push(kaide);
    for (const y of [G.P, yP - 0.3]) { const b = new THREE.CylinderGeometry(3.24, 3.24, 0.3, 12); b.translate(0, y + 0.15, 0); acik.push(b); }
    // pabuç: on iki köşeden yuvarlak gövdeye geçen üçgen yüzeyli kısım
    const pabuc = new THREE.CylinderGeometry(MN.R0 + 0.06, 3.1, 6.0, 24, 1, true);
    {
      const P = pabuc.attributes.position;
      for (let i = 0; i < P.count; i++) {
        if (P.getY(i) > 0) continue;
        const th = Math.atan2(P.getX(i), P.getZ(i)), k = Math.round(th / (Math.PI / 12));
        const r = (((k % 2) + 2) % 2 === 0) ? 3.1 : 3.1 * Math.cos(Math.PI / 12);
        P.setXYZ(i, Math.sin(th) * r, P.getY(i), Math.cos(th) * r);
      }
    }
    const pabucD = pabuc.toNonIndexed(); pabucD.computeVertexNormals();
    pabucD.translate(0, yP + 3.0, 0); parca.push(pabucD);
    const bilezik = new THREE.CylinderGeometry(MN.R0 + 0.14, MN.R0 + 0.14, 0.32, 48); bilezik.translate(0, mn.kaide + 0.55, 0); acik.push(bilezik);
    // yivli gövde parçaları
    const S = MN.SEREFE, ust = (i) => S[i] + MN.KORBEL + 0.25;
    for (const [y0, y1, r0, r1] of [[mn.kaide + 0.4, S[0], MN.R0, MN.R1], [ust(0), S[1], MN.R1 - 0.04, MN.R2], [ust(1), S[2], MN.R2 - 0.04, MN.R3], [ust(2), MN.KULAH0, MN.RU, MN.RU - 0.05]]) parca.push(yivliGovde(r0, r1, y0, y1));
    // şerefeler: mukarnas, döşeme, delikli korkuluk, küpeşte, kapı
    [MN.R1, MN.R2, MN.R3].forEach((r, i) => {
      const ys = S[i], yb = ys + MN.KORBEL, rb = r + MN.BALKON;
      serefeKorbel(r, ys, MN.KORBEL, MN.BALKON - 0.15, acik);
      const doseme = new THREE.CylinderGeometry(rb, rb - 0.05, 0.25, 40); doseme.translate(0, yb + 0.125, 0); acik.push(doseme);
      const kg = new THREE.CylinderGeometry(rb - 0.08, rb - 0.08, MN.KORKULUK, 40, 1, true);
      const U = kg.attributes.uv; for (let j = 0; j < U.count; j++) U.setXY(j, U.getX(j) * 2 * Math.PI * rb / 1.1, U.getY(j) * MN.KORKULUK / 1.1);
      kg.translate(0, yb + 0.25 + MN.KORKULUK / 2, 0); kor.push(kg);
      const kup = new THREE.TorusGeometry(rb - 0.08, 0.09, 6, 56); kup.rotateX(Math.PI / 2); kup.translate(0, yb + 0.25 + MN.KORKULUK, 0); acik.push(kup);
      for (let j = 0; j < 16; j++) { const a2 = j / 16 * Math.PI * 2; const d = new THREE.BoxGeometry(0.12, MN.KORKULUK, 0.12); d.translate(Math.cos(a2) * (rb - 0.08), yb + 0.25 + MN.KORKULUK / 2, Math.sin(a2) * (rb - 0.08)); acik.push(d); }
      const kapi = new THREE.Shape([new THREE.Vector2(-0.38, 0), new THREE.Vector2(0.38, 0), ...sivriKemer(0.38, 0.45, 6).map(([x, y]) => new THREE.Vector2(x, 1.55 + y))]);
      const kp = new THREE.ShapeGeometry(kapi, 4); kp.translate(0, yb + 0.25, r + 0.03); kap.push(kp);
      const b2 = new THREE.CylinderGeometry(r + 0.08, r + 0.08, 0.22, 48); b2.translate(0, yb + 0.25 + MN.KORKULUK + 0.7, 0); acik.push(b2);
    });
    // külah altı bilezik, kurşun külah, altın alem
    const kb = new THREE.CylinderGeometry(MN.RU + 0.22, MN.RU + 0.1, 0.4, 40); kb.translate(0, MN.KULAH0 + 0.2, 0); acik.push(kb);
    const prof = [], KH = MN.KULAH1 - MN.KULAH0 - 0.4;
    for (let i = 0; i <= 18; i++) { const t = i / 18; prof.push(new THREE.Vector2(Math.max(0.03, (MN.RU + 0.24) * Math.pow(1 - t, 1.12)), t * KH)); }
    const kulah = new THREE.LatheGeometry(prof, 48); kulah.translate(0, MN.KULAH0 + 0.4, 0); kul.push(kulah);
    const alem = new THREE.LatheGeometry([[0, 0], [0.12, 0], [0.12, 0.3], [0.26, 0.5], [0.1, 0.72], [0.22, 0.95], [0.08, 1.15], [0.16, 1.32], [0.06, 1.5], [0.04, 1.9], [0, 2.1]].map(([a, b]) => new THREE.Vector2(a, b)), 16);
    alem.translate(0, MN.KULAH1 - 0.05, 0); al.push(alem);
    // yerleştir: şerefe kapıları caminin merkezine baksın
    const M = new THREE.Matrix4().makeTranslation(mn.x, 0, mn.z).multiply(new THREE.Matrix4().makeRotationY(Math.atan2(-mn.x, -mn.z)));
    const yer = (liste) => liste.map((g) => g.applyMatrix4(M));
    const govde = birlestir(yer(parca)); silindirUV(govde, mn.x, mn.z, 2.2);
    ekle(govde, mMinare);
    ekle(birlestir(yer(acik)), mAcikTas);
    ekle(birlestir(yer(kul)), mKursun);
    ekle(birlestir(yer(al)), mAltin, false);
    ekle(birlestir(yer(kor)), mKorkuluk);
    ekle(birlestir(yer(kap)), mKaranlik, false);
  }

  // ---------- Birleştir ve sahneye ekle ----------
  ekle(birlestir(T), mTas);
  ekle(birlestir(ACIK), mAcikTas);
  ekle(birlestir(KUR), mKursun);
  ekle(birlestir(CATI), mCati);
  ekle(birlestir(KIR), mKirmizi, false);
  ekle(birlestir(ALM), mAlmasik, false);
  ekle(birlestir(ALMI), mAlmasikIc, false);
  ekle(birlestir(KAR), mKaranlik, false);
  ekle(birlestir(DEM), mDemir, false);
  ekle(birlestir(PET), mPetek, false);
  ekle(birlestir(KOR), mKorkuluk);
  ekle(birlestir(TIC), mTasIc, false);

  // İçerideyken dış yapının gölgesi kapatılır (pencerelerden güneş girsin diye)
  const golge = (acik) => grup.traverse((o) => { if (o.isMesh) o.castShadow = acik && o.userData.golge; });

  // ---------- Yürüme kuralı: kütleler geçilmez, revak zemini podyumun üstündedir ----------
  // döndürür: yükseklik | null (geçilmez) | undefined (burası dış yapıya ait değil)
  const PAY = 0.25, MA = DY.MA, mcx = (MA.x0 + MA.x1) / 2;
  const kutular = [
    [MB.x0, MB.x1, MB.z0, MB.z1], [-G.dis, -G.ic, DY.KB.z0, DY.KB.z1], [G.ic, G.dis, DY.KB.z0, DY.KB.z1],
    [-G.dis, G.dis, G.z0, G.z1], ...DY.KX.map(([a, b]) => [a, b, DY.KK.z0, DY.SE.z1]),
    [MA.x0, MA.x1, MA.z0, MA.z1], [mcx - 1.25, mcx + 1.25, MA.z0 - 1.5, MA.z0],
  ];
  const ortaKemerler = DY.GRUP.map(([g0, g1]) => ({ zc: (g0 + g1) / 2, s: ((g1 - g0) / 3 - 0.06) / 2, g0, g1 }));
  function yurume(x, z) {
    for (const mn of MINARELER) if (Math.hypot(x - mn.x, z - mn.z) < 3.25 + PAY) return null;
    const ax = Math.abs(x);
    for (const k of ortaKemerler) {
      // basamaklar (4 basamak, her biri 38 cm derin)
      if (Math.abs(z - k.zc) < k.s + 0.25 && ax >= G.dis && ax < G.dis + 1.52) return G.P * (Math.min(3, Math.floor((G.dis + 1.52 - ax) / 0.38)) + 1) / 4;
      // orta kemerden revaka geçiş
      if (Math.abs(z - k.zc) < k.s - PAY && ax > G.dis - 1.2 && ax < G.dis) return G.P;
      // revak zemini
      if (z > k.g0 + PAY && z < k.g1 - PAY && ax > G.ic + PAY && ax < G.dis - 0.9 - PAY) return G.P;
    }
    for (const [x0, x1, z0, z1] of kutular) if (x > x0 - PAY && x < x1 + PAY && z > z0 - PAY && z < z1 + PAY) return null;
    return undefined;
  }
  return { grup, golge, yurume };
}

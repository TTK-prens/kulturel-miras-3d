// Mimari yardımcılar: sivri kemer, pencereli duvar, sütun, kubbe, mukarnas...
// Bütün yapılar (cami, köprü, saray) bu parçalarla kurulur.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Sivri (iki merkezli) kemer eğrisi.
// s: yarım açıklık, h: kemerin yüksekliği (h > s ise sivri olur). Noktalar sağdan sola gider.
export function sivriKemer(s, h, parca = 14) {
  if (h <= s * 1.001) { // yarım daire
    const n = [];
    for (let i = 0; i <= parca * 2; i++) {
      const a = (i / (parca * 2)) * Math.PI;
      n.push([Math.cos(a) * s, Math.sin(a) * h]);
    }
    return n;
  }
  const R = (h * h + s * s) / (2 * s);
  const tepeAci = Math.atan2(h, R - s);
  const sag = [];
  for (let i = 0; i <= parca; i++) {
    const a = (i / parca) * tepeAci;
    sag.push([s - R + Math.cos(a) * R, Math.sin(a) * R]);
  }
  const sol = sag.slice(0, -1).reverse().map(([x, y]) => [-x, y]);
  return [...sag, ...sol];
}

// Bir açıklığın (pencere/kapı) kontur noktaları, saat yönünün tersine.
// a: { u: orta nokta, alt: alt kenar, gen: genişlik, yuk: toplam yükseklik, tip: 'sivri' | 'yuvarlak' | 'dik' }
export function aciklikKonturu(a) {
  const s = a.gen / 2;
  const yukselis = a.tip === 'dik' ? 0 : a.tip === 'yuvarlak' ? s : (a.sivrilik ?? 1.3) * s;
  const govde = a.yuk - yukselis;
  const n = [[a.u - s, a.alt], [a.u + s, a.alt]];
  if (a.tip === 'dik') { n.push([a.u + s, a.alt + a.yuk], [a.u - s, a.alt + a.yuk]); return n; }
  for (const [x, y] of sivriKemer(s, yukselis)) n.push([a.u + x, a.alt + govde + y]);
  return n;
}

// Pencereli / kapılı duvar.
// Yerel eksenler: x = duvar boyunca (0..uzunluk), y = yukarı, z = kalınlık (0..kalinlik).
// tepe: üst kenarı özel yapmak için (sağdan sola) nokta listesi.
export function duvar({ uzunluk, yukseklik, kalinlik, acikliklar = [], tepe = null }) {
  const altta = acikliklar.filter((a) => a.alt <= 0.001).sort((p, q) => p.u - q.u);
  const ustte = acikliklar.filter((a) => a.alt > 0.001);
  const sekil = new THREE.Shape();
  sekil.moveTo(0, 0);
  for (const a of altta) {
    const k = aciklikKonturu(a); // [sol-alt, sağ-alt, ...sağdan sola kemer]
    sekil.lineTo(k[0][0], 0);
    const kemer = k.slice(2).reverse(); // soldan sağa
    for (const [x, y] of kemer) sekil.lineTo(x, y);
    sekil.lineTo(k[1][0], 0);
  }
  sekil.lineTo(uzunluk, 0);
  if (tepe) { sekil.lineTo(uzunluk, yukseklik); for (const [x, y] of tepe) sekil.lineTo(x, y); }
  else { sekil.lineTo(uzunluk, yukseklik); sekil.lineTo(0, yukseklik); }
  sekil.closePath();
  const camlar = [];
  for (const a of ustte) {
    const k = aciklikKonturu(a);
    sekil.holes.push(new THREE.Path(k.map(([x, y]) => new THREE.Vector2(x, y))));
    if (a.cam !== false) {
      const cs = new THREE.Shape(k.map(([x, y]) => new THREE.Vector2(x, y)));
      const g = new THREE.ShapeGeometry(cs);
      // UV: açıklığın kendi içinde 0..1 olsun (renkli cam dokusu için)
      const p = g.attributes.position, uv = g.attributes.uv;
      for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) - (a.u - a.gen / 2)) / a.gen, (p.getY(i) - a.alt) / a.yuk);
      g.translate(0, 0, kalinlik * (a.camDerinlik ?? 0.5));
      camlar.push({ geo: g, tur: a.camTuru || 'acik', a });
    }
  }
  const geo = new THREE.ExtrudeGeometry(sekil, { depth: kalinlik, bevelEnabled: false, curveSegments: 1 });
  return { geo, camlar };
}

// Geometriyi konumlandır ve dondur (birleştirmeden önce)
export function yerlestir(geo, { x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0, olcek = 1 } = {}) {
  const m = new THREE.Matrix4().compose(
    new THREE.Vector3(x, y, z),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')),
    new THREE.Vector3(olcek, olcek, olcek));
  geo.applyMatrix4(m);
  return geo;
}

// Farklı türdeki geometrileri tek parça yapar (daha hızlı çizim için)
export function birlestir(geolar) {
  const hazir = geolar.filter(Boolean).map((g) => {
    let h = g.index ? g.toNonIndexed() : g;
    for (const ad of Object.keys(h.attributes)) if (!['position', 'normal', 'uv'].includes(ad)) h.deleteAttribute(ad);
    if (!h.attributes.uv) h.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(h.attributes.position.count * 2), 2));
    if (!h.attributes.normal) h.computeVertexNormals();
    return h;
  });
  return mergeGeometries(hazir, false);
}

// Mermer sütun: kaide + gövde + baklava başlık. Yerel taban y=0.
export function sutunGeo({ yukseklik = 4, yaricap = 0.22, baslik = true } = {}) {
  const r = yaricap;
  const kaide = new THREE.BoxGeometry(r * 3, r * 0.9, r * 3); kaide.translate(0, r * 0.45, 0);
  const profil = [
    [r * 1.35, r * 0.9], [r * 1.35, r * 1.05], [r * 1.12, r * 1.25], [r * 1.0, r * 1.4],
    [r * 0.98, yukseklik * 0.5], [r * 0.92, yukseklik - r * 2.6], [r * 1.08, yukseklik - r * 2.45], [r * 0.95, yukseklik - r * 2.3],
  ].map(([x, y]) => new THREE.Vector2(x, y));
  const govde = new THREE.LatheGeometry(profil, 22);
  const parcalar = [kaide, govde];
  if (baslik === 'mukarnas') {
    // Mukarnaslı başlık: yukarı doğru genişleyen, köşeli basamaklar
    const kat = 4, katYuk = r * 0.62, ust = yukseklik - r * 0.35;
    for (let k = 0; k < kat; k++) {
      const alt = ust - (kat - k) * katYuk;
      const rr = r * (1.0 + k * 0.22);
      const b = new THREE.CylinderGeometry(rr * 1.12, rr, katYuk, 8, 1);
      b.rotateY(k % 2 ? Math.PI / 8 : 0);
      b.translate(0, alt + katYuk / 2, 0);
      parcalar.push(b);
    }
    const tabla = new THREE.BoxGeometry(r * 3.3, r * 0.35, r * 3.3);
    tabla.translate(0, yukseklik - r * 0.175, 0);
    parcalar.push(tabla);
  } else if (baslik) {
    // Baklava başlık: köşeli, yukarı doğru genişleyen
    const b = new THREE.CylinderGeometry(r * 1.6, r * 0.95, r * 2.0, 8, 1);
    b.translate(0, yukseklik - r * 1.3, 0);
    const tabla = new THREE.BoxGeometry(r * 3.4, r * 0.3, r * 3.4);
    tabla.translate(0, yukseklik - r * 0.15, 0);
    parcalar.push(b, tabla);
  }
  return birlestir(parcalar);
}

// Kemer kuşağı (kalın kemer halkası): açıklığı olan yassı duvar parçası
export function kemerKusagi({ s, h, kalinlik, derinlik, ayak = 0 }) {
  // s: yarım açıklık, h: kemer yüksekliği, kalinlik: kemer taşının kalınlığı, ayak: düz ayak yüksekliği
  const ic = sivriKemer(s, h);
  const dis = sivriKemer(s + kalinlik, h + kalinlik * 1.15);
  const sekil = new THREE.Shape();
  sekil.moveTo(s + kalinlik, -ayak);
  for (const [x, y] of dis) sekil.lineTo(x, y);
  sekil.lineTo(-(s + kalinlik), -ayak);
  sekil.lineTo(-s, -ayak);
  for (const [x, y] of [...ic].reverse()) sekil.lineTo(x, y);
  sekil.lineTo(s, -ayak);
  sekil.closePath();
  return new THREE.ExtrudeGeometry(sekil, { depth: derinlik, bevelEnabled: false, curveSegments: 1 });
}

// Mukarnas (stalaktit) kavsara: mihrap ve taç kapı nişlerinin üstü için.
// R: niş yarıçapı, kat: basamak sayısı, katYuk: her basamağın yüksekliği. Tepe y=0'da, aşağı doğru iner.
export function mukarnas({ R = 1, kat = 5, katYuk = 0.3 } = {}) {
  const parcalar = [];
  for (let k = 0; k < kat; k++) {
    const r0 = (R * k) / kat, r1 = (R * (k + 1)) / kat;
    const y = -k * katYuk;
    // basamak rafı (aşağı bakan yarım halka)
    if (k > 0) {
      const raf = new THREE.RingGeometry(r0 * 0.98, r1, 2 * k + 6, 1, 0, Math.PI);
      raf.rotateX(-Math.PI / 2);
      raf.translate(0, y, 0);
      parcalar.push(raf);
    }
    // hücreler: yarım daire boyunca dizilmiş küçük içbükey yüzeyler
    const n = 2 * k + 3;
    const hucreR = Math.max(0.04, (Math.PI * r1) / n / 2);
    for (let j = 0; j < n; j++) {
      const a = Math.PI * (j + 0.5) / n;
      // her hücre: sivri uçlu küçük içbükey niş
      const c = new THREE.CylinderGeometry(hucreR, hucreR * 0.25, katYuk, 8, 1, true, 0, Math.PI);
      c.scale(1, 1, 0.55);
      c.rotateY(a);
      const rr = Math.max(r1 - hucreR * 0.8, hucreR * 0.5);
      c.translate(Math.cos(a) * rr, y - katYuk / 2, -Math.sin(a) * rr);
      parcalar.push(c);
    }
  }
  return birlestir(parcalar);
}

// Kafesli korkuluk paneli (alfa dokusu ile delikli)
export function korkulukMalzemesi(kafesDokusu, renk = 0xe8e2d4, tekrar = [1, 1]) {
  const a = kafesDokusu.clone(); a.repeat.set(...tekrar); a.needsUpdate = true;
  return new THREE.MeshStandardMaterial({ color: renk, alphaMap: a, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.6 });
}

// Işık hüzmesi: bir pencereden içeri giren güneş ışığını gösteren saydam prizma
export function isikHuzmesi(koseler, isikYonu, zeminY) {
  // koseler: pencerenin 4 köşesi (dünya koordinatı), isikYonu: ışığın gittiği yön (birim)
  const alt = koseler.map((k) => {
    const t = (k.y - zeminY) / Math.max(0.05, -isikYonu.y);
    return k.clone().addScaledVector(isikYonu, t);
  });
  const p = [], s = [];
  const yuz = (a, b, c, d, sa, sb, sc, sd) => {
    p.push(...a.toArray(), ...b.toArray(), ...c.toArray(), ...a.toArray(), ...c.toArray(), ...d.toArray());
    s.push(sa, sb, sc, sa, sc, sd);
  };
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    yuz(koseler[i], koseler[j], alt[j], alt[i], 1, 1, 0, 0);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute('solma', new THREE.Float32BufferAttribute(s, 1));
  return g;
}

export const huzmeMalzemesi = () => new THREE.ShaderMaterial({
  uniforms: { renk: { value: new THREE.Color(1.0, 0.92, 0.75) }, guc: { value: 0.11 }, zaman: { value: 0 } },
  vertexShader: `
    attribute float solma; varying float vS; varying vec3 vP;
    void main(){ vS = solma; vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
  fragmentShader: `
    uniform vec3 renk; uniform float guc; uniform float zaman; varying float vS; varying vec3 vP;
    void main(){
      float toz = 0.85 + 0.15 * sin(vP.x*3.1 + vP.y*2.3 + zaman*0.6) * sin(vP.z*2.7 - zaman*0.4);
      gl_FragColor = vec4(renk * guc * (0.25 + vS) * toz, 1.0);
    }`,
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
});

// ---------- Ayrıntı yardımcıları (2. sürüm) ----------

// Sivri kemerin iç yüzeyi (alt yüzü / kemer içi): kemer boyunca açılan UV ile almaşık şeritler görünür.
// s: yarım açıklık, h: yükseklik, derinlik: duvar kalınlığı, tasBoyu: bir taşın genişliği (m)
export function kemerIci({ s, h, derinlik, tasBoyu = 0.32 }) {
  const n = sivriKemer(s, h, 24);
  const P = [], U = [], I = [];
  let uz = 0;
  n.forEach(([x, y], i) => {
    if (i > 0) uz += Math.hypot(x - n[i - 1][0], y - n[i - 1][1]);
    P.push(x, y, 0, x, y, derinlik);
    U.push(uz / (tasBoyu * 8), 0, uz / (tasBoyu * 8), 1);
    if (i > 0) { const a = (i - 1) * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
  g.setIndex(I); g.computeVertexNormals();
  return g;
}

// Kemer yüzündeki taş halkasına kemer boyunca UV verir (ince almaşık taşlar için)
export function kemerYuzUV(g, s, kalinlik, tasBoyu = 0.32) {
  const P = g.attributes.position, U = g.attributes.uv;
  const R = s + kalinlik / 2;
  for (let i = 0; i < P.count; i++) {
    const a = Math.atan2(Math.max(0, P.getY(i)), P.getX(i));
    U.setXY(i, (a * R) / (tasBoyu * 8), 0.5);
  }
  return g;
}

// Sivri kemer yüksekliği: kemer ortasından d uzaklıkta iç yüzün tepe noktasına göre yüksekliği
export function kemerY(d, s, h) {
  if (d >= s) return 0;
  if (h <= s * 1.001) return Math.sqrt(Math.max(0, s * s - d * d)) * (h / s);
  const R = (h * h + s * s) / (2 * s);
  return Math.sqrt(Math.max(0, R * R - (d + R - s) ** 2));
}

// Pandantif (dikdörtgen bölmeden yuvarlak kubbeye geçiş yüzeyi).
// Bölme merkezi orijinde: x ∈ [-a, a], z ∈ [-b, b]. Kenarlardaki kemerlerin iç yüzlerinden (kenarlar[])
// halka yüksekliği hr'deki rd yarıçaplı daireye eğrisel bir yüzey örer.
// kenarlar: { xn, xp, zn, zp } her biri { hs: kemer eteği, h: kemer yüksekliği }
export function pandantif({ a, b, rd, hr, kenarlar, adim = 96, halka = 10 }) {
  const P = [], U = [], I = [];
  const hsMax = Math.max(kenarlar.xn.hs, kenarlar.xp.hs, kenarlar.zn.hs, kenarlar.zp.hs);
  for (let i = 0; i <= adim; i++) {
    const t = (i / adim) * Math.PI * 2, c = Math.cos(t), s = Math.sin(t);
    const tx = Math.abs(c) > 1e-6 ? a / Math.abs(c) : Infinity, tz = Math.abs(s) > 1e-6 ? b / Math.abs(s) : Infinity;
    let px, pz, y;
    if (tx < tz) { // x = ±a kenarı (z boyunca uzanan kemer)
      px = Math.sign(c) * a; pz = s * tx;
      const k = c > 0 ? kenarlar.xp : kenarlar.xn;
      y = Math.max(hsMax, k.hs + kemerY(Math.abs(pz), b, k.h));
    } else {
      px = c * tz; pz = Math.sign(s) * b;
      const k = s > 0 ? kenarlar.zp : kenarlar.zn;
      y = Math.max(hsMax, k.hs + kemerY(Math.abs(px), a, k.h));
    }
    for (let j = 0; j <= halka; j++) {
      const f = j / halka;
      const e = Math.sin(f * Math.PI / 2); // içbükey (yuvarlak) geçiş
      const x = px + (c * rd - px) * f, z = pz + (s * rd - pz) * f;
      const yy = y + (hr - y) * e;
      P.push(x, yy, z);
      U.push(i / adim, f);
      if (i > 0 && j > 0) {
        const A = (i - 1) * (halka + 1) + (j - 1), B = i * (halka + 1) + (j - 1);
        I.push(A, B, A + 1, B, B + 1, A + 1);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
  g.setIndex(I); g.computeVertexNormals();
  return g;
}

// Yarım küre kubbe (içten görülür): üstten izdüşüm UV (kutupsal çizilmiş dokular için)
export function kubbeGeo(r, { yaklasik = 64, yarim = false } = {}) {
  const g = new THREE.SphereGeometry(r, yaklasik, Math.max(12, yaklasik / 3), 0, yarim ? Math.PI : Math.PI * 2, 0, Math.PI / 2);
  const P = g.attributes.position, U = g.attributes.uv;
  for (let i = 0; i < P.count; i++) U.setXY(i, 0.5 + P.getX(i) / (2 * r), 0.5 - P.getZ(i) / (2 * r));
  return g;
}

// Sütun parçaları: beyaz mermer kaide, gri granit gövde, beyaz mermer mukarnaslı başlık
export function sutunParcalari({ yukseklik = 4, yaricap = 0.3 } = {}) {
  const r = yaricap;
  const kaide = [];
  const k1 = new THREE.BoxGeometry(r * 3.0, r * 0.7, r * 3.0); k1.translate(0, r * 0.35, 0); kaide.push(k1);
  const k2 = new THREE.CylinderGeometry(r * 1.25, r * 1.4, r * 0.35, 24); k2.translate(0, r * 0.7 + r * 0.175, 0); kaide.push(k2);
  const k3 = new THREE.TorusGeometry(r * 1.08, r * 0.12, 8, 24); k3.rotateX(Math.PI / 2); k3.translate(0, r * 1.1, 0); kaide.push(k3);
  const govdeH = yukseklik - r * 1.2 - r * 2.4;
  const profil = [[r * 1.04, 0], [r * 1.0, r * 0.15], [r * 0.98, govdeH * 0.5], [r * 0.9, govdeH - r * 0.15], [r * 0.95, govdeH]]
    .map(([x, y]) => new THREE.Vector2(x, y));
  const govde = new THREE.LatheGeometry(profil, 28); govde.translate(0, r * 1.2, 0);
  // başlık: boyunluk + 3 sıra mukarnas hücresi + tabla
  const bas = [];
  const y0 = r * 1.2 + govdeH;
  const boyun = new THREE.TorusGeometry(r * 0.96, r * 0.08, 8, 24); boyun.rotateX(Math.PI / 2); boyun.translate(0, y0 + r * 0.06, 0); bas.push(boyun);
  const cekirdek = new THREE.CylinderGeometry(r * 1.45, r * 0.95, r * 2.0, 8); cekirdek.rotateY(Math.PI / 8); cekirdek.translate(0, y0 + r * 1.1, 0); bas.push(cekirdek);
  for (let k = 0; k < 3; k++) {
    const yy = y0 + r * (0.45 + k * 0.62), rr = r * (1.0 + k * 0.2), adet = 8;
    for (let i = 0; i < adet; i++) {
      const a = (i + (k % 2) * 0.5) / adet * Math.PI * 2;
      const hucre = new THREE.ConeGeometry(r * 0.26, r * 0.62, 3, 1);
      hucre.rotateX(Math.PI); hucre.rotateY(-a + Math.PI / 2);
      hucre.translate(Math.cos(a) * rr, yy + r * 0.31, Math.sin(a) * rr);
      bas.push(hucre);
    }
  }
  const tabla = new THREE.BoxGeometry(r * 3.4, r * 0.4, r * 3.4); tabla.translate(0, yukseklik - r * 0.2, 0); bas.push(tabla);
  return { kaide: birlestir(kaide), govde, baslik: birlestir(bas) };
}

// Gergi demiri: iki nokta arasında demir çubuk (kemerlerin eteğinde)
export function gergi(p0, p1, kalin = 0.035) {
  const v = new THREE.Vector3().subVectors(p1, p0), L = v.length();
  const g = new THREE.CylinderGeometry(kalin, kalin, L, 6, 1);
  g.translate(0, L / 2, 0);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.normalize());
  g.applyMatrix4(new THREE.Matrix4().compose(p0, q, new THREE.Vector3(1, 1, 1)));
  return g;
}

// Pencere demir parmaklığı: çubuklar ve kesişimlerde topuzlar (yerel: x sağa, y yukarı, z=0 düzlemi)
export function parmaklik(w, h, { aralik = 0.2, kalin = 0.022 } = {}) {
  const parca = [];
  const nx = Math.max(2, Math.round(w / aralik)), ny = Math.max(2, Math.round(h / aralik));
  for (let i = 1; i < nx; i++) { const b = new THREE.BoxGeometry(kalin * 2, h, kalin * 2); b.translate(-w / 2 + i * w / nx, h / 2, 0); parca.push(b); }
  for (let j = 1; j < ny; j++) { const b = new THREE.BoxGeometry(w, kalin * 2, kalin * 2); b.translate(0, j * h / ny, 0); parca.push(b); }
  for (let i = 1; i < nx; i++) for (let j = 1; j < ny; j++) {
    const t = new THREE.OctahedronGeometry(kalin * 2.6, 0); t.translate(-w / 2 + i * w / nx, j * h / ny, 0); parca.push(t);
  }
  return birlestir(parca);
}

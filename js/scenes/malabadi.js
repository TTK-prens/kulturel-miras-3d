// MALABADİ KÖPRÜSÜ — gezinti sahnesi (tamamı kodla kurulur)
// Ölçüler: uzunluk ~150 m, genişlik 7,20 m, ana kemer açıklığı 38,60 m, en alçak sudan kilit taşına 19 m
// (Küre Ansiklopedisi, Türkçe ve İngilizce Vikipedi). Biçim ayrıntıları Wikimedia Commons fotoğraflarına göre:
//  - Köprü simetrik değildir: bir yakada (burada -x) ana kemer doğrudan kayaya oturur; öbür yakada (+x)
//    suyun içinde sel yaranlı büyük bir ayak, altında geçit kemeri olan uzun bir yan yapı ve dirsek yaparak
//    devam eden uzun bir yaklaşım bulunur.
//  - Ana kemerin dış yüzünde boydan boya yuvarlak bir silme ve üstünde çıkıntılı taşlar vardır.
//  - Kemerin iki yanındaki köprü gövdesinde odalar ve onların küçük pencereleri, yolun üstünde ise
//    bekçi/gümrük kulübesi ve yan kapı kulesi vardır.
import * as THREE from 'three';
import { Water } from 'three/addons/objects/Water2.js';
import { gezintiBaslat } from '../engine/motor.js';
import * as D from '../engine/dokular.js';
import { agaclar } from '../engine/dogal.js';
import { duvar, kemerKusagi, birlestir, sivriKemer } from '../engine/mimari.js';
import { patina } from '../engine/patina.js';
import { TABELALAR, BOLGELER, UYARI } from '../veri/malabadi.js';

// ---- Ölçüler (metre) ----
const W = 7.2;            // köprü genişliği (kaynak: 7,20 m)
const YW = W / 2;         // gövde yarı genişliği
const YOL = 3.05;         // yürünebilir yarı genişlik (korkuluk duvarlarının içi)
const TABAN = -3;         // temellerin alt seviyesi
const SU = 0;             // en alçak su seviyesi
// Ana kemer: sivri (iki merkezli). Kalkış su altında; su hizasında açıklık 38,6 m, tepe (iç yüz) 18,0 m,
// kemer taşlarıyla birlikte kilit taşının üstü 19 m.
const KEMER = { s: 19.42, h: 20.5, kalkis: -2.5, halka: 1.0 };
const X0 = -46, XB = 37;  // 1. kısım: kaya yakasındaki uçtan dirseğe
const L2 = 67;            // 2. kısım: dirsekten sonra uzun yaklaşım (toplam ≈ 150 m)
const DIRSEK = 16 * Math.PI / 180;   // yaklaşımın kırılma açısı (yaklaşık)
const B = { x: XB, z: 0 };

// Yol yüksekliği (yürüme yüzeyi)
export function yolY1(x) {
  if (x <= 0) return x >= -22 ? 19.5 + 0.26 * x : 19.5 - 0.26 * 22 + 0.1 * (x + 22);
  return x <= KEMER.s ? 19.5 - 0.26 * x : 19.5 - 0.26 * KEMER.s - 0.1 * (x - KEMER.s);
}
const YB = yolY1(XB);
const yolY2 = (s) => YB - (YB - 2.6) * (s / L2);
// Dünya → 2. kısmın yerel ekseni (s: dirsekten uzaklık, t: yana)
function yerel2(x, z) {
  const dx = x - B.x, dz = z - B.z, c = Math.cos(DIRSEK), sn = Math.sin(DIRSEK);
  return { s: dx * c + dz * sn, t: -dx * sn + dz * c };
}
// Ana kemerin iç yüzü: y yüksekliğindeki yarı açıklık
function kemerYariAciklik(y) {
  const { s, h, kalkis } = KEMER, R = (h * h + s * s) / (2 * s), d = y - kalkis;
  if (d < 0) return s;
  if (d > h) return -1;
  return s - R + Math.sqrt(R * R - d * d);
}
// Yaklaşımdaki küçük tahliye gözleri (2. kısım, s ekseninde)
const KUCUK = [
  { u: 9, gen: 5.0, kalkis: 2.0, sivrilik: 1.25 },
  { u: 18.5, gen: 4.2, kalkis: 2.2, sivrilik: 1.25 },
  { u: 40, gen: 3.4, kalkis: 2.3, sivrilik: 1.2 },
];
// Yan yapının altındaki geçit (basık / yuvarlak kemer, z yönünde) ve cephesi
const GECIT = { x: 30.5, gen: 3.6, taban: 1.55, yuk: 4.0 };
// Kervan odaları: büyük kemerin iki yanında, köprü gövdesinin içinde (kaynak: Küre Ansiklopedisi, Vikipedi).
// İç ölçüler ve merdivenlerin yeri temsilîdir. Merdivenler yolun üstündeki kulübeden / kapı kulesinden iner.
const ODA_Z = [-2.875, 2.95];                 // odaların enine sınırı (iki yanda kalın dış duvar kalır)
const ODALAR = [
  // ayak tarafı: kapı kulesinin içinden inilir; merdiven +x yönünde yükselir
  { ox0: 15.6, ox1: 22.0, taban: 11.2, tavan: 13.5, mx0: 22.0, mx1: 25.4, mz0: -2.875, mz1: -1.725, n: 12, yon: 1, ust: [22.0, 25.4] },
  // kaya tarafı: taş kulübenin kapısından inilir; merdiven -x yönünde yükselir
  { ox0: -22.0, ox1: -16.6, taban: 9.6, tavan: 13.3, mx0: -27.7, mx1: -22.0, mz0: 1.65, mz1: 2.95, n: 16, yon: -1, ust: [-27.7, -24.5], kapi: [-27.55, -26.5] },
];
// Merdiven basamağının yüksekliği (görünen basamaklarla aynı)
function merdivenY(o, x) {
  const r = (o.mx1 - o.mx0) / o.n, k = Math.min(o.n, Math.max(1, Math.ceil((o.mx1 - x) / r)));
  if (o.yon > 0) { const d0 = yolY1(o.mx1); return d0 - k * (d0 - o.taban) / o.n; }
  return o.taban + k * (yolY1(o.mx0) - o.taban) / o.n;
}

// ---- Vadi ----
const kivrim = (z) => 4 * Math.sin(z / 70) + 2 * Math.sin(z / 29 + 1.3);
function araziY(x, z) {
  const d = x - kivrim(z);                        // nehir eksenine göre (+: ayak yakası, -: kaya yakası)
  let y;
  if (d < 0) {
    // kaya yakası: sudan dik kaya basamakları, üstte toprak yamaç ve tepe
    const k = -d;
    y = -1.6 + 3.4 * THREE.MathUtils.smoothstep(k, 14.5, 18.5) + 4.2 * THREE.MathUtils.smoothstep(k, 19, 29)
      + 3.6 * THREE.MathUtils.smoothstep(k, 31, 46) + 9 * THREE.MathUtils.smoothstep(k, 60, 110);
    y += 1.9 * THREE.MathUtils.smoothstep(k, 38, 46) * (1 - THREE.MathUtils.smoothstep(Math.abs(z), 6, 25));
    y += (D.fbm(x / 23 + 0.5, z / 23 + 0.5, 4, 3, 11) - 0.5) * 1.6 * THREE.MathUtils.smoothstep(k, 16, 22) * (1 - THREE.MathUtils.smoothstep(k, 40, 50));
  } else {
    // ayak yakası: alçak, düz kıyı ve uzakta hafif yükselen ova
    y = -1.6 + 3.2 * THREE.MathUtils.smoothstep(d, 22, 27) + 0.9 * THREE.MathUtils.smoothstep(d, 30, 90)
      + 6 * THREE.MathUtils.smoothstep(d, 120, 220);
  }
  const r = Math.hypot(x, z);
  const tepeler = THREE.MathUtils.smoothstep(r, 160, 520) * (14 + 60 * D.fbm(x / 2400 + 0.5, z / 2400 + 0.5, 4, 4, 41))
    + THREE.MathUtils.smoothstep(r, 450, 900) * 150 * Math.pow(D.fbm(x / 3000 + 0.5, z / 3000 + 0.5, 3, 5, 52), 2);
  return y + tepeler;
}
// Kaya basamakları (kemer ayağının oturduğu kaya yakası) mı?
const kayaliktaMi = (x, z) => { const k = kivrim(z) - x; return k > 13.5 && k < 31 && Math.abs(z) < 70; };

gezintiBaslat({
  ad: { tr: 'Malabadi Köprüsü', en: 'Malabadi Bridge' },
  ses: 'malabadi',
  gunes: { yukseklik: 38, yon: 205 },
  gunesGucu: 3.2,
  yarimKure: 0.7,
  gok: { turbidity: 3.0, rayleigh: 2.0 },
  sisRengi: 0xdcd5c6,
  sis: [260, 1600],
  golgeAlani: 110,
  baslangic: { x: 58, z: -46, bakis: 128 },
  harita: { x0: -125, x1: 135, z0: -125, z1: 135, olcek: 1.5 },

  async kur(ortam) {
    const { sahne, kalite } = ortam;
    ortam.ilerleme(0.05, { tr: 'Vadi oluşturuluyor…', en: 'Shaping the valley…' });
    await new Promise((c) => setTimeout(c, 20));

    // ---- Arazi (eğimli yerlerde ve kaya yakasında kaya, düzlüklerde kuru çimen) ----
    const cimen = D.kuruCimen(); cimen.repeat.set(1, 1);
    const kaya = D.kaya(5);
    const boyut = 1400, parca = 400;
    const geo = new THREE.PlaneGeometry(boyut, boyut, parca, parca);
    geo.rotateX(-Math.PI / 2);
    const p = geo.attributes.position;
    const renk = new Float32Array(p.count * 3), kayalik = new Float32Array(p.count);
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i), y = araziY(x, z);
      p.setY(i, y);
      const kum = 1 - THREE.MathUtils.smoothstep(y, 0.3, 1.6);
      const kuru = THREE.MathUtils.smoothstep(Math.hypot(x, z), 60, 300);
      const n = D.fbm(x / 200 + 0.5, z / 200 + 0.5, 6, 3, 3);
      const yesil = (1 - THREE.MathUtils.smoothstep(y, 1.2, 3.5)) * (x > kivrim(z) ? 1 : 0.3);
      const r0 = 1.02 + kuru * 0.08 + n * 0.12 - yesil * 0.32, g0 = 0.97 + n * 0.08 + yesil * 0.1, b0 = 0.86 - kuru * 0.06 - yesil * 0.08;
      renk[i * 3] = THREE.MathUtils.lerp(r0, 1.2, kum);
      renk[i * 3 + 1] = THREE.MathUtils.lerp(g0, 1.12, kum);
      renk[i * 3 + 2] = THREE.MathUtils.lerp(b0, 0.98, kum);
      kayalik[i] = kayaliktaMi(x, z) && y < 9.5 ? 1 : 0;
    if (kayalik[i]) { renk[i * 3] = renk[i * 3 + 1] = renk[i * 3 + 2] = 1; }
    }
    geo.setAttribute('color', new THREE.BufferAttribute(renk, 3));
    geo.setAttribute('kayalik', new THREE.BufferAttribute(kayalik, 1));
    geo.computeVertexNormals();
    const uv = geo.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / 13, p.getZ(i) / 13);
    const araziMat = new THREE.MeshStandardMaterial({ map: cimen, vertexColors: true, roughness: 0.97 });
    araziMat.onBeforeCompile = (sh) => {
      sh.uniforms.kayaHarita = { value: kaya.renk };
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\nattribute float kayalik; varying float vKaya; varying vec3 vDN; varying vec3 vDP;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvKaya = kayalik; vDN = normalize(mat3(modelMatrix) * objectNormal); vDP = (modelMatrix * vec4(transformed, 1.0)).xyz;');
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform sampler2D kayaHarita; varying float vKaya; varying vec3 vDN; varying vec3 vDP;')
        .replace('#include <map_fragment>', `#include <map_fragment>
          {
            vec3 an = abs(vDN) + 1e-3;
            vec3 k = (texture2D(kayaHarita, vDP.zy * 0.09).rgb * an.x + texture2D(kayaHarita, vDP.xz * 0.09).rgb * an.y + texture2D(kayaHarita, vDP.xy * 0.09).rgb * an.z) / (an.x + an.y + an.z);
            // kireçtaşı kaya: açık gri-beyaz, su hizasında koyu bant
            vec3 kirec = k * vec3(0.92, 0.86, 0.76) * (0.75 + 0.35 * fract(sin(dot(floor(vDP.xz * 0.6), vec2(12.9898, 78.233))) * 43758.5453));
            kirec *= mix(0.55, 1.0, smoothstep(0.1, 1.2, vDP.y));
            float egim = 1.0 - smoothstep(0.78, 0.95, vDN.y);
            float kayaOran = max(egim * 0.85, smoothstep(0.3, 0.7, vKaya));
            diffuseColor.rgb = mix(diffuseColor.rgb, mix(k * 1.15, kirec, vKaya), kayaOran);
          }`);
    };
    const arazi = new THREE.Mesh(geo, araziMat);
    arazi.receiveShadow = true;
    sahne.add(arazi);
    // Uzak dağlar
    {
      const g2 = new THREE.PlaneGeometry(7000, 7000, 140, 140);
      g2.rotateX(-Math.PI / 2);
      const q = g2.attributes.position;
      const k2 = new Float32Array(q.count * 3);
      for (let i = 0; i < q.count; i++) {
        const x = q.getX(i), z = q.getZ(i), r = Math.hypot(x, z);
        const daglar = THREE.MathUtils.smoothstep(r, 700, 2600) * 420 * Math.pow(D.fbm(x / 9000 + 0.5, z / 9000 + 0.5, 4, 5, 61), 1.6);
        q.setY(i, araziY(x, z) + daglar - 45 * (1 - THREE.MathUtils.smoothstep(r, 600, 740)));
        const n = D.fbm(x / 1500 + 0.5, z / 1500 + 0.5, 4, 3, 62);
        k2.set([0.97 + n * 0.2, 0.9 + n * 0.12, 0.76], i * 3);
      }
      g2.setAttribute('color', new THREE.BufferAttribute(k2, 3));
      g2.computeVertexNormals();
      const uv2 = g2.attributes.uv;
      for (let i = 0; i < uv2.count; i++) uv2.setXY(i, q.getX(i) / 40, q.getZ(i) / 40);
      const uzak = new THREE.Mesh(g2, new THREE.MeshStandardMaterial({ map: cimen.clone(), vertexColors: true, roughness: 1 }));
      uzak.material.map.needsUpdate = true;
      sahne.add(uzak);
    }

    // ---- Nehir (fotoğraflardaki gibi yeşilimsi turkuaz) ----
    ortam.ilerleme(0.3, { tr: 'Nehir akıtılıyor…', en: 'Letting the river flow…' });
    const suGeo = new THREE.PlaneGeometry(900, 900);
    let suGuncelle = null;
    if (kalite === 'yuksek') {
      const n0 = D.suNormali(5), n1 = D.suNormali(9);
      const su = new Water(suGeo, {
        color: 0x5fb3a6, scale: 60, flowDirection: new THREE.Vector2(0.08, -1), flowSpeed: 0.03,
        textureWidth: 1024, textureHeight: 1024, normalMap0: n0, normalMap1: n1, reflectivity: 0.28,
      });
      su.rotation.x = -Math.PI / 2; su.position.y = SU;
      sahne.add(su);
    } else {
      const n0 = D.suNormali(5); n0.repeat.set(90, 90);
      const su = new THREE.Mesh(suGeo, new THREE.MeshStandardMaterial({ color: 0x2f7d78, roughness: 0.1, metalness: 0.05, normalMap: n0, normalScale: new THREE.Vector2(0.4, 0.4), transparent: true, opacity: 0.92 }));
      su.rotation.x = -Math.PI / 2; su.position.y = SU;
      sahne.add(su);
      suGuncelle = (dt) => { n0.offset.y += dt * 0.03; };
    }

    // ---- Köprü ----
    ortam.ilerleme(0.5, { tr: 'Köprü taş taş örülüyor…', en: 'Laying the bridge stone by stone…' });
    await new Promise((c) => setTimeout(c, 20));
    const kopru = kopruKur(sahne);

    // ---- Doğa: kaya basamakları, kayalar, ağaçlar ----
    ortam.ilerleme(0.75, { tr: 'Kıyılar süsleniyor…', en: 'Decorating the riverbanks…' });
    dogaKur(sahne, kaya);
    yollarKur(sahne);

    // ---- Yürüme kuralı ----
    function yurume(x, z, y) {
      if (Math.hypot(x, z) > 200) return null;
      const yuksekte = (dy) => y > dy - 2.5;
      // 1. kısım (kaya ucundan dirseğe)
      const ic1 = x >= X0 && x <= XB && Math.abs(z) < YW + 0.3;
      const l2 = yerel2(x, z), ic2 = l2.s >= 0 && l2.s <= L2 && Math.abs(l2.t) < YW + 0.3;
      const dirsek = Math.hypot(x - B.x, z - B.z) < YW && x >= XB - 0.01 && l2.s <= 0.01;
      // kervan odaları ve merdivenleri
      for (const o of ODALAR) {
        const zAlt = o.kapi && x > o.kapi[0] && x < o.kapi[1] ? 1.35 : o.mz0;   // kulübe kapısından girilir
        if (x > o.mx0 && x < o.mx1 && z > zAlt && z < o.mz1) return merdivenY(o, x);
        if (y < o.taban + 2.2 && x > o.ox0 && x < o.ox1 && z > ODA_Z[0] && z < ODA_Z[1]) return o.taban;
      }
      if (ic1 && Math.abs(z) <= YOL && yuksekte(yolY1(x))) {
        for (const e of kopru.ustEngeller) if (x > e.x0 && x < e.x1 && z > e.z0 && z < e.z1) return null;
        return yolY1(x) + 0.03;
      }
      if (ic2 && Math.abs(l2.t) <= YOL && yuksekte(yolY2(l2.s))) return yolY2(l2.s) + 0.03;
      if (dirsek && yuksekte(YB)) return Math.hypot(x - B.x, z - B.z) < YOL ? YB + 0.03 : null;
      if (ic1 && yuksekte(yolY1(x))) {
        if (Math.abs(z) > YOL) return null;
        for (const e of kopru.ustEngeller) if (x > e.x0 && x < e.x1 && z > e.z0 && z < e.z1) return null;
        return yolY1(x) + 0.03;
      }
      if (ic2 && yuksekte(yolY2(l2.s))) {
        if (Math.abs(l2.t) > YOL) return null;
        return yolY2(l2.s) + 0.03;
      }
      if (dirsek) return null;
      // köprünün altı: yalnızca kemer açıklıklarından ve geçitten geçilir
      if (ic1) {
        const g = araziY(x, z);
        const anaKemer = Math.abs(x) < kemerYariAciklik(g + 2.0) - 0.4;
        const gecit = Math.abs(x - GECIT.x) < GECIT.gen / 2 - 0.35;
        if (gecit) return Math.max(GECIT.taban, g);
        if (!anaKemer) return null;
      }
      if (ic2) {
        const g = araziY(x, z);
        const ac = KUCUK.find((k) => Math.abs(l2.s - k.u) < k.gen / 2 - 0.35 && g + 1.9 < k.kalkis + (k.gen / 2) * k.sivrilik * 0.8);
        if (!ac) return null;
      }
      for (const e of kopru.altEngeller) if (e.r ? (x - e.x) ** 2 + (z - e.z) ** 2 < e.r * e.r : (x > e.x0 && x < e.x1 && z > e.z0 && z < e.z1)) return null;
      const g = araziY(x, z);
      if (g < SU + 0.25) return null; // suya girilmez
      const e = 0.6;
      const eg = Math.hypot(araziY(x + e, z) - araziY(x - e, z), araziY(x, z + e) - araziY(x, z - e)) / (2 * e);
      if (eg > 1.05) return null; // çok dik
      for (const [ax, az, r] of engeller) if ((x - ax) ** 2 + (z - az) ** 2 < r * r) return null;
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
    ortam.herKare((dt) => {
      const r = ortam.rig.position;
      const l = yerel2(r.x, r.z);
      const ustte = (Math.abs(r.z) < YW && r.x >= X0 && r.x <= XB && r.y > yolY1(r.x) - 2.5)
        || (l.s >= 0 && l.s <= L2 && Math.abs(l.t) < YW && r.y > yolY2(l.s) - 2.5);
      const yeni = ustte ? 'kopru' : 'vadi';
      if (yeni !== bolge) {
        if (bolge !== null) ortam.arayuz.bolgeGoster(BOLGELER[yeni]);
        bolge = yeni;
        if (yeni === 'kopru' && !uyari) { uyari = true; ortam.bildirim(UYARI, 7000); }
      }
      suGuncelle?.(dt);
    });
    ortam.ilerleme(1, { tr: 'Hazır!', en: 'Ready!' });
  },
});

const engeller = []; // [x, z, yarıçap]

// ---------- Yardımcılar ----------
const matris = (x, y, z, ry = 0) => new THREE.Matrix4().makeTranslation(x, y, z).multiply(new THREE.Matrix4().makeRotationY(ry));
function metreUV(geo, olcek = 1) {
  const p = geo.attributes.position, n = geo.attributes.normal, uv = geo.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const nx = Math.abs(n.getX(i)), ny = Math.abs(n.getY(i));
    if (ny > 0.6) uv.setXY(i, p.getX(i) * olcek, p.getZ(i) * olcek);
    else if (nx > 0.6) uv.setXY(i, p.getZ(i) * olcek, p.getY(i) * olcek);
    else uv.setXY(i, (p.getX(i) + p.getZ(i) * 0.3) * olcek, p.getY(i) * olcek);
  }
  return geo;
}
const kutu = (x0, x1, y0, y1, z0, z1) => { const b = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0); b.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); return metreUV(b); };
// Bir eğri boyunca yuvarlak silme (borunun yarısı duvara gömülü)
function silmeEgri(noktalar, r) {
  const egri = new THREE.CatmullRomCurve3(noktalar.map(([x, y, z]) => new THREE.Vector3(x, y, z)));
  return new THREE.TubeGeometry(egri, Math.max(16, noktalar.length * 2), r, 8, false);
}

// Kabartma figür dokusu (temsilî): ayakta ve oturan insan silueti, taş üzerinde
function figurDokusu(oturan) {
  const S = 256, c = D.tuval(S, S * 1.6), g = c.getContext('2d');
  g.fillStyle = '#cdb68e'; g.fillRect(0, 0, S, S * 1.6);
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${90 + Math.random() * 60},${70 + Math.random() * 50},40,${Math.random() * 0.12})`; g.fillRect(Math.random() * S, Math.random() * S * 1.6, 3, 3); }
  const ciz = (renk, dx, dy) => {
    g.fillStyle = renk; g.save(); g.translate(S / 2 + dx, dy);
    g.beginPath(); g.arc(0, 70, 26, 0, Math.PI * 2); g.fill();                 // baş
    if (oturan) {
      g.fillRect(-34, 100, 68, 110);                                           // gövde
      g.fillRect(-34, 200, 100, 40); g.fillRect(40, 200, 28, 110);            // dizler ve bacaklar
      g.fillRect(-60, 120, 30, 80); g.fillRect(30, 120, 30, 80);              // kollar
      g.fillRect(-70, 240, 50, 30);                                            // taht
    } else {
      g.fillRect(-32, 100, 64, 140);
      g.fillRect(-30, 240, 24, 140); g.fillRect(6, 240, 24, 140);
      g.fillRect(-56, 110, 22, 120); g.fillRect(34, 110, 22, 120);
    }
    g.restore();
  };
  ciz('rgba(70,50,30,0.55)', 5, 6);  // gölge
  ciz('#e2cfa6', 0, 0);              // kabartma yüzü
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
// Kitabe kuşağı dokusu (temsilî): köşeli kûfî yazıyı andıran kabartma şerit
function kitabeDokusu() {
  const W2 = 1024, H2 = 96, c = D.tuval(W2, H2), g = c.getContext('2d'), r = D.rastgele(7);
  g.fillStyle = '#c9b089'; g.fillRect(0, 0, W2, H2);
  g.strokeStyle = '#9c8460'; g.lineWidth = 4; g.strokeRect(4, 4, W2 - 8, H2 - 8);
  for (let x = 24; x < W2 - 30;) {
    const w = 10 + Math.floor(r() * 3) * 8, yuk = r() < 0.35 ? 58 : 26;
    g.fillStyle = 'rgba(80,60,35,0.5)'; g.fillRect(x + 3, H2 - 20 - yuk + 3, w, yuk);
    g.fillStyle = '#e4d3ad'; g.fillRect(x, H2 - 20 - yuk, w, yuk);
    if (r() < 0.3) { g.fillRect(x, H2 - 26, w + 14, 8); }
    x += w + 8 + Math.floor(r() * 3) * 4;
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

function kopruKur(sahne) {
  const grup = new THREE.Group(); sahne.add(grup);
  // ---- Malzemeler: bal rengi / sarımsı kireçtaşı (fotoğraflardan), su hizasında koyu ıslaklık ----
  const tas = D.kesmeTas({ tohum: 11, sira: 7, sutun: 3, renkA: [186, 160, 118], renkB: [222, 199, 158], derz: [150, 128, 96] });
  tas.renk.repeat.set(1 / 3.6, 1 / 3.6); tas.normal.repeat.set(1 / 3.6, 1 / 3.6);
  const P = { leke: 0.4, akinti: 0.55, nem: 0.75, zemin: 0.6, renk: [0.42, 0.38, 0.3] };
  const mTas = patina(new THREE.MeshStandardMaterial({ map: tas.renk, normalMap: tas.normal, normalScale: new THREE.Vector2(0.9, 0.9), roughness: 0.93 }), P);
  const mTasIki = patina(new THREE.MeshStandardMaterial({ map: tas.renk, normalMap: tas.normal, normalScale: new THREE.Vector2(0.9, 0.9), roughness: 0.93, side: THREE.DoubleSide }), P);
  const kemerD = D.kemerTaslari({ renkA: [176, 150, 108], renkB: [214, 190, 148] });
  const mKemer = patina(new THREE.MeshStandardMaterial({ map: kemerD, roughness: 0.9 }), P);
  const mSilme = patina(new THREE.MeshStandardMaterial({ color: 0xd8c39a, roughness: 0.85 }), P);
  const levha = D.buyukDoseme(41); levha.renk.repeat.set(0.55, 0.55); levha.normal.repeat.set(0.55, 0.55);
  const mYol = patina(new THREE.MeshStandardMaterial({ map: levha.renk, normalMap: levha.normal, normalScale: new THREE.Vector2(0.6, 0.6), roughness: 0.95, color: 0xe2cfa8 }), { leke: 0.55, akinti: 0, nem: 0, zemin: -9 });
  const mKaranlik = new THREE.MeshStandardMaterial({ color: 0x1a1510, roughness: 1 });
  const mGolge = patina(new THREE.MeshStandardMaterial({ map: tas.renk, color: 0xbfae90, roughness: 0.95 }), P);
  const mDemir = new THREE.MeshStandardMaterial({ color: 0x3a3632, roughness: 0.6, metalness: 0.5 });
  const kd = kitabeDokusu();
  const mKitabe = patina(new THREE.MeshStandardMaterial({ map: kd, roughness: 0.85 }), P);
  const mFigur = [false, true].map((o) => patina(new THREE.MeshStandardMaterial({ map: figurDokusu(o), roughness: 0.85 }), P));

  const TAS = [], KEMER_ = [], SILME = [], KAR = [], DEM = [], YOLG = [], TASIKI = [], GOLGE = [];
  const ustEngeller = [], altEngeller = [];

  // ---------- 1. kısım: kaya ucundan dirseğe kadar gövde (ana kemer ve geçit açıklıklı) ----------
  {
    const L1 = XB - X0;
    // Üst çizgi; "oyuk" verilirse merdiven boşluğu ve oda, üstten açılan bir girinti olarak çizilir
    const tepeYap = (oyuk) => {
      const t = [], ek = (x, y) => t.push([x - X0, y - TABAN]);
      for (let x = XB; x >= X0 - 0.01;) {
        if (oyuk && oyuk.yon > 0 && x <= oyuk.mx1 && x > oyuk.mx0) {
          const o = oyuk, d0 = yolY1(o.mx1), h = (d0 - o.taban) / o.n, rr = (o.mx1 - o.mx0) / o.n;
          ek(o.mx1, d0);
          for (let k = 1; k <= o.n; k++) { ek(o.mx1 - (k - 1) * rr, d0 - k * h); ek(o.mx1 - k * rr, d0 - k * h); }
          ek(o.ox0, o.taban); ek(o.ox0, o.tavan); ek(o.mx0, o.tavan); ek(o.mx0, yolY1(o.mx0));
          oyuk = null; x = Math.floor(o.mx0 * 2 - 0.01) / 2; continue;
        }
        if (oyuk && oyuk.yon < 0 && x <= oyuk.ust[1]) {
          const o = oyuk, d1 = yolY1(o.mx0), h = (d1 - o.taban) / o.n, rr = (o.mx1 - o.mx0) / o.n;
          ek(o.ust[1], yolY1(o.ust[1])); ek(o.ust[1], o.tavan); ek(o.ox1, o.tavan); ek(o.ox1, o.taban); ek(o.mx1, o.taban);
          for (let k = 1; k <= o.n; k++) { ek(o.mx1 - (k - 1) * rr, o.taban + k * h); ek(o.mx1 - k * rr, o.taban + k * h); }
          oyuk = null; x = Math.floor(o.mx0 * 2 - 0.01) / 2; continue;
        }
        ek(x, yolY1(x)); x -= 0.5;
      }
      return t;
    };
    const anaAc = [
      { u: -X0, alt: 0, gen: 2 * KEMER.s, yuk: (KEMER.kalkis - TABAN) + KEMER.h, tip: 'sivri', sivrilik: KEMER.h / KEMER.s, cam: false },
      { u: GECIT.x - X0, alt: GECIT.taban - TABAN, gen: GECIT.gen, yuk: GECIT.yuk, tip: 'yuvarlak', cam: false },
    ];
    const odaDelik = (o) => ({ u: (o.ox0 + o.ox1) / 2 - X0, alt: o.taban - TABAN, gen: o.ox1 - o.ox0, yuk: o.tavan - o.taban, tip: 'dik', cam: false });
    const pencereler = [
      { u: 16.6 - X0, alt: 12.0 - TABAN, gen: 0.9, yuk: 0.95, tip: 'dik', cam: false },   // ayak tarafındaki odanın parmaklıklı penceresi
      { u: -19.6 - X0, alt: 10.4 - TABAN, gen: 0.4, yuk: 1.0, tip: 'dik', cam: false },   // kaya tarafındaki odanın mazgalı
    ];
    const [P, K] = ODALAR;
    const katlar = [
      { z0: -YW, z1: ODA_Z[0], ac: pencereler, oyuk: null },
      { z0: P.mz0, z1: P.mz1, ac: [odaDelik(K)], oyuk: P },
      { z0: P.mz1, z1: K.mz0, ac: [odaDelik(P), odaDelik(K)], oyuk: null },
      { z0: K.mz0, z1: K.mz1, ac: [odaDelik(P)], oyuk: K },
      { z0: ODA_Z[1], z1: YW, ac: pencereler, oyuk: null },
    ];
    for (const k of katlar) {
      const { geo } = duvar({ uzunluk: L1, yukseklik: yolY1(XB) - TABAN, kalinlik: k.z1 - k.z0, acikliklar: [...anaAc, ...k.ac], tepe: tepeYap(k.oyuk) });
      geo.translate(X0, TABAN, k.z0);
      TAS.push(metreUV(geo));
    }
    // kapı kulesinin batı ağzında merdiven boşluğuna düşmeyi önleyen alçak taş korkuluk
    SILME.push(kutu(P.mx0 - 0.25, P.mx0, yolY1(P.mx0), yolY1(P.mx0) + 0.95, P.mz0, P.mz1));
  }
  // ---------- 2. kısım: dirsekten sonra uzun yaklaşım (küçük tahliye gözleriyle) ----------
  const M2 = matris(B.x, 0, B.z, -DIRSEK);
  {
    const tepe = [];
    for (let s = L2; s >= -0.01; s -= 0.5) tepe.push([s, yolY2(s) - TABAN]);
    const ac = KUCUK.map((k) => ({ u: k.u, alt: 0, gen: k.gen, yuk: (k.kalkis - TABAN) + k.sivrilik * k.gen / 2, tip: 'sivri', sivrilik: k.sivrilik, cam: false }));
    const { geo } = duvar({ uzunluk: L2, yukseklik: yolY2(L2) - TABAN, kalinlik: W, acikliklar: ac, tepe });
    geo.translate(0, TABAN, -YW); geo.applyMatrix4(M2);
    TAS.push(metreUV(geo));
    // küçük kemerlerin taş halkaları (iki yüzde)
    for (const k of KUCUK) for (const yon of [1, -1]) {
      const s = k.gen / 2, g = kemerKusagi({ s, h: s * k.sivrilik, kalinlik: 0.55, derinlik: 0.1, ayak: 0 });
      kemerUV(g, s, 0.55);
      g.translate(k.u, k.kalkis, yon > 0 ? YW : -YW - 0.1); g.applyMatrix4(M2);
      KEMER_.push(g);
    }
  }
  // ---------- Dirsek: iki kısmın dış köşesindeki üçgen boşluğu dolduran parça ----------
  {
    const sn = Math.sin(DIRSEK), c = Math.cos(DIRSEK);
    const s = new THREE.Shape([new THREE.Vector2(B.x, 0), new THREE.Vector2(B.x, YW), new THREE.Vector2(B.x + YW * sn, YW * c)]);
    const g = new THREE.ExtrudeGeometry(s, { depth: YB - TABAN, bevelEnabled: false });
    g.rotateX(-Math.PI / 2); g.translate(0, TABAN, 0); // şeklin y'si dünyada -z (dış yan) olur
    g.computeVertexNormals(); TAS.push(metreUV(g));
    const kx = B.x + YW * sn / 2;
    const kb = new THREE.BoxGeometry(YW * sn + 0.2, 1.22, YW - YOL); kb.rotateY(-DIRSEK / 2); kb.translate(kx, YB + 0.31, -(YOL + YW) / 2 - 0.05);
    TAS.push(metreUV(kb));
  }

  // ---------- Ana kemer: kemer taşları, yuvarlak silme, çıkıntılı taş dizisi ----------
  {
    const { s, h, kalkis, halka } = KEMER;
    for (const yon of [1, -1]) {
      const g = kemerKusagi({ s, h, kalinlik: halka, derinlik: 0.12, ayak: 0 });
      kemerUV(g, s, halka);
      g.translate(0, kalkis, yon > 0 ? YW : -YW - 0.12);
      KEMER_.push(g);
      // kemer taşlarının dış kenarında boydan boya yuvarlak silme (fotoğraflarda belirgin)
      const dis = sivriKemer(s + halka + 0.05, h + (halka + 0.05) * 1.15, 40);
      const z = yon * (YW + 0.1);
      SILME.push(silmeEgri(dis.filter(([, y]) => y > 2.4 - kalkis).map(([x, y]) => [x, y + kalkis, z]), 0.17));
      // silmenin üstünde aralıklı çıkıntılı taşlar (m10 fotoğrafı)
      const ust = sivriKemer(s + halka + 0.38, h + (halka + 0.38) * 1.15, 120);
      for (let i = 0; i < ust.length; i += 2) {
        const [x, y] = ust[i];
        if (y + kalkis < 5) continue;
        const a = Math.atan2(y - (h * 0.2), x);
        const b = new THREE.BoxGeometry(0.36, 0.3, 0.3); b.rotateZ(a - Math.PI / 2);
        b.translate(x, y + kalkis, yon * (YW + 0.12)); SILME.push(b);
      }
    }
    // kemer içinde, iki ayakta iskele (putlog) delikleri — fotoğraflarda kalkış yerlerinde sıra sıra görülür
    for (const yd of [1.6, 2.5]) {
      const yari = kemerYariAciklik(yd);
      for (const sx of [-1, 1]) for (let z = -YW + 0.6; z < YW - 0.4; z += 0.75) {
        const d = new THREE.PlaneGeometry(0.22, 0.18); d.rotateY(sx > 0 ? -Math.PI / 2 : Math.PI / 2);
        d.translate(sx * (yari - 0.03), yd, z); KAR.push(d);
      }
    }
    // kaya yakasındaki kalkış yüzünde de iki sıra delik
    for (const yd of [3.6, 4.3]) for (let x = -23.4; x < -19.8; x += 0.7) for (const yon of [1, -1]) {
      const d = new THREE.PlaneGeometry(0.22, 0.18); if (yon < 0) d.rotateY(Math.PI); d.translate(x, yd, yon * (YW + 0.02)); KAR.push(d);
    }
  }

  // ---------- Ayak yakası: sel yaranlar, pilastr, silmeler, geçit cephesi, kitabe ----------
  {
    const ax = 21.6; // ayağın suyun içindeki orta noktası
    // akıntıya karşı (+z) üçgen sel yaran, piramit başlık
    {
      const s = new THREE.Shape([new THREE.Vector2(ax - 2.3, 0), new THREE.Vector2(ax + 2.3, 0), new THREE.Vector2(ax, 3.2)]);
      const g = new THREE.ExtrudeGeometry(s, { depth: 7.2 - TABAN, bevelEnabled: false });
      g.rotateX(Math.PI / 2); g.translate(0, 7.2, YW); g.computeVertexNormals(); TAS.push(metreUV(g));
      const t = new THREE.Vector3(ax, 9.6, YW), a = new THREE.Vector3(ax - 2.3, 7.2, YW), b = new THREE.Vector3(ax + 2.3, 7.2, YW), c = new THREE.Vector3(ax, 7.2, YW + 3.2);
      const cap = new THREE.BufferGeometry().setFromPoints([a, c, t, c, b, t]); cap.computeVertexNormals();
      cap.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1.2, 0, 0.6, 0.8, 0, 0, 1.2, 0, 0.6, 0.8], 2));
      TASIKI.push(cap);
      altEngeller.push({ x0: ax - 2.6, x1: ax + 2.6, z0: YW, z1: YW + 3.5 });
    }
    // akıntı yönünde (-z) yarım yuvarlak payanda, konik başlık ve tepesinde küçük taş külah (m9)
    {
      const r = 2.25;
      const g = new THREE.CylinderGeometry(r, r + 0.15, 7.0 - TABAN, 24, 1, true, Math.PI / 2, Math.PI);
      g.translate(ax, (7.0 + TABAN) / 2, -YW); TAS.push(metreUV(g));
      const k = new THREE.ConeGeometry(r + 0.05, 2.3, 24, 1, true, Math.PI / 2, Math.PI); k.translate(ax, 7.0 + 1.15, -YW); TAS.push(metreUV(k));
      const bl = new THREE.CylinderGeometry(r + 0.18, r + 0.18, 0.3, 24, 1, true, Math.PI / 2, Math.PI); bl.translate(ax, 7.05, -YW); SILME.push(bl);
      altEngeller.push({ x: ax, z: -YW, r: r + 0.3 });
    }
    // ayak yüzlerinde dikey pilastr ve boydan silme (m11)
    for (const yon of [1, -1]) {
      const zf = yon * YW;
      TAS.push(kutu(KEMER.s + 0.1, KEMER.s + 1.4, TABAN, yolY1(KEMER.s + 1.4) - 0.2, yon > 0 ? zf : zf - 0.16, yon > 0 ? zf + 0.16 : zf));
      SILME.push(kutu(KEMER.s, XB, 9.2, 9.48, yon > 0 ? zf : zf - 0.22, yon > 0 ? zf + 0.22 : zf));
    }
    // geçit cephesi (-z yüzü, m4): ortada geçit kemeri, iki yanında sağır kemer, aralarda yarım sütunlar
    {
      const zf = -YW, gx = GECIT.x;
      const SG = [[gx - 4.35, 2.8], [gx + 4.35, 2.8]]; // sağır kemerler: merkez, genişlik
      const yS = GECIT.taban + 2.3;                  // kemer kalkış seviyesi
      // geçit kemerinin silmeli kemer alını
      {
        const s = GECIT.gen / 2;
        const g = kemerKusagi({ s, h: s, kalinlik: 0.55, derinlik: 0.12, ayak: 0 }); kemerUV(g, s, 0.55);
        g.translate(gx, GECIT.taban + GECIT.yuk - s, zf - 0.12); KEMER_.push(g);
        SILME.push(silmeEgri(sivriKemer(s + 0.6, s + 0.6, 20).map(([x, y]) => [gx + x, y + GECIT.taban + GECIT.yuk - s, zf - 0.14]), 0.13));
      }
      for (const [cx, gen] of SG) {
        const s = gen / 2;
        // sağır kemerin oyuğu (koyu gölgeli yüzey) ve çevresinde silme
        const sh = new THREE.Shape([new THREE.Vector2(-s, 0), new THREE.Vector2(s, 0), ...sivriKemer(s, s * 1.15, 12).map(([x, y]) => new THREE.Vector2(x, 2.5 + y))]);
        const ns = new THREE.ShapeGeometry(sh, 6); ns.rotateY(Math.PI); ns.translate(cx, GECIT.taban, zf - 0.02);
        GOLGE.push(metreUV(ns));
        const cer = kemerKusagi({ s, h: s * 1.15, kalinlik: 0.32, derinlik: 0.3, ayak: 2.5 }); kemerUV(cer, s, 0.32);
        cer.translate(cx, GECIT.taban + 2.5, zf - 0.3); SILME.push(cer);
      }
      // yarım sütunlar (başlıklı)
      for (const cx of [gx - 2.45, gx + 2.45]) {
        const c = new THREE.CylinderGeometry(0.46, 0.5, yS + 1.2 - GECIT.taban, 16, 1, false, Math.PI / 2, Math.PI);
        c.translate(cx, (GECIT.taban + yS + 1.2) / 2, zf); TAS.push(metreUV(c));
        const bs = new THREE.CylinderGeometry(0.62, 0.48, 0.5, 16, 1, false, Math.PI / 2, Math.PI); bs.translate(cx, yS + 1.45, zf); SILME.push(bs);
      }
      // kemer üzengi hizasında ve yukarıda silmeler, kitabe kuşağı
      SILME.push(kutu(KEMER.s + 1.4, XB, GECIT.taban + 4.65, GECIT.taban + 4.9, zf - 0.24, zf));
      const kt = new THREE.PlaneGeometry(9.4, 0.62); kt.rotateY(Math.PI); kt.translate(gx, 8.55, zf - 0.04); grup.add(new THREE.Mesh(kt, mKitabe));
      // iki taş kabartma figür (temsilî; kaynakta batı ayağında ayakta ve oturan iki figür olduğu yazılır)
    }
  }
  // Kaya yakasındaki kemer ayağında iki kabartma figür (temsilî konum)
  {
    [[-27.5, false], [-26.1, true]].forEach(([x, oturan], i) => {
      const f = new THREE.PlaneGeometry(0.8, 1.28); f.rotateY(Math.PI); f.translate(x, 5.0, -YW - 0.04);
      const m = new THREE.Mesh(f, mFigur[i]); grup.add(m);
      SILME.push(kutu(x - 0.5, x + 0.5, 4.26, 4.4, -YW - 0.12, -YW));
    });
  }

  // ---------- Odaların pencereleri ----------
  {
    // ayak tarafı: demir parmaklıklı dikdörtgen pencere (m1); kaya tarafı: sivri kemerli dar mazgal
    for (const yon of [1, -1]) {
      const z = yon * (YW + 0.02), ry = yon > 0 ? 0 : Math.PI;
      for (let i = 1; i < 5; i++) { const b = new THREE.BoxGeometry(0.04, 0.95, 0.04); b.translate(16.6 - 0.45 + i * 0.18, 12.475, z - yon * 0.2); DEM.push(b); }
      for (let i = 1; i < 4; i++) { const b = new THREE.BoxGeometry(0.9, 0.04, 0.04); b.translate(16.6, 12.0 + i * 0.24, z - yon * 0.2); DEM.push(b); }
      SILME.push(kutu(16.05, 17.15, 11.87, 12.0, yon > 0 ? YW : -YW - 0.1, yon > 0 ? YW + 0.1 : -YW));
      SILME.push(kutu(-19.85, -19.35, 10.27, 10.4, yon > 0 ? YW : -YW - 0.1, yon > 0 ? YW + 0.1 : -YW));
      for (const [x, y] of [[-30, 10.2], [52, 5.2]]) {
        const s = new THREE.Shape([new THREE.Vector2(-0.2, 0), new THREE.Vector2(0.2, 0), ...sivriKemer(0.2, 0.28, 6).map(([a, b]) => new THREE.Vector2(a, 0.85 + b))]);
        const g = new THREE.ShapeGeometry(s, 4); g.rotateY(ry);
        if (x > XB) { g.translate(x - B.x, y, z); g.applyMatrix4(M2); } else g.translate(x, y, z);
        KAR.push(g);
      }
    }
  }

  // ---------- Korkuluk duvarları, kapak taşları ve yol ----------
  {
    const korkuluk = (bas, son, yf, M) => {
      for (const yon of [1, -1]) {
        const s = new THREE.Shape();
        s.moveTo(bas, yf(bas) - 0.3);
        for (let x = bas + 0.5; x <= son + 0.01; x += 0.5) s.lineTo(x, yf(x) - 0.3);
        for (let x = son; x >= bas - 0.01; x -= 0.5) s.lineTo(x, yf(x) + 0.92);
        s.closePath();
        const g = new THREE.ExtrudeGeometry(s, { depth: YW - YOL, bevelEnabled: false, curveSegments: 1 });
        g.translate(0, 0, yon > 0 ? YOL : -YW);
        if (M) g.applyMatrix4(M);
        g.computeVertexNormals(); TAS.push(metreUV(g));
        // kapak taşları: hafif taşkın, 1,1 m'lik bloklar
        for (let x = bas; x < son - 0.01; x += 1.1) {
          const x1 = Math.min(son, x + 1.08), y0 = yf(x) + 0.92, y1 = yf(x1) + 0.92;
          const b = new THREE.BoxGeometry(Math.hypot(x1 - x, y1 - y0), 0.17, YW - YOL + 0.14);
          b.rotateZ(Math.atan2(y1 - y0, x1 - x)); b.translate((x + x1) / 2, (y0 + y1) / 2 + 0.07, yon * (YOL + YW) / 2);
          if (M) b.applyMatrix4(M);
          SILME.push(metreUV(b));
        }
      }
    };
    korkuluk(X0, XB, yolY1, null);
    korkuluk(0, L2, yolY2, M2);
    // yol: taş döşeme şeritleri
    const serit = (bas, son, yf, M, z0 = -YOL, z1 = YOL) => {
      const Pn = [], U = [], I = [];
      const xs = []; for (let x = bas; x < son - 0.01; x += 0.5) xs.push(x); xs.push(son);
      xs.forEach((x, i) => {
        const y = yf(x) + 0.03;
        Pn.push(x, y, z0, x, y, z1); U.push(x / 1.6, z0 / 1.6, x / 1.6, z1 / 1.6);
        if (i > 0) { const a = (i - 1) * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
      });
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(Pn, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
      g.setIndex(I); if (M) g.applyMatrix4(M); g.computeVertexNormals(); YOLG.push(g);
    };
    {
      const [P, K] = ODALAR;
      serit(X0, XB, yolY1, null, -YOL, P.mz0); serit(X0, XB, yolY1, null, P.mz1, K.mz0); serit(X0, XB, yolY1, null, K.mz1, YOL);
      serit(X0, P.ust[0], yolY1, null, P.mz0, P.mz1); serit(P.ust[1], XB, yolY1, null, P.mz0, P.mz1);
      serit(X0, K.ust[0], yolY1, null, K.mz0, K.mz1); serit(K.ust[1], XB, yolY1, null, K.mz0, K.mz1);
    }
    serit(0, L2, yolY2, M2);
    {
      const sn = Math.sin(DIRSEK), c = Math.cos(DIRSEK), y = YB + 0.03;
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute([B.x, y, B.z, B.x + YOL * sn, y, B.z - YOL * c, B.x, y, B.z - YOL], 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute([B.x / 1.6, 0, (B.x + YOL * sn) / 1.6, -YOL / 1.6, B.x / 1.6, -YOL / 1.6], 2));
      g.computeVertexNormals(); YOLG.push(g);
    }
  }

  // ---------- Yol üstündeki yapılar ----------
  // Kaya tarafında: odaya inen merdivenin taş kulübesi (m2, m12) — kapısı tepeye bakar
  {
    const K = ODALAR[1], x0 = K.ust[0] - 0.3, x1 = K.ust[1] + 0.3, z0 = 1.35, z1 = YW, d = 0.3;
    const yb = yolY1(x0) - 0.3, yt = yolY1(x1) + 2.6, [k0, k1] = K.kapi, yk = yolY1(k1) + 2.0;
    TAS.push(kutu(x0, x0 + d, yb, yt, z0, z1), kutu(x1 - d, x1, yb, yt, z0, z1), kutu(x0 + d, x1 - d, yb, yt, z1 - d, z1));
    // yola bakan duvar: kapı boşluğuyla
    TAS.push(kutu(x0 + d, k0, yb, yt, z0, z0 + d), kutu(k1, x1 - d, yb, yt, z0, z0 + d), kutu(k0, k1, yk, yt, z0, z0 + d));
    TAS.push(kutu(x0, x1, yt, yt + 0.25, z0, z1));
    SILME.push(kutu(x0 - 0.12, x1 + 0.12, yt + 0.25, yt + 0.42, z0 - 0.12, z1 + 0.06));
    const ka = kemerKusagi({ s: (k1 - k0) / 2, h: 0.45, kalinlik: 0.2, derinlik: 0.06, ayak: 0 }); kemerUV(ka, (k1 - k0) / 2, 0.2);
    ka.rotateY(Math.PI); ka.translate((k0 + k1) / 2, yk - 0.05, z0); KEMER_.push(ka);
    ustEngeller.push({ x0: x0 - 0.3, x1: x1 + 0.3, z0, z1: 9 });
  }
  // Ayak tarafında: yan kapı kulesi (m1, m5) — içinden yol yönünde geçilen sivri kemerli açıklık
  {
    const x0 = 22.0, x1 = 25.4, z0 = -YW, z1 = -1.45, yb = yolY1(x1) - 0.3, H = yolY1(x0) + 4.4 - yb;
    const { geo } = duvar({ uzunluk: z1 - z0, yukseklik: H, kalinlik: x1 - x0, acikliklar: [{ u: 1.3, alt: 0, gen: 1.15, yuk: 2.6, tip: 'sivri', sivrilik: 1.2, cam: false }] });
    geo.applyMatrix4(matris(x1, yb, z0, -Math.PI / 2)); // yerel x → +z, kalınlık → -x
    geo.computeVertexNormals(); TASIKI.push(metreUV(geo));
    SILME.push(kutu(x0 - 0.12, x1 + 0.12, yb + H, yb + H + 0.22, z0 - 0.12, z1 + 0.12));
    // nehre bakan yüzde küçük kemerli pencere
    const s = new THREE.Shape([new THREE.Vector2(-0.22, 0), new THREE.Vector2(0.22, 0), ...sivriKemer(0.22, 0.3, 6).map(([a, b]) => new THREE.Vector2(a, 0.6 + b))]);
    const pg = new THREE.ShapeGeometry(s, 4); pg.rotateY(Math.PI); pg.translate((x0 + x1) / 2, yb + H - 1.6, z0 - 0.02); KAR.push(pg);
    // merdiven geçidi (kulenin içinden) açık kalsın
    const P = ODALAR[0];
    ustEngeller.push({ x0: x0 - 0.3, x1: x1 + 0.3, z0: -9, z1: P.mz0 }, { x0: x0 - 0.3, x1: x1 + 0.3, z0: P.mz1, z1: z1 + 0.3 });
  }

  // ---------- Birleştir ----------
  const ekle = (liste, mat, golge = true) => { if (!liste.length) return; const m = new THREE.Mesh(birlestir(liste), mat); m.castShadow = golge; m.receiveShadow = true; grup.add(m); };
  ekle(TAS, mTas); ekle(TASIKI, mTasIki); ekle(KEMER_, mKemer); ekle(SILME, mSilme);
  ekle(GOLGE, mGolge, false); ekle(KAR, mKaranlik, false); ekle(DEM, mDemir, false); ekle(YOLG, mYol, false);
  return { grup, ustEngeller, altEngeller };
}

// Kemer taşlarına kemer boyunca açıya bağlı UV (derzler merkeze doğru ışınsal)
function kemerUV(g, s, kal) {
  const Pg = g.attributes.position, U = g.attributes.uv, Rort = s + kal / 2;
  for (let i = 0; i < Pg.count; i++) {
    const a = Math.atan2(Math.max(0, Pg.getY(i)), Pg.getX(i));
    U.setXY(i, (a * Rort) / 4.6, 0.5);
  }
  return g;
}

function dogaKur(sahne, kaya) {
  const r = D.rastgele(31);
  // Kaya yakasında suya inen büyük, yuvarlak hatlı kireçtaşı kütleleri (m1, m3, m7, m11)
  const kayaGeo = new THREE.IcosahedronGeometry(1, 3);
  {
    const p = kayaGeo.attributes.position, v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      const n = D.fbm(v.x * 0.45 + 0.5, v.z * 0.45 + 0.5 + v.y * 0.25, 3, 3, 9);
      v.multiplyScalar(0.75 + n * 0.5); v.y *= 0.72;
      p.setXYZ(i, v.x, v.y, v.z);
    }
    kayaGeo.computeVertexNormals();
  }
  const kr = kaya.renk.clone(); kr.repeat.set(1, 1); kr.needsUpdate = true;
  const kayaMat = patina(new THREE.MeshStandardMaterial({ map: kr, color: 0xfff8ec, roughness: 0.88 }), { leke: 0.15, akinti: 0.1, nem: 0.6, zemin: 0.4, renk: [0.4, 0.38, 0.34], guc: 1.2 });
  const kayaN = [];
  // köprünün kaya ayağı çevresinde büyük basamaklar
  for (let i = 0; i < 60; i++) {
    const z = (r() - 0.5) * 70, k = 14.5 + r() * 12;
    const x = kivrim(z) - k, y = araziY(x, z);
    if (Math.abs(z) < YW + 1.2 && x > -24) continue;
    kayaN.push([x, Math.max(-0.6, y - 0.6), z, 2.2 + r() * 3.2]);
  }
  let dene = 0;
  while (kayaN.length < 220 && dene++ < 9000) {
    const z = (r() - 0.5) * 380, yan = r() < 0.6 ? -1 : 1;
    const x = kivrim(z) + yan * (16 + r() * 30);
    const y = araziY(x, z);
    if (y < -0.4 || y > 9) continue;
    if (Math.abs(z) < 9 && x > -50 && x < 110) continue;
    kayaN.push([x, y, z, 0.4 + Math.pow(r(), 2) * 1.9]);
  }
  const kayalar = new THREE.InstancedMesh(kayaGeo, kayaMat, kayaN.length);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), pz = new THREE.Vector3(), e = new THREE.Euler();
  kayaN.forEach(([x, y, z, o], i) => {
    e.set(r() * 0.25, r() * Math.PI * 2, r() * 0.25); q.setFromEuler(e);
    s.set(o * (0.9 + r() * 0.6), o * (0.6 + r() * 0.45), o * (0.9 + r() * 0.6));
    pz.set(x, y + o * 0.1, z);
    kayalar.setMatrixAt(i, m.compose(pz, q, s));
    if (o > 0.9 && y > 0.25) engeller.push([x, z, o * 0.85]);
  });
  kayalar.castShadow = true; kayalar.receiveShadow = true; sahne.add(kayalar);

  // Ağaçlar: su kenarında söğüt/kavak ve çalı, kaya yakasının tepesinde servi ve çam (fotoğraflardaki gibi seyrek)
  const kavak = [], yaprakli = [], cali = [], servi = [];
  dene = 0;
  while ((kavak.length < 45 || yaprakli.length < 45 || cali.length < 150 || servi.length < 14) && dene++ < 30000) {
    const z = (r() - 0.5) * 440, yan = r() < 0.5 ? -1 : 1;
    const d = 20 + r() * 110;
    const x = kivrim(z) + yan * d;
    const y = araziY(x, z);
    if (y < 0.6) continue;
    if (Math.abs(z) < 16 && x > -60 && x < 115) continue;   // köprünün ve yaklaşımın önü açık kalsın
    if (Math.hypot(x - 58, z + 46) < 16) continue;           // başlangıç noktası
    if (z < -12 && z > -110 && x > -40 && x < 90) continue;   // açılış manzarası açık kalsın
    if (kayaliktaMi(x, z) && y < 9) continue;
    if (yan < 0 && d > 45 && d < 70 && Math.abs(z) < 60 && servi.length < 14) servi.push([x, y, z, 0.9 + r() * 0.4]);
    else if (yan > 0 && d < 45 && kavak.length < 45 && r() < 0.5) kavak.push([x, y, z, 1.0 + r() * 0.5]);
    else if (d < 40 && cali.length < 150) cali.push([x, y, z, 0.22 + r() * 0.3]);
    else if (d > 40 && yaprakli.length < 45 && r() < 0.3) yaprakli.push([x, y, z, 0.6 + r() * 0.45]);
  }
  for (const [x, , z, o] of [...kavak, ...yaprakli, ...servi]) engeller.push([x, z, 0.4 * o + 0.15]);
  sahne.add(agaclar(kavak, 'servi', 21), agaclar(servi, 'servi', 24), agaclar(yaprakli, 'yaprakli', 22), agaclar(cali, 'yaprakli', 23));
}

// Köprünün iki ucundan devam eden toprak yollar ve başlangıç noktasından gelen patika
function yollarKur(sahne) {
  const toprak = D.toprak();
  const mat = new THREE.MeshStandardMaterial({ map: toprak, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const serit = (noktalar, gen) => {
    const Pn = [], U = [], I = [];
    let uz = 0;
    for (let i = 0; i < noktalar.length; i++) {
      const [x, z] = noktalar[i];
      const [nx, nz] = noktalar[Math.min(i + 1, noktalar.length - 1)];
      const [px, pz] = noktalar[Math.max(i - 1, 0)];
      let tx = nx - px, tz = nz - pz; const l = Math.hypot(tx, tz) || 1; tx /= l; tz /= l;
      if (i > 0) uz += Math.hypot(x - noktalar[i - 1][0], z - noktalar[i - 1][1]);
      for (const s of [-1, 1]) {
        const vx = x - tz * s * gen / 2, vz = z + tx * s * gen / 2;
        Pn.push(vx, araziY(vx, vz) + 0.05, vz);
        U.push(s * gen / 6, uz / 6);
      }
      if (i > 0) { const a = (i - 1) * 2; I.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(Pn, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
    g.setIndex(I); g.computeVertexNormals();
    const m = new THREE.Mesh(g, mat); m.receiveShadow = true; sahne.add(m);
  };
  // kaya yakası: köprü ucundan tepeye
  const bati = [];
  for (let x = X0; x >= -170; x -= 2) bati.push([x, Math.sin((x - X0) / 30) * 3 * Math.min(1, (X0 - x) / 20)]);
  serit(bati, 6);
  // ayak yakası: uzun yaklaşımın ucundan devam
  const uc = { x: B.x + Math.cos(DIRSEK) * L2, z: B.z + Math.sin(DIRSEK) * L2 };
  const dogu = [];
  for (let s = 0; s <= 90; s += 2) dogu.push([uc.x + Math.cos(DIRSEK * 0.6) * s, uc.z + Math.sin(DIRSEK * 0.6) * s]);
  serit(dogu, 6);
  // başlangıç noktasından ayak yakasındaki geçide ve köprü altına inen patika
  const patika = [];
  for (let t = 0; t <= 1.0001; t += 0.04) patika.push([THREE.MathUtils.lerp(58, 31, t), THREE.MathUtils.lerp(-44, -6, t) + Math.sin(t * Math.PI) * 5]);
  serit(patika, 2.4);
}

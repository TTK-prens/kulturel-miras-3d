// SELİMİYE KÜLLİYESİ — ÇEVRE (kodla)
// TDV İslâm Ansiklopedisi, "Selimiye Camii ve Külliyesi (Edirne)":
//  - Cami, 130 × 190 m ölçüsündeki düzgün dikdörtgen bir dış avlunun ortasındadır.
//  - Dârülhadis ve Dârülkurrâ medreseleri birbirine simetriktir (Dârülkurrâ güneybatıda).
//  - Arasta 255 m uzunluğundadır ve 124 dükkândan oluşur; üzerinde bir dua kubbesi vardır.
// Medreselerin ve arastanın iç düzeni ile ölçüleri yaklaşıktır (temsilî).
import * as THREE from 'three';
import * as D from '../engine/dokular.js';
import { duvar, birlestir, kemerKusagi, kemerYuzUV, parmaklik } from '../engine/mimari.js';
import { agaclar } from '../engine/dogal.js';
import { patina } from '../engine/patina.js';

// Dış avlu (130 × 190 m), caminin ortasına göre
export const DA = { x0: -65.5, x1: 64.5, z0: -75.5, z1: 114.5, XC: -0.35, H: 3.4, KAL: 0.9 };
const KAPILAR = [ // { kenar, merkez, genişlik }
  { kenar: 'K', m: DA.XC, g: 4.6 }, { kenar: 'G', m: DA.XC, g: 3.6 },
  { kenar: 'D', m: 20, g: 3.6 }, { kenar: 'B', m: 20, g: 3.6 },
];
// Medreseler (yaklaşık 30 × 32 m), kıble tarafındaki köşelerde
const MEDRESE = [{ ad: 'darulhadis', xc: -46.5, zc: -56 }, { ad: 'darulkurra', xc: 45.5, zc: -56 }];
const MW = 30, MD = 32;
// Arasta: dış avlunun batısında, 255 m
const AR = { x0: 74, x1: 86, z0: -108, z1: 147, H: 6.5 };

const matris = (x, y, z, ry = 0) => new THREE.Matrix4().makeTranslation(x, y, z).multiply(new THREE.Matrix4().makeRotationY(ry));
function metreUV(geo) {
  const p = geo.attributes.position, n = geo.attributes.normal, uv = geo.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const nx = Math.abs(n.getX(i)), ny = Math.abs(n.getY(i));
    if (ny > 0.5) uv.setXY(i, p.getX(i), p.getZ(i)); else if (nx > 0.5) uv.setXY(i, p.getZ(i), p.getY(i)); else uv.setXY(i, p.getX(i), p.getY(i));
  }
  return geo;
}
const kutu = (x0, x1, y0, y1, z0, z1) => { const b = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0); b.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); return metreUV(b); };

export function cevreKur(ortam, araziY) {
  const { sahne } = ortam;
  const grup = new THREE.Group(); grup.name = 'cevre'; sahne.add(grup);
  const engeller = []; // { x0, x1, z0, z1 } kutuları ve { x, z, r } daireleri
  const ekle = (g, m, golge = true) => { const me = new THREE.Mesh(g, m); me.castShadow = golge; me.receiveShadow = true; grup.add(me); return me; };

  // ---------- Malzemeler ----------
  const tas = D.avluDuvarTas(); tas.renk.repeat.set(1 / 3.6, 1 / 3.6); tas.normal.repeat.set(1 / 3.6, 1 / 3.6);
  const mTas = patina(new THREE.MeshStandardMaterial({ map: tas.renk, normalMap: tas.normal, normalScale: new THREE.Vector2(0.7, 0.7), roughness: 0.92 }),
    { leke: 0.5, akinti: 0.6, nem: 0.6, zemin: 0 });
  const mermerD = D.mermer({ tohum: 44, taban: [222, 216, 204], damar: [160, 154, 146] }); mermerD.repeat.set(0.5, 0.5);
  const mMermer = patina(new THREE.MeshStandardMaterial({ map: mermerD, roughness: 0.55 }), { leke: 0.4, akinti: 0.4, nem: 0.4, zemin: 0 });
  const kd = D.kursun(); kd.repeat.set(1, 1);
  const mKursun = patina(new THREE.MeshStandardMaterial({ map: kd, roughness: 0.75, metalness: 0.1, color: 0xc4c9cd }), { leke: 0.45, akinti: 0.4, nem: 0, zemin: 0 });
  const mDemir = new THREE.MeshStandardMaterial({ color: 0x3e4440, roughness: 0.55, metalness: 0.5 });
  const mKaranlik = new THREE.MeshStandardMaterial({ color: 0x1d1b18, roughness: 1 });
  const mAltin = new THREE.MeshStandardMaterial({ color: 0xc9a24a, roughness: 0.35, metalness: 0.9 });
  const mAlmasik = patina(new THREE.MeshStandardMaterial({ map: D.almasikInce(), roughness: 0.6 }), { leke: 0.35 });
  const yolD = D.buyukDoseme(91); yolD.renk.repeat.set(1 / 6, 1 / 6); yolD.normal.repeat.set(1 / 6, 1 / 6);
  const mYol = patina(new THREE.MeshStandardMaterial({ map: yolD.renk, normalMap: yolD.normal, roughness: 0.8, color: 0xe2d8c8, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }),
    { leke: 0.5, akinti: 0, nem: 0, zemin: -9, renk: [0.55, 0.52, 0.48] });

  // ---------- Dış avlu duvarı: pencereli (demir parmaklıklı), mermer harpuştalı, kapılı ----------
  {
    const duvarlar = [], harpusta = [], parm = [], karanlik = [], kemer = [];
    const pGeo = parmaklik(1.1, 1.5, { aralik: 0.18 });
    const kenarlar = {
      K: { x0: DA.x0, x1: DA.x1, z: DA.z1, yon: 'x' }, G: { x0: DA.x0, x1: DA.x1, z: DA.z0, yon: 'x' },
      B: { z0: DA.z0, z1: DA.z1, x: DA.x1, yon: 'z' }, D: { z0: DA.z0, z1: DA.z1, x: DA.x0, yon: 'z' },
    };
    for (const [ad, k] of Object.entries(kenarlar)) {
      const L = k.yon === 'x' ? k.x1 - k.x0 : k.z1 - k.z0;
      const bas = k.yon === 'x' ? k.x0 : k.z0;
      const kapilar = KAPILAR.filter((q) => q.kenar === ad);
      const ac = [];
      for (const q of kapilar) ac.push({ u: q.m - bas, alt: 0, gen: q.g, yuk: DA.H + 1.6, tip: 'dik', cam: false, kapi: q });
      // pencereler: her 7 m'de bir, kapılardan uzak
      for (let u = 5; u < L - 4; u += 7) {
        if (kapilar.some((q) => Math.abs(u - (q.m - bas)) < q.g / 2 + 3)) continue;
        ac.push({ u, alt: 1.0, gen: 1.1, yuk: 1.5, tip: 'dik', cam: false });
      }
      const { geo } = duvar({ uzunluk: L, yukseklik: DA.H, kalinlik: DA.KAL, acikliklar: ac.filter((a) => !a.kapi) });
      // kapı boşlukları için duvarı parçalara böl (kapı yerinde duvar yok, üstte taç kapı var)
      const parcalar = [];
      let u0 = 0;
      for (const q of kapilar.sort((a, b) => a.m - b.m)) { parcalar.push([u0, q.m - bas - q.g / 2]); u0 = q.m - bas + q.g / 2; }
      parcalar.push([u0, L]);
      for (const [p0, p1] of parcalar) {
        const acP = ac.filter((a) => !a.kapi && a.u > p0 && a.u < p1).map((a) => ({ ...a, u: k.yon === 'x' ? a.u - p0 : p1 - a.u }));
        const g = duvar({ uzunluk: p1 - p0, yukseklik: DA.H, kalinlik: DA.KAL, acikliklar: acP }).geo;
        if (k.yon === 'x') g.applyMatrix4(matris(bas + p0, 0, k.z - DA.KAL / 2));
        else g.applyMatrix4(matris(k.x - DA.KAL / 2, 0, bas + p1, Math.PI / 2));
        duvarlar.push(g);
        // harpuşta (üstte mermer, iki yana eğimli)
        const hp = k.yon === 'x' ? kutu(bas + p0, bas + p1, DA.H, DA.H + 0.25, k.z - DA.KAL / 2 - 0.12, k.z + DA.KAL / 2 + 0.12)
          : kutu(k.x - DA.KAL / 2 - 0.12, k.x + DA.KAL / 2 + 0.12, DA.H, DA.H + 0.25, bas + p0, bas + p1);
        harpusta.push(hp);
        if (k.yon === 'x') engeller.push({ x0: bas + p0, x1: bas + p1, z0: k.z - DA.KAL / 2 - 0.3, z1: k.z + DA.KAL / 2 + 0.3 });
        else engeller.push({ x0: k.x - DA.KAL / 2 - 0.3, x1: k.x + DA.KAL / 2 + 0.3, z0: bas + p0, z1: bas + p1 });
      }
      void geo;
      // pencere parmaklıkları
      for (const a of ac.filter((x) => !x.kapi)) {
        const pg = pGeo.clone();
        if (k.yon === 'x') pg.applyMatrix4(matris(bas + a.u, 1.0, k.z));
        else pg.applyMatrix4(matris(k.x, 1.0, bas + a.u, Math.PI / 2));
        parm.push(pg);
      }
      // kapılar: sivri kemerli mermer taç kapı + almaşık kemer
      for (const q of kapilar) {
        const W2 = q.g + 2.2, H2 = DA.H + 3.4, s = q.g / 2;
        const tg = duvar({ uzunluk: W2, yukseklik: H2, kalinlik: DA.KAL + 0.5, acikliklar: [{ u: W2 / 2, alt: 0, gen: q.g, yuk: DA.H + 1.6, tip: 'sivri', sivrilik: 1.2, cam: false }] }).geo;
        const m = k.yon === 'x' ? matris(q.m - W2 / 2, 0, k.z - (DA.KAL + 0.5) / 2) : matris(k.x - (DA.KAL + 0.5) / 2, 0, q.m + W2 / 2, Math.PI / 2);
        tg.applyMatrix4(m); duvarlar.push(tg);
        for (const t of [-1, 1]) {
          const kk = kemerYuzUV(kemerKusagi({ s, h: 1.2 * s, kalinlik: 0.4, derinlik: 0.04, ayak: 0 }), s, 0.4, 0.3);
          kk.applyMatrix4(new THREE.Matrix4().makeTranslation(W2 / 2, DA.H + 1.6 - 1.2 * s, t > 0 ? DA.KAL + 0.5 : -0.04));
          kk.applyMatrix4(m); kemer.push(kk);
        }
        const kg = kutu(-W2 / 2 - 0.15, W2 / 2 + 0.15, H2, H2 + 0.3, -(DA.KAL + 0.5) / 2 - 0.15, (DA.KAL + 0.5) / 2 + 0.15);
        if (k.yon === 'x') kg.applyMatrix4(matris(q.m, 0, k.z)); else kg.applyMatrix4(matris(k.x, 0, q.m, Math.PI / 2));
        harpusta.push(kg);
        const half = W2 / 2 + 0.3, th = (DA.KAL + 0.5) / 2 + 0.3;
        if (k.yon === 'x') { engeller.push({ x0: q.m - half, x1: q.m - s, z0: k.z - th, z1: k.z + th }, { x0: q.m + s, x1: q.m + half, z0: k.z - th, z1: k.z + th }); }
        else { engeller.push({ x0: k.x - th, x1: k.x + th, z0: q.m - half, z1: q.m - s }, { x0: k.x - th, x1: k.x + th, z0: q.m + s, z1: q.m + half }); }
      }
    }
    ekle(birlestir(duvarlar), mTas);
    ekle(birlestir(harpusta), mMermer);
    ekle(birlestir(parm), mDemir, false);
    ekle(birlestir(kemer), mAlmasik, false);
    void karanlik;
  }

  // ---------- Dış avlu yolları (kapılardan camiye) ----------
  {
    const yollar = [
      [DA.XC - 3.5, DA.XC + 3.5, 79.5, DA.z1 + 6], [DA.XC - 2.2, DA.XC + 2.2, DA.z0 - 6, -38],
      [DA.x0 - 6, -38, 17.8, 22.2], [38.5, DA.x1 + 6, 17.8, 22.2],
      [-38, 38.5, 92, 96], // kuzeyde enine yol
    ];
    const g = [];
    for (const [x0, x1, z0, z1] of yollar) {
      const p = new THREE.PlaneGeometry(x1 - x0, z1 - z0); p.rotateX(-Math.PI / 2); p.translate((x0 + x1) / 2, -0.02, (z0 + z1) / 2);
      const P = p.attributes.position, U = p.attributes.uv; for (let i = 0; i < P.count; i++) U.setXY(i, P.getX(i), P.getZ(i));
      g.push(p);
    }
    // arastaya giden yol ve dış sokak (avlu dışında, çevresinde)
    const sok = [[DA.x0 - 12, DA.x0 - 4, DA.z0 - 12, DA.z1 + 12], [DA.x1 + 4, AR.x0 - 1, DA.z0 - 12, DA.z1 + 12], [DA.x0 - 12, DA.x1 + 4, DA.z1 + 4, DA.z1 + 12], [DA.x0 - 12, DA.x1 + 4, DA.z0 - 12, DA.z0 - 4]];
    for (const [x0, x1, z0, z1] of sok) {
      const p = new THREE.PlaneGeometry(x1 - x0, z1 - z0); p.rotateX(-Math.PI / 2); p.translate((x0 + x1) / 2, -0.03, (z0 + z1) / 2);
      const P = p.attributes.position, U = p.attributes.uv; for (let i = 0; i < P.count; i++) U.setXY(i, P.getX(i), P.getZ(i));
      g.push(p);
    }
    const m = new THREE.Mesh(birlestir(g), mYol); m.receiveShadow = true; grup.add(m);
  }

  // ---------- Medreseler: hücre sırası (kubbeli), revaklı iç avlu, büyük kubbeli dershane, taç kapı ----------
  for (const md of MEDRESE) {
    const { xc, zc } = md;
    const x0 = xc - MW / 2, x1 = xc + MW / 2, z0 = zc - MD / 2, z1 = zc + MD / 2;
    const HK = 5.2, hucre = 4.6, rev = 3.2;
    const g = [], kub = [], kas = [], al = [], kem = [], kap = [], sut = [];
    // dış duvarlar (girişi kuzeyde, camiye bakan yüzde)
    const kapiG = 2.6;
    g.push(kutu(x0, x1, 0, HK, z0, z0 + 0.8));                     // güney
    g.push(kutu(x0, x0 + 0.8, 0, HK, z0, z1));                     // doğu/batı
    g.push(kutu(x1 - 0.8, x1, 0, HK, z0, z1));
    g.push(kutu(x0, xc - kapiG / 2, 0, HK, z1 - 0.8, z1));          // kuzey (kapı boşluklu)
    g.push(kutu(xc + kapiG / 2, x1, 0, HK, z1 - 0.8, z1));
    g.push(kutu(xc - kapiG / 2 - 0.6, xc + kapiG / 2 + 0.6, HK - 1.4, HK + 1.8, z1 - 1.0, z1 + 0.2)); // taç kapı üstü
    // hücre bloğu: üç yanda (doğu, batı, kuzey), güneyde dershane
    const ic = { x0: x0 + 0.8 + hucre + rev, x1: x1 - 0.8 - hucre - rev, z0: z0 + 0.8 + hucre * 2, z1: z1 - 0.8 - hucre - rev };
    g.push(kutu(x0 + 0.8, x0 + 0.8 + hucre, 0, HK, z0 + 0.8, z1 - 0.8));
    g.push(kutu(x1 - 0.8 - hucre, x1 - 0.8, 0, HK, z0 + 0.8, z1 - 0.8));
    g.push(kutu(x0 + 0.8 + hucre, xc - kapiG / 2, 0, HK, z1 - 0.8 - hucre, z1 - 0.8));
    g.push(kutu(xc + kapiG / 2, x1 - 0.8 - hucre, 0, HK, z1 - 0.8 - hucre, z1 - 0.8));
    // dershane (güney ortada, büyük kubbe)
    const dsW = 9.5;
    g.push(kutu(xc - dsW / 2, xc + dsW / 2, 0, HK + 2.2, z0 + 0.8, z0 + 0.8 + dsW));
    g.push(kutu(x0 + 0.8 + hucre, xc - dsW / 2, 0, HK, z0 + 0.8, z0 + 0.8 + hucre));
    g.push(kutu(xc + dsW / 2, x1 - 0.8 - hucre, 0, HK, z0 + 0.8, z0 + 0.8 + hucre));
    // hücre kubbeleri (her biri ~4,6 m)
    const kubbe = (cx, cz, r, y, kh = 0.4) => {
      const k1 = new THREE.CylinderGeometry(r + 0.15, r + 0.2, kh, 8); k1.rotateY(Math.PI / 8); k1.translate(cx, y + kh / 2, cz); kas.push(metreUV(k1));
      const k2 = new THREE.SphereGeometry(r, 20, 8, 0, Math.PI * 2, 0, Math.PI / 2); k2.scale(1, 0.85, 1); k2.translate(cx, y + kh, cz); kub.push(k2);
      const a = new THREE.CylinderGeometry(0.03, 0.06, 0.6, 6); a.translate(cx, y + kh + r * 0.85 + 0.25, cz); al.push(a);
    };
    for (let z = z0 + 0.8 + hucre / 2; z < z1 - 0.8; z += hucre) { kubbe(x0 + 0.8 + hucre / 2, z, 1.9, HK); kubbe(x1 - 0.8 - hucre / 2, z, 1.9, HK); }
    for (let x = x0 + 0.8 + hucre * 1.5; x < x1 - 0.8 - hucre; x += hucre) {
      if (Math.abs(x - xc) > kapiG / 2 + 1.5) kubbe(x, z1 - 0.8 - hucre / 2, 1.9, HK);
      if (Math.abs(x - xc) > dsW / 2 + 1.2) kubbe(x, z0 + 0.8 + hucre / 2, 1.9, HK);
    }
    kubbe(xc, z0 + 0.8 + dsW / 2, 4.3, HK + 2.2, 1.0);
    // hücre bacaları (Osmanlı medreselerinin tipik külahlı bacaları)
    for (let z = z0 + 0.8 + hucre; z < z1 - 1; z += hucre * 2) for (const x of [x0 + 1.2, x1 - 1.2]) {
      const b = kutu(x - 0.3, x + 0.3, HK, HK + 1.6, z - 0.3, z + 0.3); g.push(b);
      const c = new THREE.ConeGeometry(0.45, 0.6, 4); c.rotateY(Math.PI / 4); c.translate(x, HK + 1.9, z); kub.push(c);
    }
    // revaklar: iç avlu çevresinde kemerler ve sütunlar
    const revak = (ax0, ax1, sabit, yon, adim) => {
      for (let u = ax0 + adim / 2; u < ax1; u += adim) {
        const s = adim / 2 - 0.35;
        const k = kemerYuzUV(kemerKusagi({ s, h: s * 1.15, kalinlik: 0.3, derinlik: 0.05, ayak: 0 }), s, 0.3, 0.25);
        if (yon === 'x') k.applyMatrix4(matris(u, 3.0, sabit)); else k.applyMatrix4(matris(sabit, 3.0, u, Math.PI / 2));
        kem.push(k);
      }
      for (let u = ax0; u <= ax1 + 0.01; u += adim) {
        const c = new THREE.CylinderGeometry(0.22, 0.24, 3.0, 12); const [px, pz] = yon === 'x' ? [u, sabit] : [sabit, u]; c.translate(px, 1.5, pz); sut.push(c);
        engeller.push({ x: px, z: pz, r: 0.35 });
      }
      const ust = yon === 'x' ? kutu(ax0 - 0.3, ax1 + 0.3, 3.0, HK, sabit - 0.25, sabit + 0.25) : kutu(sabit - 0.25, sabit + 0.25, 3.0, HK, ax0 - 0.3, ax1 + 0.3);
      g.push(ust);
    };
    revak(ic.x0, ic.x1, ic.z1, 'x', (ic.x1 - ic.x0) / 3);
    revak(ic.z0, ic.z1, ic.x0, 'z', (ic.z1 - ic.z0) / 3);
    revak(ic.z0, ic.z1, ic.x1, 'z', (ic.z1 - ic.z0) / 3);
    // revak çatıları
    g.push(kutu(x0 + 0.8 + hucre, ic.x0 + 0.25, HK - 0.4, HK, ic.z0, z1 - 0.8 - hucre));
    g.push(kutu(ic.x1 - 0.25, x1 - 0.8 - hucre, HK - 0.4, HK, ic.z0, z1 - 0.8 - hucre));
    g.push(kutu(ic.x0, ic.x1, HK - 0.4, HK, ic.z1 - 0.25, z1 - 0.8 - hucre));
    // iç avluda küçük şadırvan havuzu
    const hv = new THREE.CylinderGeometry(1.6, 1.7, 0.6, 8); hv.translate(xc, 0.3, (ic.z0 + ic.z1) / 2); g.push(hv);
    engeller.push({ x: xc, z: (ic.z0 + ic.z1) / 2, r: 1.9 });
    // pencereler (dış yüz, koyu + parmaklık)
    const pGeo = parmaklik(0.9, 1.3, { aralik: 0.18 });
    for (let z = z0 + 0.8 + hucre / 2; z < z1 - 0.8; z += hucre) for (const [x, ry] of [[x0 - 0.01, -Math.PI / 2], [x1 + 0.01, Math.PI / 2]]) {
      const p = new THREE.PlaneGeometry(0.9, 1.3); p.rotateY(ry); p.translate(x, 1.65, z); kap.push(p);
      const pg = pGeo.clone(); pg.applyMatrix4(matris(x + (ry > 0 ? 0.02 : -0.02), 1.0, z, ry)); sut.push(pg);
    }
    ekle(birlestir(g), mTas);
    ekle(birlestir(kas), mTas);
    ekle(birlestir(kub), mKursun);
    ekle(birlestir(al), mAltin, false);
    ekle(birlestir(kem), mAlmasik, false);
    ekle(birlestir(sut), mMermer);
    ekle(birlestir(kap), mKaranlik, false);
    // yürüme engelleri: iç avlu ve revak altı dışında her yer dolu; kapıdan girilebilir
    engeller.push({ x0, x1, z0, z1: ic.z0 });                                 // güney blok (hücreler + dershane)
    engeller.push({ x0, x1: x0 + 0.8 + hucre + 0.1, z0, z1 });               // doğu blok
    engeller.push({ x0: x1 - 0.8 - hucre - 0.1, x1, z0, z1 });               // batı blok
    engeller.push({ x0, x1: xc - kapiG / 2, z0: z1 - 0.8 - hucre - 0.1, z1: z1 + 0.25 }); // kuzey (kapının solu)
    engeller.push({ x0: xc + kapiG / 2, x1, z0: z1 - 0.8 - hucre - 0.1, z1: z1 + 0.25 });  // kuzey (kapının sağı)
  }

  // ---------- Arasta: uzun, kurşun örtülü tonozlu çarşı; ortada dua kubbesi; iki yanda dükkân pencereleri ----------
  {
    const { x0, x1, z0, z1, H } = AR;
    const g = [], ton = [], kub = [], kas = [], kap = [], pen = [], al = [];
    g.push(kutu(x0, x1, 0, H, z0, z1));
    const xc = (x0 + x1) / 2, w = x1 - x0;
    // beşik tonoz örtü (kurşun)
    const tg = new THREE.CylinderGeometry(w / 2 + 0.2, w / 2 + 0.2, z1 - z0, 32, 1, false, Math.PI / 2, Math.PI);
    tg.rotateX(Math.PI / 2); tg.scale(1, 0.45, 1); tg.translate(xc, H, (z0 + z1) / 2);
    const TP = tg.attributes.position, TU = tg.attributes.uv; for (let i = 0; i < TP.count; i++) TU.setXY(i, TP.getZ(i) / 3, Math.atan2(TP.getY(i) - H, TP.getX(i) - xc) * 2);
    ton.push(tg);
    // dua kubbesi (ortada) ve iki uçta giriş kapıları
    const zc = (z0 + z1) / 2;
    const k1 = new THREE.CylinderGeometry(6.4, 6.6, 2.6, 16); k1.translate(xc, H + 1.3, zc); kas.push(metreUV(k1));
    const k2 = new THREE.SphereGeometry(6.2, 28, 10, 0, Math.PI * 2, 0, Math.PI / 2); k2.scale(1, 0.8, 1); k2.translate(xc, H + 2.6, zc); kub.push(k2);
    const a = new THREE.CylinderGeometry(0.05, 0.1, 1.2, 8); a.translate(xc, H + 2.6 + 5.0 + 0.6, zc); al.push(a);
    for (const z of [z0, z1]) { const p = new THREE.PlaneGeometry(3.6, 4.4); if (z === z0) p.rotateY(Math.PI); p.translate(xc, 2.2, z + (z === z0 ? -0.02 : 0.02)); kap.push(p); }
    // dükkân kepenkleri / pencereleri iki uzun yüzde (her 4,1 m'de bir; 124 dükkân yaklaşık)
    const pGeo = parmaklik(1.0, 1.0, { aralik: 0.2 });
    for (let z = z0 + 2.5; z < z1 - 2; z += 4.1) for (const [x, ry] of [[x0 - 0.01, -Math.PI / 2], [x1 + 0.01, Math.PI / 2]]) {
      if (Math.abs(z - zc) < 8) continue;
      const p = new THREE.PlaneGeometry(1.0, 1.0); p.rotateY(ry); p.translate(x, 4.4, z); kap.push(p);
      const pg = pGeo.clone(); pg.applyMatrix4(matris(x + (ry > 0 ? 0.02 : -0.02), 3.9, z, ry)); pen.push(pg);
      const dx = ry > 0 ? 0.06 : -0.06;
      for (const [sy, sz, oy, oz] of [[0.14, 1.3, 0.57, 0], [0.14, 1.3, -0.57, 0], [1.0, 0.14, 0, 0.57], [1.0, 0.14, 0, -0.57]]) { const sv = new THREE.BoxGeometry(0.12, sy, sz); sv.translate(x + dx, 4.4 + oy, z + oz); g.push(metreUV(sv)); }
    }
    ekle(birlestir(g), mTas);
    ekle(birlestir(kas), mTas);
    ekle(birlestir(ton), mKursun);
    ekle(birlestir(kub), mKursun);
    ekle(birlestir(al), mAltin, false);
    ekle(birlestir(kap), mKaranlik, false);
    ekle(birlestir(pen), mDemir, false);
    engeller.push({ x0: x0 - 0.3, x1: x1 + 0.3, z0: z0 - 0.3, z1: z1 + 0.3 });
  }

  // ---------- Ağaçlar: dış avluda çınarlar, yollar boyunca serviler ----------
  const r = D.rastgele(64);
  const cinar = [], servi = [], agacEng = [];
  const iceride = (x, z, pay = 0) => x > DA.x0 + 3 + pay && x < DA.x1 - 3 - pay && z > DA.z0 + 3 + pay && z < DA.z1 - 3 - pay;
  const bos = (x, z) => {
    if (x > -40 && x < 40.5 && z > -40 && z < 81.5) return false;       // cami ve harem
    if (Math.abs(x - DA.XC) < 6 && z > 75) return false;                 // kuzey yolu
    if (Math.abs(x - DA.XC) < 4.5 && z < -36) return false;              // güney yolu
    if (Math.abs(z - 20) < 4.5) return false;                            // yan yollar
    if (z > 89 && z < 99 && x > -40 && x < 41) return false;              // enine yol
    for (const m of MEDRESE) if (Math.abs(x - m.xc) < MW / 2 + 4 && Math.abs(z - m.zc) < MD / 2 + 4) return false;
    return true;
  };
  for (let i = 0; i < 400 && cinar.length < 46; i++) {
    const x = DA.x0 + 5 + r() * (DA.x1 - DA.x0 - 10), z = DA.z0 + 5 + r() * (DA.z1 - DA.z0 - 10);
    if (!bos(x, z) || cinar.some(([a, , b]) => Math.hypot(a - x, b - z) < 9)) continue;
    cinar.push([x, 0, z, 1.5 + r() * 0.8]);
  }
  for (let z = 84; z <= DA.z1 - 6; z += 6) for (const s of [-1, 1]) servi.push([DA.XC + s * 5.2, 0, z, 1.0]);
  for (let x = -36; x <= 36; x += 7) if (Math.abs(x - DA.XC) > 7) servi.push([x, 0, 100.5, 0.95]);
  // avlu dışında, sokak kenarlarında
  for (let i = 0; i < 260 && servi.length < 110; i++) {
    const a = r() * Math.PI * 2, rr = 125 + r() * 30, x = Math.cos(a) * rr, z = 20 + Math.sin(a) * rr;
    if (x > AR.x0 - 4 && x < AR.x1 + 4 && z > AR.z0 - 4 && z < AR.z1 + 4) continue;
    if (iceride(x, z, -6)) continue;
    (r() < 0.5 ? servi : cinar).push([x, araziY(x, z), z, 0.9 + r() * 0.5]);
  }
  for (const [x, , z, o] of [...cinar, ...servi]) agacEng.push({ x, z, r: 0.35 + o * 0.15 });
  grup.add(agaclar(cinar, 'yaprakli', 31), agaclar(servi, 'servi', 32));

  // ---------- Fenerli aydınlatma direkleri ve banklar (yollar boyunca) ----------
  {
    const dir = [], fen = [], bank = [];
    const direk = (x, z) => {
      const p = new THREE.CylinderGeometry(0.06, 0.1, 3.4, 8); p.translate(x, 1.7, z); dir.push(p);
      const t = new THREE.CylinderGeometry(0.16, 0.2, 0.3, 8); t.translate(x, 0.15, z); dir.push(t);
      const f = new THREE.CylinderGeometry(0.16, 0.12, 0.45, 6); f.translate(x, 3.6, z); fen.push(f);
      const c = new THREE.ConeGeometry(0.24, 0.25, 6); c.translate(x, 3.95, z); dir.push(c);
      agacEng.push({ x, z, r: 0.25 });
    };
    for (let z = 84; z <= DA.z1 - 8; z += 12) for (const s of [-1, 1]) direk(DA.XC + s * 4.1, z);
    for (const x of [-56, -46, 46, 56]) for (const s of [-1, 1]) direk(x, 20 + s * 2.8);
    const bankGeo = birlestir([kutu(-0.9, 0.9, 0.42, 0.5, -0.22, 0.22), kutu(-0.85, -0.7, 0, 0.42, -0.2, 0.2), kutu(0.7, 0.85, 0, 0.42, -0.2, 0.2)]);
    for (let z = 90; z <= DA.z1 - 10; z += 12) for (const s of [-1, 1]) {
      const b = bankGeo.clone(); b.applyMatrix4(matris(DA.XC + s * 6.4, 0, z + 6, s > 0 ? -Math.PI / 2 : Math.PI / 2)); bank.push(b);
      agacEng.push({ x: DA.XC + s * 6.4, z: z + 6, r: 0.6 });
    }
    ekle(birlestir(dir), mDemir);
    const fm = ekle(birlestir(fen), new THREE.MeshStandardMaterial({ color: 0xf6efd9, emissive: 0xffe9b0, emissiveIntensity: 0.25, roughness: 0.4 }), false);
    fm.userData.aoHaric = true;
    ekle(birlestir(bank), mMermer);
  }

  // ---------- Kasaba: iki katlı, çıkmalı, kiremit çatılı Edirne evleri ----------
  sahne.add(edirneEvleri(araziY, r));

  const engelde = (x, z) => engeller.some((e) => (e.r !== undefined ? (x - e.x) ** 2 + (z - e.z) ** 2 < e.r * e.r : x > e.x0 && x < e.x1 && z > e.z0 && z < e.z1))
    || agacEng.some((e) => (x - e.x) ** 2 + (z - e.z) ** 2 < e.r * e.r);
  return { grup, engelde };
}

// Pencereli sıva dokusu (üst kat): beyaz/krem sıva, ahşap çerçeveli pencereler
function evDokusu() {
  const W = 256, H = 128, c = D.tuval(W, H), g = c.getContext('2d');
  g.fillStyle = '#ece4d4'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(120,100,80,${Math.random() * 0.06})`; g.fillRect(Math.random() * W, Math.random() * H, 4, 4); }
  for (let i = 0; i < 4; i++) {
    const x = 14 + i * 62;
    g.fillStyle = '#5a3b22'; g.fillRect(x, 26, 36, 70);
    g.fillStyle = '#2c3438'; g.fillRect(x + 4, 30, 28, 62);
    g.fillStyle = '#5a3b22'; g.fillRect(x + 16, 30, 4, 62); g.fillRect(x + 4, 58, 28, 4);
  }
  g.fillStyle = '#6b4a2c'; g.fillRect(0, H - 8, W, 8);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping;
  return t;
}

function edirneEvleri(araziY, r) {
  const n = 420;
  const alt = new THREE.BoxGeometry(1, 1, 1); alt.translate(0, 0.5, 0);
  const ust = new THREE.BoxGeometry(1, 1, 1); ust.translate(0, 0.5, 0);
  const cati = new THREE.ConeGeometry(0.75, 0.42, 4); cati.rotateY(Math.PI / 4); cati.translate(0, 0.21, 0);
  const evD = evDokusu();
  const mAlt = new THREE.MeshStandardMaterial({ color: 0xb9ab92, roughness: 0.95 });
  const mUst = new THREE.MeshStandardMaterial({ map: evD, roughness: 0.9 });
  const mCati = new THREE.MeshStandardMaterial({ color: 0xa65a3c, roughness: 0.85 });
  const iA = new THREE.InstancedMesh(alt, mAlt, n), iU = new THREE.InstancedMesh(ust, mUst, n), iC = new THREE.InstancedMesh(cati, mCati, n);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3(), c = new THREE.Color();
  const renkler = [0xece4d4, 0xe6d6b8, 0xf0e8dc, 0xdcc8a8, 0xe9d9c9, 0xd8dccf];
  let k = 0, deneme = 0;
  while (k < n && deneme++ < 6000) {
    const a = r() * Math.PI * 2, rr = 165 + r() * 330;
    const x = Math.cos(a) * rr, z = 20 + Math.sin(a) * rr;
    if (x > AR.x0 - 10 && x < AR.x1 + 10 && z > AR.z0 - 10 && z < AR.z1 + 10) continue;
    const y = araziY(x, z);
    // sokak dokusu: evleri sokak ızgarasına hizala
    const ry = Math.round(a / (Math.PI / 2)) * Math.PI / 2 + (r() - 0.5) * 0.15;
    q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), ry);
    const w = 7 + r() * 6, d = 7 + r() * 5, h1 = 3.2, h2 = 3.0 + (r() < 0.3 ? 3 : 0);
    s.set(w, h1, d); p.set(x, y - 0.3, z); m.compose(p, q, s); iA.setMatrixAt(k, m);
    s.set(w + 1.2, h2, d + 1.2); p.set(x, y - 0.3 + h1, z); m.compose(p, q, s); iU.setMatrixAt(k, m);
    iU.setColorAt(k, c.set(renkler[Math.floor(r() * renkler.length)]));
    s.set(w + 2.2, (w + d) * 0.35, d + 2.2); p.set(x, y - 0.3 + h1 + h2, z); m.compose(p, q, s); iC.setMatrixAt(k, m);
    iC.setColorAt(k, c.set(0xa65a3c).offsetHSL((r() - 0.5) * 0.03, 0, (r() - 0.5) * 0.12));
    k++;
  }
  for (const im of [iA, iU, iC]) { im.count = k; im.castShadow = true; im.receiveShadow = true; }
  const g = new THREE.Group(); g.add(iA, iU, iC);
  return g;
}

// SELİMİYE CAMİİ — REVAKLI AVLU (tamamı kodla kurulur)
// Ölçüler fotogrametrik modelden (gerçek boyut, 1:1) ölçüldü; mimari ayrıntılar
// TDV İslâm Ansiklopedisi "Selimiye Camii ve Külliyesi (Edirne)" ile Wikimedia Commons
// fotoğrafları karşılaştırılarak hazırlandı:
//  - 18 kubbeli revaklar, mukarnaslı başlıklı granit sütunlar, kırmızı-beyaz almaşık sivri kemerler
//  - kemerlerin altında gergi demirleri, kubbelere geçişte pandantifler, kalem işi kubbe içleri
//  - son cemaat yeri: 3 büyük + 2 küçük kemer, büyük mermer madalyonlar ve kitabeler
//  - pencereler: mermer söveli, topuzlu demir parmaklıklı; lünetlerde geometrik bezeme / çini
//  - şadırvan: 16 kenarlı, delikli (ajurlu) üst bölümlü, üstü açık; ortada kadeh biçimli hazne
import * as THREE from 'three';
import * as D from '../engine/dokular.js';
import {
  duvar, birlestir, kemerKusagi, mukarnas, kemerIci, kemerYuzUV, pandantif, kubbeGeo,
  sutunParcalari, gergi, parmaklik, sivriKemer,
} from '../engine/mimari.js';
import { patina } from '../engine/patina.js';

// ---- Ana ölçüler (metre, dünya koordinatı) ----
export const AV = {
  XC: -0.35,                 // avlunun orta ekseni
  WD: -31.4, WO: -30.2,      // batı dış duvar: dış yüz / iç yüz
  EO: 29.2, ED: 30.4,        // doğu dış duvar: iç yüz / dış yüz
  NO: 69.4, ND: 70.6,        // kuzey dış duvar: iç yüz / dış yüz
  ZG: 24.75,                 // son cemaat yeri arka duvarı (cami cephesi)
  ZS: 34.9, ZN: 59.3,        // revak sütun dizileri: güney (son cemaat) ve kuzey
  XW: -18.95, XE: 18.25,     // revak sütun dizileri: batı ve doğu
  YA: 1.1,                   // avlu zemini
  YR: 1.6,                   // revak zemini (bir basamak yüksek)
  YK: 5.9, RK: 11.6,         // yan/kuzey revak: kemer eteği, çatı
  YKS: 9.6, RS: 16.1,        // son cemaat yeri: kemer eteği, çatı
};
const { XC, WD, WO, EO, ED, NO, ND, ZG, ZS, ZN, XW, XE, YA, YR, YK, RK, YKS, RS } = AV;
const KUZEY_DESTEK = [XW, XC - 12.2, XC - 4.15, XC + 4.15, XC + 12.2, XE];
const YAN_DESTEK = [ZS, 43.0, 51.2, ZN];
const GUNEY_DESTEK = [XW, XC - 8.85, XC - 4.4, XC + 4.4, XC + 8.85, XE];
const SUTUN_YG = 0.5, AYAK_YG = 0.7;
export const KAPI = { x0: XC - 1.5, x1: XC + 1.5, yuk: 6.6 }; // kuzey avlu kapısı

const matris = (x, y, z, ry = 0) =>
  new THREE.Matrix4().makeTranslation(x, y, z).multiply(new THREE.Matrix4().makeRotationY(ry));

function metreUV(geo, olcek = 1) {
  const p = geo.attributes.position, n = geo.attributes.normal, uv = geo.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const nx = Math.abs(n.getX(i)), ny = Math.abs(n.getY(i));
    if (ny > 0.5) uv.setXY(i, p.getX(i) * olcek, p.getZ(i) * olcek);
    else if (nx > 0.5) uv.setXY(i, p.getZ(i) * olcek, p.getY(i) * olcek);
    else uv.setXY(i, p.getX(i) * olcek, p.getY(i) * olcek);
  }
  return geo;
}

// Bir destek dizisindeki kemer açıklıkları
function acikliklar(destekler, etek, ust, oran) {
  const ac = [];
  for (let i = 0; i < destekler.length - 1; i++) {
    const yg0 = i === 0 ? AYAK_YG : SUTUN_YG, yg1 = i === destekler.length - 2 ? AYAK_YG : SUTUN_YG;
    const a = destekler[i] + yg0, b = destekler[i + 1] - yg1, s = (b - a) / 2;
    ac.push({ a, b, s, orta: (a + b) / 2, h: Math.min(s * oran, ust - etek - 0.5) });
  }
  return ac;
}
// Enine kemer (bölmeleri ayıran) ölçüleri
function enineOlcu(L, etek, ust) {
  const s = (L - 0.9) / 2;
  return { s, h: Math.min(s * 1.05, ust - etek - 0.4) };
}

export function avluKur(ortam) {
  const { sahne } = ortam;
  const grup = new THREE.Group(); grup.name = 'avlu'; sahne.add(grup);
  const R = D.RENK;

  // ---------- Malzemeler (renkler fotoğraflardan ölçüldü) ----------
  const tas = D.avluDuvarTas();
  tas.renk.repeat.set(1 / 3.6, 1 / 3.6); tas.normal.repeat.set(1 / 3.6, 1 / 3.6);
  const mTas = patina(new THREE.MeshStandardMaterial({ map: tas.renk, normalMap: tas.normal, normalScale: new THREE.Vector2(0.7, 0.7), roughness: 0.92 }),
    { leke: 0.4, akinti: 0.5, nem: 0.45, zemin: YA });
  const mTasIc = patina(new THREE.MeshStandardMaterial({ map: tas.renk, normalMap: tas.normal, normalScale: new THREE.Vector2(0.7, 0.7), roughness: 0.92 }),
    { leke: 0.35, akinti: 0.15, nem: 0.4, zemin: YR });
  const mermerD = D.mermer({ tohum: 12, taban: R.mermer, damar: [150, 148, 146] }); mermerD.repeat.set(0.5, 0.5);
  const mMermer = patina(new THREE.MeshStandardMaterial({ map: mermerD, roughness: 0.45 }), { leke: 0.3, akinti: 0.35, nem: 0.3, zemin: YA });
  const mermerKucuk = D.mermer({ tohum: 14, taban: R.mermer, damar: [150, 148, 146] }); mermerKucuk.repeat.set(1.6, 1.6);
  const mMermerK = patina(new THREE.MeshStandardMaterial({ map: mermerKucuk, roughness: 0.4 }), { leke: 0.25, akinti: 0.2, nem: 0.2, zemin: YA });
  const granitD = D.granit(); granitD.repeat.set(2, 3);
  const mGranit = patina(new THREE.MeshStandardMaterial({ map: granitD, roughness: 0.32 }), { leke: 0.2, akinti: 0.15, nem: 0.35, zemin: YR });
  const almD = D.almasikInce();
  const mAlmasik = patina(new THREE.MeshStandardMaterial({ map: almD, roughness: 0.6 }), { leke: 0.3, akinti: 0.25, nem: 0, zemin: 0 });
  const mAlmasikIc = patina(new THREE.MeshStandardMaterial({ map: almD, roughness: 0.6, side: THREE.DoubleSide }), { leke: 0.25, akinti: 0.05, nem: 0, zemin: 0 });
  const kursunD = D.kursun(); kursunD.repeat.set(1, 1);
  const mKursun = patina(new THREE.MeshStandardMaterial({ map: kursunD, roughness: 0.85, metalness: 0.05, envMapIntensity: 0.5, color: new THREE.Color(R.kursun[0] / 140, R.kursun[1] / 140, R.kursun[2] / 140) }),
    { leke: 0.35, akinti: 0.3, nem: 0, zemin: 0, renk: [0.55, 0.56, 0.58] });
  const kursunDuz = D.kursun(); kursunDuz.repeat.set(0.4, 0.4);
  const mCati = patina(new THREE.MeshStandardMaterial({ map: kursunDuz, roughness: 0.75, metalness: 0.1, color: 0xc6cacd }), { leke: 0.4, akinti: 0, nem: 0, zemin: 0 });
  const mPandantif = patina(new THREE.MeshStandardMaterial({ map: D.pandantifDoku(), roughness: 0.9, side: THREE.DoubleSide }), { leke: 0.3, akinti: 0, nem: 0, zemin: 0 });
  const mKubbeAvlu = [D.kubbeAvlu(1), D.kubbeAvlu(2)].map((t) => patina(new THREE.MeshStandardMaterial({ map: t, roughness: 0.9, side: THREE.BackSide }), { leke: 0.25, akinti: 0, nem: 0, zemin: 0 }));
  const mKubbeSC = patina(new THREE.MeshStandardMaterial({ map: D.kubbeSonCemaat(), roughness: 0.7, metalness: 0.15, side: THREE.BackSide }), { leke: 0.2, akinti: 0, nem: 0, zemin: 0 });
  const mKubbeDilimli = patina(new THREE.MeshStandardMaterial({ map: D.kubbeSonCemaat({ dilimli: true }), roughness: 0.6, metalness: 0.2, side: THREE.BackSide }), { leke: 0.15, akinti: 0, nem: 0, zemin: 0 });
  const doseme = D.buyukDoseme();
  doseme.renk.repeat.set(1 / 6, 1 / 6); doseme.normal.repeat.set(1 / 6, 1 / 6);
  const mDoseme = patina(new THREE.MeshStandardMaterial({ map: doseme.renk, normalMap: doseme.normal, normalScale: new THREE.Vector2(0.5, 0.5), roughness: 0.75, envMapIntensity: 0.3, color: 0xe8dfd2 }),
    { leke: 0.5, akinti: 0, nem: 0, zemin: -9, renk: [0.55, 0.52, 0.48] });
  const mDemir = new THREE.MeshStandardMaterial({ color: 0x4a524d, roughness: 0.55, metalness: 0.5 });
  const mYildiz = patina(new THREE.MeshStandardMaterial({ map: D.yildizLunet(), roughness: 0.6 }), { leke: 0.3, akinti: 0.1, nem: 0, zemin: 0 });
  const mCini = new THREE.MeshStandardMaterial({ map: D.ciniLunet2(), roughness: 0.18 });
  const sebekeA = D.sebeke(); sebekeA.repeat.set(1, 1);
  const mSebeke = patina(new THREE.MeshStandardMaterial({ map: mermerD, color: 0xe6ddcc, alphaMap: sebekeA, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.7 }), { leke: 0.3, akinti: 0, nem: 0, zemin: 0 });
  const mCam = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.92, 0.88, 0.72), side: THREE.DoubleSide });
  const mKaranlik = new THREE.MeshStandardMaterial({ color: 0x1c1a18, roughness: 1 });
  const mAltin = new THREE.MeshStandardMaterial({ color: 0xc9a24a, roughness: 0.35, metalness: 0.9 });
  const mAhsap = new THREE.MeshStandardMaterial({ map: ahsapKapiDokusu(), roughness: 0.65 });
  const mYesil = new THREE.MeshStandardMaterial({ color: 0x1d3a30, roughness: 0.5 });
  const mPerde = new THREE.MeshStandardMaterial({ color: 0x3f8f95, roughness: 0.75, side: THREE.DoubleSide });
  const mad = D.mermerMadalyon(), kit = D.mermerKitabe();
  const mMadalyon = patina(new THREE.MeshStandardMaterial({ map: mad.renk, normalMap: mad.normal, normalScale: new THREE.Vector2(1.2, 1.2), roughness: 0.5 }), { leke: 0.3, akinti: 0.3, nem: 0, zemin: 0 });
  const mKitabe = patina(new THREE.MeshStandardMaterial({ map: kit.renk, normalMap: kit.normal, normalScale: new THREE.Vector2(1.2, 1.2), roughness: 0.5 }), { leke: 0.3, akinti: 0.3, nem: 0, zemin: 0 });
  const mFener = new THREE.MeshStandardMaterial({ color: 0xf4f0e2, emissive: 0xfff2d0, emissiveIntensity: 0.35, roughness: 0.3, transparent: true, opacity: 0.92 });

  const engeller = []; // { tip:'daire', x, z, r } | { tip:'kutu', x0, x1, z0, z1 }
  const ekle = (geo, mat, golge = true) => {
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = golge; m.receiveShadow = true; grup.add(m); return m;
  };
  const demirler = [];   // gergi demirleri ve fener askıları
  const halkalar = [];   // kemer yüzlerindeki almaşık taşlar
  const icler = [];      // kemer içleri (alt yüzler)

  // ---------- Zeminler ----------
  {
    const w = XE - XW, d = ZN - ZS;
    const g = new THREE.PlaneGeometry(w, d); g.rotateX(-Math.PI / 2);
    g.translate((XW + XE) / 2, YA, (ZS + ZN) / 2);
    const uv = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i), p.getZ(i));
    ekle(g, mDoseme, false);
    const s = new THREE.Shape();
    s.moveTo(WO, -ZG); s.lineTo(EO, -ZG); s.lineTo(EO, -NO); s.lineTo(WO, -NO); s.closePath();
    const h = new THREE.Path(); h.moveTo(XW, -ZS); h.lineTo(XE, -ZS); h.lineTo(XE, -ZN); h.lineTo(XW, -ZN); h.closePath();
    s.holes.push(h);
    const rg = new THREE.ShapeGeometry(s); rg.rotateX(-Math.PI / 2);
    const ruv = rg.attributes.uv, rp = rg.attributes.position;
    for (let i = 0; i < ruv.count; i++) ruv.setXY(i, rp.getX(i), rp.getZ(i));
    rg.translate(0, YR, 0);
    ekle(rg, mDoseme, false);
    const bas = [];
    const b1 = new THREE.BoxGeometry(w + 0.1, YR - YA, 0.45); b1.translate((XW + XE) / 2, (YA + YR) / 2, ZS + 0.2); bas.push(b1);
    const b2 = b1.clone(); b2.translate(0, 0, ZN - ZS - 0.4); bas.push(b2);
    const b3 = new THREE.BoxGeometry(0.45, YR - YA, d); b3.translate(XW + 0.2, (YA + YR) / 2, (ZS + ZN) / 2); bas.push(b3);
    const b4 = b3.clone(); b4.translate(XE - XW - 0.4, 0, 0); bas.push(b4);
    ekle(birlestir(bas.map((b) => metreUV(b))), mMermer);
  }

  // ---------- Dış duvarlar (gerçek pencere boşluklarıyla) ----------
  // Her bölmenin ortasında: altta dikdörtgen pencere (içi boş, demir parmaklıklı), üstünde lünet,
  // daha yukarıda sivri kemerli şebekeli pencere.
  const PEN = { w: 1.45, h: 2.4, alt: 0.85 };                 // alt pencere (revak zemininden)
  const UST = { w: 0.95, h: 1.7, alt: PEN.alt + PEN.h + 1.75 }; // üst pencere
  const pencereler = []; // { x, z, nx, nz, kapi, yuksek } (iç yüzdeki orta nokta ve içe bakan yön)
  const yanBolme = [(ZG + ZS) / 2, ...YAN_DESTEK.slice(0, -1).map((z, i) => (z + YAN_DESTEK[i + 1]) / 2), (ZN + NO) / 2];
  const kx = [WO, ...KUZEY_DESTEK, EO];
  const gx = [WO, ...GUNEY_DESTEK, EO];
  {
    const parca = [];
    // yan duvarlar: güney (son cemaat, yüksek) ve kuzey (alçak) bölümler
    const yanDuvar = (xDis, yon) => {
      // yon = +1: batı duvarı (iç yüz +x'e bakar), -1: doğu duvarı
      for (const [z0, z1, ust] of [[24.2, ZS + 0.6, RS + 0.3], [ZS + 0.6, ND, RK + 0.3]]) {
        const ac = [];
        yanBolme.forEach((zc, i) => {
          if (zc < z0 || zc > z1) return;
          const kapi = i === 1;
          pencereler.push({ x: yon > 0 ? WO : EO, z: zc, nx: yon, nz: 0, kapi, yuksek: ust > RS });
          if (kapi) return;
          const u = yon > 0 ? (z1 - zc) : (zc - z0);
          ac.push({ u, alt: YR + 0.4 + PEN.alt, gen: PEN.w, yuk: PEN.h, tip: 'dik', cam: false });
          ac.push({ u, alt: YR + 0.4 + UST.alt, gen: UST.w, yuk: UST.h, tip: 'sivri', sivrilik: 1.3, cam: false });
        });
        const { geo } = duvar({ uzunluk: z1 - z0, yukseklik: ust + 0.4, kalinlik: WO - WD, acikliklar: ac });
        if (yon > 0) geo.applyMatrix4(matris(xDis, -0.4, z1, Math.PI / 2));
        else geo.applyMatrix4(matris(xDis, -0.4, z0, -Math.PI / 2));
        parca.push(geo);
      }
    };
    yanDuvar(WD, 1);
    yanDuvar(ED, -1);
    // kuzey duvarı: ortada kapı, bölmelerde pencereler
    const L = ED - WD, ac = [{ u: XC - WD, alt: 0, gen: KAPI.x1 - KAPI.x0, yuk: (YA + 0.4) + KAPI.yuk, tip: 'sivri', sivrilik: 1.2, cam: false }];
    for (let i = 0; i < kx.length - 1; i++) {
      const x = (kx[i] + kx[i + 1]) / 2;
      if (Math.abs(x - XC) < 2) continue;
      pencereler.push({ x, z: NO, nx: 0, nz: -1, kapi: false });
      const u = x - WD;
      ac.push({ u, alt: YR + 0.4 + PEN.alt, gen: PEN.w, yuk: PEN.h, tip: 'dik', cam: false });
      ac.push({ u, alt: YR + 0.4 + UST.alt, gen: UST.w, yuk: UST.h, tip: 'sivri', sivrilik: 1.3, cam: false });
    }
    const { geo } = duvar({ uzunluk: L, yukseklik: RK + 0.3 + 0.4, kalinlik: ND - NO, acikliklar: ac });
    geo.applyMatrix4(matris(WD, -0.4, NO));
    parca.push(geo);
    const g = birlestir(parca);
    ekle(g, mTas);
    // saçak silmeleri (iki kademe)
    const kutu = (x0, x1, y0, y1, z0, z1) => { const b = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0); b.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); return metreUV(b); };
    const sacak = [];
    for (const [x0, x1, z0, z1, y] of [
      [WD - 0.25, WO, 24.2, ZS + 0.6, RS + 0.3], [WD - 0.25, WO, ZS + 0.6, ND + 0.25, RK + 0.3],
      [EO, ED + 0.25, 24.2, ZS + 0.6, RS + 0.3], [EO, ED + 0.25, ZS + 0.6, ND + 0.25, RK + 0.3],
      [WD - 0.25, ED + 0.25, NO, ND + 0.25, RK + 0.3]]) {
      sacak.push(kutu(x0, x1, y - 0.3, y - 0.12, z0, z1));
      const gx2 = x0 < -1 ? x0 - 0.12 : x0, gx3 = x1 > 1 ? x1 + 0.12 : x1;
      sacak.push(kutu(gx2, gx3, y - 0.12, y + 0.16, z0 - (z0 > 60 ? 0.12 : 0), z1 + (z1 > 60 ? 0.12 : 0)));
    }
    ekle(birlestir(sacak), mMermer);
    engeller.push({ tip: 'kutu', x0: -99, x1: WO, z0: 24, z1: 72 }, { tip: 'kutu', x0: EO, x1: 99, z0: 24, z1: 72 });
  }

  // ---------- Son cemaat yerinin arka duvarı (cami cephesi), taç kapı ve mihrabiyeler ----------
  const tacKapi = { gen: 4.2, yuk: 8.5 };
  {
    const L = EO - WO;
    const { geo } = duvar({ uzunluk: L, yukseklik: RS - YR + 0.2, kalinlik: ZG - 24.45, acikliklar: [
      { u: XC - WO, alt: 0, gen: tacKapi.gen, yuk: tacKapi.yuk, tip: 'sivri', sivrilik: 1.15, cam: false }] });
    geo.applyMatrix4(matris(WO, YR, 24.45));
    ekle(geo, mTasIc);
    tacKapiKur(grup, ekle, { mMermer, mAltin, mYesil, mSebeke, mKaranlik, mPerde }, tacKapi);
    for (let i = 0; i < gx.length - 1; i++) {
      const x = (gx[i] + gx[i + 1]) / 2;
      if (Math.abs(x - XC) < 1) continue;
      if (gx[i + 1] - gx[i] < 6) { mihrabiye(grup, ekle, x, { mMermer, mMermerK }); continue; }
      pencereler.push({ x, z: ZG, nx: 0, nz: 1, kapi: false, kor: true, cini: true });
    }
  }

  // ---------- Pencere ayrıntıları ----------
  {
    const KAL = 1.2; // dış duvar kalınlığı
    const sove = [], parm = [], lunetY = [], lunetC = [], cerceve = [], seb = [], kor = [], kapilar = [];
    const pGeo = parmaklik(PEN.w, PEN.h, { aralik: 0.2 });
    const lunetGeo = (lw, lh) => {
      const lg = new THREE.ShapeGeometry(new THREE.Shape(sivriPencere(lw, lh, true)), 12);
      const lp = lg.attributes.position, luv = lg.attributes.uv; for (let k = 0; k < luv.count; k++) luv.setXY(k, lp.getX(k) / lw + 0.5, lp.getY(k) / lh);
      return lg;
    };
    const ustGeo = () => {
      const sg = new THREE.ShapeGeometry(new THREE.Shape(sivriPencere(UST.w, UST.h)), 8);
      const sp = sg.attributes.position, suv = sg.attributes.uv; for (let k = 0; k < suv.count; k++) suv.setXY(k, sp.getX(k) / UST.w + 0.5, sp.getY(k) / UST.h);
      return sg;
    };
    for (const pe of pencereler) {
      const ry = Math.atan2(pe.nx, pe.nz);
      const yuzler = [{ m: matris(pe.x, 0, pe.z, ry), ici: true }];
      if (!pe.kor) yuzler.push({ m: matris(pe.x - pe.nx * KAL, 0, pe.z - pe.nz * KAL, ry + Math.PI), ici: false });
      const y0 = YR + PEN.alt, uy = YR + UST.alt;
      for (const { m, ici } of yuzler) {
        const kutu = (bw, bh, bd, bx, by) => { const bx2 = new THREE.BoxGeometry(bw, bh, bd); bx2.translate(bx, by, bd / 2); bx2.applyMatrix4(m); return bx2; };
        if (pe.kapi) {
          const kw = 2.2, kh = 3.9, ky = ici ? YR : 0.2;
          sove.push(kutu(kw + 0.7, 0.32, 0.16, 0, ky + kh + 0.16), kutu(0.35, kh, 0.16, -kw / 2 - 0.17, ky + kh / 2), kutu(0.35, kh, 0.16, kw / 2 + 0.17, ky + kh / 2));
          sove.push(kutu(kw + 1.1, 0.2, 0.08, 0, ky + kh + 0.42), kutu(0.2, kh + 0.3, 0.08, -kw / 2 - 0.45, ky + (kh + 0.3) / 2), kutu(0.2, kh + 0.3, 0.08, kw / 2 + 0.45, ky + (kh + 0.3) / 2));
          if (!ici) sove.push(kutu(kw + 1.4, 0.2, 0.9, 0, 0.1));
          const kp = new THREE.PlaneGeometry(kw, kh); kp.translate(0, ky + kh / 2, 0.03); kp.applyMatrix4(m); kapilar.push(kp);
          const lw = kw + 0.6, lh = lw * 0.55, ly = ky + kh + 0.55;
          const lg = lunetGeo(lw, lh); lg.translate(0, ly, 0.02); lg.applyMatrix4(m); lunetY.push(lg);
          const rk = kemerKusagi({ s: lw / 2, h: lh * 1.02, kalinlik: 0.28, derinlik: 0.07, ayak: 0 }); rk.translate(0, ly, 0); rk.applyMatrix4(m); cerceve.push(rk);
          continue;
        }
        // alt pencere: iki kademeli mermer söve, denizlik
        sove.push(kutu(PEN.w + 0.5, 0.25, 0.12, 0, y0 - 0.125), kutu(PEN.w + 0.5, 0.25, 0.12, 0, y0 + PEN.h + 0.125),
          kutu(0.25, PEN.h, 0.12, -PEN.w / 2 - 0.125, y0 + PEN.h / 2), kutu(0.25, PEN.h, 0.12, PEN.w / 2 + 0.125, y0 + PEN.h / 2));
        sove.push(kutu(PEN.w + 0.75, 0.12, 0.06, 0, y0 + PEN.h + 0.31), kutu(PEN.w + 0.9, 0.12, 0.22, 0, y0 - 0.31));
        if (pe.kor) {
          const kp = new THREE.PlaneGeometry(PEN.w, PEN.h); kp.translate(0, y0 + PEN.h / 2, 0.02); kp.applyMatrix4(m); kor.push(kp);
          const pg = pGeo.clone(); pg.translate(0, y0, 0.07); pg.applyMatrix4(m); parm.push(pg);
        } else if (ici) {
          const pg = pGeo.clone(); pg.translate(0, y0, -KAL / 2); pg.applyMatrix4(m); parm.push(pg);
        }
        // lünet (içte boyalı/çini; dışta taşla örülü) ve hafifletme kemeri
        const lw = PEN.w + 0.45, lh = lw * 0.58, ly = y0 + PEN.h + 0.37;
        if (ici) { const lg = lunetGeo(lw, lh); lg.translate(0, ly, 0.02); lg.applyMatrix4(m); (pe.cini ? lunetC : lunetY).push(lg); }
        const rk = kemerKusagi({ s: lw / 2, h: lh * 1.02, kalinlik: 0.28, derinlik: 0.07, ayak: 0 }); rk.translate(0, ly, 0); rk.applyMatrix4(m); cerceve.push(rk);
        // üst pencere: sivri kemerli, petek desenli şebeke
        const sg = ustGeo();
        if (pe.kor) { sg.translate(0, uy, 0.03); sg.applyMatrix4(m); seb.push(sg); const kk = ustGeo(); kk.translate(0, uy, 0.01); kk.applyMatrix4(m); kor.push(kk); }
        else if (ici) { sg.translate(0, uy, -KAL / 2); sg.applyMatrix4(m); seb.push(sg); }
        const nc = kemerKusagi({ s: UST.w / 2 + 0.02, h: UST.h * 0.42, kalinlik: 0.16, derinlik: 0.06, ayak: UST.h * 0.58 });
        nc.translate(0, uy + UST.h * 0.58, 0); nc.applyMatrix4(m); cerceve.push(nc);
        sove.push(kutu(UST.w + 0.36, 0.14, 0.14, 0, uy - 0.07));
      }
    }
    ekle(birlestir(sove.map((bx) => metreUV(bx))), mMermer, false);
    if (parm.length) ekle(birlestir(parm), mDemir, false);
    if (lunetY.length) ekle(birlestir(lunetY), mYildiz, false);
    if (lunetC.length) ekle(birlestir(lunetC), mCini, false);
    ekle(birlestir(cerceve), mMermer, false);
    if (seb.length) ekle(birlestir(seb), mSebeke, false);
    if (kor.length) ekle(birlestir(kor), mKaranlik, false);
    if (kapilar.length) ekle(birlestir(kapilar), mAhsap, false);
    void mCam;
  }

  // ---------- Sütunlar ve köşe ayakları ----------
  {
    const kucuk = sutunParcalari({ yukseklik: YK - YR, yaricap: 0.34 });
    const buyuk = sutunParcalari({ yukseklik: YKS - YR, yaricap: 0.44 });
    const noktaK = [];
    for (const x of KUZEY_DESTEK.slice(1, -1)) noktaK.push([x, ZN]);
    for (const z of YAN_DESTEK.slice(1, -1)) noktaK.push([XW, z], [XE, z]);
    const noktaB = GUNEY_DESTEK.slice(1, -1).map((x) => [x, ZS]);
    const m4 = new THREE.Matrix4();
    const yerlestir = (geo, mat, noktalar) => {
      const im = new THREE.InstancedMesh(geo, mat, noktalar.length);
      noktalar.forEach(([x, z], i) => im.setMatrixAt(i, m4.makeTranslation(x, YR, z)));
      im.castShadow = true; im.receiveShadow = true; grup.add(im);
    };
    for (const [olc, nok, r] of [[kucuk, noktaK, 0.5], [buyuk, noktaB, 0.62]]) {
      yerlestir(olc.govde, mGranit, nok);
      yerlestir(olc.kaide, mMermerK, nok);
      yerlestir(olc.baslik, mMermerK, nok);
      for (const [x, z] of nok) engeller.push({ tip: 'daire', x, z, r });
    }
    // köşe ayakları: kare gövde, mermer başlık kuşağı
    const ayak = [], bas = [];
    for (const [x, z, h] of [[XW, ZS, YKS], [XE, ZS, YKS], [XW, ZN, YK], [XE, ZN, YK]]) {
      const b = new THREE.BoxGeometry(1.4, h - YR, 1.4); b.translate(x, (YR + h) / 2, z); ayak.push(metreUV(b));
      const k = new THREE.BoxGeometry(1.6, 0.35, 1.6); k.translate(x, h - 0.17, z); bas.push(metreUV(k));
      const t = new THREE.BoxGeometry(1.6, 0.3, 1.6); t.translate(x, YR + 0.15, z); bas.push(metreUV(t));
      engeller.push({ tip: 'kutu', x0: x - 0.85, x1: x + 0.85, z0: z - 0.85, z1: z + 0.85 });
    }
    ekle(birlestir(ayak), mTas);
    ekle(birlestir(bas), mMermer);
  }

  // ---------- Kemer dizileri (ön cepheler) ----------
  function kemerDizisi({ destekler, sabit, yon, etek, ust, kalinlik, halka = 0.55, oran = 1.15 }) {
    const bas = destekler[0] - AYAK_YG, son = destekler[destekler.length - 1] + AYAK_YG;
    const L = son - bas;
    const ac = acikliklar(destekler, etek, ust, oran);
    const { geo } = duvar({ uzunluk: L, yukseklik: ust - etek, kalinlik, acikliklar: ac.map((a) => ({
      u: a.orta - bas, alt: 0, gen: 2 * a.s, yuk: a.h, tip: 'sivri', sivrilik: a.h / a.s, cam: false })) });
    if (yon === 'x') geo.applyMatrix4(matris(bas, etek, sabit - kalinlik / 2));
    else geo.applyMatrix4(matris(sabit - kalinlik / 2, etek, son, Math.PI / 2));
    ekle(geo, mTas);
    for (const a of ac) {
      const mY = yon === 'x' ? (t) => matris(a.orta, etek, sabit + t) : (t) => matris(sabit + t, etek, a.orta, Math.PI / 2);
      for (const taraf of [-1, 1]) {
        const g = kemerYuzUV(kemerKusagi({ s: a.s, h: a.h, kalinlik: halka, derinlik: 0.05, ayak: 0 }), a.s, halka);
        if (taraf < 0) g.translate(0, 0, -0.05);
        g.applyMatrix4(mY(taraf * kalinlik / 2)); halkalar.push(g);
      }
      const ic = kemerIci({ s: a.s, h: a.h, derinlik: kalinlik }); ic.applyMatrix4(mY(-kalinlik / 2)); icler.push(ic);
      // gergi demiri (kemer eteğinde, iki sütun arasında)
      const y = etek + 0.12, p0 = new THREE.Vector3(), p1 = new THREE.Vector3();
      if (yon === 'x') { p0.set(a.a - 0.3, y, sabit); p1.set(a.b + 0.3, y, sabit); } else { p0.set(sabit, y, a.a - 0.3); p1.set(sabit, y, a.b + 0.3); }
      demirler.push(gergi(p0, p1, 0.028));
    }
    return ac;
  }
  const acKuzey = kemerDizisi({ destekler: KUZEY_DESTEK, sabit: ZN, yon: 'x', etek: YK, ust: RK, kalinlik: 0.9 });
  const acBati = kemerDizisi({ destekler: YAN_DESTEK, sabit: XW, yon: 'z', etek: YK, ust: RK, kalinlik: 0.9 });
  kemerDizisi({ destekler: YAN_DESTEK, sabit: XE, yon: 'z', etek: YK, ust: RK, kalinlik: 0.9 });
  const acGuney = kemerDizisi({ destekler: GUNEY_DESTEK, sabit: ZS, yon: 'x', etek: YKS, ust: RS, kalinlik: 1.1, halka: 0.75, oran: 1.12 });

  // ---------- Enine kemerler ----------
  function enineKemer(x0, z0, x1, z1, etek, ust, kalinlik = 0.8) {
    const yatay = Math.abs(z1 - z0) < 0.01;
    const L = yatay ? Math.abs(x1 - x0) : Math.abs(z1 - z0);
    const { s, h } = enineOlcu(L, etek, ust);
    const { geo } = duvar({ uzunluk: L, yukseklik: ust - etek, kalinlik, acikliklar: [
      { u: L / 2, alt: 0, gen: 2 * s, yuk: h, tip: 'sivri', sivrilik: h / s, cam: false }] });
    if (yatay) geo.applyMatrix4(matris(Math.min(x0, x1), etek, z0 - kalinlik / 2));
    else geo.applyMatrix4(matris(x0 - kalinlik / 2, etek, Math.max(z0, z1), Math.PI / 2));
    ekle(geo, mTas);
    const orta = yatay ? (x0 + x1) / 2 : (z0 + z1) / 2;
    const mY = yatay ? (t) => matris(orta, etek, z0 + t) : (t) => matris(x0 + t, etek, orta, Math.PI / 2);
    for (const taraf of [-1, 1]) {
      const g = kemerYuzUV(kemerKusagi({ s, h, kalinlik: 0.5, derinlik: 0.05, ayak: 0 }), s, 0.5);
      if (taraf < 0) g.translate(0, 0, -0.05);
      g.applyMatrix4(mY(taraf * kalinlik / 2)); halkalar.push(g);
    }
    const ic = kemerIci({ s, h, derinlik: kalinlik }); ic.applyMatrix4(mY(-kalinlik / 2)); icler.push(ic);
    const y = etek + 0.12;
    demirler.push(yatay ? gergi(new THREE.Vector3(Math.min(x0, x1), y, z0), new THREE.Vector3(Math.max(x0, x1), y, z0))
      : gergi(new THREE.Vector3(x0, y, Math.min(z0, z1)), new THREE.Vector3(x0, y, Math.max(z0, z1))));
    // duvar tarafındaki taş konsol
    const k1 = new THREE.BoxGeometry(yatay ? 0.5 : kalinlik + 0.2, 0.9, yatay ? kalinlik + 0.2 : 0.5);
    if (yatay) { const xw = Math.abs(x0) > Math.abs(x1) ? x0 : x1; k1.translate(xw + Math.sign(-xw) * 0.25, etek - 0.45, z0); }
    else { const zw = Math.abs(z0 - 47) > Math.abs(z1 - 47) ? z0 : z1; k1.translate(x0, etek - 0.45, zw + Math.sign(47 - zw) * 0.25); }
    return [metreUV(k1)];
  }
  const konsollar = [];
  for (const x of KUZEY_DESTEK) konsollar.push(...enineKemer(x, ZN + 0.45, x, NO, YK, RK));
  for (const z of YAN_DESTEK.slice(1)) {
    konsollar.push(...enineKemer(WO, z, XW - 0.45, z, YK, RK));
    konsollar.push(...enineKemer(XE + 0.45, z, EO, z, YK, RK));
  }
  konsollar.push(...enineKemer(WO, ZS, XW - 0.6, ZS, YK, RS));
  konsollar.push(...enineKemer(XE + 0.6, ZS, EO, ZS, YK, RS));
  for (const x of GUNEY_DESTEK) konsollar.push(...enineKemer(x, ZG, x, ZS - 0.55, YKS, RS));
  ekle(birlestir(konsollar), mMermer);

  // ---------- Bölmeler: pandantif, kubbe (kalem işi), çatı, dış kubbe, fener ----------
  // Her bölmenin dört kenarındaki kemerin eteği (hs) ve yüksekliği (h)
  const enine = (L, etek, ust) => ({ hs: etek, h: enineOlcu(L, etek, ust).h });
  const onKemer = (ac, etek) => ({ hs: etek, h: ac.h });
  const bolmeler = [];
  for (let i = 0; i < kx.length - 1; i++) { // kuzey revak (köşeler dahil)
    const son = i === kx.length - 2;
    const zn = (i === 0 || son) ? enine(XW - 0.45 - WO, YK, RK) : onKemer(acKuzey[i - 1], YK);
    const yanE = enine(NO - ZN - 0.45, YK, RK);
    bolmeler.push({ x0: kx[i], x1: kx[i + 1], z0: ZN, z1: NO, r: RK, tur: 'avlu', kenar: { zn, zp: zn, xn: yanE, xp: yanE } });
  }
  for (let i = 0; i < YAN_DESTEK.length - 1; i++) { // yan revaklar
    const on = onKemer(acBati[i], YK), en = enine(XW - 0.45 - WO, YK, RK);
    bolmeler.push({ x0: WO, x1: XW, z0: YAN_DESTEK[i], z1: YAN_DESTEK[i + 1], r: RK, tur: 'avlu', kenar: { xn: on, xp: on, zn: en, zp: en } });
    bolmeler.push({ x0: XE, x1: EO, z0: YAN_DESTEK[i], z1: YAN_DESTEK[i + 1], r: RK, tur: 'avlu', kenar: { xn: on, xp: on, zn: en, zp: en } });
  }
  for (let i = 0; i < gx.length - 1; i++) { // son cemaat yeri
    const son = i === gx.length - 2, kose = i === 0 || son;
    const dar = gx[i + 1] - gx[i] < 6;
    const zp = kose ? enine(XW - 0.6 - WO, YK, RS) : onKemer(acGuney[i - 1], YKS);
    const zn = { hs: YKS, h: kose ? Math.min(enineOlcu(XW - 0.6 - WO, YKS, RS).h, RS - YKS - 0.5) : acGuney[i - 1].h };
    const yanE = enine(ZS - 0.55 - ZG, YKS, RS);
    bolmeler.push({ x0: gx[i], x1: gx[i + 1], z0: ZG, z1: ZS, r: RS, tur: dar ? 'tonoz' : 'sc', orta: Math.abs((gx[i] + gx[i + 1]) / 2 - XC) < 1, kenar: { zn, zp, xn: yanE, xp: yanE } });
  }
  const pand = [], catiG = [], dKubbe = [], kasnak = [], alem = [], tonozlar = [], fenerler = [], silme = [];
  bolmeler.forEach((b, i) => {
    const cx = (b.x0 + b.x1) / 2, cz = (b.z0 + b.z1) / 2, a = (b.x1 - b.x0) / 2, bb = (b.z1 - b.z0) / 2;
    const k = b.kenar;
    // çatı (yukarı bakar), kubbe deliği ile
    const rect = (r) => {
      const s = new THREE.Shape();
      s.moveTo(b.x0, -b.z0); s.lineTo(b.x1, -b.z0); s.lineTo(b.x1, -b.z1); s.lineTo(b.x0, -b.z1); s.closePath();
      if (r) { const h = new THREE.Path(); h.absarc(cx, -cz, r, 0, Math.PI * 2, true); s.holes.push(h); }
      return s;
    };
    if (b.tur === 'tonoz') {
      // dar bölme: sivri beşik tonoz (kemer ekseni z boyunca)
      const h = Math.min(a * 1.1, RS - YKS - 0.6), n = sivriKemer(a, h, 16);
      const P = [], U = [], I = [];
      n.forEach(([x, y], j) => {
        P.push(cx + x, YKS + y, b.z0, cx + x, YKS + y, b.z1);
        U.push(j / (n.length - 1), 0, j / (n.length - 1), (b.z1 - b.z0) / 4);
        if (j > 0) { const q = (j - 1) * 2; I.push(q, q + 2, q + 1, q + 1, q + 2, q + 3); }
      });
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
      g.setIndex(I); g.computeVertexNormals(); tonozlar.push(g);
      const c = new THREE.ShapeGeometry(rect(0)); c.rotateX(-Math.PI / 2); c.translate(0, b.r, 0); catiG.push(c);
      fenerler.push([cx, YKS + h - 0.1, cz, 'tek']);
      return;
    }
    const hr = Math.max(k.xn.hs + k.xn.h, k.xp.hs + k.xp.h, k.zn.hs + k.zn.h, k.zp.hs + k.zp.h) + 0.12;
    const sinir = b.tur === 'sc' ? 4.75 : 4.1;
    const rd = Math.min(Math.min(a, bb) - 0.12, sinir);
    const pg = pandantif({ a, b: bb, rd, hr, kenarlar: k });
    pg.translate(cx, 0, cz); pand.push(pg);
    const sl = new THREE.TorusGeometry(rd, 0.09, 6, 64); sl.rotateX(Math.PI / 2); sl.translate(cx, hr, cz); silme.push(sl);
    const ic = kubbeGeo(rd); ic.translate(cx, hr, cz);
    ekle(ic, b.tur === 'sc' ? (b.orta ? mKubbeDilimli : mKubbeSC) : mKubbeAvlu[i % 2]);
    // dış kasnak + kurşun kubbe + alem (fotogrametrik modelden ölçülen yüksekliklere göre)
    const kh = b.orta ? 1.4 : (b.tur === 'sc' ? 0.15 : 0.2);
    const sy = b.orta ? 1.0 : (b.tur === 'sc' ? 0.8 : 0.9);
    const rdo = rd + 0.45;
    const c = new THREE.ShapeGeometry(rect(rdo), 48); c.rotateX(-Math.PI / 2); c.translate(0, b.r, 0);
    catiG.push(c);
    const ka = new THREE.CylinderGeometry(rdo + 0.05, rdo + 0.1, kh + 0.05, b.orta ? 16 : 8, 1, true); ka.rotateY(Math.PI / 8); ka.translate(cx, b.r + kh / 2, cz);
    kasnak.push(metreUV(ka));
    const dk = new THREE.SphereGeometry(rdo, 40, 14, 0, Math.PI * 2, 0, Math.PI / 2); dk.scale(1, sy, 1); dk.translate(cx, b.r + kh, cz);
    dKubbe.push(dk);
    const tepe = b.r + kh + rdo * sy;
    const al = new THREE.LatheGeometry([[0, 0], [0.09, 0], [0.09, 0.15], [0.18, 0.3], [0.08, 0.45], [0.05, 0.9], [0.14, 1.0], [0, 1.2]].map(([x, y]) => new THREE.Vector2(x, y)), 10);
    al.translate(cx, tepe - 0.05, cz); alem.push(al);
    fenerler.push([cx, hr + rd - 0.2, cz, b.tur === 'sc' ? 'yildiz' : 'tek']);
  });
  ekle(birlestir(pand), mPandantif);
  ekle(birlestir(silme), mMermer, false);
  if (tonozlar.length) ekle(birlestir(tonozlar), patina(new THREE.MeshStandardMaterial({ map: D.nakisliSiva(), roughness: 0.9, side: THREE.DoubleSide }), { leke: 0.3 }));
  ekle(birlestir(catiG), mCati, true);
  ekle(birlestir(dKubbe), mKursun, true);
  ekle(birlestir(kasnak), mTas, true);
  ekle(birlestir(alem), mAltin, false);
  ekle(birlestir(halkalar), mAlmasik);
  ekle(birlestir(icler), mAlmasikIc);

  // ---------- Duvarlardaki kör kemerler (duvar tarafında da almaşık kemer izi) ----------
  {
    const kk = [];
    bolmeler.forEach((b) => {
      const cx = (b.x0 + b.x1) / 2, cz = (b.z0 + b.z1) / 2, a = (b.x1 - b.x0) / 2, bb = (b.z1 - b.z0) / 2;
      const koy = (s, kenar, m) => { const g = kemerYuzUV(kemerKusagi({ s: s - 0.35, h: kenar.h, kalinlik: 0.5, derinlik: 0.04, ayak: 0 }), s - 0.35, 0.5); g.applyMatrix4(m); kk.push(g); };
      if (b.z1 === NO) koy(a, b.kenar.zp, matris(cx, b.kenar.zp.hs, NO - 0.04));
      if (b.z0 === ZG) koy(a, b.kenar.zn, matris(cx, b.kenar.zn.hs, ZG));
      if (b.x0 === WO) koy(bb, b.kenar.xn, matris(WO, b.kenar.xn.hs, cz, Math.PI / 2));
      if (b.x1 === EO) koy(bb, b.kenar.xp, matris(EO - 0.04, b.kenar.xp.hs, cz, Math.PI / 2));
    });
    ekle(birlestir(kk), mAlmasik, false);
  }

  // ---------- Fenerler (son cemaat yerinde yıldız biçimli demir avizeler) ----------
  {
    const fen = [], kafa = [];
    const fenerGeo = (x, y, z) => {
      const g = new THREE.CylinderGeometry(0.11, 0.09, 0.34, 8); g.translate(x, y, z); fen.push(g);
      const c = new THREE.ConeGeometry(0.13, 0.14, 8); c.translate(x, y + 0.24, z); kafa.push(c);
      const t = new THREE.CylinderGeometry(0.1, 0.06, 0.06, 8); t.translate(x, y - 0.2, z); kafa.push(t);
    };
    for (const [x, ust, z, tip] of fenerler) {
      const y = tip === 'yildiz' ? YKS - 0.6 : YK - 0.2;
      demirler.push(gergi(new THREE.Vector3(x, y + 0.3, z), new THREE.Vector3(x, ust, z), 0.012));
      if (tip === 'yildiz') {
        const R2 = 1.05, nok = [];
        for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; nok.push(new THREE.Vector3(x + Math.cos(a) * R2, y, z + Math.sin(a) * R2)); }
        for (const [p, q] of [[0, 2], [2, 4], [4, 0], [1, 3], [3, 5], [5, 1]]) demirler.push(gergi(nok[p], nok[q], 0.015));
        for (const n of nok) { fenerGeo(n.x, n.y - 0.25, n.z); demirler.push(gergi(n, new THREE.Vector3(x, y + 0.3, z), 0.008)); }
      } else fenerGeo(x, y, z);
    }
    const fm = ekle(birlestir(fen), mFener, false); fm.userData.aoHaric = true;
    ekle(birlestir(kafa), mDemir, false);
  }
  ekle(birlestir(demirler), mDemir, false);

  // ---------- Son cemaat cephesi: mermer madalyonlar ve kitabeler (fotoğraflardaki yerlerinde) ----------
  {
    const zf = ZS + 0.551;
    const kucukler = acGuney.filter((a) => a.s < 2.5);
    const buyuk = acGuney.find((a) => Math.abs(a.orta - XC) < 0.5);
    const tepe = YKS + buyuk.h;
    const md = [];
    for (const a of kucukler) {
      const g = new THREE.CircleGeometry(1.45, 64); g.translate(a.orta, tepe - 1.23, zf + 0.04); md.push(g);
      const halka2 = new THREE.TorusGeometry(1.5, 0.1, 8, 64); halka2.translate(a.orta, tepe - 1.23, zf + 0.02); silme.push(halka2);
    }
    ekle(birlestir(md), mMadalyon, false);
    const kt = [];
    for (const dx of [-1.85, 1.85]) {
      const g = new THREE.PlaneGeometry(3.2, 0.64); g.translate(XC + dx, tepe + 0.89, zf + 0.04); kt.push(g);
      const c = new THREE.BoxGeometry(3.36, 0.8, 0.06); c.translate(XC + dx, tepe + 0.89, zf + 0.0); silme.push(metreUV(c));
    }
    ekle(birlestir(kt), mKitabe, false);
    // kemer köşeliklerindeki küçük damla süsler
    const dm = [];
    for (const a of acGuney.slice(0, -1)) {
      const d = new THREE.ConeGeometry(0.18, 0.5, 6); d.rotateX(Math.PI); d.translate(a.b + 0.5, YKS + 2.6, zf + 0.12); dm.push(d);
    }
    ekle(birlestir(dm), mMermer, false);
    ekle(birlestir(silme.slice(-kucukler.length - 2)), mMermer, false);
  }

  // ---------- Kuzey kapısı: dışa taşkın mermer taç kapı (sivri kemer çerçeve, mukarnas bant,
  //            kitabe, tepelik), kubbeli giriş, açık kanatlar ve basamaklar ----------
  {
    const gen = KAPI.x1 - KAPI.x0, W2 = 6.4, H2 = 12.2;
    const yuk = (YA + 0.4) + KAPI.yuk;
    const { geo } = duvar({ uzunluk: W2, yukseklik: H2 + 0.4, kalinlik: 0.75, acikliklar: [
      { u: W2 / 2, alt: 0, gen, yuk, tip: 'sivri', sivrilik: 1.2, cam: false }] });
    geo.applyMatrix4(matris(XC - W2 / 2, -0.4, ND));
    ekle(geo, mMermer);
    const zf = ND + 0.75;
    const parca = [];
    // büyük sivri kemer çerçeve (kapının çevresinde, cephede)
    const bk = kemerKusagi({ s: gen / 2 + 0.85, h: 2.6, kalinlik: 0.22, derinlik: 0.1, ayak: 6.0 }); bk.translate(XC, YA + 6.0 - 0.0, zf); parca.push(bk);
    const bk2 = kemerKusagi({ s: gen / 2 + 1.25, h: 3.0, kalinlik: 0.12, derinlik: 0.06, ayak: 6.3 }); bk2.translate(XC, YA + 6.3 - 0.3, zf); parca.push(bk2);
    // yan silmeler
    for (const dx of [-W2 / 2 + 0.15, W2 / 2 - 0.15]) { const b = new THREE.BoxGeometry(0.2, H2, 0.08); b.translate(XC + dx, H2 / 2, zf + 0.04); parca.push(b); }
    const ust = new THREE.BoxGeometry(W2, 0.3, 0.2); ust.translate(XC, H2 + 0.1, zf - 0.05); parca.push(ust);
    ekle(birlestir(parca.map((p) => (p.attributes.normal ? p : p))), mMermer, false);
    // kapı üstünde mukarnas bant (zikzak sarkıt sırası)
    const muk = mukarnas({ R: gen / 2, kat: 4, katYuk: 0.3 }); muk.scale(1, 1, 0.5); muk.translate(XC, yuk - 0.05, zf - 0.02);
    const mm = new THREE.Mesh(muk, new THREE.MeshStandardMaterial({ map: mermerD, roughness: 0.45, side: THREE.DoubleSide })); mm.receiveShadow = true; grup.add(mm);
    // kitabe (yeşil zemin, altın yazı izlenimi)
    const kz = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 0.85), new THREE.MeshStandardMaterial({ map: altinKitabe(), roughness: 0.4, metalness: 0.3 }));
    kz.position.set(XC, yuk + 0.75, zf + 0.02); grup.add(kz);
    const kc = new THREE.BoxGeometry(3.15, 1.0, 0.04); kc.translate(XC, yuk + 0.75, zf - 0.005); ekle(kc, mAltin, false);
    // tepelik (palmet dizisi)
    const tep = [];
    for (let i = 0; i < 11; i++) {
      const p = new THREE.ConeGeometry(0.17, 0.55, 4); p.rotateY(Math.PI / 4); p.translate(XC - W2 / 2 + 0.3 + i * (W2 - 0.6) / 10, H2 + 0.5, zf - 0.1); tep.push(p);
    }
    ekle(birlestir(tep), mMermer, false);
    // kubbeli giriş (kapının üstünde küçük kurşun kubbe)
    const gk = new THREE.SphereGeometry(2.6, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2); gk.scale(1, 0.75, 1); gk.translate(XC, RK + 0.6, ND - 1.2);
    ekle(gk, mKursun);
    const gka = new THREE.CylinderGeometry(2.65, 2.7, 0.9, 8); gka.rotateY(Math.PI / 8); gka.translate(XC, RK + 0.15, ND - 1.2); ekle(metreUV(gka), mTas);
    const gal = new THREE.LatheGeometry([[0, 0], [0.08, 0], [0.08, 0.15], [0.16, 0.3], [0.07, 0.45], [0.05, 0.8], [0.12, 0.9], [0, 1.1]].map(([x, y]) => new THREE.Vector2(x, y)), 10);
    gal.translate(XC, RK + 0.6 + 1.95, ND - 1.2); ekle(gal, mAltin, false);
    // basamaklar
    const bas = [];
    // her basamak yere kadar dolu (yandan bakınca altı boş görünmesin)
    for (let i = 0; i < 3; i++) {
      const ust = YA - i * (YA / 3), alt = -0.1;
      const b = new THREE.BoxGeometry(W2 - i * 0.4, ust - alt, 0.75); b.translate(XC, (ust + alt) / 2, ND + 0.75 + 0.375 + i * 0.75);
      bas.push(metreUV(b));
    }
    const esik = new THREE.BoxGeometry(gen + 0.2, 0.3, ND - NO + 0.75); esik.translate(XC, YA - 0.15, (NO + ND + 0.75) / 2);
    bas.push(metreUV(esik));
    ekle(birlestir(bas), mMermer);
    const kanatGeo = new THREE.BoxGeometry(gen / 2 - 0.05, KAPI.yuk - 1.3, 0.1);
    for (const yon of [-1, 1]) {
      const kk = new THREE.Mesh(kanatGeo, mAhsap);
      kk.position.set(-yon * (gen / 4 - 0.025), (KAPI.yuk - 1.3) / 2, 0);
      const mentese = new THREE.Group();
      mentese.position.set(XC + yon * (gen / 2 - 0.06), YA, NO + 0.15);
      mentese.rotation.y = -yon * (95 * Math.PI / 180);
      kk.castShadow = true; mentese.add(kk); grup.add(mentese);
    }
  }

  // ---------- Yürüme kuralları ----------
  const avluIci = (x, z) => x > WD - 0.3 && x < ED + 0.3 && z > 24.3 && z < ND + 0.05;
  const engelde = (x, z) => engeller.some((e) => (e.tip === 'daire' ? (x - e.x) ** 2 + (z - e.z) ** 2 < e.r * e.r
    : x > e.x0 && x < e.x1 && z > e.z0 && z < e.z1));
  const kapidan = (x) => x > KAPI.x0 + 0.15 && x < KAPI.x1 - 0.15;
  function yurume(x, z) {
    if (z >= ND - 0.05 && z < ND + 3.0 && Math.abs(x - XC) < 3.3) {
      if (z < ND + 0.8 && !kapidan(x)) return null;
      return THREE.MathUtils.clamp(YA * (1 - (z - ND - 0.65) / 2.25), 0, YA);
    }
    if (!avluIci(x, z)) return undefined;
    if (z >= NO) return kapidan(x) ? YA : null;
    if (z < ZG + 0.05) return null;
    if (engelde(x, z)) return null;
    if (x > XW && x < XE && z > ZS && z < ZN) return YA;
    return YR;
  }
  return { grup, yurume, engeller, KAPI, ZG, YR };
}

// Sivri kemerli pencere / lünet konturu (taban y=0). lunet: true ise yalnızca kemer kısmı (yarım daireye yakın)
function sivriPencere(w, h, lunet = false) {
  const s = w / 2, ku = lunet ? h : h * 0.42, govde = h - ku;
  const n = [new THREE.Vector2(-s, 0), new THREE.Vector2(s, 0)];
  for (const [x, y] of sivriKemer(s, ku, 10)) n.push(new THREE.Vector2(x, govde + y));
  return n;
}

// ---------- Son cemaat yerindeki büyük mermer taç kapı (r25 fotoğrafına göre) ----------
function tacKapiKur(grup, ekle, { mMermer, mAltin, mYesil, mSebeke, mKaranlik, mPerde }, nis) {
  const xc = XC, zf = ZG, Wt = 7.6, Ht = 12.6, y0 = YR, cik = 0.35;
  const { geo } = duvar({ uzunluk: Wt, yukseklik: Ht, kalinlik: cik, acikliklar: [
    { u: Wt / 2, alt: 0, gen: nis.gen, yuk: nis.yuk, tip: 'sivri', sivrilik: 1.15, cam: false }] });
  geo.applyMatrix4(matris(xc - Wt / 2, y0, zf));
  ekle(geo, mMermer);
  // kademeli çerçeve silmeleri (dört kat)
  const bant = [];
  for (const [inset, d, k] of [[0.1, 0.1, 0.16], [0.35, 0.07, 0.12], [0.6, 0.05, 0.1], [0.85, 0.03, 0.08]]) {
    const w = Wt - 2 * inset, h = Ht - inset;
    for (const [bw, bh, bx, by] of [[w, k, 0, h], [k, h, -w / 2, h / 2], [k, h, w / 2, h / 2]]) {
      const b = new THREE.BoxGeometry(bw, bh, d); b.translate(xc + bx, y0 + by, zf + cik + d / 2); bant.push(b);
    }
  }
  ekle(birlestir(bant), mMermer);
  const derin = zf + cik - 22.95;
  const yan = [];
  for (const yon of [-1, 1]) {
    const b = new THREE.BoxGeometry(0.35, nis.yuk - 2.3, derin); b.translate(xc + yon * (nis.gen / 2 + 0.17), y0 + (nis.yuk - 2.3) / 2, 22.95 + derin / 2); yan.push(b);
  }
  ekle(birlestir(yan), mMermer);
  // mukarnaslı kavsara
  const s = nis.gen / 2;
  const muk = mukarnas({ R: s, kat: 10, katYuk: 0.3 });
  muk.scale(1, 1, derin / s * 0.98);
  muk.translate(xc, y0 + nis.yuk - 0.25, zf + cik - 0.02);
  const mm = new THREE.Mesh(muk, new THREE.MeshStandardMaterial({ map: mMermer.map, roughness: 0.45, side: THREE.DoubleSide }));
  mm.receiveShadow = true; mm.castShadow = true; grup.add(mm);
  // eşik ve basamak
  const esik = new THREE.BoxGeometry(nis.gen + 0.6, 0.6, derin + 0.2); esik.translate(xc, 1.9 - 0.3, 22.95 + (derin + 0.2) / 2);
  const basamak = new THREE.BoxGeometry(nis.gen + 0.6, 0.35, 0.5); basamak.translate(xc, 1.6 + 0.3 - 0.17 - 0.12, zf + cik + 0.25);
  ekle(birlestir([esik, basamak]), mMermer);
  // iki yanda vazo başlıklı ince sütunçeler ve küçük nişler
  const parca = [];
  for (const yon of [-1, 1]) {
    const x = xc + yon * (nis.gen / 2 + 0.22);
    const sc = new THREE.CylinderGeometry(0.08, 0.08, nis.yuk - 2.9, 12); sc.translate(x, y0 + 0.4 + (nis.yuk - 2.9) / 2, zf + cik + 0.09); parca.push(sc);
    for (const yy of [y0 + 0.4, y0 + nis.yuk - 2.5]) {
      const v = new THREE.LatheGeometry([[0, 0], [0.16, 0], [0.18, 0.08], [0.12, 0.2], [0.2, 0.34], [0.14, 0.44], [0, 0.46]].map(([a, b]) => new THREE.Vector2(a, b)), 14);
      v.translate(x, yy - 0.2, zf + cik + 0.09); parca.push(v);
    }
    const nx = xc + yon * (nis.gen / 2 + 1.25);
    const c = kemerKusagi({ s: 0.45, h: 0.6, kalinlik: 0.12, derinlik: 0.06, ayak: 2.2 }); c.translate(nx, y0 + 0.9 + 2.2, zf + cik); parca.push(c);
    const mk = mukarnas({ R: 0.45, kat: 3, katYuk: 0.2 }); mk.scale(1, 1, 0.4); mk.translate(nx, y0 + 0.9 + 2.2 + 0.6, zf + cik); parca.push(mk);
  }
  const pm = new THREE.Mesh(birlestir(parca), new THREE.MeshStandardMaterial({ map: mMermer.map, roughness: 0.45, side: THREE.DoubleSide }));
  pm.castShadow = true; pm.receiveShadow = true; grup.add(pm);
  // kavsaranın üstünde üç şebekeli pencere
  const pen = [], kar = [];
  for (const dx of [-1.1, 0, 1.1]) {
    const sh = new THREE.Shape(sivriPencere(0.7, 1.15));
    const p = new THREE.ShapeGeometry(sh, 6); const pp = p.attributes.position, uv = p.attributes.uv;
    for (let k = 0; k < uv.count; k++) uv.setXY(k, pp.getX(k) / 0.7 + 0.5, pp.getY(k) / 1.15);
    p.translate(xc + dx, y0 + nis.yuk + 1.0, zf + cik + 0.012); pen.push(p);
    const kk = p.clone(); kk.translate(0, 0, -0.01); kar.push(kk);
  }
  ekle(birlestir(kar), mKaranlik, false);
  ekle(birlestir(pen), mSebeke, false);
  // kapı üstü kitabe
  const k = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 0.7), new THREE.MeshStandardMaterial({ map: altinKitabe(), roughness: 0.4, metalness: 0.3 }));
  k.position.set(xc, y0 + nis.yuk + 0.3, zf + cik + 0.03); grup.add(k);
  const kc = new THREE.BoxGeometry(3.52, 0.82, 0.03); kc.translate(xc, y0 + nis.yuk + 0.3, zf + cik + 0.01);
  ekle(kc, mAltin, false);
  // kapıdaki firuze perde (yukarı toplanmış) — fotoğraflardaki gibi
  const perde = new THREE.PlaneGeometry(3.3, 1.6, 12, 1);
  const pp = perde.attributes.position; for (let i = 0; i < pp.count; i++) pp.setZ(i, Math.sin(pp.getX(i) * 6) * 0.04);
  perde.translate(xc, 1.9 + 4.3 - 0.8, 23.2);
  ekle(perde, mPerde, false);
  const rulo = new THREE.CylinderGeometry(0.14, 0.14, 3.3, 12); rulo.rotateZ(Math.PI / 2); rulo.translate(xc, 1.9 + 4.3 - 1.65, 23.25);
  ekle(rulo, mPerde, false);
  void mYesil;
}

// Son cemaat yerinin dar bölmelerindeki mihrabiye (mukarnaslı küçük namaz nişi)
function mihrabiye(grup, ekle, x, { mMermer, mMermerK }) {
  const zf = ZG, parca = [];
  const W = 2.0, H = 4.6;
  const cer = new THREE.BoxGeometry(W + 0.5, H + 0.5, 0.1); cer.translate(x, YR + (H + 0.5) / 2, zf + 0.05);
  const nis = kemerKusagi({ s: 0.75, h: 0.95, kalinlik: 0.18, derinlik: 0.08, ayak: 3.0 }); nis.translate(x, YR + 3.0, zf + 0.1);
  parca.push(nis);
  ekle(metreUV(cer), mMermerK, false);
  const muk = mukarnas({ R: 0.72, kat: 5, katYuk: 0.24 }); muk.scale(1, 1, 0.55); muk.translate(x, YR + 3.0 + 1.2, zf + 0.1);
  parca.push(muk);
  const mm = new THREE.Mesh(birlestir(parca), new THREE.MeshStandardMaterial({ map: mMermer.map, roughness: 0.4, side: THREE.DoubleSide }));
  mm.receiveShadow = true; grup.add(mm);
}

function ahsapKapiDokusu() {
  const c = D.tuval(256, 512), g = c.getContext('2d');
  g.fillStyle = '#4e3220'; g.fillRect(0, 0, 256, 512);
  for (let i = 0; i < 80; i++) { g.fillStyle = `rgba(25,14,6,${0.05 + Math.random() * 0.1})`; g.fillRect(Math.random() * 256, 0, 2, 512); }
  // geometrik kündekari panolar
  g.strokeStyle = '#2e1c0e'; g.lineWidth = 6;
  for (const [x, y, w, h] of [[16, 16, 224, 150], [16, 182, 224, 196], [16, 394, 224, 102]]) {
    g.strokeRect(x, y, w, h);
    g.save(); g.translate(x + w / 2, y + h / 2);
    g.strokeStyle = '#7a5434'; g.lineWidth = 3;
    for (let k = 0; k < 2; k++) { g.rotate(Math.PI / 4); g.strokeRect(-h * 0.3, -h * 0.3, h * 0.6, h * 0.6); }
    g.restore(); g.strokeStyle = '#2e1c0e'; g.lineWidth = 6;
  }
  g.fillStyle = '#9c7a3e'; for (const y of [170, 380]) { g.beginPath(); g.arc(128, y, 9, 0, Math.PI * 2); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

// Koyu yeşil zemin üzerinde altın yaldızlı kitabe izlenimi (yazı değil, soyut bezeme)
function altinKitabe() {
  const W = 1024, H = 256, c = D.tuval(W, H), g = c.getContext('2d'), r = D.rastgele(23);
  g.fillStyle = '#1f2a22'; g.fillRect(0, 0, W, H);
  g.strokeStyle = '#d2ad55'; g.lineWidth = 6; g.strokeRect(10, 10, W - 20, H - 20);
  for (let i = 0; i < 4; i++) { g.strokeStyle = '#d2ad55'; g.lineWidth = 3; g.beginPath(); g.ellipse(128 + i * 256, H / 2, 112, 92, 0, 0, Math.PI * 2); g.stroke(); }
  g.strokeStyle = '#e3c06a'; g.lineCap = 'round';
  for (let i = 0; i < 44; i++) {
    const x = 40 + i * 22 + (r() - 0.5) * 8;
    g.lineWidth = 5; g.beginPath(); g.moveTo(x, 60 + r() * 40); g.lineTo(x + (r() - 0.5) * 8, 190); g.stroke();
    if (i % 4 === 0) { g.lineWidth = 4; g.beginPath(); g.moveTo(x - 10, 180); g.bezierCurveTo(x + 10, 210, x + 40, 200, x + 50, 170); g.stroke(); }
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

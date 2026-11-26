// SELİMİYE CAMİİ — İÇ MEKÂN (tamamı kodla kurulur)
// Ölçüler, indirilen dış modelin içindeki boşluğa sığacak şekilde seçildi (metre).
// Not: Bu bir temsilî canlandırmadır; gerçek ölçüler ve süslemeler farklıdır.
import * as THREE from 'three';
import * as D from '../engine/dokular.js';
import { patina } from '../engine/patina.js';
import {
  duvar, birlestir, sutunGeo, kemerKusagi, mukarnas, kemerIci, kemerYuzUV, kubbeGeo, gergi,
  korkulukMalzemesi, isikHuzmesi, huzmeMalzemesi,
} from '../engine/mimari.js';

// Ana ölçüler
export const IC = {
  FY: 1.9,                 // iç zemin yüksekliği
  X0: -20.8, X1: 20.8,     // harim (ibadet alanı) doğu-batı iç yüzleri
  Z0: -18.3, Z1: 18.9,     // kıble duvarı ve giriş duvarı iç yüzleri
  T: 0.6,                  // duvar kalınlığı
  TAVAN: 20.8,             // yan bölümlerin tavan yüksekliği
  RP: 18.6,                // fil ayaklarının merkeze uzaklığı
  OT: 24.5,                // sekizgen kuşağın üstü
  RD: 15.65,               // kubbe yarıçapı (çap 31,30 m — TDV İslâm Ansiklopedisi)
  KY: 28.5,                // kubbe eteği: tepe = 28,5 + 15,65 = 44,15 → zeminden 42,25 m (TDV)
  KAPI: { xc: -0.15, gen: 3.5, yuk: 4.3, z1: 22.95 },
  MIHRAP: { x0: -4.5, x1: 4.5, z0: -26 },
};

const RAD = Math.PI / 180;

function metreUV(geo) {
  // Kutu gibi geometrilerde dokuyu metre ölçeğinde yerleştir
  const p = geo.attributes.position, n = geo.attributes.normal, uv = geo.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const nx = Math.abs(n.getX(i)), ny = Math.abs(n.getY(i));
    if (ny > 0.5) uv.setXY(i, p.getX(i), p.getZ(i));
    else if (nx > 0.5) uv.setXY(i, p.getZ(i), p.getY(i));
    else uv.setXY(i, p.getX(i), p.getY(i));
  }
  return geo;
}

const matris = (x, y, z, ry = 0) =>
  new THREE.Matrix4().makeTranslation(x, y, z).multiply(new THREE.Matrix4().makeRotationY(ry));

export function icMekaniKur(ortam) {
  const { sahne, icOrtam, gunesYonu } = ortam;
  const { FY, X0, X1, Z0, Z1, T, TAVAN, RP, OT, RD, KY, KAPI } = IC;
  const grup = new THREE.Group();
  grup.name = 'icMekan';
  sahne.add(grup);

  // ---------- Malzemeler ----------
  const ic = (m) => { m.envMap = icOrtam; m.envMapIntensity = m.envMapIntensity ?? 0.8; m.shadowSide = THREE.DoubleSide; return m; };
  const mDuvar = ic(patina(new THREE.MeshStandardMaterial({ map: D.icDuvarTas(), roughness: 0.88 }), { leke: 0.38, akinti: 0.12, nem: 0.3, zemin: 1.9, renk: [0.55, 0.47, 0.38] }));
  const R = D.RENK;
  const almD = D.almasikInce({ kirmizi: R.icKemerKirmizi, beyaz: R.icKemerBeyaz, tohum: 83 });
  const mAlmasik = ic(new THREE.MeshStandardMaterial({ map: D.icDuvarTas(), roughness: 0.88 }));
  const mAlmasikHalka = ic(patina(new THREE.MeshStandardMaterial({ map: almD, roughness: 0.7 }), { leke: 0.2, akinti: 0, nem: 0, zemin: 0 }));
  const mAlmasikIc = ic(patina(new THREE.MeshStandardMaterial({ map: almD, roughness: 0.7, side: THREE.DoubleSide }), { leke: 0.2, akinti: 0, nem: 0, zemin: 0 }));
  const mDemir = ic(new THREE.MeshStandardMaterial({ color: 0x3c423f, roughness: 0.55, metalness: 0.6 }));
  const icler = [], demirler = [];
  const kalem = D.kalemIsi(); kalem.repeat.set(1 / 1.2, 1 / 1.2);
  const mKalem = ic(new THREE.MeshStandardMaterial({ map: kalem, roughness: 0.8 }));
  const sivaDoku = D.mermer({ tohum: 4, taban: [222, 206, 172], damar: [200, 184, 150] }); sivaDoku.repeat.set(0.25, 0.25);
  const mSiva = ic(new THREE.MeshStandardMaterial({ map: sivaDoku, roughness: 0.9 }));
  const mermerDoku = D.mermer({ tohum: 9 }); mermerDoku.repeat.set(0.5, 0.5);
  const mMermer = ic(new THREE.MeshStandardMaterial({ map: mermerDoku, roughness: 0.35, envMapIntensity: 1.0 }));
  const mermerDoku2 = D.mermer({ tohum: 9 }); mermerDoku2.repeat.set(2, 2);
  const mMermerKucuk = ic(new THREE.MeshStandardMaterial({ map: mermerDoku2, roughness: 0.32, envMapIntensity: 1.0 }));
  const haliDoku = D.hali2(); haliDoku.repeat.set((X1 - X0) / 6, (Z1 - Z0) / 5);
  const mHali = ic(new THREE.MeshStandardMaterial({ map: haliDoku, roughness: 1.0, envMapIntensity: 0.5 }));
  const tavanDoku = D.tavanBezemesi(); tavanDoku.repeat.set(0.25, 0.25);
  const mTavan = ic(new THREE.MeshStandardMaterial({ map: tavanDoku, roughness: 0.9 }));
  const mKubbe = ic(patina(new THREE.MeshStandardMaterial({ map: D.kubbeAna(), roughness: 0.92, side: THREE.BackSide }), { leke: 0.15, akinti: 0, nem: 0, zemin: 0 }));
  const yk = D.yarimKubbe();
  const mYarimKubbe = ic(new THREE.MeshStandardMaterial({ map: yk.renk, emissive: 0xfff6e6, emissiveMap: yk.isik, emissiveIntensity: 1.1, roughness: 0.9, side: THREE.BackSide }));
  const mAyak = ic(patina(new THREE.MeshStandardMaterial({ map: D.ayakTas(), roughness: 0.88 }), { leke: 0.38, akinti: 0.12, nem: 0.35, zemin: 1.9, renk: [0.55, 0.47, 0.38] }));
  mAyak.map.repeat.set(3, 1);
  const kemerliK = D.kemerliKorkuluk();
  const mTasKorkuluk = (tekrar) => { const a = kemerliK.clone(); a.repeat.set(tekrar, 1); a.needsUpdate = true; return ic(new THREE.MeshStandardMaterial({ map: sivaDoku, color: 0xe8dcc0, alphaMap: a, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.85 })); };
  const cini = D.iznikCini();
  const mCini = ic(new THREE.MeshStandardMaterial({ map: cini, roughness: 0.22, envMapIntensity: 1.2 }));
  const mAcikCam = new THREE.MeshBasicMaterial({ map: pencereDokusu(), color: new THREE.Color(1.35, 1.42, 1.5), side: THREE.DoubleSide });
  const mRenkliCam = new THREE.MeshBasicMaterial({ map: D.renkliCam(3), color: new THREE.Color(1.5, 1.5, 1.5), side: THREE.DoubleSide });
  const mBoyaliAhsap = ic(new THREE.MeshStandardMaterial({ map: D.boyaliAhsap(), roughness: 0.7 }));
  const mPirinc = ic(new THREE.MeshStandardMaterial({ color: 0xb8893e, roughness: 0.3, metalness: 1.0, envMapIntensity: 1.2 }));
  const mKapi = ic(new THREE.MeshStandardMaterial({ map: D.ahsapKapi(), roughness: 0.6 }));
  const mAhsapKenar = ic(new THREE.MeshStandardMaterial({ color: 0x24524c, roughness: 0.6 }));
  const kafes = D.kafes();
  const mKorkuluk = ic(korkulukMalzemesi(kafes, 0xeae4d6, [1.5, 0.5]));
  const mMadalyon = ic(new THREE.MeshStandardMaterial({ map: hatMadalyon(), roughness: 0.4, metalness: 0.1 }));
  const mYesilPano = ic(new THREE.MeshStandardMaterial({ color: 0x17463a, roughness: 0.5 }));
  const mAltin = ic(new THREE.MeshStandardMaterial({ color: 0xc9a24a, roughness: 0.35, metalness: 0.9 }));

  const camAcik = [], camRenkli = [], pencereler = [];
  const engeller = []; // { tip: 'daire', x, z, r } | { tip: 'kutu', x, z, hx, hz, a }

  // Duvarı kur, dünyaya yerleştir, pencereleri kaydet
  function duvarKoy(tanim, m, icNormal) {
    const { geo, camlar } = duvar(tanim);
    geo.applyMatrix4(m);
    // ExtrudeGeometry grupları: 0 = ön/arka yüzler, 1 = yan yüzler (pencere içleri)
    const mesh = new THREE.Mesh(geo, [mDuvar, mSiva]);
    mesh.castShadow = true; mesh.receiveShadow = true;
    grup.add(mesh);
    for (const c of camlar) {
      c.geo.applyMatrix4(m);
      (c.tur === 'renkli' ? camRenkli : camAcik).push(c.geo);
      const a = c.a, z = tanim.kalinlik * 0.5;
      const koseler = [[a.u - a.gen / 2, a.alt], [a.u + a.gen / 2, a.alt], [a.u + a.gen / 2, a.alt + a.yuk * 0.82], [a.u - a.gen / 2, a.alt + a.yuk * 0.82]]
        .map(([x, y]) => new THREE.Vector3(x, y, z).applyMatrix4(m));
      pencereler.push({ koseler, normal: icNormal, yukseklik: koseler[0].y });
    }
  }

  const pencere = (u, alt, gen, yuk, tip = 'sivri', camTuru = 'acik') => ({ u, alt, gen, yuk, tip, camTuru });
  const R1 = (u) => pencere(u, 1.0, 1.4, 2.3, 'dik');
  const R2 = (u) => pencere(u, 7.6, 1.5, 3.2);
  const R3 = (u) => pencere(u, 12.8, 1.3, 2.6, 'sivri', 'renkli');
  const R4 = (u) => pencere(u, 16.4, 1.0, 1.6, 'yuvarlak', 'renkli');
  const H = TAVAN - FY;

  // ---------- Ana duvarlar ----------
  // Batı duvarı (x = X0), u = z - Z0
  {
    const L = Z1 - Z0, a = [];
    for (const u of [3.2, 8.4, 13.6, 18.75, 23.9, 29.1, 34.3]) {
      if (u > 6.5) a.push(R1(u));
      a.push(R2(u), R3(u));
    }
    for (const u of [8.4, 18.75, 29.1]) a.push(R4(u));
    duvarKoy({ uzunluk: L, yukseklik: H, kalinlik: T, acikliklar: a }, matris(X0, FY, Z0, -Math.PI / 2), new THREE.Vector3(1, 0, 0));
  }
  // Doğu duvarı (x = X1), u = Z1 - z
  {
    const L = Z1 - Z0, a = [];
    for (const u of [3.2, 8.4, 13.6, 18.75, 23.9, 29.1, 34.3]) a.push(R1(u), R2(u), R3(u));
    for (const u of [8.4, 18.75, 29.1]) a.push(R4(u));
    duvarKoy({ uzunluk: L, yukseklik: H, kalinlik: T, acikliklar: a }, matris(X1, FY, Z1, Math.PI / 2), new THREE.Vector3(-1, 0, 0));
  }
  // Kıble duvarı (z = Z0), u = x - X0; ortada mihrap bölümü açıklığı
  {
    const a = [{ u: 20.8, alt: 0, gen: 9, yuk: 11.6, tip: 'yuvarlak', cam: false }];
    for (const x of [-11, 11, 14.6, 18.2]) a.push(R1(x + 20.8));
    for (const x of [-18.2, -14.6, -11, 11, 14.6, 18.2]) a.push(R2(x + 20.8), R3(x + 20.8));
    for (const x of [-16.4, -12.8, 12.8, 16.4]) a.push(R4(x + 20.8));
    duvarKoy({ uzunluk: X1 - X0, yukseklik: H, kalinlik: T, acikliklar: a }, matris(X0, FY, Z0 - T), new THREE.Vector3(0, 0, 1));
  }
  // Giriş duvarı (z = Z1), ana kapı ile
  {
    const a = [{ u: KAPI.xc + 20.8, alt: 0, gen: KAPI.gen, yuk: KAPI.yuk, tip: 'dik', cam: false }];
    for (const x of [-18.2, -14.6, -11, -4.4, 4.4, 11, 14.6, 18.2]) a.push(R1(x + 20.8), R2(x + 20.8), R3(x + 20.8));
    for (const x of [-16.4, -12.8, 12.8, 16.4]) a.push(R4(x + 20.8));
    duvarKoy({ uzunluk: X1 - X0, yukseklik: H, kalinlik: 0.54, acikliklar: a }, matris(X0, FY, Z1), new THREE.Vector3(0, 0, -1));
  }

  // ---------- Mihrap bölümü (dışa taşan niş) ----------
  const MZ0 = IC.MIHRAP.z0, MX = 4.5, MH = 9 - FY; // yan duvar yüksekliği (tonoz eteğine kadar)
  {
    const L = (Z0 - T) - MZ0; // 7.1
    const yan = [pencere(2.2, 4.7, 1.0, 2.2, 'sivri', 'renkli'), pencere(5.0, 4.7, 1.0, 2.2, 'sivri', 'renkli')];
    duvarKoy({ uzunluk: L, yukseklik: MH, kalinlik: T, acikliklar: yan }, matris(-MX, FY, MZ0, -Math.PI / 2), new THREE.Vector3(1, 0, 0));
    duvarKoy({ uzunluk: L, yukseklik: MH, kalinlik: T, acikliklar: yan }, matris(MX, FY, Z0 - T, Math.PI / 2), new THREE.Vector3(-1, 0, 0));
    // arka duvar: üstü yarım daire; mihrap nişi için açıklık
    const tepe = [];
    for (let i = 0; i <= 24; i++) { const a = (i / 24) * Math.PI; tepe.push([4.5 + Math.cos(a) * 4.5, MH + Math.sin(a) * 4.5]); }
    const arka = [
      { u: 4.5, alt: 0, gen: 1.8, yuk: 6.4, tip: 'sivri', sivrilik: 1.2, cam: false },
      pencere(1.4, 5.6, 1.0, 2.5), pencere(7.6, 5.6, 1.0, 2.5),
      pencere(2.4, 8.4, 0.9, 2.0, 'sivri', 'renkli'), pencere(4.5, 8.4, 0.9, 2.0, 'sivri', 'renkli'), pencere(6.6, 8.4, 0.9, 2.0, 'sivri', 'renkli'),
      pencere(4.5, 10.55, 0.75, 0.75, 'yuvarlak', 'renkli'),
    ];
    duvarKoy({ uzunluk: 9, yukseklik: MH, kalinlik: T, acikliklar: arka, tepe }, matris(-MX, FY, MZ0 - T), new THREE.Vector3(0, 0, 1));
    // tonoz (yarım silindir)
    const tonoz = new THREE.CylinderGeometry(MX, MX, (Z0 - T) - MZ0 + 0.02, 40, 1, true, Math.PI / 2, Math.PI);
    tonoz.rotateX(Math.PI / 2);
    tonoz.translate(0, 9, (MZ0 + Z0 - T) / 2);
    const mTonoz = ic(new THREE.MeshStandardMaterial({ map: D.yarimKubbe().renk, roughness: 0.9, side: THREE.BackSide }));
    const tm = new THREE.Mesh(tonoz, mTonoz); tm.castShadow = true; tm.receiveShadow = true; grup.add(tm);
    // İznik çinisi panoları (mihrap bölümü; ikinci sıra pencerelerin altına kadar) ve lacivert kuşak
    const pano = D.iznikPano(3);
    const mPano = ic(new THREE.MeshStandardMaterial({ map: pano, roughness: 0.2, envMapIntensity: 1.2 }));
    const ciniler = [], kusaklar = [];
    const PH = 3.9;
    const panoKoy = (w, m) => { const g = new THREE.PlaneGeometry(w, PH); g.translate(0, PH / 2, 0); g.applyMatrix4(m); ciniler.push(g); };
    const kusakKoy = (w, m) => {
      const g = new THREE.PlaneGeometry(w, 0.7);
      const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * w / 1.4);
      g.translate(0, PH + 0.35, 0); g.applyMatrix4(m); kusaklar.push(g);
    };
    const yanL = (Z0 - T) - MZ0, adet = 4, pw = yanL / adet;
    for (let i = 0; i < adet; i++) {
      const z = MZ0 + (i + 0.5) * pw;
      panoKoy(pw - 0.04, matris(-MX + 0.012, FY, z, Math.PI / 2));
      panoKoy(pw - 0.04, matris(MX - 0.012, FY, z, -Math.PI / 2));
    }
    kusakKoy(yanL, matris(-MX + 0.012, FY, (MZ0 + Z0 - T) / 2, Math.PI / 2));
    kusakKoy(yanL, matris(MX - 0.012, FY, (MZ0 + Z0 - T) / 2, -Math.PI / 2));
    for (const x of [-3.1, 3.1]) { panoKoy(2.7, matris(x, FY, MZ0 + 0.012)); kusakKoy(2.8, matris(x, FY, MZ0 + 0.012)); }
    const cm = new THREE.Mesh(birlestir(ciniler), mPano); cm.receiveShadow = true; grup.add(cm);
    const kusakD = D.ciniLunet(7); kusakD.wrapS = THREE.RepeatWrapping;
    grup.add(new THREE.Mesh(birlestir(kusaklar), ic(new THREE.MeshStandardMaterial({ map: kusakD, roughness: 0.25 }))));
  }

  // ---------- Mihrap ----------
  {
    const z = MZ0;
    const parca = [];
    // çerçeve pano (nişin çevresi)
    const sol = new THREE.BoxGeometry(0.8, 8.0, 0.3); sol.translate(-1.3, FY + 4.0, z + 0.15);
    const sag = sol.clone(); sag.translate(2.6, 0, 0);
    const ust = new THREE.BoxGeometry(3.4, 1.4, 0.3); ust.translate(0, FY + 7.3, z + 0.15);
    parca.push(sol, sag, ust);
    // tepe süsü (taç)
    for (let i = -3; i <= 3; i++) {
      const t = new THREE.ConeGeometry(0.17, 0.5, 4); t.rotateY(Math.PI / 4);
      t.translate(i * 0.48, FY + 8.25, z + 0.15); parca.push(t);
    }
    const mihrapGovde = new THREE.Mesh(birlestir(parca.map(metreUV)), mMermer);
    for (const dx of [-1.45, 1.45]) {
      const al = new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [0.06, 0], [0.06, 0.2], [0.13, 0.32], [0.05, 0.45], [0.11, 0.56], [0, 0.72]].map(([a, b]) => new THREE.Vector2(a, b)), 12), mAltin);
      al.position.set(dx, FY + 8.0, z + 0.15); grup.add(al);
    }
    mihrapGovde.castShadow = true; mihrapGovde.receiveShadow = true; grup.add(mihrapGovde);
    // ince bordürler (yeşil-altın)
    const bordur = [];
    for (const [w, h, x, y] of [[0.08, 7.6, -1.62, 4.0], [0.08, 7.6, 1.62, 4.0], [3.24, 0.08, 0, 7.92]]) {
      const b = new THREE.BoxGeometry(w, h, 0.04); b.translate(x, FY + y, z + 0.31); bordur.push(b);
    }
    grup.add(new THREE.Mesh(birlestir(bordur), mAltin));
    // niş: yarım silindir + mukarnas kavsara
    const nis = new THREE.CylinderGeometry(0.9, 0.9, 4.4, 24, 1, true, Math.PI / 2, Math.PI);
    nis.translate(0, FY + 2.2, z - 0.05);
    const nm = new THREE.Mesh(nis, ic(new THREE.MeshStandardMaterial({ map: mermerDoku2, roughness: 0.35, side: THREE.DoubleSide })));
    nm.receiveShadow = true; grup.add(nm);
    const muk = mukarnas({ R: 0.9, kat: 6, katYuk: 0.32 });
    muk.translate(0, FY + 4.4 + 6 * 0.32, z - 0.05);
    const mm = new THREE.Mesh(muk, ic(new THREE.MeshStandardMaterial({ map: mermerDoku2, roughness: 0.4, side: THREE.DoubleSide })));
    mm.receiveShadow = true; grup.add(mm);
    // niş tabanı
    const taban = new THREE.CircleGeometry(0.9, 24, 0, Math.PI); taban.rotateX(-Math.PI / 2); taban.translate(0, FY + 0.01, z - 0.05);
    grup.add(new THREE.Mesh(taban, mMermerKucuk));
    // nişin sivri kemer çerçevesi
    const kemer = kemerKusagi({ s: 0.92, h: 1.15, kalinlik: 0.16, derinlik: 0.1, ayak: 4.95 });
    kemer.translate(0, FY + 4.95, z + 0.26);
    grup.add(new THREE.Mesh(kemer, mAltin));
    // iki büyük şamdan
    const profil = [[0.32, 0], [0.32, 0.08], [0.14, 0.2], [0.09, 0.6], [0.16, 0.7], [0.07, 0.85], [0.07, 1.5], [0.15, 1.58], [0.1, 1.7], [0.17, 1.78], [0.17, 1.82]]
      .map(([x, y]) => new THREE.Vector2(x, y));
    const samdanGeo = new THREE.LatheGeometry(profil, 20);
    const mumGeo = new THREE.CylinderGeometry(0.09, 0.09, 0.7, 14); mumGeo.translate(0, 2.17, 0);
    const alevMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 2, 0.8) });
    for (const x of [-2.6, 2.6]) {
      const s = new THREE.Mesh(samdanGeo, mPirinc); s.position.set(x, FY, z + 1.3); s.castShadow = true; grup.add(s);
      const m = new THREE.Mesh(mumGeo, ic(new THREE.MeshStandardMaterial({ color: 0xf3ead2, roughness: 0.7 }))); m.position.copy(s.position); grup.add(m);
      const a = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 6), alevMat); a.scale.y = 2; a.position.set(x, FY + 2.6, z + 1.3); grup.add(a);
      engeller.push({ tip: 'daire', x, z: z + 1.3, r: 0.35 });
    }
    engeller.push({ tip: 'kutu', x: 0, z: z + 0.25, hx: 1.75, hz: 0.3, a: 0 });
  }

  // ---------- Sekiz fil ayağı, kemerler, yarım kubbeler, kasnak ve kubbe ----------
  {
    const ayakGeolar = [];
    for (let k = 0; k < 8; k++) {
      const th = (22.5 + 45 * k) * RAD;
      // TDV: kubbe sekiz adet onikigen (12 kenarlı) payeye oturur
      const g = new THREE.CylinderGeometry(1.55, 1.62, 23.0 - FY, 12, 1);
      g.translate(0, (23.0 - FY) / 2, 0);
      g.applyMatrix4(matris(Math.cos(th) * RP, FY, Math.sin(th) * RP, -th + Math.PI / 12));
      ayakGeolar.push(g);
      const kaide = new THREE.CylinderGeometry(1.78, 1.82, 0.5, 12, 1); kaide.translate(0, 0.25, 0);
      kaide.applyMatrix4(matris(Math.cos(th) * RP, FY, Math.sin(th) * RP, -th + Math.PI / 12));
      ayakGeolar.push(kaide);
      engeller.push({ tip: 'daire', x: Math.cos(th) * RP, z: Math.sin(th) * RP, r: 1.8 });
    }
    const ay = new THREE.Mesh(birlestir(ayakGeolar), mAyak); ay.castShadow = true; ay.receiveShadow = true; grup.add(ay);
    // ayak başlıkları (kemer eteği hizasında süs kuşağı)
    const kusak = [];
    for (let k = 0; k < 8; k++) {
      const th = (22.5 + 45 * k) * RAD;
      const mm = matris(Math.cos(th) * RP, FY, Math.sin(th) * RP, -th + Math.PI / 12);
      for (const [r0, r1, h, y, don] of [[1.62, 1.72, 0.25, 10.2, 0], [1.72, 1.86, 0.3, 10.45, Math.PI / 12], [1.86, 1.95, 0.25, 10.75, 0]]) {
        const g = new THREE.CylinderGeometry(r1, r0, h, 12, 1); g.rotateY(don); g.translate(0, y + h / 2, 0); g.applyMatrix4(mm); kusak.push(g);
      }
      for (let i = 0; i < 12; i++) { const a2 = (i + 0.5) / 12 * Math.PI * 2; const c = new THREE.ConeGeometry(0.22, 0.42, 3); c.rotateX(Math.PI); c.translate(Math.cos(a2) * 1.72, 10.2 + 0.2, Math.sin(a2) * 1.72); c.applyMatrix4(mm); kusak.push(c); }
    }
    { const km2 = new THREE.Mesh(birlestir(kusak), mMermer); km2.castShadow = true; km2.receiveShadow = true; grup.add(km2); }

    // Kemer duvarları (sekizgenin kenarları)
    const halkalar = [];
    const RI = RP * Math.cos(22.5 * RAD);
    const kiris = 2 * RP * Math.sin(22.5 * RAD);
    for (let k = 0; k < 8; k++) {
      const al = 45 * k * RAD;
      const capraz = k % 2 === 1;
      const tx = -Math.sin(al), tz = Math.cos(al), rx = Math.cos(al), rz = Math.sin(al);
      const kemerAc = capraz
        ? { u: kiris / 2, alt: 0, gen: 12.0, yuk: 16.9, tip: 'yuvarlak', cam: false }
        : { u: kiris / 2, alt: 0, gen: 12.0, yuk: 18.4, tip: 'sivri', sivrilik: 1.25, cam: false };
      // kemer alınlıklarında sıra sıra pencereler (fotoğraflardaki gibi)
      const a = [kemerAc];
      const sira = capraz ? [[18.4, 5, 1.7], [20.5, 4, 1.6]] : [[19.8, 5, 2.0]];
      for (const [alt, adet, h] of sira) for (let i = 0; i < adet; i++) a.push(pencere(kiris / 2 + (i - (adet - 1) / 2) * 1.55, alt, 0.85, h, 'yuvarlak'));
      const ox = rx * RI - tx * kiris / 2 + rx * 0.6, oz = rz * RI - tz * kiris / 2 + rz * 0.6;
      const m = matris(ox, FY, oz, -al - Math.PI / 2);
      const { geo, camlar } = duvar({ uzunluk: kiris, yukseklik: OT - FY, kalinlik: 1.2, acikliklar: a });
      geo.applyMatrix4(m);
      const mesh = new THREE.Mesh(geo, [mDuvar, mAlmasik]);
      mesh.castShadow = true; mesh.receiveShadow = true; grup.add(mesh);
      for (const c of camlar) { c.geo.applyMatrix4(m); camAcik.push(c.geo); }
      { const ki = kemerIci({ s: 6.0, h: capraz ? 6.0 : 7.5, derinlik: 1.2, tasBoyu: 0.42 }); ki.translate(kiris / 2, 10.9, 0); ki.applyMatrix4(m); icler.push(ki);
        const p0 = new THREE.Vector3(kiris / 2 - 6.2, 10.9 + 0.15, 0.6).applyMatrix4(m), p1 = new THREE.Vector3(kiris / 2 + 6.2, 10.9 + 0.15, 0.6).applyMatrix4(m); demirler.push(gergi(p0, p1, 0.045)); }
      // almaşık (kırmızı-beyaz) kemer taşları, iki yüzde
      const s = 6.0, h = capraz ? 6.0 : 7.5;
      for (const taraf of [0, 1]) {
        const ring = kemerKusagi({ s, h, kalinlik: 1.1, derinlik: 0.06, ayak: 0 });
        const P = ring.attributes.position, U = ring.attributes.uv;
        kemerYuzUV(ring, s, 1.1, 0.42); void P; void U;
        ring.translate(kiris / 2, 10.9, taraf ? 1.2 : -0.06);
        ring.applyMatrix4(m);
        halkalar.push(ring);
      }

      if (capraz) {
        // yarım kubbe (köşe eksedrası)
        const yk = new THREE.SphereGeometry(6.0, 40, 14, 0, Math.PI, 0, Math.PI / 2);
        yk.rotateY(Math.PI / 2 - al);
        yk.translate(rx * RI, FY + 10.9, rz * RI);
        const yd = new THREE.Mesh(yk, mYarimKubbe); yd.castShadow = true; yd.receiveShadow = true; grup.add(yd);
      }
    }

    grup.add(new THREE.Mesh(birlestir(halkalar), mAlmasikHalka));

    // Kemer üstü halka (sekizgenden daireye geçiş)
    const halka = new THREE.Shape();
    for (let k = 0; k <= 8; k++) {
      const th = (22.5 + 45 * k) * RAD;
      const r = 19.8;
      if (k === 0) halka.moveTo(Math.cos(th) * r, Math.sin(th) * r); else halka.lineTo(Math.cos(th) * r, Math.sin(th) * r);
    }
    const delik = new THREE.Path(); delik.absarc(0, 0, RD, 0, Math.PI * 2, true); halka.holes.push(delik);
    const hg = new THREE.ShapeGeometry(halka, 64); hg.rotateX(Math.PI / 2); hg.translate(0, OT, 0);
    const hm = new THREE.Mesh(hg, mSiva); hm.castShadow = true; hm.receiveShadow = true; grup.add(hm);

    // Kasnak: pencereli silindir (kubbenin eteği)
    const kasnakYuk = KY - OT;
    const kasnak = new THREE.CylinderGeometry(RD, RD, kasnakYuk, 128, 1, true);
    kasnak.translate(0, OT + kasnakYuk / 2, 0);
    const kd = kasnakDokusu(32);
    const km = new THREE.Mesh(kasnak, ic(new THREE.MeshStandardMaterial({ map: kd, alphaTest: 0.5, side: THREE.BackSide, roughness: 0.9 })));
    km.castShadow = true; km.receiveShadow = true; grup.add(km);
    const kasnakCam = new THREE.CylinderGeometry(RD + 0.35, RD + 0.35, kasnakYuk, 64, 1, true);
    kasnakCam.translate(0, OT + kasnakYuk / 2, 0);
    const kc = pencereDokusu(); kc.wrapS = THREE.RepeatWrapping; kc.repeat.set(32, 1);
    grup.add(new THREE.Mesh(kasnakCam, new THREE.MeshBasicMaterial({ map: kc, side: THREE.BackSide, color: new THREE.Color(1.6, 1.62, 1.66) })));
    // kasnak pencereleri: ışık hüzmeleri için kaydet
    for (let i = 0; i < 32; i++) {
      const a = ((i + 0.5) / 32) * Math.PI * 2;
      // CylinderGeometry'de u=0 yönü +z'dir ve saat yönünün tersine artar: x = sin, z = cos
      const cx = Math.sin(a) * RD, cz = Math.cos(a) * RD;
      const t = new THREE.Vector3(Math.cos(a), 0, -Math.sin(a)).multiplyScalar(0.42);
      const y0 = OT + 0.7, y1 = OT + 3.2;
      const koseler = [new THREE.Vector3(cx, y0, cz).sub(t), new THREE.Vector3(cx, y0, cz).add(t), new THREE.Vector3(cx, y1, cz).add(t), new THREE.Vector3(cx, y1, cz).sub(t)];
      pencereler.push({ koseler, normal: new THREE.Vector3(-Math.sin(a), 0, -Math.cos(a)), yukseklik: y0, kasnak: true });
    }
    // kubbe eteğindeki dolaşma yolunun demir korkuluğu (fotoğraflardaki gibi)
    {
      const kr = [];
      const ust = new THREE.TorusGeometry(RD - 0.35, 0.025, 6, 160); ust.rotateX(Math.PI / 2); ust.translate(0, OT + 0.95, 0); kr.push(ust);
      const orta = new THREE.TorusGeometry(RD - 0.35, 0.015, 6, 160); orta.rotateX(Math.PI / 2); orta.translate(0, OT + 0.5, 0); kr.push(orta);
      for (let i = 0; i < 128; i++) { const a = i / 128 * Math.PI * 2; const d = new THREE.CylinderGeometry(0.012, 0.012, 0.95, 4); d.translate(Math.cos(a) * (RD - 0.35), OT + 0.475, Math.sin(a) * (RD - 0.35)); kr.push(d); }
      grup.add(new THREE.Mesh(birlestir(kr), mDemir));
    }
    // süs halkaları
    const s1 = new THREE.Mesh(new THREE.TorusGeometry(RD - 0.05, 0.16, 8, 128), mAltin); s1.rotation.x = Math.PI / 2; s1.position.y = OT + 0.05; grup.add(s1);
    const s2 = s1.clone(); s2.position.y = KY; grup.add(s2);

    // Büyük kubbe
    const kubbe = kubbeGeo(RD, { yaklasik: 128 });
    kubbe.translate(0, KY, 0);
    const kb = new THREE.Mesh(kubbe, mKubbe); kb.castShadow = true; kb.receiveShadow = true; grup.add(kb);

    // Sekiz büyük madalyon (gerçekte kemer köşelerindeki hat levhaları; burada yazısız temsilî süsleme)
    for (let k = 0; k < 8; k++) {
      const th = (22.5 + 45 * k) * RAD;
      const r = RP - 1.75;
      const md = new THREE.Mesh(new THREE.CircleGeometry(1.15, 48), mMadalyon);
      md.position.set(Math.cos(th) * r, FY + 15.6, Math.sin(th) * r);
      md.lookAt(0, FY + 15.6, 0);
      grup.add(md);
    }
  }

  // ---------- Yan bölümlerin tavanı ----------
  {
    const s = new THREE.Shape();
    s.moveTo(X0 - T, Z0 - T); s.lineTo(X1 + T, Z0 - T); s.lineTo(X1 + T, Z1 + 0.5); s.lineTo(X0 - T, Z1 + 0.5); s.closePath();
    const d = new THREE.Path();
    for (let k = 0; k <= 8; k++) {
      const th = -(22.5 + 45 * k) * RAD;
      if (k === 0) d.moveTo(Math.cos(th) * RP, Math.sin(th) * RP); else d.lineTo(Math.cos(th) * RP, Math.sin(th) * RP);
    }
    s.holes.push(d);
    const g = new THREE.ShapeGeometry(s); g.rotateX(Math.PI / 2); g.translate(0, TAVAN, 0);
    const m = new THREE.Mesh(g, mTavan); m.castShadow = true; m.receiveShadow = true; grup.add(m);
  }

  // ---------- Zemin ----------
  {
    const g = new THREE.PlaneGeometry(X1 - X0, Z1 - Z0); g.rotateX(-Math.PI / 2); g.translate((X0 + X1) / 2, FY, (Z0 + Z1) / 2);
    const z = new THREE.Mesh(g, mHali); z.receiveShadow = true; grup.add(z);
    const ma = new THREE.PlaneGeometry(2 * MX, (Z0 - T) - MZ0 + T); ma.rotateX(-Math.PI / 2); ma.translate(0, FY + 0.004, (MZ0 + Z0) / 2);
    const mh = haliDoku.clone(); mh.repeat.set(2 * MX / 4.8, ((Z0 - T) - MZ0 + T) / 4.8); mh.needsUpdate = true;
    const zm = new THREE.Mesh(ma, ic(new THREE.MeshStandardMaterial({ map: mh, roughness: 1, envMapIntensity: 0.5 }))); zm.receiveShadow = true; grup.add(zm);
  }

  // ---------- Giriş: kalın kapı geçidi, kapı kanatları, taç kapı süsleri ----------
  {
    const L = 4.5, d = KAPI.z1 - (Z1 + 0.54);
    const { geo } = duvar({ uzunluk: L, yukseklik: 8.4, kalinlik: d, acikliklar: [{ u: L / 2, alt: 0, gen: KAPI.gen, yuk: KAPI.yuk, tip: 'dik', cam: false }] });
    geo.applyMatrix4(matris(KAPI.xc - L / 2, FY, Z1 + 0.54));
    const gm = new THREE.Mesh(geo, [mMermer, mMermer]); gm.castShadow = true; gm.receiveShadow = true; grup.add(gm);
    // geçit zemini ve eşik
    const zg = new THREE.BoxGeometry(KAPI.gen, 0.3, d + T + 0.8); zg.translate(KAPI.xc, FY - 0.15, Z1 + (d + T + 0.8) / 2);
    const zm = new THREE.Mesh(metreUV(zg), mMermerKucuk); zm.receiveShadow = true; grup.add(zm);
    // dış yüz: kitabe panosu (kapının üstü)
    const zf = KAPI.z1 + 0.01;
    const pano = new THREE.BoxGeometry(2.6, 0.9, 0.06); pano.translate(KAPI.xc, FY + 5.1, zf + 0.03);
    grup.add(new THREE.Mesh(pano, mYesilPano));
    const pc = new THREE.BoxGeometry(2.72, 1.02, 0.03); pc.translate(KAPI.xc, FY + 5.1, zf + 0.01);
    grup.add(new THREE.Mesh(pc, mAltin));
    for (const [w, h, x, y] of [[0.14, KAPI.yuk + 0.14, -KAPI.gen / 2 - 0.07, KAPI.yuk / 2], [0.14, KAPI.yuk + 0.14, KAPI.gen / 2 + 0.07, KAPI.yuk / 2], [KAPI.gen + 0.28, 0.14, 0, KAPI.yuk + 0.07]]) {
      const b = new THREE.BoxGeometry(w, h, 0.06); b.translate(KAPI.xc + x, FY + y, zf + 0.03);
      grup.add(new THREE.Mesh(b, mAltin));
    }
    // kapı kanatları (içeri doğru açık)
    const kanatGeo = new THREE.BoxGeometry(KAPI.gen / 2 - 0.04, KAPI.yuk - 0.06, 0.1);
    for (const yon of [-1, 1]) {
      const mt = [mAhsapKenar, mAhsapKenar, mAhsapKenar, mAhsapKenar, mKapi, mKapi];
      const k = new THREE.Mesh(kanatGeo, mt);
      k.position.set(-yon * (KAPI.gen / 4 - 0.02), (KAPI.yuk - 0.06) / 2, 0);
      const mentese = new THREE.Group();
      mentese.position.set(KAPI.xc + yon * (KAPI.gen / 2 - 0.06), FY + 0.03, KAPI.z1 - 0.22);
      mentese.rotation.y = -yon * (82 * RAD); // içeri doğru açık
      mentese.add(k); k.castShadow = true; grup.add(mentese);
      // tokmak
      const tk = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.018, 8, 20), mPirinc);
      tk.position.set(-yon * (KAPI.gen / 2 - 0.35), (KAPI.yuk) * 0.48, 0.07); k.add(tk);
    }
  }

  // ---------- Mahfiller (galeriler): kuzeyde ve yan duvarlar boyunca, küçük kemerli taş korkuluklu ----------
  function galeri({ x0, x1, z0, z1, yon, ayaklar, kal = 0.5, altY = 3.0, dosemeY = 5.0 }) {
    // yon 'x': ön yüz z0'da, x boyunca; yon 'z': ön yüz x0'da (ya da x1'de), z boyunca
    const L = yon === 'x' ? x1 - x0 : z1 - z0;
    const ac = [];
    for (let i = 0; i < ayaklar.length - 1; i++) {
      const a = ayaklar[i] + (i === 0 ? 0.25 : 0.3), b = ayaklar[i + 1] - (i === ayaklar.length - 2 ? 0.25 : 0.3);
      const gen = b - a, s = gen / 2, yuk = Math.min(1.85, s * 1.15);
      ac.push({ u: yon === 'x' ? (a + b) / 2 - x0 : z1 - (a + b) / 2, alt: 0, gen, yuk, tip: 'sivri', sivrilik: yuk / s, cam: false, orta: (a + b) / 2, s });
    }
    const { geo } = duvar({ uzunluk: L, yukseklik: dosemeY - altY, kalinlik: kal, acikliklar: ac });
    const onX = yon === 'z' ? (x0 > 0 ? x0 : x1) : 0;
    if (yon === 'x') geo.applyMatrix4(matris(x0, FY + altY, z0));
    else geo.applyMatrix4(matris(onX - kal / 2, FY + altY, z1, Math.PI / 2));
    const am = new THREE.Mesh(geo, [mDuvar, mAlmasik]); am.castShadow = true; am.receiveShadow = true; grup.add(am);
    // almaşık kemer yüzleri (harime bakan yüz)
    const hl = [];
    for (const a of ac) {
      const r = kemerKusagi({ s: a.s, h: a.yuk, kalinlik: 0.4, derinlik: 0.04, ayak: 0 });
      const P = r.attributes.position, U = r.attributes.uv;
      kemerYuzUV(r, a.s, 0.4, 0.3); void P; void U;
      if (yon === 'x') { r.translate(a.orta, FY + altY, z0 - 0.04); }
      else { r.translate(0, 0, -0.04); r.applyMatrix4(matris(onX + (x0 > 0 ? -kal / 2 : kal / 2) * 1, FY + altY, a.orta, x0 > 0 ? -Math.PI / 2 : Math.PI / 2)); }
      hl.push(r);
    }
    if (hl.length) grup.add(new THREE.Mesh(birlestir(hl), mAlmasikHalka));
    // kemer içleri ve gergi demirleri
    const duvarM = yon === 'x' ? matris(x0, FY + altY, z0) : matris(onX - kal / 2, FY + altY, z1, Math.PI / 2);
    for (const a of ac) {
      const ki = kemerIci({ s: a.s, h: a.yuk, derinlik: kal, tasBoyu: 0.28 }); ki.translate(a.u, 0, 0); ki.applyMatrix4(duvarM); icler.push(ki);
      demirler.push(gergi(new THREE.Vector3(a.u - a.s - 0.25, 0.12, kal / 2).applyMatrix4(duvarM), new THREE.Vector3(a.u + a.s + 0.25, 0.12, kal / 2).applyMatrix4(duvarM), 0.025));
    }
    const dos = new THREE.BoxGeometry(x1 - x0, 0.4, z1 - z0); dos.translate((x0 + x1) / 2, FY + dosemeY + 0.2, (z0 + z1) / 2);
    const dm = new THREE.Mesh(metreUV(dos), mSiva); dm.castShadow = true; dm.receiveShadow = true; grup.add(dm);
    const sg = sutunGeo({ yukseklik: altY, yaricap: 0.24, baslik: 'mukarnas' });
    const ic2 = ayaklar.slice(1, -1);
    const sutunlar = new THREE.InstancedMesh(sg, mMermer, ic2.length);
    const m4 = new THREE.Matrix4();
    ic2.forEach((p, i) => {
      const [x, z] = yon === 'x' ? [p, z0 + kal / 2] : [onX, p];
      sutunlar.setMatrixAt(i, m4.makeTranslation(x, FY, z));
      engeller.push({ tip: 'daire', x, z, r: 0.38 });
    });
    sutunlar.castShadow = true; sutunlar.receiveShadow = true; grup.add(sutunlar);
    // küçük kemerli taş korkuluk + mermer küpeşte
    const kg = new THREE.PlaneGeometry(L, 0.95);
    if (yon === 'x') kg.translate((x0 + x1) / 2, FY + dosemeY + 0.4 + 0.47, z0 + 0.05);
    else { kg.rotateY(Math.PI / 2); kg.translate(onX, FY + dosemeY + 0.4 + 0.47, (z0 + z1) / 2); }
    const km = new THREE.Mesh(kg, mTasKorkuluk(L)); km.castShadow = true; grup.add(km);
    const kp = yon === 'x' ? new THREE.BoxGeometry(L, 0.1, 0.22) : new THREE.BoxGeometry(0.22, 0.1, L);
    kp.translate(yon === 'x' ? (x0 + x1) / 2 : onX, FY + dosemeY + 1.4, yon === 'x' ? z0 + 0.05 : (z0 + z1) / 2);
    grup.add(new THREE.Mesh(kp, mMermer));
  }
  galeri({ x0: X0, x1: X1, z0: 15.1, z1: Z1, yon: 'x', ayaklar: [-20.55, -16.4, -12.8, -9.2, -5.6, -2.0, 2.0, 5.6, 9.2, 12.8, 16.4, 20.55] });
  galeri({ x0: 19.0, x1: X1, z0: -11.6, z1: 15.1, yon: 'z', ayaklar: [-11.35, -9.4, -4.85, -0.3, 4.25, 9.6, 14.85] });
  galeri({ x0: X0, x1: -19.0, z0: -11.6, z1: 15.1, yon: 'z', ayaklar: [-11.35, -9.4, -4.85, -0.3, 4.25, 9.6, 14.85] });

  // ---------- Hünkâr mahfili ve ters lale (TDV: doğu köşesinde, sütunlara oturan kemerlerle) ----------
  {
    const xa = X0, xb = -14.4, za = Z0, zb = -12.6, alt = 2.2, ust = 3.4;
    const kal = 0.4;
    const on = duvar({ uzunluk: xb - xa, yukseklik: ust - alt, kalinlik: kal, acikliklar: [
      { u: 1.65, alt: 0, gen: 2.7, yuk: 1.05, tip: 'sivri', sivrilik: 0.78, cam: false },
      { u: 4.75, alt: 0, gen: 2.7, yuk: 1.05, tip: 'sivri', sivrilik: 0.78, cam: false }] }).geo;
    on.applyMatrix4(matris(xa, FY + alt, zb - kal));
    const yan = duvar({ uzunluk: zb - za, yukseklik: ust - alt, kalinlik: kal, acikliklar: [
      { u: 1.5, alt: 0, gen: 2.5, yuk: 1.05, tip: 'sivri', sivrilik: 0.84, cam: false },
      { u: 4.2, alt: 0, gen: 2.5, yuk: 1.05, tip: 'sivri', sivrilik: 0.84, cam: false }] }).geo;
    yan.applyMatrix4(matris(xb - kal, FY + alt, zb, Math.PI / 2));
    const hm = new THREE.Mesh(birlestir([on, yan]), [mMermer, mAlmasik]); hm.castShadow = true; grup.add(hm);
    const dos = new THREE.BoxGeometry(xb - xa, 0.35, zb - za); dos.translate((xa + xb) / 2, FY + ust + 0.175, (za + zb) / 2);
    const dm = new THREE.Mesh(metreUV(dos), mMermer); dm.castShadow = true; dm.receiveShadow = true; grup.add(dm);
    const sg = sutunGeo({ yukseklik: alt, yaricap: 0.2, baslik: 'mukarnas' });
    const noktalar = [[xb - 0.2, zb - 0.2], [xa + 3.2, zb - 0.2], [xb - 0.2, za + 2.85]];
    for (const [x, z] of noktalar) {
      const s = new THREE.Mesh(sg, mMermer); s.position.set(x, FY, z); s.castShadow = true; s.receiveShadow = true; grup.add(s);
      engeller.push({ tip: 'daire', x, z, r: 0.32 });
    }
    // alçak mermer korkuluk (küçük kemerli) ve üstünde kafesli ahşap paravanlar
    const k1 = new THREE.PlaneGeometry(xb - xa, 0.7); k1.translate((xa + xb) / 2, FY + ust + 0.35 + 0.35, zb - 0.05);
    const k2 = new THREE.PlaneGeometry(zb - za, 0.7); k2.rotateY(Math.PI / 2); k2.translate(xb - 0.05, FY + ust + 0.35 + 0.35, (za + zb) / 2);
    grup.add(new THREE.Mesh(birlestir([k1, k2]), mTasKorkuluk(6)));
    const p1 = new THREE.PlaneGeometry(xb - xa, 1.3); p1.translate((xa + xb) / 2, FY + ust + 1.1 + 0.65, zb - 0.05);
    const p2 = new THREE.PlaneGeometry(zb - za, 1.3); p2.rotateY(Math.PI / 2); p2.translate(xb - 0.05, FY + ust + 1.1 + 0.65, (za + zb) / 2);
    const mKafesAhsap = ic(korkulukMalzemesi(kafes, 0xd8cbb0, [3, 1]));
    grup.add(new THREE.Mesh(birlestir([p1, p2]), mKafesAhsap));
    const dikme = [];
    for (let i = 0; i <= 4; i++) {
      const b = new THREE.BoxGeometry(0.12, 2.05, 0.12); b.translate(xa + (xb - xa) * i / 4, FY + ust + 0.35 + 1.0, zb - 0.05); dikme.push(b);
      const c = new THREE.BoxGeometry(0.12, 2.05, 0.12); c.translate(xb - 0.05, FY + ust + 0.35 + 1.0, za + (zb - za) * i / 4); dikme.push(c);
    }
    const ust2 = new THREE.BoxGeometry(xb - xa, 0.1, 0.16); ust2.translate((xa + xb) / 2, FY + ust + 2.45, zb - 0.05); dikme.push(ust2);
    grup.add(new THREE.Mesh(birlestir(dikme), mMermer));
    // mahfilin altındaki duvarlarda İznik çinileri
    const pano2 = ic(new THREE.MeshStandardMaterial({ map: D.iznikPano(9), roughness: 0.2 }));
    const pl = [];
    for (let i = 0; i < 3; i++) { const g = new THREE.PlaneGeometry(1.9, 3.1); g.translate(xa + 1.15 + i * 2.1, FY + 0.05 + 1.55, za + 0.012); pl.push(g); }
    for (let i = 0; i < 2; i++) { const g = new THREE.PlaneGeometry(2.4, 3.1); g.rotateY(Math.PI / 2); g.translate(xa + 0.012, FY + 0.05 + 1.55, za + 1.6 + i * 2.6); pl.push(g); }
    grup.add(new THREE.Mesh(birlestir(pl), pano2));
    // ters lale kabartması (köşe sütununda, tabelaya dönük)
    const lale = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.5),
      ic(new THREE.MeshStandardMaterial({ map: laleKabartmasi(), roughness: 0.4 })));
    const [lx, lz] = noktalar[0];
    const yon = Math.atan2(1.8, 2.4);
    lale.position.set(lx + Math.sin(yon) * 0.205, FY + 1.45, lz + Math.cos(yon) * 0.205);
    lale.rotation.y = yon;
    grup.add(lale);
  }

  // ---------- Minber (mermer, ajurlu yan aynalar, çini kaplı külah — fotoğraflara göre) ----------
  {
    const x0 = 4.6, x1 = 5.7, zOn = -11.2, zArka = Z0, ust = 4.3;
    const yanSekil = new THREE.Shape();
    yanSekil.moveTo(0, 0); yanSekil.lineTo(zOn - zArka, 0);
    yanSekil.lineTo(zOn - zArka, 0.6); yanSekil.lineTo(1.7, ust); yanSekil.lineTo(0, ust); yanSekil.closePath();
    const yanGeo = new THREE.ExtrudeGeometry(yanSekil, { depth: 0.1, bevelEnabled: false });
    const kafesYan = kafes.clone(); kafesYan.repeat.set(1.2, 1.2); kafesYan.needsUpdate = true;
    const mYan = ic(new THREE.MeshStandardMaterial({ map: mermerDoku2, alphaMap: kafesYan, alphaTest: 0.5, roughness: 0.35, side: THREE.DoubleSide }));
    for (const x of [x0, x1 - 0.1]) {
      const g = yanGeo.clone();
      g.rotateY(-Math.PI / 2);
      g.translate(x, FY, zArka);
      const m = new THREE.Mesh(g, [mYan, mMermer]); m.castShadow = true; grup.add(m);
    }
    // yan aynaların çerçeveleri (dolu mermer bant)
    const cer = [];
    const L = zOn - zArka, egimL = Math.hypot(L - 1.7, ust - 0.6), aci = Math.atan2(ust - 0.6, L - 1.7);
    for (const x of [x0 - 0.05, x1 - 0.05]) {
      const b = new THREE.BoxGeometry(0.14, 0.22, egimL); b.rotateX(aci); b.translate(x, FY + (ust + 0.6) / 2 + 0.05, zArka + 1.7 + (L - 1.7) / 2); cer.push(b);
      const t = new THREE.BoxGeometry(0.14, 0.22, L); t.translate(x, FY + 0.11, zArka + L / 2); cer.push(t);
    }
    grup.add(new THREE.Mesh(birlestir(cer), mMermer));
    // basamaklar ve üzerindeki kırmızı halı
    const basamak = [], hali = [];
    const n = 14;
    for (let i = 0; i < n; i++) {
      const y = (i + 1) * (ust / (n + 1));
      const z = zOn - 0.6 - i * ((zOn - 0.6 - (zArka + 1.7)) / n);
      const b = new THREE.BoxGeometry(x1 - x0 - 0.2, 0.06, 0.38); b.translate((x0 + x1) / 2, FY + y, z); basamak.push(b);
      const h = new THREE.BoxGeometry(x1 - x0 - 0.45, 0.012, 0.38); h.translate((x0 + x1) / 2, FY + y + 0.036, z); hali.push(h);
    }
    const kosk = new THREE.BoxGeometry(x1 - x0, 0.2, 1.7); kosk.translate((x0 + x1) / 2, FY + ust, zArka + 0.85);
    basamak.push(kosk);
    grup.add(new THREE.Mesh(birlestir(basamak.map(metreUV)), mMermer));
    grup.add(new THREE.Mesh(birlestir(hali), ic(new THREE.MeshStandardMaterial({ color: 0xa3231f, roughness: 1 }))));
    // taç kapı: burmalı sütunçeler, yeşil perde, tepelik
    const tac = [];
    for (const x of [x0 - 0.05, x1 - 0.1]) { const p = new THREE.BoxGeometry(0.22, 3.3, 0.34); p.translate(x + 0.05, FY + 1.65, zOn); tac.push(p); }
    const ustT = new THREE.BoxGeometry(x1 - x0 + 0.34, 0.7, 0.38); ustT.translate((x0 + x1) / 2, FY + 3.65, zOn); tac.push(ustT);
    for (let i = 0; i < 4; i++) { const c = new THREE.ConeGeometry(0.1, 0.32, 4); c.rotateY(Math.PI / 4); c.translate(x0 + 0.08 + i * 0.32, FY + 4.16, zOn); tac.push(c); }
    const tm = new THREE.Mesh(birlestir(tac.map(metreUV)), mMermer); tm.castShadow = true; grup.add(tm);
    const burma = [];
    for (const x of [x0 + 0.08, x1 - 0.08]) {
      const g = new THREE.CylinderGeometry(0.05, 0.05, 3.0, 8, 30);
      const P = g.attributes.position;
      for (let i = 0; i < P.count; i++) { const y = P.getY(i), a = Math.atan2(P.getZ(i), P.getX(i)); const r = 0.05 + 0.012 * Math.sin(a * 2 + y * 14); P.setXYZ(i, Math.cos(a) * r, y, Math.sin(a) * r); }
      g.computeVertexNormals(); g.translate(x, FY + 1.55, zOn + 0.19); burma.push(g);
    }
    grup.add(new THREE.Mesh(birlestir(burma), mAltin));
    const perde = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0 - 0.3, 3.0), ic(new THREE.MeshStandardMaterial({ color: 0x163b2c, roughness: 0.9, side: THREE.DoubleSide })));
    perde.position.set((x0 + x1) / 2, FY + 1.55, zOn + 0.02); grup.add(perde);
    // köşk: dört ince sütun, sivri kemerler ve çini kaplı külah
    const sg = sutunGeo({ yukseklik: 2.3, yaricap: 0.07, baslik: false });
    for (const [x, z] of [[x0 + 0.08, zArka + 0.15], [x1 - 0.08, zArka + 0.15], [x0 + 0.08, zArka + 1.6], [x1 - 0.08, zArka + 1.6]]) {
      const s = new THREE.Mesh(sg, mMermer); s.position.set(x, FY + ust + 0.1, z); grup.add(s);
    }
    const kornis = new THREE.BoxGeometry(x1 - x0 + 0.3, 0.35, 1.95); kornis.translate((x0 + x1) / 2, FY + ust + 2.55, zArka + 0.88);
    grup.add(new THREE.Mesh(metreUV(kornis), mMermer));
    const kulahD = D.ciniKulah(); kulahD.repeat.set(4, 3);
    const kulah = new THREE.ConeGeometry(0.85, 3.4, 8, 1, true); kulah.rotateY(Math.PI / 8); kulah.translate((x0 + x1) / 2, FY + ust + 2.72 + 1.7, zArka + 0.88);
    const kb = new THREE.Mesh(kulah, ic(new THREE.MeshStandardMaterial({ map: kulahD, roughness: 0.25 }))); kb.castShadow = true; grup.add(kb);
    const alemG = new THREE.LatheGeometry([[0, 0], [0.05, 0], [0.05, 0.15], [0.11, 0.25], [0.05, 0.36], [0.04, 0.5], [0.1, 0.6], [0, 0.75]].map(([a, b]) => new THREE.Vector2(a, b)), 12);
    const alem = new THREE.Mesh(alemG, mAltin); alem.position.set((x0 + x1) / 2, FY + ust + 6.1, zArka + 0.88); grup.add(alem);
    engeller.push({ tip: 'kutu', x: (x0 + x1) / 2, z: (zOn + zArka) / 2, hx: (x1 - x0) / 2 + 0.12, hz: (zOn - zArka) / 2 + 0.15, a: 0 });
  }

  // ---------- Müezzin mahfili (TDV: ahşap; on bir mermer sütun + kuzeybatıda merdivenli çokgen ayak;
  //            altında fıskiyeli havuz) ----------
  {
    const A = 2.7, Y = 2.45;
    const dos = new THREE.BoxGeometry(2 * A, 0.35, 2 * A); dos.translate(0, FY + Y - 0.175, 0);
    const dm = new THREE.Mesh(dos, mBoyaliAhsap); dm.castShadow = true; dm.receiveShadow = true; grup.add(dm);
    const altYuz = new THREE.PlaneGeometry(2 * A - 0.1, 2 * A - 0.1); altYuz.rotateX(Math.PI / 2); altYuz.translate(0, FY + Y - 0.36, 0);
    grup.add(new THREE.Mesh(altYuz, mBoyaliAhsap));
    const sg = sutunGeo({ yukseklik: Y - 0.95, yaricap: 0.12, baslik: 'mukarnas' });
    const nok = [];
    for (const s of [-1, 1]) for (const t of [-1, -1 / 3, 1 / 3, 1]) { nok.push([s * (A - 0.2), t * (A - 0.2)]); if (Math.abs(t) < 1) nok.push([t * (A - 0.2), s * (A - 0.2)]); }
    const kuzeyBati = nok.findIndex(([x, z]) => x < 0 && z > 0 && Math.abs(x) > A - 0.3 && Math.abs(z) > A - 0.3);
    const ayakNok = nok.splice(kuzeyBati, 1)[0];
    const sut = new THREE.InstancedMesh(sg, mMermer, nok.length);
    nok.forEach(([x, z], i) => { sut.setMatrixAt(i, new THREE.Matrix4().makeTranslation(x, FY, z)); engeller.push({ tip: 'daire', x, z, r: 0.22 }); });
    sut.castShadow = true; grup.add(sut);
    // çokgen ayak ve merdiven
    const ayak = new THREE.CylinderGeometry(0.5, 0.55, Y - 0.35, 8); ayak.translate(ayakNok[0], FY + (Y - 0.35) / 2, ayakNok[1]);
    grup.add(new THREE.Mesh(ayak, mMermer));
    engeller.push({ tip: 'daire', x: ayakNok[0], z: ayakNok[1], r: 0.6 });
    // dilimli (çok kollu) kemerli ahşap kuşaklar: sütunların arasında, platformun altında
    const kuss = [];
    for (let i = 0; i < 4; i++) {
      const L2 = 2 * A, ara = (L2 - 0.4) / 3;
      const ac = [0, 1, 2].map((j) => ({ u: 0.2 + ara * (j + 0.5), alt: 0, gen: ara - 0.25, yuk: 0.5, tip: 'sivri', sivrilik: 0.5 / ((ara - 0.25) / 2), cam: false }));
      const { geo } = duvar({ uzunluk: L2, yukseklik: 0.62, kalinlik: 0.16, acikliklar: ac });
      geo.translate(-A, FY + Y - 0.97, A - 0.28); geo.rotateY(i * Math.PI / 2);
      kuss.push(geo);
    }
    grup.add(new THREE.Mesh(birlestir(kuss), mBoyaliAhsap));
    // ahşap korkuluk: dikmeler ve kafes
    const kor = [], dikme = [];
    for (let i = 0; i < 4; i++) {
      const g = new THREE.PlaneGeometry(2 * A, 0.85);
      const uv = g.attributes.uv; for (let j = 0; j < uv.count; j++) uv.setX(j, uv.getX(j) * 2 * A / 1.0);
      g.translate(0, FY + Y + 0.42, A - 0.05); g.rotateY(i * Math.PI / 2); kor.push(g);
      for (let j = 0; j <= 6; j++) { const b = new THREE.BoxGeometry(0.08, 0.95, 0.08); b.translate(-A + j * (2 * A / 6), FY + Y + 0.47, A - 0.05); b.rotateY(i * Math.PI / 2); dikme.push(b); }
      const k = new THREE.BoxGeometry(2 * A, 0.08, 0.14); k.translate(0, FY + Y + 0.94, A - 0.05); k.rotateY(i * Math.PI / 2); dikme.push(k);
    }
    grup.add(new THREE.Mesh(birlestir(kor), ic(korkulukMalzemesi(kafes, 0x7a5a3a, [1.5, 0.5]))));
    grup.add(new THREE.Mesh(birlestir(dikme), mBoyaliAhsap));
    // fıskiyeli havuz (sekizgen) ve kadeh biçimli fıskiye
    const havuz = new THREE.CylinderGeometry(1.25, 1.3, 0.35, 8, 1); havuz.rotateY(Math.PI / 8); havuz.translate(0, FY + 0.175, 0);
    grup.add(new THREE.Mesh(havuz, mMermerKucuk));
    const su = new THREE.Mesh(new THREE.CircleGeometry(1.15, 8), ic(new THREE.MeshStandardMaterial({ color: 0x2c5a62, roughness: 0.05, metalness: 0.1, envMapIntensity: 1.5 })));
    su.rotation.x = -Math.PI / 2; su.rotation.z = Math.PI / 8; su.position.y = FY + 0.32; grup.add(su);
    const kadeh = new THREE.LatheGeometry([[0, 0], [0.16, 0], [0.12, 0.08], [0.07, 0.3], [0.1, 0.42], [0.28, 0.55], [0.3, 0.62], [0.26, 0.64], [0, 0.6]].map(([a, b]) => new THREE.Vector2(a, b)), 16);
    kadeh.translate(0, FY + 0.32, 0);
    grup.add(new THREE.Mesh(kadeh, mMermerKucuk));
    engeller.push({ tip: 'daire', x: 0, z: 0, r: 1.35 });
  }

  // ---------- Kandiller (asma halkalar) ----------
  {
    const halkalar = [{ r: 10.6, y: FY + 3.9, n: 96, tepe: KY + Math.sqrt(RD * RD - 10.6 * 10.6) }, { r: 5.0, y: FY + 4.6, n: 40, tepe: KY + Math.sqrt(RD * RD - 25) }];
    for (const [x, z] of [[-17.2, 12.8], [17.2, 12.8], [-11.8, -13.8], [11.8, -13.8]]) halkalar.push({ x, z, r: 2.2, y: FY + 3.6, n: 18, tepe: TAVAN });
    const lambaGeo = new THREE.CylinderGeometry(0.075, 0.045, 0.17, 10);
    const zincirGeo = new THREE.CylinderGeometry(0.012, 0.012, 1, 4); zincirGeo.translate(0, 0.5, 0);
    let lambaSay = 0, zincirSay = 0;
    for (const h of halkalar) { lambaSay += h.n; zincirSay += h.r > 6 ? 12 : h.r > 3 ? 8 : 4; }
    const lambalar = new THREE.InstancedMesh(lambaGeo, new THREE.MeshBasicMaterial({ color: new THREE.Color(1.7, 1.45, 1.05) }), lambaSay);
    const zincirler = new THREE.InstancedMesh(zincirGeo, mDemir, zincirSay);
    let li = 0, zi = 0;
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3();
    for (const h of halkalar) {
      const cx = h.x || 0, cz = h.z || 0;
      const halka = new THREE.Mesh(new THREE.TorusGeometry(h.r, 0.035, 6, Math.max(48, h.n * 2)), mDemir);
      halka.rotation.x = Math.PI / 2; halka.position.set(cx, h.y, cz); grup.add(halka);
      for (let i = 0; i < h.n; i++) {
        const a = (i / h.n) * Math.PI * 2;
        lambalar.setMatrixAt(li++, m4.makeTranslation(cx + Math.cos(a) * h.r, h.y - 0.1, cz + Math.sin(a) * h.r));
      }
      const zn = h.r > 6 ? 12 : h.r > 3 ? 8 : 4;
      for (let i = 0; i < zn; i++) {
        const a = (i / zn) * Math.PI * 2;
        const x = cx + Math.cos(a) * h.r, z = cz + Math.sin(a) * h.r;
        const tx = h.r > 3 ? x * 0.92 : cx, tz = h.r > 3 ? z * 0.92 : cz;
        const alt = new THREE.Vector3(x, h.y, z), ustN = new THREE.Vector3(tx, h.tepe - 0.3, tz);
        const yonV = ustN.clone().sub(alt);
        q.setFromUnitVectors(new THREE.Vector3(0, 1, 0), yonV.clone().normalize());
        s.set(1, yonV.length(), 1); p.copy(alt);
        zincirler.setMatrixAt(zi++, m4.compose(p, q, s));
      }
    }
    grup.add(lambalar, zincirler);
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2 + Math.PI / 4;
      const pl = new THREE.PointLight(0xffc27a, 34, 26, 2);
      pl.position.set(Math.cos(a) * 10.6, FY + 4.3, Math.sin(a) * 10.6);
      grup.add(pl);
    }
  }

  // ---------- Pencere camları ----------
  if (camAcik.length) grup.add(new THREE.Mesh(birlestir(camAcik), mAcikCam));
  if (camRenkli.length) {
    const tum = birlestir(camRenkli);
    grup.add(new THREE.Mesh(tum, mRenkliCam));
  }

  // ---------- Işık hüzmeleri (güneş ışığının içeri girdiği pencereler) ----------
  const huzmeMat = huzmeMalzemesi();
  {
    const L = gunesYonu.clone().negate(); // ışığın gidiş yönü
    const adaylar = pencereler
      .filter((p) => p.normal.dot(L) > 0.3 && p.yukseklik > FY + 6)
      .sort((a, b) => b.normal.dot(L) - a.normal.dot(L));
    const secilen = [...adaylar.filter((p) => p.kasnak).slice(0, 6), ...adaylar.filter((p) => !p.kasnak).slice(0, 10)];
    const geolar = secilen.map((p) => isikHuzmesi(p.koseler, L, FY));
    if (geolar.length) {
      const g = new THREE.BufferGeometry();
      const parcalar = geolar.map((x) => x.attributes.position.array);
      const solmalar = geolar.map((x) => x.attributes.solma.array);
      const top = parcalar.reduce((a, b) => a + b.length, 0);
      const P = new Float32Array(top), S = new Float32Array(top / 3);
      let o = 0, os = 0;
      parcalar.forEach((a, i) => { P.set(a, o); S.set(solmalar[i], os); o += a.length; os += solmalar[i].length; });
      g.setAttribute('position', new THREE.BufferAttribute(P, 3));
      g.setAttribute('solma', new THREE.BufferAttribute(S, 1));
      const h = new THREE.Mesh(g, huzmeMat); h.renderOrder = 10; h.frustumCulled = false; h.userData.aoHaric = true;
      grup.add(h);
    }
  }

  // ---------- Yürüme kuralları ----------
  const P = { x0: KAPI.xc - KAPI.gen / 2 + 0.14, x1: KAPI.xc + KAPI.gen / 2 - 0.14 };
  const alanlar = [
    [X0, X1, Z0, Z1],                       // harim
    [-MX, MX, MZ0, Z0],                     // mihrap bölümü
    [P.x0, P.x1, Z1, KAPI.z1 + 0.02],       // kapı geçidi
  ];
  const icinde = (x, z) => alanlar.some(([a, b, c, d]) => x >= a && x <= b && z >= c && z <= d);
  const engelde = (x, z) => {
    for (const e of engeller) {
      if (e.tip === 'daire') { if ((x - e.x) ** 2 + (z - e.z) ** 2 < e.r * e.r) return true; }
      else {
        const dx = x - e.x, dz = z - e.z, c = Math.cos(e.a), s = Math.sin(e.a);
        const lx = dx * c + dz * s, lz = -dx * s + dz * c;
        if (Math.abs(lx) < e.hx && Math.abs(lz) < e.hz) return true;
      }
    }
    return false;
  };
  // Dönüş: sayı = zemin yüksekliği, null = engel, undefined = iç mekân dışında (dış kurallar geçerli)
  function yurume(x, z) {
    if (icinde(x, z)) return engelde(x, z) ? null : FY;
    if (x > X0 - T - 0.6 && x < X1 + T + 0.6 && z > MZ0 - 1.2 && z < KAPI.z1) return null; // duvarların içi
    return undefined;
  }

  let zaman = 0;
  function guncelle(dt) { zaman += dt; huzmeMat.uniforms.zaman.value = zaman; }

  if (icler.length) { const im = new THREE.Mesh(birlestir(icler), mAlmasikIc); im.receiveShadow = true; grup.add(im); }
  if (demirler.length) grup.add(new THREE.Mesh(birlestir(demirler), mDemir));
  return { grup, yurume, icinde, guncelle, engeller };
}

// Açık pencere camı: parlak gökyüzü + demir parmaklık
function pencereDokusu() {
  const c = D.tuval(128, 256), g = c.getContext('2d');
  const grd = g.createLinearGradient(0, 0, 0, 256);
  grd.addColorStop(0, '#e9f2fb'); grd.addColorStop(1, '#c4d5e4');
  g.fillStyle = grd; g.fillRect(0, 0, 128, 256);
  g.strokeStyle = 'rgba(40,40,40,0.85)'; g.lineWidth = 5;
  for (let x = 16; x < 128; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); }
  for (let y = 40; y < 256; y += 60) { g.beginPath(); g.moveTo(0, y); g.lineTo(128, y); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// Kasnak dokusu: sıva üzerinde kemerli pencere boşlukları (saydam) ve süs bantları
function kasnakDokusu(adet) {
  const W = 4096, Hh = 256, c = D.tuval(W, Hh), g = c.getContext('2d');
  g.fillStyle = '#e8dcc2'; g.fillRect(0, 0, W, Hh);
  g.fillStyle = '#1f3f7a'; g.fillRect(0, 0, W, 18); g.fillRect(0, Hh - 18, W, 18);
  g.fillStyle = '#c79a3b'; g.fillRect(0, 18, W, 5); g.fillRect(0, Hh - 23, W, 5);
  const w = W / adet;
  for (let i = 0; i < adet; i++) {
    const cx = (i + 0.5) * w;
    // pencere çevresi kalem işi
    g.fillStyle = '#9c2a22';
    g.beginPath(); g.moveTo(cx - 34, Hh - 40); g.lineTo(cx - 34, 110); g.quadraticCurveTo(cx - 34, 40, cx, 30); g.quadraticCurveTo(cx + 34, 40, cx + 34, 110); g.lineTo(cx + 34, Hh - 40); g.closePath(); g.fill();
    g.globalCompositeOperation = 'destination-out';
    g.beginPath(); g.moveTo(cx - 26, Hh - 46); g.lineTo(cx - 26, 112); g.quadraticCurveTo(cx - 26, 50, cx, 42); g.quadraticCurveTo(cx + 26, 50, cx + 26, 112); g.lineTo(cx + 26, Hh - 46); g.closePath(); g.fill();
    g.globalCompositeOperation = 'source-over';
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

// Ters lale kabartması (temsilî)
function laleKabartmasi() {
  const c = D.tuval(256, 384), g = c.getContext('2d');
  const grd = g.createLinearGradient(0, 0, 256, 384);
  grd.addColorStop(0, '#efebe2'); grd.addColorStop(1, '#d9d3c6');
  g.fillStyle = grd; g.fillRect(0, 0, 256, 384);
  g.strokeStyle = '#b9b1a2'; g.lineWidth = 6; g.strokeRect(10, 10, 236, 364);
  g.translate(128, 200); g.rotate(Math.PI); // ters!
  g.fillStyle = '#c9c1b2'; g.strokeStyle = '#8f877a'; g.lineWidth = 4;
  // sap ve yapraklar
  g.beginPath(); g.moveTo(0, 30); g.lineTo(0, 140); g.stroke();
  g.beginPath(); g.moveTo(0, 110); g.quadraticCurveTo(-60, 70, -50, 20); g.quadraticCurveTo(-20, 70, 0, 100); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(0, 120); g.quadraticCurveTo(60, 80, 48, 30); g.quadraticCurveTo(20, 80, 0, 110); g.fill(); g.stroke();
  // lale çiçeği
  g.beginPath(); g.moveTo(-36, 30);
  g.quadraticCurveTo(-48, -40, -22, -90); g.lineTo(-8, -40); g.lineTo(0, -100); g.lineTo(8, -40); g.lineTo(22, -90);
  g.quadraticCurveTo(48, -40, 36, 30); g.quadraticCurveTo(0, 50, -36, 30); g.closePath();
  g.fill(); g.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// Hat levhası benzeri madalyon: lacivert zemin, altın çerçeve, beyaz-altın kıvrımlar (yazı değil, temsilî süsleme)
function hatMadalyon() {
  const S = 512, c = D.tuval(S), g = c.getContext('2d'), r = D.rastgele(29);
  g.translate(S / 2, S / 2);
  g.fillStyle = '#c9a24a'; g.beginPath(); g.arc(0, 0, 250, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#1b2559'; g.beginPath(); g.arc(0, 0, 232, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#c9a24a'; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, 214, 0, Math.PI * 2); g.stroke();
  g.lineCap = 'round';
  for (let i = 0; i < 9; i++) {
    const x = -150 + i * 37 + (r() - 0.5) * 10;
    g.strokeStyle = '#f2ecdc'; g.lineWidth = 12; g.beginPath(); g.moveTo(x, -120 + r() * 40); g.lineTo(x + (r() - 0.5) * 12, 90); g.stroke();
  }
  for (let i = 0; i < 5; i++) {
    const x = -160 + r() * 220, y = 70 + r() * 60;
    g.strokeStyle = '#f2ecdc'; g.lineWidth = 10; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + 50, y + 50, x + 120, y + 30, x + 150, y - 20); g.stroke();
  }
  for (let i = 0; i < 30; i++) { g.fillStyle = '#c9a24a'; g.beginPath(); g.arc((r() - 0.5) * 340, (r() - 0.5) * 340, 4, 0, Math.PI * 2); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

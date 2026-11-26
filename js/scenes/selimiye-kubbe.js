// SELİMİYE CAMİİ — DIŞ KUBBE, KASNAK VE AĞIRLIK KULELERİ (kodla)
// Fotogrametrik modelde kubbe yüzeyi pürüzlü/eğri çıktığı için bu bölüm modelden çıkarılıp
// aynı ölçülerle kodla yeniden kuruldu. Ölçüler modelden alındı (gerçek boyut, 1:1):
//  - kubbe: küre parçası, eğrilik yarıçapı 17,9 m, tepe y = 45,4 m, etek yarıçapı 16,2 m (y = 35,4 m)
//  - kasnak: dış yarıçap ~18,2 m, çatıdan (y ≈ 29,8) saçağa (y ≈ 35,2) kadar
//  - 8 ağırlık kulesi: merkezden 19,7 m uzakta, 22,5° + 45°·k açılarda; gövde yarıçapı ~1,9 m,
//    külah tepesi y ≈ 38,4 m  (TDV: "Kubbenin etrafında sekiz ağırlık kulesi vardır.")
import * as THREE from 'three';
import * as D from '../engine/dokular.js';
import { duvar, birlestir, sivriKemer } from '../engine/mimari.js';
import { patina } from '../engine/patina.js';

export const DK = {
  RS: 17.9, YC: 27.5,        // kubbe küresinin yarıçapı ve merkez yüksekliği
  RB: 16.2,                  // kubbe eteği yarıçapı
  RKAS: 18.2, YKAS0: 29.6, YKAS1: 35.0, // kasnak
  RKULE: 19.72, KULE_R: 1.9, YKULE0: 29.4, YKULE1: 35.0, YKULE_TEPE: 38.4,
  KULE_ACI: -0.5,            // modelde kulelerin açı sapması (derece)
};

const tepeY = () => DK.YC + DK.RS;
const kubbeY = (r) => DK.YC + Math.sqrt(Math.max(0, DK.RS * DK.RS - r * r));

// Kurşun levha dokusu: dikey dikiş kabartmaları + levha ek yerleri (u: çevre, v: yukarı)
function kursunLevha(seritSayisi = 64) {
  const W = 1024, H = 512, c = D.tuval(W, H), hc = D.tuval(W, H);
  const g = c.getContext('2d'), hg = hc.getContext('2d');
  const r = D.rastgele(77);
  const im = g.createImageData(W, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const n = D.fbm(x / W, y / H, 8, 4, 31) * 26 - 13, s = D.fbm(x / W, y / H * 0.3, 32, 2, 32) * 10 - 5;
    const i = (y * W + x) * 4;
    im.data[i] = 150 + n + s; im.data[i + 1] = 156 + n + s; im.data[i + 2] = 162 + n + s * 1.1; im.data[i + 3] = 255;
  }
  g.putImageData(im, 0, 0);
  hg.fillStyle = '#808080'; hg.fillRect(0, 0, W, H);
  const sw = W / (seritSayisi / 4);
  for (let x = 0; x <= W; x += sw) {
    // dikiş (kabarık çizgi)
    hg.fillStyle = '#ffffff'; hg.fillRect(x - 3, 0, 6, H);
    g.fillStyle = 'rgba(70,74,80,0.55)'; g.fillRect(x + 3, 0, 2, H);
    g.fillStyle = 'rgba(210,214,218,0.35)'; g.fillRect(x - 3, 0, 2, H);
  }
  // yatay levha ekleri (kademeli)
  for (let y = 0; y < H; y += H / 8) {
    for (let x = 0; x < W; x += sw) {
      const yy = y + (Math.floor(x / sw) % 2) * H / 16;
      hg.fillStyle = '#5a5a5a'; hg.fillRect(x, yy, sw, 3);
      g.fillStyle = 'rgba(80,84,90,0.45)'; g.fillRect(x, yy, sw, 2);
    }
  }
  // oksitlenme lekeleri
  for (let i = 0; i < 220; i++) { g.fillStyle = `rgba(${r() > 0.5 ? '235,238,236' : '70,74,78'},${0.04 + r() * 0.06})`; g.beginPath(); g.ellipse(r() * W, r() * H, 6 + r() * 30, 20 + r() * 70, 0, 0, Math.PI * 2); g.fill(); }
  const renk = D.doku(c), normal = D.doku(D.normalHaritasi(hc, 4), { renk: false });
  return { renk, normal };
}

// Altın varaklı alem: gövde, üç top (armut), en üstte hilal
function alemGeo(olcek = 1) {
  const p = [[0, 0], [0.22, 0], [0.22, 0.35], [0.14, 0.45], [0.14, 0.6], [0.42, 0.85], [0.44, 1.05], [0.3, 1.3], [0.12, 1.4], [0.12, 1.5],
    [0.34, 1.7], [0.35, 1.9], [0.2, 2.1], [0.1, 2.18], [0.1, 2.3], [0.26, 2.45], [0.26, 2.62], [0.1, 2.75], [0.06, 2.85], [0, 2.9]]
    .map(([a, b]) => new THREE.Vector2(a * olcek, b * olcek));
  const govde = new THREE.LatheGeometry(p, 20);
  // hilal: iki dairenin farkından oluşan şekil
  const s = new THREE.Shape(); s.absarc(0, 0, 0.55, 0, Math.PI * 2, false);
  const h = new THREE.Path(); h.absarc(0.22, 0.12, 0.47, 0, Math.PI * 2, true); s.holes.push(h);
  const hilal = new THREE.ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: false, curveSegments: 32 });
  hilal.rotateZ(Math.PI / 2 + 0.2); hilal.translate(0, 0, -0.04); hilal.scale(olcek, olcek, olcek);
  hilal.translate(0, 3.35 * olcek, 0);
  return birlestir([govde, hilal]);
}

export function disKubbeKur(ortam) {
  const grup = new THREE.Group(); grup.name = 'disKubbe'; ortam.sahne.add(grup);
  const lv = kursunLevha(64);
  const mKursun = patina(new THREE.MeshStandardMaterial({ map: lv.renk, normalMap: lv.normal, normalScale: new THREE.Vector2(0.9, 0.9), roughness: 0.62, metalness: 0.25 }),
    { leke: 0.45, akinti: 0.55, nem: 0, zemin: 0, renk: [0.55, 0.57, 0.6], guc: 1.3, ortam: 0.6 });
  const tas = D.avluDuvarTas(); tas.renk.repeat.set(1 / 3.6, 1 / 3.6); tas.normal.repeat.set(1 / 3.6, 1 / 3.6);
  const mTas = patina(new THREE.MeshStandardMaterial({ map: tas.renk, normalMap: tas.normal, normalScale: new THREE.Vector2(0.7, 0.7), roughness: 0.92 }),
    { leke: 0.5, akinti: 0.7, nem: 0, zemin: 0, renk: [0.45, 0.42, 0.38] });
  const mermerD = D.mermer({ tohum: 18, taban: [214, 208, 196], damar: [160, 154, 146] }); mermerD.repeat.set(0.5, 0.5);
  const mSilme = patina(new THREE.MeshStandardMaterial({ map: mermerD, roughness: 0.6 }), { leke: 0.5, akinti: 0.6, nem: 0, zemin: 0 });
  const mCam = new THREE.MeshStandardMaterial({ color: 0x23282c, roughness: 0.15, metalness: 0.4 });
  const mAltin = new THREE.MeshStandardMaterial({ color: 0xd2a447, roughness: 0.25, metalness: 1.0, envMapIntensity: 1.2 });
  const ekle = (g, m, golge = true) => { const me = new THREE.Mesh(g, m); me.castShadow = golge; me.receiveShadow = true; grup.add(me); return me; };

  // ---------- Kubbe (kurşun kaplı küre parçası) ----------
  const thetaMax = Math.asin(DK.RB / DK.RS);
  const kubbe = new THREE.SphereGeometry(DK.RS, 160, 48, 0, Math.PI * 2, 0, thetaMax);
  {
    const P = kubbe.attributes.position, U = kubbe.attributes.uv;
    for (let i = 0; i < P.count; i++) {
      const x = P.getX(i), y = P.getY(i), z = P.getZ(i);
      const a = Math.atan2(z, x) / (Math.PI * 2) + 0.5, t = Math.acos(THREE.MathUtils.clamp(y / DK.RS, -1, 1)) / thetaMax;
      U.setXY(i, a * 4, t * 1.6);
    }
    kubbe.translate(0, DK.YC, 0);
  }
  ekle(kubbe, mKursun);
  // eteğe doğru genişleyen kurşun saçak (kubbe eteğinden kasnağın üstüne)
  {
    const yb = kubbeY(DK.RB);
    const profil = [[DK.RB, yb], [DK.RB + 0.6, yb - 0.25], [DK.RKAS + 0.15, DK.YKAS1 + 0.35], [DK.RKAS + 0.35, DK.YKAS1 + 0.25]].map(([a, b]) => new THREE.Vector2(a, b));
    const s = new THREE.LatheGeometry(profil, 160);
    const P = s.attributes.position, U = s.attributes.uv;
    for (let i = 0; i < P.count; i++) U.setXY(i, (Math.atan2(P.getZ(i), P.getX(i)) / (Math.PI * 2) + 0.5) * 4, 0.02 + U.getY(i) * 0.1);
    ekle(s, mKursun);
  }
  // alem (kubbe tepesinde, ~4,3 m)
  { const a = alemGeo(1.45); a.translate(0, tepeY() - 0.1, 0); ekle(a, mAltin, false); }

  // ---------- Kasnak: 32 kemerli pencereli dairesel duvar + saçak silmesi ----------
  {
    const N = 32, h = DK.YKAS1 - DK.YKAS0, R = DK.RKAS, kal = 1.0;
    const genis = 2 * R * Math.sin(Math.PI / N) + 0.02;
    const parca = [], camlar = [], cerceve = [];
    for (let i = 0; i < N; i++) {
      const a = (i + 0.5) / N * Math.PI * 2;
      // kulelerin önüne denk gelen bölmelerde pencere yok (kule gövdesi kapatıyor)
      let kuleyeYakin = false;
      for (let k = 0; k < 8; k++) { const ka = (22.5 + 45 * k + DK.KULE_ACI) * Math.PI / 180; let d = Math.abs(Math.atan2(Math.sin(a - ka), Math.cos(a - ka))); if (d * R < 2.1) kuleyeYakin = true; }
      const ac = kuleyeYakin ? [] : [{ u: genis / 2, alt: 1.2, gen: 1.25, yuk: 2.9, tip: 'yuvarlak', cam: false }];
      const { geo } = duvar({ uzunluk: genis, yukseklik: h, kalinlik: kal, acikliklar: ac });
      const m = new THREE.Matrix4().makeRotationY(-a + Math.PI / 2).multiply(new THREE.Matrix4().makeTranslation(-genis / 2, DK.YKAS0, R - kal));
      geo.applyMatrix4(m); parca.push(geo);
      if (!kuleyeYakin) {
        const cg = new THREE.PlaneGeometry(1.3, 3.0); cg.translate(0, DK.YKAS0 + 1.2 + 1.5, R - kal + 0.3);
        cg.applyMatrix4(new THREE.Matrix4().makeRotationY(-a + Math.PI / 2)); camlar.push(cg);
        // pencere üstünde taş kemer çerçevesi
        const k1 = new THREE.TorusGeometry(0.72, 0.09, 6, 16, Math.PI); k1.translate(0, DK.YKAS0 + 1.2 + 2.9 - 0.625, R + 0.04);
        k1.applyMatrix4(new THREE.Matrix4().makeRotationY(-a + Math.PI / 2)); cerceve.push(k1);
      }
    }
    ekle(birlestir(parca), mTas);
    ekle(birlestir(camlar), mCam, false);
    ekle(birlestir(cerceve), mSilme, false);
    // üst saçak silmesi (iki kademe) ve alt su basman silmesi
    const silme = [];
    for (const [r0, r1, y0, y1] of [[R - 0.3, R + 0.35, DK.YKAS1 - 0.35, DK.YKAS1 - 0.1], [R - 0.3, R + 0.55, DK.YKAS1 - 0.1, DK.YKAS1 + 0.2], [R - 0.1, R + 0.25, DK.YKAS0 + 0.1, DK.YKAS0 + 0.45]]) {
      const s = new THREE.Shape(); s.absarc(0, 0, r1, 0, Math.PI * 2); const hh = new THREE.Path(); hh.absarc(0, 0, r0, 0, Math.PI * 2, true); s.holes.push(hh);
      const g = new THREE.ExtrudeGeometry(s, { depth: y1 - y0, bevelEnabled: false, curveSegments: 96 }); g.rotateX(-Math.PI / 2); g.translate(0, y0, 0); silme.push(g);
    }
    ekle(birlestir(silme), mSilme);
  }

  // ---------- 8 ağırlık kulesi: sekizgen gövde, kemerli nişler, silme, kurşun külah, alem ----------
  {
    const govdeler = [], silmeler = [], kulahlar = [], alemler = [], nisler = [];
    for (let k = 0; k < 8; k++) {
      const a = (22.5 + 45 * k + DK.KULE_ACI) * Math.PI / 180;
      const cx = Math.cos(a) * DK.RKULE, cz = Math.sin(a) * DK.RKULE;
      const h = DK.YKULE1 - DK.YKULE0;
      const g = new THREE.CylinderGeometry(DK.KULE_R, DK.KULE_R + 0.08, h, 8, 1); g.rotateY(Math.PI / 8 - a); g.translate(cx, DK.YKULE0 + h / 2, cz);
      const P = g.attributes.position, U = g.attributes.uv, Nn = g.attributes.normal;
      for (let i = 0; i < P.count; i++) { const ny = Math.abs(Nn.getY(i)); U.setXY(i, ny > 0.5 ? P.getX(i) : (Math.atan2(P.getZ(i) - cz, P.getX(i) - cx) * DK.KULE_R), P.getY(i)); }
      govdeler.push(g);
      // her yüzde kör sivri kemerli niş (koyu)
      for (let f = 0; f < 8; f++) {
        const fa = a + Math.PI / 8 * 0 + f * Math.PI / 4;
        const s = new THREE.Shape([new THREE.Vector2(-0.38, 0), new THREE.Vector2(0.38, 0), ...sivriKemer(0.38, 0.55, 8).map(([x, y]) => new THREE.Vector2(x, 2.2 + y))]);
        const ng = new THREE.ShapeGeometry(s, 4);
        ng.translate(0, DK.YKULE0 + 1.4, DK.KULE_R * Math.cos(Math.PI / 8) + 0.01);
        ng.applyMatrix4(new THREE.Matrix4().makeRotationY(Math.PI / 2 - fa));
        ng.translate(cx, 0, cz); nisler.push(ng);
      }
      // silmeler
      for (const [r0, y0, y1] of [[DK.KULE_R + 0.18, DK.YKULE1 - 0.3, DK.YKULE1], [DK.KULE_R + 0.3, DK.YKULE1, DK.YKULE1 + 0.22], [DK.KULE_R + 0.15, DK.YKULE0, DK.YKULE0 + 0.35]]) {
        const sg = new THREE.CylinderGeometry(r0, r0, y1 - y0, 8); sg.rotateY(Math.PI / 8 - a); sg.translate(cx, (y0 + y1) / 2, cz); silmeler.push(sg);
      }
      // kurşun külah: hafif sivri kubbe profili
      const prof = [];
      const H = DK.YKULE_TEPE - DK.YKULE1 - 0.22, R0 = DK.KULE_R + 0.1;
      for (let i = 0; i <= 14; i++) { const t = i / 14; prof.push(new THREE.Vector2(R0 * Math.cos(t * Math.PI / 2) ** 0.8 * (1 - 0.12 * t), H * Math.sin(t * Math.PI / 2) ** 1.25)); }
      prof[prof.length - 1].x = 0;
      const kg = new THREE.LatheGeometry(prof, 32);
      const KP = kg.attributes.position, KU = kg.attributes.uv; for (let i = 0; i < KP.count; i++) KU.setXY(i, (Math.atan2(KP.getZ(i), KP.getX(i)) / (Math.PI * 2) + 0.5), KU.getY(i) * 0.4);
      kg.translate(cx, DK.YKULE1 + 0.22, cz); kulahlar.push(kg);
      const al = alemGeo(0.42); al.translate(cx, DK.YKULE_TEPE - 0.05, cz); alemler.push(al);
    }
    ekle(birlestir(govdeler), mTas);
    ekle(birlestir(silmeler), mSilme);
    ekle(birlestir(nisler), new THREE.MeshStandardMaterial({ color: 0x5c564d, roughness: 0.95 }), false);
    ekle(birlestir(kulahlar), mKursun);
    ekle(birlestir(alemler), mAltin, false);
  }
  return grup;
}

// SELİMİYE CAMİİ — gezinti sahnesi
// Bütün yapı kodla kurulur: dış cephe ve minareler (selimiye-dis.js), kubbe (selimiye-kubbe.js),
// avlu (selimiye-avlu.js), iç mekân (selimiye-ic.js). Ölçüler FSMVÜ KURAM'ın fotogrametrik taramasından
// (CC BY 4.0) alındı; taramanın kendisi sahnede gösterilmez.
import * as THREE from 'three';
import { gezintiBaslat } from '../engine/motor.js';
import * as D from '../engine/dokular.js';
import { arazi } from '../engine/dogal.js';
import { birlestir } from '../engine/mimari.js';
import { patina } from '../engine/patina.js';
import { icMekaniKur, IC } from './selimiye-ic.js';
import { avluKur, AV } from './selimiye-avlu.js';
import { disKubbeKur } from './selimiye-kubbe.js';
import { disYapiKur } from './selimiye-dis.js';
import { hatlariKur, hatFontuYukle } from './selimiye-hat.js';
import { cevreKur } from './selimiye-cevre.js';
import { DIS_TABELALAR, IC_TABELALAR, BOLGELER, IC_UYARI } from '../veri/selimiye.js';

const SADIRVAN = { x: -0.35, z: 47.1 }; // avlunun tam ortası

function araziY(x, z) {
  const r = Math.hypot(x, z - 20);
  if (r < 165) return -0.06;
  const t = THREE.MathUtils.smoothstep(r, 165, 560);
  return -0.06 + t * t * (8 + 42 * D.fbm(x / 3000 + 0.5, z / 3000 + 0.5, 5, 4, 77));
}

gezintiBaslat({
  ad: { tr: 'Selimiye Camii', en: 'Selimiye Mosque' },
  ses: 'selimiye',
  gunes: { yukseklik: 47, yon: 150 },
  gunesGucu: 2.9,
  yarimKure: 1.05,
  yarimKureGok: 0xf2ebdf, yarimKureYer: 0xb09c7e, ortamIsigi: 0.3,
  sis: [220, 1500],
  golgeAlani: 46,
  baslangic: { x: -0.7, z: 94, bakis: 0 },
  harita: { x0: -100, x1: 100, z0: -115, z1: 155, olcek: 1.6 },

  async kur(ortam) {
    const { sahne, kalite } = ortam;
    ortam.ilerleme(0.02, { tr: 'Çevre hazırlanıyor…', en: 'Preparing the surroundings…' });

    // ---- Arazi, yol, ağaçlar, kasaba ----
    const cimen = D.cimen();
    const zemin = arazi({
      boyut: 2600, parca: 260, yukseklik: araziY, doku: cimen, tekrar: 2600 / 7, geriIt: true,
      renkFn: (x, z) => { const n = D.fbm(x / 400 + 0.5, z / 400 + 0.5, 4, 3, 5); return [0.85 + n * 0.25, 0.88 + n * 0.2, 0.8 + n * 0.15]; },
    });
    sahne.add(zemin);
    const dosemeMat = (doku) => new THREE.MeshStandardMaterial({ map: doku, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 2 });
    // caminin çevresindeki taş döşeli alan (harem) ve kenar taşları
    const H = { x0: -38, x1: 38.5, z0: -38, z1: 79.5 };
    const haremDoku = D.dosemeTasi({ tohum: 5, renk1: [150, 145, 136], renk2: [188, 182, 170] });
    haremDoku.repeat.set((H.x1 - H.x0) / 4, (H.z1 - H.z0) / 4);
    const harem = new THREE.Mesh(new THREE.PlaneGeometry(H.x1 - H.x0, H.z1 - H.z0), dosemeMat(haremDoku));
    harem.rotation.x = -Math.PI / 2; harem.position.set((H.x0 + H.x1) / 2, -0.045, (H.z0 + H.z1) / 2); harem.receiveShadow = true;
    sahne.add(harem);
    {
      const kenar = [];
      const w = H.x1 - H.x0, d = H.z1 - H.z0;
      const yolSol = -4.2, yolSag = 2.8; // kuzeydeki giriş yolu için kenar taşında açıklık
      for (const [sx, sz, x, z] of [
        [w + 0.5, 0.45, (H.x0 + H.x1) / 2, H.z0],
        [yolSol - H.x0, 0.45, (H.x0 + yolSol) / 2, H.z1], [H.x1 - yolSag, 0.45, (yolSag + H.x1) / 2, H.z1],
        [0.45, d, H.x0, (H.z0 + H.z1) / 2], [0.45, d, H.x1, (H.z0 + H.z1) / 2]]) {
        const b = new THREE.BoxGeometry(sx, 0.16, sz); b.translate(x, 0.02, z); kenar.push(b);
      }
      const km = new THREE.Mesh(birlestir(kenar), tasMalzemesi()); km.receiveShadow = true; sahne.add(km);
    }
    // ---- Külliye çevresi: dış avlu, medreseler, arasta, ağaçlar, kasaba ----
    const cevre = cevreKur(ortam, araziY);

    // ---- Caminin dış cephesi ve minareler (tamamı kodla; ölçüler fotogrametrik taramadan) ----
    ortam.ilerleme(0.3, { tr: 'Dış cephe ve minareler kuruluyor…', en: 'Building the façades and minarets…' });
    await new Promise((c) => setTimeout(c, 30));
    const dis = disYapiKur(ortam);
    const disGolgesi = (acik) => dis.golge(acik && kalite !== 'dusuk');

    // ---- Kodla yapılan dış parçalar ----
    ortam.ilerleme(0.88, { tr: 'İç mekân kuruluyor…', en: 'Building the interior…' });
    const disEngeller = [];
    sadirvanKur(sahne, ortam, disEngeller);
    const avlu = avluKur(ortam);
    disKubbeKur(ortam);
    const ic = icMekaniKur(ortam);
    await hatFontuYukle();
    hatlariKur(ortam, ic, IC);

    // ---- Yürüme kuralı ----
    const kapiOnu = { x0: IC.KAPI.xc - 1.62, x1: IC.KAPI.xc + 1.62, z0: IC.KAPI.z1 - 0.05, z1: 25.75 };
    function yurume(x, z) {
      const icY = ic.yurume(x, z);
      if (icY !== undefined) return icY;
      if (x > kapiOnu.x0 && x < kapiOnu.x1 && z > kapiOnu.z0 && z < kapiOnu.z1) {
        return z < 25.1 ? IC.FY : THREE.MathUtils.lerp(IC.FY, AV.YR, (z - 25.1) / (kapiOnu.z1 - 25.1));
      }
      for (const e of disEngeller) if ((x - e.x) ** 2 + (z - e.z) ** 2 < e.r * e.r) return null;
      const avY = avlu.yurume(x, z);
      if (avY !== undefined) return avY;
      if (Math.hypot(x, z - 20) > 160) return null; // dünyanın kenarı
      const disY = dis.yurume(x, z); // cami kütleleri, revaklar, basamaklar, minareler
      if (disY !== undefined) return disY;
      if (cevre.engelde(x, z)) return null;
      return araziY(x, z);
    }
    ortam.yurumeKurali(yurume);

    // ---- Tabelalar ----
    for (const t of [...DIS_TABELALAR, ...IC_TABELALAR]) {
      const [x, y, z] = t.konum;
      const yy = y === 'otomatik' ? (yurume(x, z) ?? 0) : y;
      ortam.tabelaEkle({ ...t, konum: [x, yy, z] });
    }

    // ---- Bölge takibi: avlu / iç mekân bildirimleri ve göz uyumu (pozlama) ----
    let bolge = null, icUyariGosterildi = false, pozlama = ortam.renderer.toneMappingExposure;
    const disPozlama = pozlama;
    ortam.herKare((dt) => {
      const p = ortam.rig.position;
      const yeni = ic.icinde(p.x, p.z) ? 'ic' : (p.x > AV.WD && p.x < AV.ED && p.z > 24.3 && p.z < AV.ND) ? 'avlu' : 'dis';
      if (yeni !== bolge) {
        if (bolge !== null) ortam.arayuz.bolgeGoster(BOLGELER[yeni]);
        bolge = yeni;
        if (yeni === 'ic' && !icUyariGosterildi) { icUyariGosterildi = true; ortam.bildirim(IC_UYARI, 7000); }
        disGolgesi(yeni !== 'ic');
        ortam.golgeAlaniAyarla(yeni === 'ic' ? 34 : 72);
      }
      const hedef = yeni === 'ic' ? disPozlama * 0.98 : disPozlama;
      pozlama += (hedef - pozlama) * Math.min(1, dt * 1.2);
      ortam.renderer.toneMappingExposure = pozlama;
      ic.guncelle(dt);
      for (const f of sularGuncelle) f(dt);
    });

    ortam.ilerleme(1, { tr: 'Hazır!', en: 'Ready!' });
  },
});

const sularGuncelle = [];

// ---- Şadırvan (avlunun ortasındaki abdest çeşmesi) ----
function sadirvanKur(sahne, ortam, engeller) {
  // TDV İslâm Ansiklopedisi: haznesi onaltıgen, üst kısmı geometrik motifli ve ajurlu, kornişi bitkisel motifli;
  // fotoğraflara göre: her yüzde ajurlu üst pano + nişli alt pano ve musluk, üstte kadeh biçimli hazne.
  const { x, z } = SADIRVAN;
  const Y = 1.08;
  const g = new THREE.Group(); g.position.set(x, Y, z); sahne.add(g);
  const kenar = 16, R0 = 2.0;
  const mermerD = D.mermer({ tohum: 21, taban: [226, 220, 210], damar: [160, 150, 140] }); mermerD.repeat.set(1.5, 1.5);
  const mMermer = patina(new THREE.MeshStandardMaterial({ map: mermerD, roughness: 0.45 }), { leke: 0.35, akinti: 0.4, nem: 0.4, zemin: Y });
  const yuz = sadirvanYuzDokusu();
  yuz.renk.repeat.set(kenar, 1); yuz.normal.repeat.set(kenar, 1);
  const mYuz = patina(new THREE.MeshStandardMaterial({ map: yuz.renk, normalMap: yuz.normal, normalScale: new THREE.Vector2(1.4, 1.4), roughness: 0.5 }),
    { leke: 0.35, akinti: 0.45, nem: 0.45, zemin: Y });
  const mKoyu = patina(new THREE.MeshStandardMaterial({ color: 0x9a948a, roughness: 0.8 }), { leke: 0.5, nem: 0.3, zemin: Y });
  const mPirinc = new THREE.MeshStandardMaterial({ color: 0xa88648, roughness: 0.35, metalness: 1 });
  const parca = [];
  const halka = (r0, r1, h, y) => { const c = new THREE.CylinderGeometry(r1, r0, h, kenar); c.rotateY(Math.PI / kenar); c.translate(0, y + h / 2, 0); parca.push(c); };
  halka(R0 + 0.3, R0 + 0.28, 0.12, 0);          // taban basamağı
  halka(R0 + 0.12, R0 + 0.1, 0.18, 0.12);       // kaide silmesi
  halka(R0 + 0.06, R0 + 0.16, 0.12, 1.55);      // korniş alt
  halka(R0 + 0.16, R0 + 0.2, 0.1, 1.67);        // korniş üst
  halka(R0 - 0.1, R0 + 0.05, 0.08, 1.77);       // tabla
  const mm = new THREE.Mesh(birlestir(parca), mMermer); mm.castShadow = true; mm.receiveShadow = true; g.add(mm);
  const govde = new THREE.CylinderGeometry(R0, R0, 1.25, kenar, 1, true); govde.rotateY(Math.PI / kenar); govde.translate(0, 0.3 + 0.625, 0);
  const gm = new THREE.Mesh(govde, mYuz); gm.castShadow = true; gm.receiveShadow = true; g.add(gm);
  // üstteki kadeh biçimli hazne (fıskiye)
  const kadeh = new THREE.LatheGeometry([[0, 0], [0.45, 0], [0.4, 0.08], [0.22, 0.2], [0.18, 0.4], [0.28, 0.48], [0.75, 0.62], [0.82, 0.74], [0.74, 0.76], [0.2, 0.66], [0, 0.66]]
    .map(([a, b]) => new THREE.Vector2(a, b)), 32);
  kadeh.translate(0, 1.85, 0);
  const km = new THREE.Mesh(kadeh, mMermer); km.castShadow = true; g.add(km);
  // korniş: bitkisel motifli bant
  const kornisD = D.kalemIsi({ zemin: '#dcd5c8', a: '#b4ab9b', b: '#c9c1b2', c2: '#a59b8a' }); kornisD.repeat.set(kenar, 1);
  const kb = new THREE.Mesh(new THREE.CylinderGeometry(R0 + 0.165, R0 + 0.065, 0.12, kenar, 1, true), new THREE.MeshStandardMaterial({ map: kornisD, roughness: 0.5 }));
  kb.rotation.y = Math.PI / kenar; kb.position.y = 1.61; g.add(kb);
  // oturma taşları (yüzlerin önünde)
  const tas = new THREE.InstancedMesh(new THREE.BoxGeometry(0.42, 0.34, 0.36), mKoyu, kenar);
  const musluk = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.025, 0.03, 0.2, 8).rotateZ(Math.PI / 2), mPirinc, kenar);
  for (let i = 0; i < kenar; i++) {
    const a = (i + 0.5) / kenar * Math.PI * 2 + Math.PI / kenar - Math.PI / kenar;
    const q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), -a);
    tas.setMatrixAt(i, new THREE.Matrix4().compose(new THREE.Vector3(Math.cos(a) * (R0 + 0.62), 0.17, Math.sin(a) * (R0 + 0.62)), q, new THREE.Vector3(1, 1, 1)));
    musluk.setMatrixAt(i, new THREE.Matrix4().compose(new THREE.Vector3(Math.cos(a) * (R0 + 0.1), 0.62, Math.sin(a) * (R0 + 0.1)), q, new THREE.Vector3(1, 1, 1)));
  }
  tas.castShadow = true; tas.receiveShadow = true; g.add(tas, musluk);
  engeller.push({ x, z, r: R0 + 0.85 });
}

// Taş (dış yüzeylerle aynı renk)
function tasMalzemesi() {
  const d = D.mermer({ tohum: 31, taban: [198, 190, 174], damar: [166, 158, 144] }); d.repeat.set(0.5, 0.5);
  return new THREE.MeshStandardMaterial({ map: d, roughness: 0.85, color: 0xc4bcac });
}

// Şadırvanın her yüzü: çerçeveli pano, üstte ajurlu (delikli) geometrik bölüm, altta sivri kemerli niş
function sadirvanYuzDokusu() {
  const W = 160, H = 256, c = D.tuval(W, H), hc = D.tuval(W, H);
  const g = c.getContext('2d'), hg = hc.getContext('2d');
  const grd = g.createLinearGradient(0, 0, W, 0);
  grd.addColorStop(0, '#d4cdc1'); grd.addColorStop(0.5, '#e9e4da'); grd.addColorStop(1, '#d4cdc1');
  g.fillStyle = grd; g.fillRect(0, 0, W, H);
  hg.fillStyle = '#9a9a9a'; hg.fillRect(0, 0, W, H);
  const cerceve = (gg, renk, h) => { gg.fillStyle = renk; gg.fillRect(0, 0, W, H); };
  void cerceve;
  // çerçeve (kabarık)
  hg.fillStyle = '#ffffff'; hg.fillRect(0, 0, W, 10); hg.fillRect(0, H - 10, W, 10); hg.fillRect(0, 0, 10, H); hg.fillRect(W - 10, 0, 10, H);
  hg.fillRect(0, 96, W, 8);
  g.fillStyle = 'rgba(150,140,128,0.5)'; g.fillRect(10, 10, W - 20, 2); g.fillRect(10, 94, W - 20, 2); g.fillRect(10, 104, W - 20, 2);
  // ajurlu üst bölüm: sekiz kollu yıldız delikler (koyu)
  for (let j = 0; j < 2; j++) for (let i = 0; i < 3; i++) {
    const cx = 32 + i * 48, cy = 34 + j * 38;
    for (const [gg, renk] of [[g, '#2a2622'], [hg, '#202020']]) {
      gg.fillStyle = renk; gg.beginPath();
      for (let k = 0; k < 16; k++) { const rr = k % 2 ? 7 : 15, an = k * Math.PI / 8; gg.lineTo(cx + Math.cos(an) * rr, cy + Math.sin(an) * rr); }
      gg.closePath(); gg.fill();
    }
  }
  // alt pano: sivri kemerli niş (gömme) ve rozet
  for (const [gg, renk, kenar] of [[g, '#cbc4b7', '#a39b8e'], [hg, '#5a5a5a', '#ffffff']]) {
    gg.fillStyle = kenar; gg.beginPath(); gg.moveTo(26, H - 18); gg.lineTo(26, 170); gg.quadraticCurveTo(26, 128, W / 2, 116); gg.quadraticCurveTo(W - 26, 128, W - 26, 170); gg.lineTo(W - 26, H - 18); gg.closePath(); gg.fill();
    gg.fillStyle = renk; gg.beginPath(); gg.moveTo(34, H - 22); gg.lineTo(34, 172); gg.quadraticCurveTo(34, 136, W / 2, 126); gg.quadraticCurveTo(W - 34, 136, W - 34, 172); gg.lineTo(W - 34, H - 22); gg.closePath(); gg.fill();
  }
  g.strokeStyle = '#9d958a'; g.lineWidth = 2;
  for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; g.beginPath(); g.moveTo(W / 2, 160); g.lineTo(W / 2 + Math.cos(a) * 14, 160 + Math.sin(a) * 14); g.stroke(); }
  g.beginPath(); g.arc(W / 2, 160, 15, 0, Math.PI * 2); g.stroke();
  hg.strokeStyle = '#ffffff'; hg.lineWidth = 3; hg.beginPath(); hg.arc(W / 2, 160, 15, 0, Math.PI * 2); hg.stroke();
  const renk = new THREE.CanvasTexture(c); renk.colorSpace = THREE.SRGBColorSpace; renk.wrapS = THREE.RepeatWrapping; renk.anisotropy = 8;
  const normal = D.doku(D.normalHaritasi(hc, 3), { renk: false });
  return { renk, normal };
}

// İSHAK PAŞA SARAYI — harem hamamı (bugünkü hali)
//
// Modeldeki hamam, tek büyük odada havada duran bir kubbe, yuvarlak bir göbek taşı ve dört kurnadan
// ibaretti; gerçeğine benzemiyordu. Bu dosya hamamı kaynaklara ve fotoğraflara göre yeniden kurar:
//  - TDV İslâm Ansiklopedisi: hamam haremin güneyindedir; kubbeli, iki gözlüdür: biri soyunma, diğeri yıkanma yeri.
//  - Karaköse Haber (10.11.2025): soyunmalık sekizgen planlıdır; köşelerde yarım yuvarlak sütunçeler,
//    duvarlarda sivri kemerli nişler vardır; kubbenin bir kısmı çökmüştür.
//  - Wikimedia Commons, Francesco Bini (2022, CC BY-SA 4.0), "hamam 01–11" fotoğrafları: açık renkli kesme
//    taş, sekizgen soyunmalık (geniş ve dar yüzler, her yüzde sivri kemerli niş, dilimli küçük nişler,
//    kafesli pencere, kartuşlu kapı, silmeli korniş), tepesi açık kubbe ve üstünde cam koruma çatısı;
//    yıkanmalıkta "Türk üçgenli" geçiş ve tabanında bazalt kenarlı çukur; moloz taş duvarlı odada bazalt
//    kenarlı havuz; iki kafesli pencere arasında külahlı ocak.
// Ölçüler fotoğraflardan oranlanarak verildi (DOĞRULANACAK). Odaların sırası ve kapıların yeri temsilîdir.
//
// Aynı dosyada harem MUTFAĞI da yeniden kurulur (modelde içi boş uzun bir oda, ortasında bir kazan vardı):
//  - TDV: mutfak yaklaşık 100 m²'dir, dört büyük kemerle örtülüdür; ocağı ve güneye bakan iki penceresi vardır.
//    Mutfağa büyük bir servis holünden geçilir.
//  - Commons, Francesco Bini (2022) "antiche cucine 01–05" ve Dosseman (2012) fotoğrafları: açık renk kesme taş
//    duvarlar is ve nemle sarı-kahve lekeli; koyu bazalt dört sivri kemer birbirini keser, ortada ışık/duman
//    açıklığı kalır; güney duvarında iki bazalt ayak arasında kemerli büyük ocak, iki yanında pencereler ve
//    pencere bölmelerinin üstünde basık bazalt kemerler; kuzey duvarında süslü kemerli niş.
import * as THREE from 'three';

const Y0 = 0.5;                                     // saray döşemesinin üstü
// Hamamın bulunduğu blok (modelde): batı duvarı iç yüzü −44,1; doğu (mutfak) duvarı −33,4; kuzey (koridor) 4,6; güney dış duvar 23,4
export const BLOK = { x0: -44.1, x1: -33.4, z0: 4.6, z1: 23.4 };
const SOY = { x: -37.5, z: 8.43, a: 2.93, b: 3.345, ha: 1.8, hb: 0.8, D: 0.9, ust: 5.4 };   // soyunmalık
const YIK = { x: -37.5, z: 15.36, s: 2.5, ust: 4.0, gecis: 5.2, kasnak: 5.45 };           // yıkanmalık
const CUKUR = { x0: -39.3, x1: -35.7, z0: 13.56, z1: 17.16, k: 0.3, taban: -0.2 };         // yıkanmalık tabanındaki çukur
const HAVUZ = { x0: -44.0, x1: -41.1, z0: 20.0, z1: 23.4, k: 0.3, taban: -0.5 };          // havuz odasındaki havuz
const PENCERE_X = [-39.5, -36.4];                   // güney dış duvardaki iki gerçek pencere (cephedeki pencere sırasıyla aynı yerde)
const OCAK_X = -37.95;
// Mutfak: modeldeki uzun odanın güney kısmı (kuzeyi servis holü olarak kalır)
const MUT = { x0: -32.6, x1: -25.9, z0: 15.9, z1: 23.4, cx: -29.25, cz: 19.65, yay: 3.0, tavan: 7.6, bolme: 15.3 };
const MUT_PENCERE_X = [-31.75, -26.75];

// Döşemede açılan delikler (arazi de burada açılır)
export const HAMAM_DELIKLERI = [
  { x0: CUKUR.x0, x1: CUKUR.x1, z0: CUKUR.z0, z1: CUKUR.z1 },
  { x0: HAVUZ.x0, x1: HAVUZ.x1, z0: HAVUZ.z0, z1: HAVUZ.z1 },
];
// Dış cephede çizilen (sahte) alt pencerelerden bu ikisinin yerine gerçek pencere açılır
export const ATLANAN_PENCERELER = [...PENCERE_X, -30.2, -27.1].map((x) => [x, 1]);
// Hamamın üstüne harem gibi cam koruma çatısı (fotoğraflarda kubbe açıklığından görünür)
export const HAMAM_CATISI = { mn: [-44.6, 9.07, 4.9], mx: [-33.0, 9.72, 23.1] };

export function hamamKur(V, nesneler) {
  const blokta = (o, pay = 0) => o.mn[0] > BLOK.x0 - pay && o.mx[0] < BLOK.x1 + pay && o.mn[2] > BLOK.z0 - pay && o.mx[2] < BLOK.z1 + pay;
  // ---- 1) Modelin uydurma hamam parçalarını kaldır ----
  for (const o of nesneler) {
    if (o.gizli) continue;
    const [x0, y0] = o.mn, y1 = o.mx[1];
    if (blokta(o, 1) && o.anahtar === '52/32' && y0 > 0.4 && y1 < 1.2) o.gizli = true;                   // göbek taşı
    if (blokta(o, 1) && o.anahtar === '64/40' && y0 > 0.4 && y1 < 1.4) o.gizli = true;                   // kurnalar
    if (blokta(o, 1.5) && y0 > 9 && o.f.length / 3 > 100) o.gizli = true;                                 // havada duran kubbe
    // mutfak kapısının hamam tarafına açılmış kanadı (dar geçidi kapatıyordu): kanat, kuşakları, çivileri, kolu
    const mx = o.mx;
    if (x0 > -34.5 && mx[0] < -32.9 && o.mn[2] > 15.0 && mx[2] < 15.8 && y0 > -0.1 && y1 < 3.1) o.gizli = true;
    // mutfak bloğunun doğu kapısının içeri açılmış kanadı (servis holü ile mutfak arasındaki bölmenin içinden geçiyordu)
    if (x0 > -27.0 && mx[0] < -25.4 && o.mn[2] > 15.0 && mx[2] < 15.8 && y0 > -0.1 && y1 < 3.1) o.gizli = true;
    // mutfakta modelin kutu ocağı, kazanı ve tepesindeki silindir baca (yerlerine fotoğraflardaki ocak ve aydınlık feneri gelir)
    const mutfakta = x0 > MUT.x0 - 0.1 && mx[0] < MUT.x1 + 0.1 && o.mn[2] > MUT.z0 - 1 && mx[2] < MUT.z1 + 0.1;
    if (mutfakta && ((o.anahtar === '24/12' && y0 > 0.1 && y0 < 0.3 && y1 > 3 && y1 < 3.5) || o.anahtar === '76/48')) o.gizli = true;
    if (mutfakta && (o.anahtar === '52/32' || o.anahtar === '35/24') && y0 > 9) o.gizli = true;
    if (o.anahtar === '24/12' && Math.abs(x0 + 41.3) < 0.1 && Math.abs(y0 - 8.9) < 0.1) o.gizli = true;   // kubbenin altındaki blok
    if ((o.anahtar === '52/32' || o.anahtar === '35/24') && y0 > 12 && Math.abs((o.mn[0] + o.mx[0]) / 2 + 36.5) < 0.6 && Math.abs((o.mn[2] + o.mx[2]) / 2 - 9.5) < 0.6) o.gizli = true;   // üstündeki fener
  }
  // ---- 2) Döşemede çukur ve havuz için delik; güney dış duvarında pencere ve ocak için yeniden örülen kısım ----
  const kutu8 = (x0, x1, y0, y1, z0, z1) => {
    const b = V.length / 3;
    for (const [x, y, z] of [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]]) V.push(x, y, z);
    const f = [0, 2, 1, 0, 3, 2, 4, 5, 6, 4, 6, 7, 0, 1, 5, 0, 5, 4, 3, 7, 6, 3, 6, 2, 0, 4, 7, 0, 7, 3, 1, 2, 6, 1, 6, 5].map((i) => i + b);
    nesneler.push({ f, nv: 8, mn: [x0, y0, z0], mx: [x1, y1, z1], anahtar: '8/12' });
  };
  const doseme = nesneler.find((o) => !o.gizli && o.anahtar === '24/12' && o.mn[1] === 0 && o.mx[1] === 0.5 && o.mn[0] < -57 && o.mx[0] > 21);
  if (doseme) { doseme.gizli = true; delikliKutu(doseme.mn, doseme.mx, HAMAM_DELIKLERI, kutu8); }
  const gDuvar = nesneler.find((o) => !o.gizli && o.anahtar === '24/12' && Math.abs(o.mn[2] - 23.4) < 0.05 && Math.abs(o.mx[2] - 25.0) < 0.05 && o.mn[0] < -57 && o.mx[0] > 44 && o.mx[1] < 5.5);
  const DX0 = -41.0, DX1 = -35.0;                    // yeniden örülen kesim
  if (gDuvar) gDuvar.gizli = true;

  // ---- Geometri yardımcıları: her parça kapalı bir katı olarak saraya eklenir (çarpışma da buradan) ----
  const ekle = (geo, sinifAd, ek = {}) => {
    const g = geo.index ? geo.toNonIndexed() : geo, p = g.attributes.position, b = V.length / 3;
    const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
    for (let i = 0; i < p.count; i++) {
      const q = [p.getX(i), p.getY(i), p.getZ(i)]; V.push(...q);
      for (let k = 0; k < 3; k++) { mn[k] = Math.min(mn[k], q[k]); mx[k] = Math.max(mx[k], q[k]); }
    }
    nesneler.push({ f: Array.from({ length: p.count }, (_, i) => b + i), nv: p.count, mn, mx, anahtar: 'hamam', sinifAd, ...ek });
  };
  const kutu = (x0, x1, y0, y1, z0, z1, sinifAd) => { const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0); g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); ekle(g, sinifAd); };
  // Düzlemsel bir şekli (u, v) dünyaya yerleştirip kalınlık verir: u → t yönü, v → yukarı, derinlik → n yönü
  const levhaEkle = (sekil, o, t, n, d0, derinlik, sinifAd) => {
    const g = new THREE.ExtrudeGeometry(sekil, { depth: derinlik, bevelEnabled: false, curveSegments: 10 });
    const m = new THREE.Matrix4().makeBasis(new THREE.Vector3(t[0], 0, t[1]), new THREE.Vector3(0, 1, 0), new THREE.Vector3(n[0], 0, n[1]));
    m.setPosition(o[0] + n[0] * d0, 0, o[1] + n[1] * d0);
    g.applyMatrix4(m); ekle(g, sinifAd);
  };
  // Yatay (plan) şekli y0..y1 arasında prizma yapar
  const planEkle = (dis, delikler, y0, y1, sinifAd) => {
    const s = new THREE.Shape(dis.map(([x, z]) => new THREE.Vector2(x, z)));
    for (const d of delikler) s.holes.push(new THREE.Path(d.map(([x, z]) => new THREE.Vector2(x, z))));
    const g = new THREE.ExtrudeGeometry(s, { depth: y1 - y0, bevelEnabled: false, curveSegments: 12 });
    g.applyMatrix4(new THREE.Matrix4().makeBasis(new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, 1, 0)).setPosition(0, y0, 0));
    ekle(g, sinifAd);
  };
  const dikdortgen = (x0, x1, z0, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
  // güney duvarının iki yanı (köşelerindeki parçalar düz kutu: dış yüz eskisiyle aynı düzlemde kalır)
  if (gDuvar) {
    const [x0, y0, z0] = gDuvar.mn, [x1, y1, z1] = gDuvar.mx;
    kutu(x0, DX0, y0, y1, z0, z1, 'tas'); kutu(DX1, MUT.x0, y0, y1, z0, z1, 'tas'); kutu(MUT.x1, x1, y0, y1, z0, z1, 'tas');
  }

  // ---- 3) SOYUNMALIK: geniş (3,6 m) ve dar (1,6 m) yüzlü sekizgen ----
  // yüzler: k=0 doğu, 2 güney, 4 batı, 6 kuzey (geniş); tekler köşegen (dar)
  const yuzler = [];
  for (let k = 0; k < 8; k++) {
    const f = k * Math.PI / 4, n = [Math.cos(f), Math.sin(f)], t = [-Math.sin(f), Math.cos(f)];
    const genis = k % 2 === 0, d = genis ? SOY.a : SOY.b, hl = genis ? SOY.ha : SOY.hb;
    yuzler.push({ k, n, t, hl, genis, o: [SOY.x + n[0] * d, SOY.z + n[1] * d] });
  }
  const L1 = 0.35, L2 = 0.25, L3 = SOY.D - L1 - L2;
  for (const y of yuzler) {
    const nisG = y.genis ? 2.3 : 1.0, nisY = 3.1;                                        // büyük niş genişliği, kemer üzengisi
    const kapi = y.k === 2 || y.k === 6, pencere = y.k === 4, yarik = y.k === 0;
    const kucukNis = y.k % 2 === 1 || y.k === 0;
    const nis = acikliK(0, nisG, Y0, nisY, 'sivri');
    const kapiA = acikliK(0, 1.1, Y0, 1.95, 'yuvarlak');
    const pencereA = acikliK(0, 0.75, 1.55, 2.6, 'yuvarlak', true);
    const dilimli = acikliK(y.k === 0 ? 0.55 : 0, 0.5, 1.75, 2.3, 'dilimli', true);
    const yarikA = kapaliDikdortgen(-0.75, -0.4, 1.4, 2.5);
    levhaEkle(levha(-y.hl, y.hl, Y0, SOY.ust, [nis], []), y.o, y.t, y.n, 0, L1, 'hTas');
    levhaEkle(levha(-y.hl, y.hl, Y0, SOY.ust, kapi ? [kapiA] : [], [...(pencere ? [pencereA] : []), ...(kucukNis ? [dilimli] : []), ...(yarik ? [yarikA] : [])]), y.o, y.t, y.n, L1, L2, 'hTas');
    levhaEkle(levha(-y.hl, y.hl, Y0, SOY.ust, kapi ? [kapiA] : [], pencere ? [pencereA] : []), y.o, y.t, y.n, L1 + L2, L3, 'hTas');
    // kemer silmesi (nişin sivri kemerini çevreleyen hafif çıkıntılı taş)
    levhaEkle(kemerHalkasi(0, nisG, nisY, 0.16), y.o, y.t, y.n, -0.04, 0.04, 'hSus');
    // nişin iki yanında yarım yuvarlak sütunçeler (fotoğraflardaki gibi kaideli ve iki kat başlıklı)
    for (const s of [-1, 1]) {
      const u = s * (nisG / 2 + 0.1);
      sutunce(y.o[0] + y.t[0] * u - y.n[0] * 0.07, y.o[1] + y.t[1] * u - y.n[1] * 0.07, Y0, nisY, 0.085, false, -y.k * Math.PI / 4);
    }
    if (pencere) parmaklik(y, L1 + L2 + L3 * 0.5, 0, 0.75, 1.55, 2.6 + 0.3);
    if (kapi) {
      // kapının iki yanında ince sütunçeler, üstünde kartuş (h05)
      for (const s of [-1, 1]) { const u = s * 0.63; sutunce(y.o[0] + y.t[0] * u + y.n[0] * (L1 - 0.06), y.o[1] + y.t[1] * u + y.n[1] * (L1 - 0.06), Y0, 1.95, 0.055, true); }
      levhaEkle(kartus(0, 3.45), y.o, y.t, y.n, L1 - 0.04, 0.04, 'hSus');
    }
  }
  // köşe dolguları: komşu iki yüzün kalın duvarları arasındaki kama ve dış kareye kadar olan üçgenler
  const K = SOY.D, KARE = SOY.a + K;
  for (let k = 0; k < 8; k++) {
    const A = yuzler[k], B = yuzler[(k + 1) % 8];
    const ci = [A.o[0] + A.t[0] * A.hl, A.o[1] + A.t[1] * A.hl];
    const nn = [A.n[0] + B.n[0], A.n[1] + B.n[1]], c = 1 + A.n[0] * B.n[0] + A.n[1] * B.n[1];
    const co = [ci[0] + nn[0] * K / c, ci[1] + nn[1] * K / c];
    planEkle([ci, [ci[0] + A.n[0] * K, ci[1] + A.n[1] * K], co, [ci[0] + B.n[0] * K, ci[1] + B.n[1] * K]], [], Y0, SOY.ust, 'hTas');
    if (k % 2 === 1) {                                          // köşegen yüzün arkası: karenin köşesine kadar
      const ko = [SOY.x + Math.sign(A.n[0]) * KARE, SOY.z + Math.sign(A.n[1]) * KARE];   // dış karenin köşesi
      // bu köşegenin iki ucundaki kama köşeleri (dış kare kenarları üzerinde)
      const P = yuzler[k - 1], ciA = [P.o[0] + P.t[0] * P.hl, P.o[1] + P.t[1] * P.hl];
      const nn2 = [P.n[0] + A.n[0], P.n[1] + A.n[1]], c2 = 1 + P.n[0] * A.n[0] + P.n[1] * A.n[1];
      const coA = [ciA[0] + nn2[0] * K / c2, ciA[1] + nn2[1] * K / c2];
      planEkle([coA, co, ko], [], Y0, SOY.ust, 'hTas');
    }
  }
  // doğu duvarıyla arada kalan 27 cm'lik aralık
  kutu(SOY.x + KARE, BLOK.x1 + 0.02, Y0, SOY.ust, SOY.z - KARE, SOY.z + KARE, 'hTas');
  // korniş (iki kademeli silme) ve döşeme
  function kose(ek) {                                            // ek: yüzlerden dışa (+) / içe (−) öteleme
    const p = [];
    for (let k = 0; k < 8; k++) {
      const A = yuzler[k], B = yuzler[(k + 1) % 8];
      const ci = [A.o[0] + A.t[0] * A.hl, A.o[1] + A.t[1] * A.hl];
      const nn = [A.n[0] + B.n[0], A.n[1] + B.n[1]], c = 1 + A.n[0] * B.n[0] + A.n[1] * B.n[1];
      p.push([ci[0] + nn[0] * ek / c, ci[1] + nn[1] * ek / c]);
    }
    return p;
  }
  planEkle(kose(0.05), [kose(-0.13)], 5.0, 5.14, 'hSus');
  planEkle(kose(0.05), [kose(-0.07)], 5.14, 5.24, 'hSus');
  planEkle(kose(0), [], Y0, Y0 + 0.03, 'hZemin');
  // kubbe: tepesi çökmüş, açık (bugün üstünde cam koruma çatısı var)
  kubbe(SOY.x, SOY.z, SOY.ust, SOY.a, 3.5, 1.1);

  // ---- 4) YIKANMALIK: kare oda, "Türk üçgenli" geçiş, kubbe; tabanında bazalt kenarlı çukur ----
  const xi0 = YIK.x - YIK.s, xi1 = YIK.x + YIK.s, zi0 = YIK.z - YIK.s, zi1 = YIK.z + YIK.s;   // iç yüzler
  const xd0 = xi0 - 0.5, xd1 = xi1 + 0.5, zd0 = SOY.z + KARE, zd1 = zi1 + 0.6;                // dış yüzler
  const kapiY = acikliK(0, 1.1, Y0, 1.95, 'yuvarlak');
  // kuzey ve güney duvarları (x boyunca), batı ve doğu duvarları (z boyunca)
  levhaEkle(levha(xi0 - YIK.x, xi1 - YIK.x, Y0, YIK.ust, [kapiY], []), [YIK.x, zd0], [1, 0], [0, 1], 0, zi0 - zd0, 'hTas');
  levhaEkle(levha(xi0 - YIK.x, xi1 - YIK.x, Y0, YIK.ust, [kapiY], []), [YIK.x, zi1], [1, 0], [0, 1], 0, 0.4, 'hTas');
  levhaEkle(levha(xi0 - YIK.x, xi1 - YIK.x, Y0, YIK.ust, [kapiY], []), [YIK.x, zi1 + 0.4], [1, 0], [0, 1], 0, 0.2, 'moloz');   // havuz odasına bakan yüzü moloz taş
  const batiP = kapaliDikdortgen(-0.35, 0.35, 2.0, 3.1), doguP = kapaliDikdortgen(-0.3, 0.3, 3.2, 3.75);
  levhaEkle(levha(zd0 - YIK.z, zd1 - YIK.z, Y0, YIK.ust, [], [batiP]), [xd0, YIK.z], [0, 1], [1, 0], 0, 0.5, 'hTas');
  levhaEkle(levha(zd0 - YIK.z, zd1 - YIK.z, Y0, YIK.ust, [], [doguP]), [xi1, YIK.z], [0, 1], [1, 0], 0, 0.5, 'hTas');
  levhaEkle(cerceve(-0.35, 0.35, 2.0, 3.1, 0.12), [xi0, YIK.z], [0, 1], [1, 0], 0, 0.05, 'hSus');   // h08: silmeli pencere çerçevesi
  parmaklik({ o: [xi1, YIK.z], t: [0, 1], n: [1, 0] }, 0.25, 0, 0.6, 3.2, 3.75);
  // Türk üçgenleri ile kareden on altıgene geçiş + kasnak + kubbe
  turkUcgenleri(YIK.x, YIK.z, YIK.s, YIK.ust, YIK.gecis, [xd0, xd1, zd0, zd1]);
  planEkle(dikdortgen(xd0, xd1, zd0, zd1), [cokgen(YIK.x, YIK.z, YIK.s, 16, Math.PI / 16)], YIK.gecis, YIK.kasnak, 'hTas');
  kubbe(YIK.x, YIK.z, YIK.kasnak, YIK.s, 2.85, 0.5);
  // taban: kenarda taş seki, ortada bazalt duvarlı çukur (bugün ısıtma boşluğu açıkta)
  const C = CUKUR, ci = [C.x0 + C.k, C.x1 - C.k, C.z0 + C.k, C.z1 - C.k];
  planEkle(dikdortgen(xi0, xi1, zi0, zi1), [dikdortgen(C.x0, C.x1, C.z0, C.z1)], Y0, Y0 + 0.03, 'hZemin');
  planEkle(dikdortgen(C.x0, C.x1, C.z0, C.z1), [dikdortgen(...ci)], C.taban, Y0 + 0.03, 'bazalt');
  kutu(ci[0], ci[1], C.taban - 0.1, C.taban, ci[2], ci[3], 'hZemin');
  kutu(YIK.x - 0.22, YIK.x + 0.22, C.taban, C.taban + 0.45, ci[3] - 0.02, ci[3] + 0.001, 'demir');   // güney duvarındaki ısıtma ağzı (kararmış)

  // ---- 5) HAVUZ ODASI: moloz taş duvarlar, bazalt kenarlı havuz, iki pencere arasında külahlı ocak ----
  const H = HAVUZ, hi = [H.x0 + H.k, H.x1 - H.k, H.z0 + H.k, H.z1 - H.k];
  planEkle(dikdortgen(H.x0, H.x1, H.z0, H.z1), [dikdortgen(...hi)], H.taban, Y0, 'hTas');
  planEkle(dikdortgen(H.x0, H.x1, H.z0, H.z1), [dikdortgen(...hi)], Y0, Y0 + 0.12, 'bazalt');
  kutu(hi[0], hi[1], H.taban - 0.1, H.taban, hi[2], hi[3], 'hZemin');
  planEkle(dikdortgen(BLOK.x0, BLOK.x1, zd1, H.z0), [], Y0, Y0 + 0.03, 'zemin');
  planEkle(dikdortgen(H.x1, BLOK.x1, H.z0, BLOK.z1), [], Y0, Y0 + 0.03, 'zemin');
  planEkle(dikdortgen(BLOK.x0, H.x0, H.z0, BLOK.z1), [], Y0, Y0 + 0.03, 'zemin');
  // güney duvarının yeniden örülen kesimi: iç katman (niş), dış katman (pencere)
  const nisler = PENCERE_X.map((x) => acikliK(x, 1.2, 1.05, 2.75, 'yuvarlak', true));
  const pencereler = PENCERE_X.map((x) => kapaliDikdortgen(x - 0.3, x + 0.3, 1.1, 2.1));
  levhaEkle(levha(DX0, DX1, 0, 5.2, [], nisler), [0, 23.4], [1, 0], [0, 1], 0, 0.75, 'tas');
  levhaEkle(levha(DX0, DX1, 0, 5.2, [], pencereler), [0, 24.15], [1, 0], [0, 1], 0, 0.85, 'tas');
  for (const x of PENCERE_X) {
    parmaklik({ o: [0, 24.15], t: [1, 0], n: [0, 1] }, 0.3, x, 0.6, 1.1, 2.1);
    kutu(x - 0.6, x + 0.6, 2.1, 2.24, 23.95, 24.15, 'ahsap');                        // pencere üstündeki ahşap hatıl
  }
  // moloz taş kaplama (iç yüzler): batı ve doğu duvarları, güney duvarının niş üstü
  levhaEkle(levha(zd1 - 20, BLOK.z1 - 20, Y0, 5.2, [], []), [BLOK.x0 + 0.02, 20], [0, 1], [-1, 0], 0, 0.02, 'moloz');
  levhaEkle(levha(zd1 - 20, BLOK.z1 - 20, Y0, 5.2, [], []), [BLOK.x1 - 0.02, 20], [0, 1], [1, 0], 0, 0.02, 'moloz');
  levhaEkle(levha(BLOK.x0, BLOK.x1, 3.7, 5.2, [], []), [0, 23.4 - 0.02], [1, 0], [0, 1], 0, 0.02, 'moloz');
  // ocak (h11): ocak gövdesi, kararmış ağız, üç halkalı yarım silindir ve külah
  {
    const govde = new THREE.Shape([new THREE.Vector2(-0.5, Y0), new THREE.Vector2(-0.3, Y0), new THREE.Vector2(-0.3, 1.32), new THREE.Vector2(0.3, 1.32), new THREE.Vector2(0.3, Y0), new THREE.Vector2(0.5, Y0), new THREE.Vector2(0.5, 1.5), new THREE.Vector2(-0.5, 1.5)]);
    levhaEkle(govde, [OCAK_X, 23.4], [1, 0], [0, -1], 0, 0.5, 'tas');
    kutu(OCAK_X - 0.3, OCAK_X + 0.3, Y0, 1.32, 23.36, 23.4, 'bazalt');
    kutu(OCAK_X - 0.32, OCAK_X + 0.32, Y0, Y0 + 0.02, 22.9, 23.4, 'bazalt');
    const pr = [[0.001, 1.5], [0.5, 1.5], [0.5, 1.56], [0.54, 1.59], [0.5, 1.62], [0.5, 1.84], [0.54, 1.87], [0.5, 1.9], [0.5, 2.12], [0.54, 2.15], [0.5, 2.18], [0.5, 2.3], [0.36, 2.9], [0.2, 3.4], [0.09, 3.68], [0.12, 3.74], [0.09, 3.8], [0.001, 3.82]];
    const g = new THREE.LatheGeometry(pr.map(([r, y]) => new THREE.Vector2(r, y)), 20, Math.PI / 2, Math.PI);
    g.translate(OCAK_X, 0, 23.4); ekle(g, 'tas');
    const tepe = new THREE.ConeGeometry(0.11, 0.3, 4); tepe.rotateY(Math.PI / 4); tepe.translate(OCAK_X, 3.97, 23.34); ekle(tepe, 'tas');
  }

  // ---- 6) MUTFAK: dört kesişen bazalt kemer, ortada aydınlık feneri, iki bazalt ayak arasında ocak ----
  {
    const M = MUT, cx = M.cx, cz = M.cz;
    // servis holü ile mutfak arasındaki bölme: batı ucunda kapı; mutfak yüzünde süslü kemerli niş (m1)
    const kapiM = acikliK(-31.6 - cx, 1.0, Y0, 2.1, 'yuvarlak');
    const cesme = acikliK(0, 1.4, 1.0, 2.5, 'sivri', true);
    levhaEkle(levha(M.x0 - cx, M.x1 - cx, Y0, M.tavan + 0.3, [kapiM], []), [cx, M.bolme], [1, 0], [0, 1], 0, 0.3, 'mutfak');
    levhaEkle(levha(M.x0 - cx, M.x1 - cx, Y0, M.tavan + 0.3, [kapiM], [cesme]), [cx, M.bolme + 0.3], [1, 0], [0, 1], 0, 0.3, 'mutfak');
    levhaEkle(kemerHalkasi(0, 1.4, 2.5, 0.14), [cx, M.z0], [1, 0], [0, 1], 0, 0.04, 'hSus');                    // geometrik bordürlü kemer
    kutu(cx - 0.75, cx + 0.75, 1.0, 1.12, M.z0 - 0.3, M.z0 + 0.06, 'hSus');                                       // niş içindeki taş raf
    kutu(cx - 0.6, cx + 0.6, 3.6, 4.15, M.z0 - 0.01, M.z0 + 0.04, 'hSus');                                        // kitabe taşı
    // dört kemer (bazalt): ikisi kuzey-güney, ikisi doğu-batı doğrultusunda; ayakları duvarlara yaslı
    for (const s of [-1, 1]) {
      const x = cx + s * 1.35;
      levhaEkle(levha(M.z0 - cz, M.z1 - cz, Y0, M.tavan, [acikliK(0, (M.z1 - M.z0) - 1.2, Y0, M.yay, 'sivri', false, 0.62)], []), [x - 0.3, cz], [0, 1], [1, 0], 0, 0.6, 'bazalt');
      const z = cz + s * 1.4;
      levhaEkle(levha(M.x0 - cx, M.x1 - cx, Y0, M.tavan, [acikliK(0, (M.x1 - M.x0) - 1.2, Y0, M.yay, 'sivri', false, 0.62)], []), [cx, z - 0.3], [1, 0], [0, 1], 0, 0.6, 'bazalt');
    }
    // tavan (kemerlerin arasındaki örtü) ve ortadaki aydınlık / duman açıklığının feneri
    const ac = [cx - 1.05, cx + 1.05, cz - 1.1, cz + 1.1];
    planEkle(dikdortgen(M.x0, M.x1, M.z0, M.z1), [dikdortgen(...ac)], M.tavan, M.tavan + 0.3, 'mutfak');
    const ft = M.tavan + 0.3, fu = ft + 0.9;
    kutu(ac[0] - 0.25, ac[0], ft, fu, ac[2] - 0.25, ac[3] + 0.25, 'mutfak'); kutu(ac[1], ac[1] + 0.25, ft, fu, ac[2] - 0.25, ac[3] + 0.25, 'mutfak');
    kutu(ac[0], ac[1], ft, fu, ac[2] - 0.25, ac[2], 'mutfak'); kutu(ac[0], ac[1], ft, fu, ac[3], ac[3] + 0.25, 'mutfak');
    // güney duvarı: iki pencere (dış duvar bu kesimde yeniden örülür)
    const pen = MUT_PENCERE_X.map((x) => acikliK(x, 0.8, 1.05, 2.15, 'yuvarlak', true));
    levhaEkle(levha(M.x0, M.x1, 0, 5.2, [], pen), [0, 23.4], [1, 0], [0, 1], 0, 1.6, 'tas');
    // ocak: iki ayak arasında, basık kemerli büyük ağız; arkası isli
    const agiz = acikliK(0, 1.5, Y0, 1.5, 'basik');
    levhaEkle(levha(-1.05, 1.05, Y0, M.yay, [agiz], []), [cx, M.z1], [1, 0], [0, -1], 0, 0.65, 'bazalt');
    kutu(cx - 0.75, cx + 0.75, Y0, 1.9, M.z1 - 0.04, M.z1 - 0.02, 'demir');
    kutu(cx - 0.75, cx + 0.75, Y0, Y0 + 0.12, M.z1 - 0.65, M.z1 - 0.04, 'bazalt');
    // pencere bölmelerinin üstündeki basık bazalt kemerler (ayaktan yan duvara)
    for (const [a, b] of [[M.x0, cx - 1.65], [cx + 1.65, M.x1]]) levhaEkle(segmentHalka(a, b, 2.35, 0.45, 0.42), [0, M.z1], [1, 0], [0, -1], 0, 0.55, 'bazalt');
    // bugünkü hali: kemerleri ve duvarları birbirine bağlayan siyah çelik gergi çubukları (2022 fotoğrafları)
    for (const z of [17.0, cz, 22.3]) kutu(M.x0, M.x1, 5.85, 5.92, z - 0.035, z + 0.035, 'demir');
    for (const x of [-31.5, cx, -27.0]) kutu(x - 0.035, x + 0.035, 6.05, 6.12, M.z0, M.z1, 'demir');
    // iç yüz kaplamaları: lekeli açık renk kesme taş (batı, doğu, güney)
    levhaEkle(levha(M.z0 - cz, M.z1 - cz, Y0, M.tavan, [], []), [M.x0, cz], [0, 1], [1, 0], 0, 0.02, 'mutfak');
    levhaEkle(levha(M.z0 - cz, M.z1 - cz, Y0, M.tavan, [], []), [M.x1, cz], [0, 1], [-1, 0], 0, 0.02, 'mutfak');
    levhaEkle(levha(M.x0, M.x1, Y0, M.tavan, [], pen), [0, M.z1], [1, 0], [0, -1], 0, 0.02, 'mutfak');
  }

  // ---- 7) Hamam ayrıntıları ----
  // a) Cehennemlik (alttan ısıtma): yıkanmalık çukurunun dibinde, döşemeyi taşıyan tuğla ayaklar (pilpaye).
  //    Osmanlı hamamlarında sıcaklık bölümünün döşemesi bu ayaklara oturur; külhandan gelen sıcak duman
  //    ayakların arasında dolaşıp döşemeyi ısıtır. Bugün döşeme çöktüğü için ayaklar görünür (temsilî düzen).
  {
    const A = 0.24, ARA = 0.6, ust = Y0 - 0.12;
    for (let x = ci[0] + 0.35; x < ci[1] - 0.2; x += ARA) for (let z = ci[2] + 0.35; z < ci[3] - 0.2; z += ARA) {
      const kirik = Math.abs(Math.sin(x * 12.9898 + z * 78.233)) % 1;        // bazıları yıkılmış, kısa kalmış
      const boy = kirik < 0.3 ? 0.2 + kirik : ust - C.taban;
      kutu(x - A / 2, x + A / 2, C.taban, C.taban + boy, z - A / 2, z + A / 2, 'tugla');
      if (kirik >= 0.3) kutu(x - 0.2, x + 0.2, C.taban + boy, C.taban + boy + 0.05, z - 0.2, z + 0.2, 'tugla');   // üstündeki kare tuğla başlık
    }
    // külhandan gelen sıcak hava kanalının ağzı (güney duvarı) zaten var; yanına is lekesi
    kutu(ci[0] + 0.02, ci[1] - 0.02, C.taban + 0.001, C.taban + 0.004, ci[2] + 0.02, ci[3] - 0.02, 'is');
  }
  // b) Fil gözleri: kubbelerde ışığın süzüldüğü yıldız biçimli küçük cam delikler (iki sıra)
  {
    const yildiz = (r1, r2, n) => {
      const s = new THREE.Shape();
      for (let i = 0; i <= 2 * n; i++) { const a = i * Math.PI / n, r = i % 2 ? r2 : r1; (i ? s.lineTo : s.moveTo).call(s, Math.cos(a) * r, Math.sin(a) * r); }
      return s;
    };
    const filGozu = (cx, cz, y0, R, aci, yon, r) => {
      const p = new THREE.Vector3(cx + Math.cos(yon) * Math.cos(aci) * (R - 0.012), y0 + Math.sin(aci) * (R - 0.012), cz + Math.sin(yon) * Math.cos(aci) * (R - 0.012));
      const merkez = new THREE.Vector3(cx, y0, cz);
      const g = new THREE.ExtrudeGeometry(yildiz(r, r * 0.55, 8), { depth: 0.03, bevelEnabled: false });
      g.translate(0, 0, -0.015);
      g.applyMatrix4(new THREE.Matrix4().lookAt(p, merkez, new THREE.Vector3(0, 1, 0)).setPosition(p));
      ekle(g, 'filgozu');
      // gözün çevresindeki koyu harç halkası
      const h = new THREE.RingGeometry(r * 1.02, r * 1.35, 16); h.translate(0, 0, 0.006);
      h.applyMatrix4(new THREE.Matrix4().lookAt(p, merkez, new THREE.Vector3(0, 1, 0)).setPosition(p));
      ekle(h, 'hSus');
    };
    for (let i = 0; i < 12; i++) filGozu(YIK.x, YIK.z, YIK.kasnak, YIK.s, 0.72, i * Math.PI / 6, 0.12);
    for (let i = 0; i < 16; i++) filGozu(SOY.x, SOY.z, SOY.ust, SOY.a, 0.62, (i + 0.5) * Math.PI / 8, 0.13);
  }
  // c) Soyunmalıkta nişlerin dibinde taş sekiler (oturup soyunulan yerler); kapı yüzlerinde yok
  for (const y of yuzler) {
    if (y.k === 2 || y.k === 6) continue;
    const w = y.genis ? 2.3 : 1.0, dis = 0.32, h = 0.45;
    const g = new THREE.BoxGeometry(w, h, L1 + dis);
    g.translate(0, Y0 + h / 2, (L1 - dis) / 2 - 0.0);
    g.applyMatrix4(new THREE.Matrix4().makeBasis(new THREE.Vector3(y.t[0], 0, y.t[1]), new THREE.Vector3(0, 1, 0), new THREE.Vector3(y.n[0], 0, y.n[1])).setPosition(y.o[0], 0, y.o[1]));
    ekle(g, 'hSus');
    // sekinin önündeki yuvarlatılmış taş kenar (silme)
    const s = new THREE.CylinderGeometry(0.05, 0.05, w, 8); s.rotateZ(Math.PI / 2); s.translate(0, Y0 + h - 0.03, -dis + 0.02);
    s.applyMatrix4(new THREE.Matrix4().makeBasis(new THREE.Vector3(y.t[0], 0, y.t[1]), new THREE.Vector3(0, 1, 0), new THREE.Vector3(y.n[0], 0, y.n[1])).setPosition(y.o[0], 0, y.o[1]));
    ekle(s, 'hSus');
  }
  // d) Havuz odasında duvara gömülü pişmiş toprak su künkleri (suyu havuza ve kurnalara taşıyan borular);
  //    sıvası dökülmüş duvarda yer yer açıkta, bir parçası kırık
  {
    const kunk = (x0, x1, y, z) => {
      for (let x = x0; x < x1 - 0.05; x += 0.42) {
        const L = Math.min(0.4, x1 - x), b = new THREE.CylinderGeometry(0.055, 0.055, L, 10); b.rotateZ(Math.PI / 2); b.translate(x + L / 2, y, z); ekle(b, 'kunk');
        const ag = new THREE.CylinderGeometry(0.07, 0.07, 0.06, 10); ag.rotateZ(Math.PI / 2); ag.translate(x + L - 0.03, y, z); ekle(ag, 'kunk');   // iki künkün birleştiği geniş ağız
      }
    };
    const KZ = BLOK.z1 - 0.025;                                                 // künkler duvara yarı gömülü
    kunk(BLOK.x0 + 0.05, -41.6, 2.9, KZ);
    kunk(-41.0, -40.2, 2.9, KZ);                                   // kırık parça
    const dus = new THREE.CylinderGeometry(0.055, 0.055, 2.3, 10); dus.translate(-41.55, 2.9 - 1.15 + 0.06, KZ); ekle(dus, 'kunk');   // havuza inen düşey künk
    // havuza su döken taş lüle
    kutu(-41.72, -41.38, Y0 + 0.5, Y0 + 0.74, BLOK.z1 - 0.12, BLOK.z1, 'bazalt');
    const lule = new THREE.CylinderGeometry(0.03, 0.035, 0.2, 8); lule.rotateX(Math.PI / 2); lule.translate(-41.55, Y0 + 0.6, BLOK.z1 - 0.2); ekle(lule, 'demir');
  }

  // Yürüme: çukura ve havuza girilmez (çıkışı olmayan derinlikler)
  const engeller = [
    { x0: ci[0] - 0.05, x1: ci[1] + 0.05, z0: ci[2] - 0.05, z1: ci[3] + 0.05, y1: 99 },
    { x0: hi[0] - 0.05, x1: hi[1] + 0.05, z0: hi[2] - 0.05, z1: hi[3] + 0.05, y1: 99 },
  ];
  return { engeller };

  // ---------- iç yardımcılar ----------
  function sutunce(x, z, yAlt, yUst, r, kucuk = false, aci = 0) {
    const b = kucuk ? 0.1 : 0.32;                           // kaide yüksekliği
    const pr = [[0.001, yAlt], [r * 1.7, yAlt], [r * 1.7, yAlt + b * 0.3], [r * 1.35, yAlt + b * 0.45], [r * 1.6, yAlt + b * 0.65], [r * 1.25, yAlt + b], [r, yAlt + b + 0.04], [r, yUst - 0.02], [0.001, yUst - 0.02]];
    const g = new THREE.LatheGeometry(pr.map(([a, y]) => new THREE.Vector2(a, y)), 10); g.translate(x, 0, z); ekle(g, 'hSus');
    if (kucuk) { const s = new THREE.SphereGeometry(r * 1.3, 8, 6); s.translate(x, yUst + 0.03, z); ekle(s, 'hSus'); return; }
    // iki kademeli kare başlık (duvara paralel)
    for (const [w, y0, y1] of [[0.26, yUst - 0.24, yUst - 0.13], [0.32, yUst - 0.11, yUst]]) {
      const k = new THREE.BoxGeometry(w, y1 - y0, w); k.rotateY(aci); k.translate(x, (y0 + y1) / 2, z); ekle(k, 'hSus');
    }
  }
  function parmaklik(y, d, u0, w, v0, v1) {                  // kare ızgaralı demir parmaklık
    const nx = Math.max(2, Math.round(w / 0.16)), ny = Math.max(2, Math.round((v1 - v0) / 0.16));
    const yer = (u, v) => [y.o[0] + y.t[0] * u + y.n[0] * d, v, y.o[1] + y.t[1] * u + y.n[1] * d];
    for (let i = 1; i < nx; i++) { const [x, , z] = yer(u0 - w / 2 + i * w / nx, 0); kutu(x - 0.012, x + 0.012, v0, v1, z - 0.012, z + 0.012, 'demir'); }
    for (let j = 1; j < ny; j++) {
      const v = v0 + j * (v1 - v0) / ny, a = yer(u0 - w / 2, v), b = yer(u0 + w / 2, v);
      kutu(Math.min(a[0], b[0]) - 0.012, Math.max(a[0], b[0]) + 0.012, v - 0.012, v + 0.012, Math.min(a[2], b[2]) - 0.012, Math.max(a[2], b[2]) + 0.012, 'demir');
    }
  }
  function kubbe(x, z, y0, Ri, Ro, ro) {
    const hi = Math.sqrt(Ri * Ri - ro * ro), roDis = Math.sqrt(Ro * Ro - hi * hi), n = 14, pr = [];
    for (let i = 0; i <= n; i++) { const a = Math.asin(hi / Ri) * i / n; pr.push([Ri * Math.cos(a), Ri * Math.sin(a)]); }
    pr.push([roDis, hi]);
    const aD = Math.asin(hi / Ro);
    for (let i = n; i >= 0; i--) { const a = aD * i / n; pr.push([Ro * Math.cos(a), Ro * Math.sin(a)]); }
    pr.push([Ri, 0]);                                          // profil kapansın (kubbe kapalı bir katı olsun)
    const g = new THREE.LatheGeometry(pr.map(([r, y]) => new THREE.Vector2(r, y)), 40);
    g.translate(x, y0, z); ekle(g, 'hTas');
    // açıklığın kenarında kırık taş sırası (kubbenin çöken tepesi)
    const kenar = new THREE.TorusGeometry((ro + roDis) / 2, (roDis - ro) / 2 * 0.9, 5, 28); kenar.rotateX(Math.PI / 2); kenar.translate(x, y0 + hi, z); ekle(kenar, 'hTas');
  }
  function turkUcgenleri(x, z, s, ya, yb, dis) {
    const N = 16, B = [], T = [];
    for (let i = 0; i < N; i++) {
      const a = i * 2 * Math.PI / N, c = Math.cos(a), si = Math.sin(a), m = s / Math.max(Math.abs(c), Math.abs(si));
      B.push([x + c * m, ya, z + si * m]);
      const a2 = a + Math.PI / N; T.push([x + Math.cos(a2) * s, yb, z + Math.sin(a2) * s]);
    }
    const P = [];
    const uc = (p, q, r) => P.push(...p, ...q, ...r);
    for (let i = 0; i < N; i++) { const j = (i + 1) % N; uc(B[i], B[j], T[i]); uc(T[i], B[j], T[j]); }
    // dış yüzler ve alt / üst halkalar
    const [x0, x1, z0, z1] = dis, D4 = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
    for (let i = 0; i < 4; i++) { const [a0, b0] = D4[i], [a1, b1] = D4[(i + 1) % 4]; uc([a0, ya, b0], [a1, ya, b1], [a1, yb, b1]); uc([a0, ya, b0], [a1, yb, b1], [a0, yb, b0]); }
    const halka = (ic, y) => {
      const kont = D4.map(([a, b]) => new THREE.Vector2(a, b)), del = ic.map(([a, , b]) => new THREE.Vector2(a, b));
      const ucg = THREE.ShapeUtils.triangulateShape(kont, [del]), tum = [...kont, ...del];
      for (const [a, b, c] of ucg) uc([tum[a].x, y, tum[a].y], [tum[b].x, y, tum[b].y], [tum[c].x, y, tum[c].y]);
    };
    halka(B, ya); halka(T, yb);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); ekle(g, 'hTas');
    // üçgenlerin kenarlarındaki yuvarlak silmeler (h02, h08)
    const cubuk = (p, q, r) => {
      const a = new THREE.Vector3(...p), b = new THREE.Vector3(...q), m = a.clone().add(b).multiplyScalar(0.5), L = a.distanceTo(b);
      const ic = new THREE.Vector3(x - m.x, 0, z - m.z).setLength(0.035); m.add(ic);
      const c = new THREE.CylinderGeometry(r, r, L, 6); c.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize())); c.translate(m.x, m.y, m.z); ekle(c, 'hSus');
    };
    for (let i = 0; i < N; i++) { const j = (i + 1) % N; cubuk(B[j], T[i], 0.05); cubuk(B[j], T[j], 0.05); cubuk(T[i], T[j], 0.055); }
  }
}

// ---- Şekil yardımcıları (u: yüz boyunca, v: yükseklik) ----
// Açıklık çizgisi: (cx ± w/2) arasında, yAlt'tan üzengiye (ys) dik, üstü kemerli
function acikliK(cx, w, yAlt, ys, tip, kapali = false, k = 0.8) {
  const h = w / 2, p = [new THREE.Vector2(cx - h, yAlt), new THREE.Vector2(cx - h, ys)];
  const yay = (mx, my, r, a0, a1, n = 10) => { for (let i = 1; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push(new THREE.Vector2(mx + r * Math.cos(a), my + r * Math.sin(a))); } };
  if (tip === 'yuvarlak') yay(cx, ys, h, Math.PI, 0, 16);
  else if (tip === 'sivri') {
    const r = k * w, th = Math.acos((h - r) / r);
    yay(cx - h + r, ys, r, Math.PI, th, 14); yay(cx + h - r, ys, r, Math.PI - th, 0, 14);
  } else if (tip === 'basik') {                                // basık (yayvan) kemer: yükseklik genişliğin dörtte biri
    const f = w / 4, R = (h * h + f * f) / (2 * f), a = Math.asin(h / R);
    yay(cx, ys - (R - f), R, Math.PI / 2 + a, Math.PI / 2 - a, 14);
  } else {                                                     // dilimli (üç dilimli) küçük niş
    const r1 = w * 0.22, r2 = w * 0.27;
    yay(cx - h + r1, ys, r1, Math.PI, Math.PI / 3, 5);
    yay(cx, ys + w * 0.2, r2, Math.PI * 0.85, Math.PI * 0.15, 6);
    yay(cx + h - r1, ys, r1, Math.PI * 2 / 3, 0, 5);
  }
  p.push(new THREE.Vector2(cx + h, yAlt));
  if (kapali) p.push(new THREE.Vector2(cx - h, yAlt));
  return p;
}
function kapaliDikdortgen(u0, u1, v0, v1) { return [new THREE.Vector2(u0, v0), new THREE.Vector2(u1, v0), new THREE.Vector2(u1, v1), new THREE.Vector2(u0, v1)]; }
// Dış çerçeve (u0..u1, v0..v1); alttan açılan çentikler (kapı, niş) ve kapalı delikler (pencere, küçük niş)
function levha(u0, u1, v0, v1, centikler, delikler) {
  const s = new THREE.Shape(); s.moveTo(u0, v0);
  for (const c of [...centikler].sort((a, b) => a[0].x - b[0].x)) for (const p of c) s.lineTo(p.x, p.y);
  s.lineTo(u1, v0); s.lineTo(u1, v1); s.lineTo(u0, v1); s.lineTo(u0, v0);
  for (const d of delikler) { const h = new THREE.Path(d.slice(0, d.length - (d[0].equals(d[d.length - 1]) ? 1 : 0))); s.holes.push(h); }
  return s;
}
// Sivri kemerin çevresindeki silme halkası (yalnızca kemer kısmı)
function kemerHalkasi(cx, w, ys, kal) {
  const ic = acikliK(cx, w, ys, ys, 'sivri').slice(1, -1), dis = acikliK(cx, w + 2 * kal, ys, ys, 'sivri').slice(1, -1);
  return new THREE.Shape([...dis, ...ic.reverse()]);
}
// Basık (yayvan) kemer halkası: a..b arasında, uçlar ys'de, ortası 'f' kadar yüksek, kalınlık 'kal'
function segmentHalka(a, b, ys, f, kal) {
  const h = (b - a) / 2, cx = (a + b) / 2, R = (h * h + f * f) / (2 * f), my = ys - (R - f), aci = Math.asin(h / R), p = [];
  for (let i = 0; i <= 16; i++) { const t = Math.PI / 2 + aci - 2 * aci * i / 16; p.push(new THREE.Vector2(cx + R * Math.cos(t), my + R * Math.sin(t))); }
  for (let i = 16; i >= 0; i--) { const t = Math.PI / 2 + aci - 2 * aci * i / 16; p.push(new THREE.Vector2(cx + (R + kal) * Math.cos(t), my + (R + kal) * Math.sin(t))); }
  return new THREE.Shape(p);
}
function cerceve(u0, u1, v0, v1, k) {
  const s = new THREE.Shape(kapaliDikdortgen(u0 - k, u1 + k, v0 - k, v1 + k));
  s.holes.push(new THREE.Path(kapaliDikdortgen(u0, u1, v0, v1))); return s;
}
// Kapı üstündeki kartuş: yuvarlak uçlu çerçeve + iki yanında yaprak kıvrımları (h05)
function kartus(cx, cy) {
  const s = new THREE.Shape(), w = 0.36, h = 0.11, r = h;
  const dis = (k) => { const p = []; for (let i = 0; i <= 10; i++) { const a = -Math.PI / 2 + Math.PI * i / 10; p.push(new THREE.Vector2(cx + w + k * 0 + (r + k) * Math.cos(a), cy + (r + k) * Math.sin(a))); } for (let i = 0; i <= 10; i++) { const a = Math.PI / 2 + Math.PI * i / 10; p.push(new THREE.Vector2(cx - w + (r + k) * Math.cos(a), cy + (r + k) * Math.sin(a))); } return p; };
  s.setFromPoints(dis(0.035)); s.holes.push(new THREE.Path(dis(-0.03)));
  const yaprak = (sx) => { const p = []; for (let i = 0; i <= 12; i++) { const t = i / 12, a = t * Math.PI; p.push(new THREE.Vector2(cx + sx * (w + r + 0.02 + 0.22 * t), cy + 0.06 * Math.sin(a) + 0.07 * Math.sin(a * 2) * (1 - t))); } for (let i = 12; i >= 0; i--) { const t = i / 12; p.push(new THREE.Vector2(cx + sx * (w + r + 0.02 + 0.22 * t), cy - 0.05 * Math.sin(t * Math.PI))); } return new THREE.Shape(sx > 0 ? p : p.reverse()); };
  return [s, yaprak(1), yaprak(-1)];
}
function cokgen(x, z, r, n, a0 = 0) { return Array.from({ length: n }, (_, i) => [x + r * Math.cos(a0 + i * 2 * Math.PI / n), z + r * Math.sin(a0 + i * 2 * Math.PI / n)]); }
// Bir kutuyu, plandaki dikdörtgen deliklerin çevresinde parçalara ayırır
function delikliKutu(mn, mx, delikler, kutu8) {
  const xs = [mn[0], mx[0], ...delikler.flatMap((d) => [d.x0, d.x1])].sort((a, b) => a - b);
  const zs = [mn[2], mx[2], ...delikler.flatMap((d) => [d.z0, d.z1])].sort((a, b) => a - b);
  const ux = [...new Set(xs)], uz = [...new Set(zs)];
  for (let j = 0; j + 1 < uz.length; j++) {
    let bas = null;
    for (let i = 0; i + 1 < ux.length; i++) {
      const cx = (ux[i] + ux[i + 1]) / 2, cz = (uz[j] + uz[j + 1]) / 2;
      const delik = delikler.some((d) => cx > d.x0 && cx < d.x1 && cz > d.z0 && cz < d.z1);
      if (!delik && bas == null) bas = ux[i];
      if ((delik || i + 2 === ux.length) && bas != null) { kutu8(bas, delik ? ux[i] : ux[i + 1], mn[1], mx[1], uz[j], uz[j + 1]); bas = null; }
    }
  }
}

// ---- Dokular ----
// Soyunmalık döşemesi: çapraz döşenmiş kare taşlar (h01)
export function caprazDoseme(D) {
  const S = 512, c = D.tuval(S), g = c.getContext('2d'), r = D.rastgele(5);
  g.fillStyle = '#b8ad9c'; g.fillRect(0, 0, S, S);
  g.save(); g.translate(S / 2, S / 2); g.rotate(Math.PI / 4);
  const a = S / Math.SQRT2 / 4;
  for (let i = -6; i < 6; i++) for (let j = -6; j < 6; j++) {
    const t = r(); g.fillStyle = `rgb(${214 + t * 26 | 0},${204 + t * 24 | 0},${186 + t * 22 | 0})`;
    g.fillRect(i * a + 3, j * a + 3, a - 6, a - 6);
    g.fillStyle = `rgba(90,80,64,${(r() * 0.18).toFixed(2)})`; g.fillRect(i * a + 3 + r() * a * 0.5, j * a + 3 + r() * a * 0.5, a * 0.4, a * 0.3);
  }
  g.restore();
  const t = D.doku(c, { tekrar: [1, 1] }); return t;
}
// Moloz taş duvar: kerpiç renkli harç içinde yuvarlak taşlar (h09, h10)
export function molozDuvar(D) {
  // Fotoğraflarda: kerpiç renkli (kızılımsı açık kahve) bol harç içinde, boyları farklı, köşeli-yuvarlak
  // yerel taşlar; çoğu açık kahve-bej, arada gri ve koyu taşlar. Sıralar düzensiz, taşlar yatık.
  const S = 1024, c = D.tuval(S), g = c.getContext('2d'), r = D.rastgele(29);
  g.fillStyle = '#a98466'; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 30000; i++) { const t = r(); g.fillStyle = `rgba(${130 + t * 70 | 0},${98 + t * 50 | 0},${72 + t * 40 | 0},0.35)`; g.fillRect(r() * S, r() * S, 1 + r() * 3, 1 + r() * 3); }
  const tas = (x, y, w, h, renk) => {
    // düzensiz köşeli taş: 9 köşeli çokgen, kenarlar rastgele içeri-dışarı
    const n = 9, p = [];
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + r() * 0.3, k = 0.78 + r() * 0.3; p.push([Math.cos(a) * w * k, Math.sin(a) * h * k]); }
    for (const [dx, dy] of [[0, 0], [-S, 0], [0, -S], [-S, -S], [S, 0], [0, S]]) {
      const yol = (ox, oy, s) => { g.beginPath(); p.forEach(([a, b], i) => (i ? g.lineTo : g.moveTo).call(g, x + dx + ox + a * s, y + dy + oy + b * s)); g.closePath(); };
      yol(2, 3, 1.04); g.fillStyle = 'rgba(52,34,22,0.5)'; g.fill();                                        // harçtaki gölge
      yol(0, 0, 1); g.fillStyle = `rgb(${renk.join(',')})`; g.fill();
      const grd = g.createLinearGradient(x + dx, y + dy - h, x + dx, y + dy + h);
      grd.addColorStop(0, 'rgba(255,238,215,0.28)'); grd.addColorStop(0.55, 'rgba(0,0,0,0)'); grd.addColorStop(1, 'rgba(40,24,14,0.35)');
      g.fillStyle = grd; g.fill();
      for (let i = 0; i < 18; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '40,28,20' : '255,245,230'},${(r() * 0.16).toFixed(2)})`; g.fillRect(x + dx + (r() - 0.5) * w * 1.4, y + dy + (r() - 0.5) * h * 1.4, 2 + r() * 5, 2 + r() * 4); }
    }
  };
  let y = 14;
  while (y < S) {
    const sh = 22 + r() * 22;                                     // sıra yüksekliği (yaklaşık 9–18 cm)
    let x = r() * 30;
    while (x < S) {
      const w = 24 + r() * 46, t = r(), a = 0.82 + r() * 0.3;    // a: taşın açıklığı (üç kanala birlikte)
      const taban = t < 0.14 ? [138, 130, 120] : t < 0.2 ? [98, 86, 76] : t < 0.6 ? [184, 144, 110] : [196, 164, 128];   // gri, koyu, kahve, bej
      const renk = taban.map((v) => Math.min(255, v * a | 0));
      tas(x + w / 2, y + (r() - 0.5) * 6, w / 2, sh / 2 * (0.75 + r() * 0.3), renk);
      x += w + 6 + r() * 10;
    }
    y += sh + 5 + r() * 6;
  }
  return D.doku(c, { tekrar: [1, 1] });
}

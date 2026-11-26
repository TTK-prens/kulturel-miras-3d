// SELİMİYE CAMİİ — HAT YAZILARI (iç mekân)
// Metinler js/veri/selimiye-hat.js dosyasındadır (kaynakları orada yazılı).
// Arapça yazı, tarayıcının harf birleştirmesi bozulmasın diye önce düz bir şeride yazılır,
// sonra halka biçiminde kubbeye "sarılır".
import * as THREE from 'three';
import * as D from '../engine/dokular.js';
import { KUBBE_GOBEK, KUBBE_NIYAZ, MADALYON_ISIMLER, ESMA } from '../veri/selimiye-hat.js';

export const HAT_FONT = 'Amiri';

export async function hatFontuYukle() {
  try {
    await Promise.race([
      Promise.all([document.fonts.load(`700 120px "${HAT_FONT}"`, 'بسم'), document.fonts.load(`400 120px "${HAT_FONT}"`, 'بسم')]),
      new Promise((c) => setTimeout(c, 4000)),
    ]);
  } catch (e) { /* yazı tipi yüklenemezse sistemdeki Arapça yazı tipi kullanılır */ }
}

const yaziFontu = (px, kalin = true) => `${kalin ? 700 : 400} ${px}px "${HAT_FONT}", "Traditional Arabic", "Arabic Typesetting", serif`;

// Metni, verilen genişliğe sığacak şekilde bir şeride yazar (sağdan sola)
function serit(metin, W, H, { renk = '#f3ecd9', golge = 'rgba(0,0,0,0.35)', boy = 0.62, ayna = false } = {}) {
  const c = D.tuval(W, H), g = c.getContext('2d');
  g.direction = 'rtl'; g.textAlign = 'center'; g.textBaseline = 'middle';
  let px = Math.floor(H * boy);
  g.font = yaziFontu(px);
  const olc = g.measureText(metin).width;
  const sx = olc > W * 0.98 ? (W * 0.98) / olc : 1;
  g.save();
  g.translate(W / 2, H * 0.52);
  g.scale(ayna ? -sx : sx, 1);
  if (golge) { g.fillStyle = golge; g.fillText(metin, 2, 3); }
  g.fillStyle = renk; g.fillText(metin, 0, 0);
  g.restore();
  return c;
}

// Şeridi halka biçimine çevirerek hedef tuvale (merkez cx, cy) yazar. r0: iç, r1: dış yarıçap (px).
// Yazının üstü merkeze bakar. aci0: başlangıç açısı.
function halkayaSar(hedef, cx, cy, r0, r1, seritTuval, aci0 = -Math.PI / 2) {
  const g = hedef.getContext('2d');
  const x0 = Math.max(0, Math.floor(cx - r1)), y0 = Math.max(0, Math.floor(cy - r1));
  const w = Math.min(hedef.width - x0, Math.ceil(2 * r1)), h = Math.min(hedef.height - y0, Math.ceil(2 * r1));
  const dst = g.getImageData(x0, y0, w, h), d = dst.data;
  const S = seritTuval.getContext('2d').getImageData(0, 0, seritTuval.width, seritTuval.height), s = S.data;
  const SW = seritTuval.width, SH = seritTuval.height;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const dx = x0 + x + 0.5 - cx, dy = y0 + y + 0.5 - cy, r = Math.hypot(dx, dy);
    if (r < r0 || r > r1) continue;
    let a = Math.atan2(dy, dx) - aci0; a = ((a % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    const sx = Math.floor((1 - a / (Math.PI * 2)) * SW) % SW;  // saat yönünün tersine ilerler
    const sy = Math.floor((r - r0) / (r1 - r0) * SH);
    const si = (Math.min(SH - 1, sy) * SW + sx) * 4, di = (y * w + x) * 4;
    const al = s[si + 3] / 255;
    if (al <= 0) continue;
    d[di] = d[di] * (1 - al) + s[si] * al; d[di + 1] = d[di + 1] * (1 - al) + s[si + 1] * al; d[di + 2] = d[di + 2] * (1 - al) + s[si + 2] * al;
  }
  g.putImageData(dst, x0, y0);
}

function halkaCiz(g, cx, cy, r, kalin, renk) { g.strokeStyle = renk; g.lineWidth = kalin; g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.stroke(); }

// Kubbe göbeği: lacivert disk, dışta Besmele + İhlâs, içte "Sadakallâhü'l-azîm..." halkası, ortada altın rozet
function gobekDokusu() {
  const S = 2048, c = D.tuval(S), g = c.getContext('2d'), m = S / 2;
  const R = m * 0.98;
  // dış altın tırtıllı kenar
  g.fillStyle = '#c9a24a'; g.beginPath(); g.arc(m, m, R, 0, Math.PI * 2); g.fill();
  for (let i = 0; i < 64; i++) { const a = i / 64 * Math.PI * 2; g.fillStyle = '#1a2152'; g.beginPath(); g.arc(m + Math.cos(a) * R * 0.985, m + Math.sin(a) * R * 0.985, R * 0.022, 0, Math.PI * 2); g.fill(); }
  g.fillStyle = '#1a2152'; g.beginPath(); g.arc(m, m, R * 0.95, 0, Math.PI * 2); g.fill();
  // ince rumi zemin süsü (koyu üzerinde biraz açık lacivert)
  g.strokeStyle = 'rgba(70,90,160,0.55)'; g.lineWidth = 3;
  for (let i = 0; i < 96; i++) { const a = i / 96 * Math.PI * 2; g.beginPath(); g.arc(m + Math.cos(a) * R * 0.6, m + Math.sin(a) * R * 0.6, R * 0.25, a + 2.2, a + 4.1); g.stroke(); }
  // yazı halkaları
  const dis = serit(KUBBE_GOBEK.dis, 4600, 300, { boy: 0.6 });
  halkayaSar(c, m, m, R * 0.6, R * 0.92, dis);
  halkaCiz(g, m, m, R * 0.6, 8, '#c9a24a');
  const ic = serit(KUBBE_GOBEK.ic, 2900, 240, { boy: 0.58, renk: '#e9cf86' });
  halkayaSar(c, m, m, R * 0.3, R * 0.57, ic);
  halkaCiz(g, m, m, R * 0.3, 6, '#c9a24a');
  // ortada altın rozet (12 dilimli)
  g.save(); g.translate(m, m);
  for (let i = 0; i < 12; i++) { g.rotate(Math.PI / 6); g.fillStyle = i % 2 ? '#d9b45c' : '#b38a32'; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(R * 0.09, -R * 0.14, 0, -R * 0.27); g.quadraticCurveTo(-R * 0.09, -R * 0.14, 0, 0); g.fill(); }
  g.fillStyle = '#1a2152'; g.beginPath(); g.arc(0, 0, R * 0.06, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#d9b45c'; g.beginPath(); g.arc(0, 0, R * 0.035, 0, Math.PI * 2); g.fill();
  g.restore();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

// Yuvarlak hat levhası (madalyon): zemin rengi, çerçeve, ortada yazı
function madalyonDokusu(metin, { zemin = '#1b2559', yazi = '#e1bf66', cerceve = '#c9a24a', ayna = false } = {}) {
  const S = 1024, c = D.tuval(S), g = c.getContext('2d'), m = S / 2;
  g.fillStyle = cerceve; g.beginPath(); g.arc(m, m, m * 0.99, 0, Math.PI * 2); g.fill();
  g.fillStyle = zemin; g.beginPath(); g.arc(m, m, m * 0.9, 0, Math.PI * 2); g.fill();
  halkaCiz(g, m, m, m * 0.84, 5, cerceve);
  // kenarda küçük rumi süsler
  for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; g.fillStyle = cerceve; g.beginPath(); g.ellipse(m + Math.cos(a) * m * 0.87, m + Math.sin(a) * m * 0.87, m * 0.025, m * 0.012, a, 0, Math.PI * 2); g.fill(); }
  const kisa = metin.length <= 6;
  const st = serit(metin, kisa ? 700 : 840, kisa ? 520 : 360, { renk: yazi, boy: kisa ? 0.75 : 0.62, ayna });
  g.drawImage(st, m - st.width / 2, m - st.height / 2);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

// Esmâü'l-Hüsnâ kuşağı: bir dilim (isimler arasında küçük altın madalyonlar)
function esmaSeridi(isimler, W, H) {
  const c = D.tuval(W, H), g = c.getContext('2d');
  g.fillStyle = '#1d2a6a'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#c9a24a'; g.fillRect(0, 0, W, H * 0.07); g.fillRect(0, H * 0.93, W, H * 0.07);
  const slot = W / isimler.length;
  isimler.forEach((ad, i) => {
    // sağdan sola: ilk isim en sağda
    const x = W - (i + 0.5) * slot;
    const st = serit(ad, Math.floor(slot * 0.86), Math.floor(H * 0.8), { renk: '#f2ead6', boy: 0.62 });
    g.drawImage(st, x - st.width / 2, H * 0.1);
    g.fillStyle = '#c9a24a'; g.beginPath(); g.arc(W - (i + 1) * slot, H / 2, H * 0.09, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#9c2a22'; g.beginPath(); g.arc(W - (i + 1) * slot, H / 2, H * 0.045, 0, Math.PI * 2); g.fill();
  });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

// İç mekâna hat yazılarını yerleştirir. ic: icMekaniKur'un döndürdüğü nesne, IC: ölçüler
export function hatlariKur(ortam, ic, IC) {
  const { FY, KY, RD, RP, OT } = IC;
  const grup = new THREE.Group(); grup.name = 'hatlar'; ic.grup.add(grup);
  const isikli = (map, ekstra = {}) => new THREE.MeshStandardMaterial({ map, roughness: 0.6, envMap: ortam.icOrtam, envMapIntensity: 0.6, ...ekstra });

  // 1) Kubbe göbeği (küre parçası, kubbenin hemen içinde)
  {
    const Rg = 4.1, r = RD - 0.03, tMax = Math.asin(Rg / r);
    const geo = new THREE.SphereGeometry(r, 96, 16, 0, Math.PI * 2, 0, tMax);
    const P = geo.attributes.position, U = geo.attributes.uv;
    for (let i = 0; i < P.count; i++) U.setXY(i, 0.5 - P.getX(i) / (2 * Rg), 0.5 - P.getZ(i) / (2 * Rg));
    geo.translate(0, KY, 0);
    grup.add(new THREE.Mesh(geo, isikli(gobekDokusu(), { side: THREE.BackSide })));
  }
  // 2) Kubbedeki sekiz niyaz madalyonu (bordo zemin)
  KUBBE_NIYAZ.forEach((metin, i) => {
    const a = i * Math.PI / 4 + Math.PI / 8, rr = 7.8;
    const y = KY + Math.sqrt(RD * RD - rr * rr) - 0.12;
    const m = new THREE.Mesh(new THREE.CircleGeometry(1.45, 64), isikli(madalyonDokusu(metin, { zemin: '#6e1f22', yazi: '#f1e6c8' })));
    m.position.set(Math.cos(a) * rr, y, Math.sin(a) * rr);
    m.lookAt(0, KY, 0);
    // yazının üstü kubbe tepesine baksın
    m.rotateZ(Math.PI);
    grup.add(m);
  });
  // 3) Kemer köşelerindeki sekiz isim madalyonu (TDV) — mevcut süs madalyonlarının yerine
  const eskiler = [];
  ic.grup.traverse((o) => { if (o.isMesh && o.geometry.type === 'CircleGeometry' && o.geometry.parameters.radius === 1.15) eskiler.push(o); });
  eskiler.forEach((o) => o.parent.remove(o));
  MADALYON_ISIMLER.forEach((ad, k) => {
    const th = (22.5 + 45 * k) * Math.PI / 180;
    const r = RP - 1.75;
    const m = new THREE.Mesh(new THREE.CircleGeometry(1.35, 64), isikli(madalyonDokusu(ad, { zemin: '#16224f', yazi: '#e2c067' })));
    m.position.set(Math.cos(th) * r, FY + 15.6, Math.sin(th) * r);
    m.lookAt(0, FY + 15.6, 0);
    grup.add(m);
  });
  // 4) Kasnağın üst kısmında Esmâü'l-Hüsnâ kuşağı (4 parça halinde, 99 isim)
  {
    const y0 = KY - 0.8, y1 = KY - 0.05, r = RD - 0.02;
    const parcalar = [ESMA.slice(0, 25), ESMA.slice(25, 50), ESMA.slice(50, 75), ESMA.slice(75)];
    parcalar.forEach((isimler, p) => {
      const g = new THREE.CylinderGeometry(r, r, y1 - y0, 96, 1, true, p * Math.PI / 2, Math.PI / 2);
      const U = g.attributes.uv; for (let i = 0; i < U.count; i++) U.setX(i, 1 - U.getX(i)); // içeriden bakınca ayna olmasın
      g.translate(0, (y0 + y1) / 2, 0);
      grup.add(new THREE.Mesh(g, isikli(esmaSeridi(isimler, 8192, 256), { side: THREE.BackSide })));
    });
  }
  void OT;
  return grup;
}

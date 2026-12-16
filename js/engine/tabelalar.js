// Bilgi tabelaları: Oyuncu yaklaşınca açılan iki dilli bilgi kartları.
import * as THREE from 'three';
import { t, onLangChange } from '../i18n.js';

function satirlaraBol(g, metin, genislik) {
  const kelimeler = String(metin).split(/\s+/);
  const satirlar = [];
  let s = '';
  for (const k of kelimeler) {
    const dene = s ? s + ' ' + k : k;
    if (g.measureText(dene).width > genislik && s) { satirlar.push(s); s = k; } else s = dene;
  }
  if (s) satirlar.push(s);
  return satirlar;
}

function yuvarlakDikdortgen(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}

function bilgiSimgesi(g, x, y, r) {
  g.fillStyle = '#e3b85a'; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#123c3f';
  g.font = `bold ${r * 1.4}px Georgia, serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('i', x, y + r * 0.08);
}

// Tabela panosunun yüzü (dünyada görünen kısım)
function panoCiz(c, tanim) {
  const g = c.getContext('2d');
  const W = c.width, H = c.height;
  const grd = g.createLinearGradient(0, 0, 0, H);
  grd.addColorStop(0, '#16494c'); grd.addColorStop(1, '#0d2f33');
  g.fillStyle = grd; g.fillRect(0, 0, W, H);
  g.strokeStyle = '#e3b85a'; g.lineWidth = 10; g.strokeRect(14, 14, W - 28, H - 28);
  g.lineWidth = 2; g.strokeRect(28, 28, W - 56, H - 56);
  bilgiSimgesi(g, 86, 92, 40);
  g.fillStyle = '#fdf6e6'; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  g.font = '600 46px "Segoe UI", system-ui, sans-serif';
  const satirlar = satirlaraBol(g, t(tanim.baslik), W - 190).slice(0, 3);
  satirlar.forEach((s, i) => g.fillText(s, 150, 108 + i * 54));
  g.fillStyle = '#e3b85a'; g.font = '28px "Segoe UI", system-ui, sans-serif';
  g.fillText(t({ tr: 'Bilgi için yaklaşın', en: 'Come closer to read' }), 52, H - 52);
}

// VR'da okunacak büyük panel
function vrPanelCiz(c, tanim) {
  const g = c.getContext('2d');
  const W = c.width, H = c.height;
  g.clearRect(0, 0, W, H);
  yuvarlakDikdortgen(g, 6, 6, W - 12, H - 12, 36);
  g.fillStyle = 'rgba(12,40,44,0.94)'; g.fill();
  g.strokeStyle = '#e3b85a'; g.lineWidth = 6; g.stroke();
  bilgiSimgesi(g, 80, 80, 34);
  g.fillStyle = '#fdf6e6'; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  g.font = '600 48px "Segoe UI", system-ui, sans-serif';
  g.fillText(t(tanim.baslik), 136, 98);
  g.font = '32px "Segoe UI", system-ui, sans-serif';
  let y = 170;
  for (const s of satirlaraBol(g, t(tanim.metin), W - 110)) { g.fillText(s, 56, y); y += 42; }
  if (tanim.steam) {
    y += 14; g.fillStyle = '#e3b85a'; g.font = '600 30px "Segoe UI", system-ui, sans-serif';
    g.fillText('STEAM', 56, y); y += 40;
    g.fillStyle = '#d8efe9'; g.font = '30px "Segoe UI", system-ui, sans-serif';
    for (const s of satirlaraBol(g, t(tanim.steam), W - 110)) { g.fillText(s, 56, y); y += 40; }
  }
}

export class Tabelalar {
  constructor(sahne, arayuz) {
    this.sahne = sahne;
    this.arayuz = arayuz;
    this.liste = [];
    this.aktif = null;
    this.sure = 0;
    this.direkMat = new THREE.MeshStandardMaterial({ color: 0x3b2c1e, roughness: 0.55, metalness: 0.4 });
    this.arkaMat = new THREE.MeshStandardMaterial({ color: 0x0f3236, roughness: 0.7 });
    this.isikDoku = this._parlamaDokusu();
    onLangChange(() => this.liste.forEach((s) => this._yenile(s)));
  }

  _parlamaDokusu() {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const g = c.getContext('2d');
    const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    grd.addColorStop(0, 'rgba(255,230,160,1)'); grd.addColorStop(0.25, 'rgba(255,210,120,0.55)');
    grd.addColorStop(1, 'rgba(255,200,100,0)');
    g.fillStyle = grd; g.fillRect(0, 0, 128, 128);
    bilgiSimgesi(g, 64, 64, 22);
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
    return tx;
  }

  // tanim: { id, konum:[x,y,z], yon: derece, baslik, metin, steam?, yaricap? }
  ekle(tanim) {
    const grup = new THREE.Group();
    grup.position.set(...tanim.konum);
    grup.rotation.y = THREE.MathUtils.degToRad(tanim.yon || 0);

    const direkGeo = new THREE.CylinderGeometry(0.035, 0.045, 1.05, 10);
    for (const x of [-0.46, 0.46]) {
      const d = new THREE.Mesh(direkGeo, this.direkMat);
      d.position.set(x, 0.52, -0.07); d.castShadow = true; grup.add(d);
    }
    const c = document.createElement('canvas'); c.width = 640; c.height = 400;
    panoCiz(c, tanim);
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
    const yuzMat = new THREE.MeshStandardMaterial({ map: tx, roughness: 0.6, emissive: 0xffffff, emissiveMap: tx, emissiveIntensity: 0.18 });
    const pano = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.7, 0.05),
      [this.arkaMat, this.arkaMat, this.arkaMat, this.arkaMat, yuzMat, this.arkaMat]);
    pano.position.set(0, 1.12, 0); pano.rotation.x = -0.18; pano.castShadow = true;
    grup.add(pano);

    const isaret = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.isikDoku, transparent: true, depthWrite: false, toneMapped: false }));
    isaret.scale.set(0.55, 0.55, 1); isaret.position.set(0, 1.95, 0);
    grup.add(isaret);
    this.sahne.add(grup);

    const s = { tanim, grup, tuval: c, doku: tx, isaret, vr: null, yaricap: tanim.yaricap || 3.6 };
    this.liste.push(s);
    return s;
  }

  _yenile(s) {
    panoCiz(s.tuval, s.tanim); s.doku.needsUpdate = true;
    if (s.vr) { vrPanelCiz(s.vr.tuval, s.tanim); s.vr.doku.needsUpdate = true; }
    if (this.aktif === s) this.arayuz.kartGoster(s.tanim);
  }

  _vrPanel(s) {
    if (!s.vr) {
      const c = document.createElement('canvas'); c.width = 1024; c.height = 720;
      vrPanelCiz(c, s.tanim);
      const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.125),
        new THREE.MeshBasicMaterial({ map: tx, transparent: true, toneMapped: false, depthTest: true }));
      m.position.set(0, 2.1, 0.2);
      s.grup.add(m);
      s.vr = { tuval: c, doku: tx, mesh: m };
    }
    return s.vr;
  }

  // En yakın tabelayı bulur; yakınsa kartı açar.
  guncelle(dt, konum, xrAcik, kamera) {
    this.sure += dt;
    let enYakin = null, enMesafe = Infinity;
    for (const s of this.liste) {
      const p = s.grup.position;
      const d = Math.hypot(p.x - konum.x, p.z - konum.z);
      const yukseklikFarki = Math.abs(p.y - konum.y);
      // açık olan kart, biraz daha uzaklaşınca kapanır (sınırda açılıp kapanıp titremesin)
      const sinir = s === this.aktif ? s.yaricap + 1.4 : s.yaricap;
      if (d < sinir && yukseklikFarki < 3 && d < enMesafe) { enYakin = s; enMesafe = d; }
      s.isaret.position.y = 1.95 + Math.sin(this.sure * 2 + p.x) * 0.06;
      const olcek = s === this.aktif ? 0.7 : 0.55;
      s.isaret.scale.setScalar(olcek);
    }
    if (enYakin !== this.aktif) {
      if (this.aktif?.vr) this.aktif.vr.mesh.visible = false;
      this.aktif = enYakin;
      if (enYakin) { this.arayuz.kartGoster(enYakin.tanim); this.anlatici?.oynat(enYakin.tanim.id); } else this.arayuz.kartGizle();
    }
    if (this.aktif && xrAcik) {
      const v = this._vrPanel(this.aktif);
      v.mesh.visible = true;
      // panel oyuncuya dönük dursun
      const hedef = new THREE.Vector3(); kamera.getWorldPosition(hedef);
      v.mesh.lookAt(hedef.x, v.mesh.getWorldPosition(new THREE.Vector3()).y, hedef.z);
    } else if (this.aktif?.vr) this.aktif.vr.mesh.visible = false;
  }

  // Engel olarak: tabelaların içinden geçilmesin
  engelMi(x, z) {
    for (const s of this.liste) {
      const p = s.grup.position;
      if (Math.hypot(p.x - x, p.z - z) < 0.55) return true;
    }
    return false;
  }
}

// Doğa: arazi, ağaçlar, uzaktaki evler.
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { rastgele, fbm } from './dokular.js';

// Yükseklik fonksiyonuna göre şekillenen arazi
export function arazi({ boyut = 2000, parca = 200, yukseklik, doku, tekrar = 400, renk = 0xffffff, merkez = [0, 0], geriIt = false, renkFn = null }) {
  const geo = new THREE.PlaneGeometry(boyut, boyut, parca, parca);
  geo.rotateX(-Math.PI / 2);
  geo.translate(merkez[0], 0, merkez[1]);
  const p = geo.attributes.position;
  const renkler = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i);
    p.setY(i, yukseklik(x, z));
    const k = renkFn ? renkFn(x, z, p.getY(i)) : [1, 1, 1];
    renkler.set(k, i * 3);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(renkler, 3));
  geo.computeVertexNormals();
  if (doku) doku.repeat.set(tekrar, tekrar);
  const mat = new THREE.MeshStandardMaterial({ map: doku || null, color: renk, roughness: 0.96, vertexColors: true });
  if (geriIt) { mat.polygonOffset = true; mat.polygonOffsetFactor = 2; mat.polygonOffsetUnits = 4; }
  const m = new THREE.Mesh(geo, mat);
  m.receiveShadow = true;
  return m;
}

function gurultuluTop(r, detay, tohum) {
  let g = new THREE.IcosahedronGeometry(r, detay);
  g.deleteAttribute('normal'); g.deleteAttribute('uv');
  g = mergeVertices(g); // köşeleri paylaştır: yumuşak gölgelendirme
  const p = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const n = fbm((v.x / r + 1) * 0.5, (v.z / r + 1) * 0.5 + v.y * 0.13, 3, 4, tohum);
    v.multiplyScalar(0.78 + n * 0.44);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
}

// Taç için alttan üste açılan renk (sahte ortam gölgesi)
function tacRengi(g) {
  g.computeBoundingBox();
  const { min, max } = g.boundingBox, p = g.attributes.position;
  const c = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const t = (p.getY(i) - min.y) / (max.y - min.y || 1);
    // yaprak kümeleri hissi: küçük ölçekli açık-koyu lekeler
    const leke = fbm(p.getX(i) * 0.09 + 0.5, p.getZ(i) * 0.09 + p.getY(i) * 0.05 + 0.5, 8, 3, 17);
    const k = (0.5 + 0.6 * Math.pow(t, 0.8)) * (0.7 + leke * 0.6);
    c[i * 3] = k * 0.95; c[i * 3 + 1] = k; c[i * 3 + 2] = k * 0.9;
  }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3));
  return g;
}

// Ağaçlar: 'servi' (selvi/servi ağacı) ya da 'yaprakli' (geniş taçlı)
// noktalar: [[x, y, z, olcek], ...]
export function agaclar(noktalar, tur = 'yaprakli', tohum = 1) {
  const r = rastgele(tohum);
  const grup = new THREE.Group();
  if (!noktalar.length) return grup;
  let govdeGeo, tacGeo, tacRenk, govdeRenk = 0x5a4632;
  if (tur === 'servi') {
    govdeGeo = new THREE.CylinderGeometry(0.12, 0.2, 1.6, 6); govdeGeo.translate(0, 0.8, 0);
    const profil = [];
    for (let i = 0; i <= 12; i++) {
      const t = i / 12;
      profil.push(new THREE.Vector2(Math.max(0.02, Math.sin(Math.pow(t, 0.8) * Math.PI) * 1.0 * (1 - t * 0.35)), 1.0 + t * 9));
    }
    tacGeo = new THREE.LatheGeometry(profil, 9);
    const p = tacGeo.attributes.position, v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      const n = fbm(Math.atan2(v.z, v.x) / 6.283 + 0.5, v.y / 10, 4, 3, tohum + 3);
      v.x *= 0.8 + n * 0.45; v.z *= 0.8 + n * 0.45;
      p.setXYZ(i, v.x, v.y, v.z);
    }
    tacGeo.computeVertexNormals();
    tacRengi(tacGeo);
    tacRenk = 0x3a5730;
  } else {
    govdeGeo = new THREE.CylinderGeometry(0.18, 0.32, 3.2, 7); govdeGeo.translate(0, 1.6, 0);
    const toplar = [];
    const adet = 5;
    for (let i = 0; i < adet; i++) {
      const a = (i / adet) * Math.PI * 2, rr = i === 0 ? 0 : 1.4;
      const t = gurultuluTop(i === 0 ? 2.4 : 1.8, 3, tohum + i);
      t.translate(Math.cos(a) * rr, i === 0 ? 4.6 : 3.9 + (i % 2) * 0.7, Math.sin(a) * rr);
      toplar.push(t);
    }
    tacGeo = tacRengi(mergeGeometries(toplar));
    tacRenk = 0x617c40;
  }
  const govde = new THREE.InstancedMesh(govdeGeo, new THREE.MeshStandardMaterial({ color: govdeRenk, roughness: 0.95 }), noktalar.length);
  const tac = new THREE.InstancedMesh(tacGeo, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.88, vertexColors: true }), noktalar.length);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), pz = new THREE.Vector3();
  const c = new THREE.Color();
  noktalar.forEach(([x, y, z, o = 1], i) => {
    const ol = o * (0.8 + r() * 0.45);
    q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), r() * Math.PI * 2);
    s.set(ol, ol * (0.9 + r() * 0.25), ol);
    pz.set(x, y - 0.1, z);
    m.compose(pz, q, s);
    govde.setMatrixAt(i, m); tac.setMatrixAt(i, m);
    c.set(tacRenk).offsetHSL((r() - 0.5) * 0.04, (r() - 0.5) * 0.1, (r() - 0.5) * 0.08);
    tac.setColorAt(i, c);
  });
  for (const im of [govde, tac]) { im.castShadow = true; im.receiveShadow = true; grup.add(im); }
  return grup;
}

// Uzakta görünen kasaba evleri (basit kutular + kiremit çatılar)
export function uzakEvler(noktalar, tohum = 4) {
  const r = rastgele(tohum);
  const govdeGeo = new THREE.BoxGeometry(1, 1, 1); govdeGeo.translate(0, 0.5, 0);
  const catiGeo = new THREE.ConeGeometry(0.75, 0.45, 4); catiGeo.rotateY(Math.PI / 4); catiGeo.translate(0, 1.22, 0);
  const govde = new THREE.InstancedMesh(govdeGeo, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 }), noktalar.length);
  const cati = new THREE.InstancedMesh(catiGeo, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8 }), noktalar.length);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3(), c = new THREE.Color();
  const duvarRenkleri = [0xe8dcc6, 0xd9c7a8, 0xefe7da, 0xcdb79a, 0xe2d2b8];
  noktalar.forEach(([x, y, z], i) => {
    const w = 6 + r() * 8, d = 6 + r() * 8, h = 5 + Math.floor(r() * 3) * 3;
    q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.floor(r() * 4) * Math.PI / 2 + (r() - 0.5) * 0.3);
    s.set(w, h, d); p.set(x, y - 0.5, z);
    m.compose(p, q, s);
    govde.setMatrixAt(i, m); cati.setMatrixAt(i, m);
    govde.setColorAt(i, c.set(duvarRenkleri[Math.floor(r() * duvarRenkleri.length)]));
    cati.setColorAt(i, c.set(0xa8553a).offsetHSL((r() - 0.5) * 0.03, 0, (r() - 0.5) * 0.12));
  });
  const g = new THREE.Group();
  for (const im of [govde, cati]) { im.receiveShadow = true; g.add(im); }
  return g;
}

// 3D motor: Bütün gezinti sayfalarının ortak çekirdeği.
// Sahne, kamera, gökyüzü, güneş ışığı, gölgeler, parıltı efekti, kontroller,
// tabelalar ve mini harita burada hazırlanır. Her yapı kendi "kur" fonksiyonunu verir.
import * as THREE from 'three';
import { Sky } from 'three/addons/objects/Sky.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Arayuz } from './arayuz.js';
import { Girdi, dokunmatikMi } from './girdi.js';
import { Oyuncu } from './oyuncu.js';
import { Tabelalar } from './tabelalar.js';
import { Anlatici } from './anlatici.js';
import { say } from '../sayac.js';

function kaliteSec() {
  const p = new URLSearchParams(location.search).get('kalite');
  if (p === 'dusuk' || p === 'orta' || p === 'yuksek') return p;
  if (dokunmatikMi() || Math.min(screen.width, screen.height) < 700) return 'orta';
  return 'yuksek';
}

export async function gezintiBaslat(ayar) {
  const kalite = kaliteSec();
  const arayuz = new Arayuz(ayar.ad);

  // ---- Çizici (renderer) ----
  const renderer = new THREE.WebGLRenderer({ antialias: kalite !== 'yuksek', powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, kalite === 'yuksek' ? 2 : 1.5));
  renderer.setSize(innerWidth, innerHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = ayar.pozlama ?? 0.9;
  renderer.shadowMap.enabled = kalite !== 'dusuk';
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.xr.enabled = true;
  renderer.xr.setReferenceSpaceType('local-floor');
  renderer.domElement.className = 'sahne-tuvali';
  document.body.prepend(renderer.domElement);

  const sahne = new THREE.Scene();
  const kamera = new THREE.PerspectiveCamera(70, innerWidth / innerHeight, 0.1, 6000);
  const rig = new THREE.Group();
  rig.add(kamera);
  sahne.add(rig);

  // ---- Gökyüzü ve güneş ----
  const gunesYonu = new THREE.Vector3().setFromSphericalCoords(1,
    THREE.MathUtils.degToRad(90 - (ayar.gunes?.yukseklik ?? 45)),
    THREE.MathUtils.degToRad(ayar.gunes?.yon ?? 160));
  const gokAyar = { turbidity: 2.2, rayleigh: 2.8, mieCoefficient: 0.003, mieDirectionalG: 0.8, ...(ayar.gok || {}) };
  const gokYap = () => {
    const sky = new Sky();
    sky.scale.setScalar(4500);
    sky.renderOrder = -1; // her şeyden önce çizilsin (uzak dağlar gökyüzünün önünde kalsın)
    // Gökyüzü gölgelendiricisi çok parlak ve soluk çıkıyor: biraz karartıp rengini doyuruyoruz
    sky.material.fragmentShader = sky.material.fragmentShader.replace(
      'gl_FragColor = vec4( retColor, 1.0 );',
      'retColor = mix(vec3(dot(retColor, vec3(0.299, 0.587, 0.114))), retColor, 1.45) * 0.58; gl_FragColor = vec4( retColor, 1.0 );');
    const u = sky.material.uniforms;
    u.turbidity.value = gokAyar.turbidity; u.rayleigh.value = gokAyar.rayleigh;
    u.mieCoefficient.value = gokAyar.mieCoefficient; u.mieDirectionalG.value = gokAyar.mieDirectionalG;
    u.sunPosition.value.copy(gunesYonu);
    return sky;
  };
  const gok = gokYap();
  sahne.add(gok);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const gokSahnesi = new THREE.Scene();
  gokSahnesi.add(gokYap());
  const gokOrtam = pmrem.fromScene(gokSahnesi, 0, 1, 7000).texture;
  sahne.environment = gokOrtam;
  sahne.environmentIntensity = ayar.ortamIsigi ?? 0.8;
  const icOrtam = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const sisRengi = new THREE.Color(ayar.sisRengi ?? 0xc8d4dc);
  sahne.fog = new THREE.Fog(sisRengi, ayar.sis?.[0] ?? 180, ayar.sis?.[1] ?? 1400);

  const gunes = new THREE.DirectionalLight(0xfff1dc, ayar.gunesGucu ?? 3.0);
  gunes.castShadow = renderer.shadowMap.enabled;
  const golgeBoyu = kalite === 'yuksek' ? 4096 : 2048;
  gunes.shadow.mapSize.set(golgeBoyu, golgeBoyu);
  let golgeAlani = ayar.golgeAlani ?? 45;
  const golgeAlaniAyarla = (a) => {
    golgeAlani = a;
    Object.assign(gunes.shadow.camera, { left: -a, right: a, top: a, bottom: -a, near: 1, far: 420 });
    gunes.shadow.camera.updateProjectionMatrix();
  };
  golgeAlaniAyarla(golgeAlani);
  gunes.shadow.bias = -0.0004;
  gunes.shadow.normalBias = 0.03;
  gunes.shadow.radius = 3;
  sahne.add(gunes, gunes.target);

  const gokIsigi = new THREE.HemisphereLight(ayar.yarimKureGok ?? 0xcfe3ff, ayar.yarimKureYer ?? 0x8a7a62, ayar.yarimKure ?? 0.7);
  sahne.add(gokIsigi);

  // ---- Parıltı (bloom) efekti: kandiller ve pencereler hafifçe parlasın ----
  let birlestirici = null;
  if (kalite === 'yuksek') {
    // samples: 4 → kenar yumuşatma (antialias) efektlerle birlikte de çalışsın
    const hedef = new THREE.WebGLRenderTarget(innerWidth, innerHeight, { type: THREE.HalfFloatType, samples: 4 });
    birlestirici = new EffectComposer(renderer, hedef);
    birlestirici.addPass(new RenderPass(sahne, kamera));
    // Ortam gölgesi (köşelerde, kemer içlerinde, sütun diplerinde doğal kararma) — ayrıntıları belirginleştirir
    if (ayar.ao !== false) {
      const ao = new GTAOPass(sahne, kamera, innerWidth, innerHeight);
      ao.updateGtaoMaterial({ radius: 1.1, distanceExponent: 1.6, thickness: 2.0, scale: 1.15, samples: 16, distanceFallOff: 1.0 });
      ao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: 16 });
      ao.blendIntensity = ayar.aoGucu ?? 1.0;
      const gizle = ao.overrideVisibility.bind(ao);
      ao.overrideVisibility = () => { gizle(); sahne.traverse((o) => { if (o.userData.aoHaric || o.isSprite || (o.material && o.material.transparent && !o.material.depthWrite)) o.visible = false; }); };
      birlestirici.addPass(ao);
    }
    // Güvenlik: hatalı (NaN/sonsuz) piksel parıltı efektinde bütün ekrana yayılıp ekranı karartmasın
    birlestirici.addPass(new ShaderPass({
      uniforms: { tDiffuse: { value: null } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'uniform sampler2D tDiffuse; varying vec2 vUv; void main(){ vec4 c = texture2D(tDiffuse, vUv); if (any(isnan(c)) || any(isinf(c))) c = vec4(0.0, 0.0, 0.0, 1.0); c.rgb = clamp(c.rgb, 0.0, 24.0); gl_FragColor = c; }',
    }));
    birlestirici.addPass(new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), ayar.parilti ?? 0.16, 0.35, 1.1));
    birlestirici.addPass(new OutputPass());
    birlestirici.setSize(innerWidth, innerHeight);
  }

  const girdi = new Girdi(renderer.domElement);
  girdi.joystickGoster = (...a) => arayuz.joystickGoster(...a);
  const oyuncu = new Oyuncu(rig, kamera);
  const tabelalar = new Tabelalar(sahne, arayuz);
  // Sesli anlatım (TR/EN): tabelaya yaklaşınca kendiliğinden başlar
  const anlatici = ayar.ses ? new Anlatici(ayar.ses) : null;
  if (ayar.ses) say(ayar.ses); // ziyaretçi sayacı (yalnızca yayındaki sitede)
  tabelalar.anlatici = anlatici;
  if (anlatici) arayuz.sesDugmesi(anlatici);
  const guncelleyiciler = [];

  // Sahnenin kendi yürüme kuralı + tabelalar engel
  let sahneYurume = () => 0;
  oyuncu.yurume = (x, z, y) => (tabelalar.engelMi(x, z) ? null : sahneYurume(x, z, y));

  const ortam = {
    THREE, sahne, renderer, kamera, rig, oyuncu, arayuz, tabelalar, anlatici, kalite,
    gunes, gunesYonu, gokIsigi, gokOrtam, icOrtam, pmrem, golgeAlaniAyarla,
    ilerleme: (o, y) => arayuz.ilerleme(o, y),
    tabelaEkle: (tanim) => tabelalar.ekle(tanim),
    yurumeKurali: (f) => { sahneYurume = f; },
    herKare: (f) => guncelleyiciler.push(f),
    bildirim: (y, s) => arayuz.bildirim(y, s),
  };

  addEventListener('resize', () => {
    kamera.aspect = innerWidth / innerHeight;
    kamera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
    birlestirici?.setSize(innerWidth, innerHeight);
  });

  // ---- Yapıyı kur ----
  try {
    await ayar.kur(ortam);
  } catch (hata) {
    console.error(hata);
    arayuz.hata({ tr: 'Yüklenirken bir sorun oldu: ' + hata.message, en: 'Something went wrong while loading: ' + hata.message });
    return;
  }

  const b = ayar.baslangic;
  oyuncu.yerlestir(b.x, b.z, b.bakis);

  // Mini harita: sahneyi bir kez yukarıdan çizip resmini saklıyoruz
  const harita = ayar.harita;
  let haritaResmi = null;
  if (harita) haritaResmi = haritaCiz(renderer, sahne, harita, ortam);

  // Gölgeler sabit nesneler için her karede yeniden hesaplanmasın diye otomatik güncelleme açık kalır,
  // ama gölge kamerası oyuncuyu takip eder.
  const golgeTakip = () => {
    const p = rig.position;
    const adim = (golgeAlani * 2) / golgeBoyu;
    const merkez = new THREE.Vector3(Math.round(p.x / adim) * adim, p.y, Math.round(p.z / adim) * adim);
    gunes.target.position.copy(merkez);
    gunes.position.copy(merkez).addScaledVector(gunesYonu, 200);
  };

  // ---- VR (WebXR) ----
  // Düğme her zaman görünür; çalışmazsa nedenini Türkçe/İngilizce açıklar.
  let vrDestek = null;
  if (navigator.xr?.isSessionSupported) navigator.xr.isSessionSupported('immersive-vr').then((v) => { vrDestek = v; }).catch(() => { vrDestek = false; });
  // VR düğmesi: önce "VR'a nasıl bağlanılır" adımlarını gösterir; en altta gözlüğün bulunup bulunmadığı yazar.
  const vrDurum = async () => {
    if (!window.isSecureContext) return { tamam: false, yazi: { tr: 'VR gözlük görünmüyor: sayfa güvenli adresten açılmamış. Siteyi https:// ile başlayan adresten (GitHub Pages) ya da bilgisayarda http://localhost ile açın.', en: 'No VR headset detected: the page is not on a secure address. Open the site from its https:// address (GitHub Pages) or from http://localhost on the computer.' } };
    if (!navigator.xr) return { tamam: false, yazi: { tr: 'VR gözlük görünmüyor: bu tarayıcı VR (WebXR) desteklemiyor. Gözlüğün kendi tarayıcısını (Meta Quest Tarayıcısı) ya da gözlük bağlıyken Chrome / Edge kullanın.', en: 'No VR headset detected: this browser does not support VR (WebXR). Use the headset’s own browser (Meta Quest Browser) or Chrome / Edge with the headset connected.' } };
    if (vrDestek == null) { try { vrDestek = await navigator.xr.isSessionSupported('immersive-vr'); } catch (e) { vrDestek = false; } }
    if (!vrDestek) return { tamam: false, yazi: { tr: 'VR gözlük görünmüyor. Gözlük açık ve bağlı mı? Yukarıdaki adımlardan birini uygulayıp "VR gözlükle gez" düğmesine yeniden basın.', en: 'No VR headset detected. Is the headset on and connected? Follow one of the steps above and press "Enter VR" again.' } };
    return { tamam: true, yazi: { tr: 'VR gözlük bulundu! Gözlüğü takıp aşağıdaki düğmeye basın.', en: 'VR headset found! Put on the headset and press the button below.' } };
  };
  const vrBaslat = async () => {
    girdi.kilidiAc();
    try {
      const oturum = await navigator.xr.requestSession('immersive-vr', { optionalFeatures: ['local-floor', 'bounded-floor', 'hand-tracking'] });
      await renderer.xr.setSession(oturum);
      arayuz.vrPanelKapat();
      girdi.etkin = true;
      arayuz.duraklat(false);
      arayuz.gezintide(false);           // VR'da ekran düğmeleri gerekmez
      kamera.position.set(0, 0, 0); kamera.rotation.set(0, 0, 0);
      oturum.addEventListener('end', () => { kamera.position.set(0, oyuncu.goz, 0); });
    } catch (e) {
      console.warn(e);
      arayuz.vrPanelDurum({ tamam: false, yazi: { tr: 'VR başlatılamadı (' + (e.name || 'hata') + '). Gözlüğü takıp tekrar deneyin.', en: 'Could not start VR (' + (e.name || 'error') + '). Put on the headset and try again.' } });
    }
  };
  arayuz.vrHazir(() => {
    if (renderer.xr.isPresenting) return;
    girdi.kilidiAc();
    arayuz.vrPanelAc(vrDurum, vrBaslat);
  });

  // ---- Başlat / duraklat ----
  let karsilandi = false;
  arayuz.hazir(() => {
    girdi.etkin = true; girdi.kilitle();
    // ilk başlayışta karşılama anlatımı (tıklamayla başladığı için tarayıcı sesi engellemez)
    if (anlatici && !karsilandi) { karsilandi = true; if (!tabelalar.aktif) anlatici.oynat('karsilama'); }
  });
  // L: anlatımı yeniden dinle, M: sesi aç/kapat
  addEventListener('keydown', (e) => {
    if (!anlatici || !girdi.etkin) return;
    if (e.code === 'KeyL') anlatici.oynat(tabelalar.aktif?.tanim.id ?? anlatici.id ?? 'karsilama', true);
    if (e.code === 'KeyM') anlatici.kapat();
  });
  // Duraklat: yürüme durur, menü açılır (Devam et / VR / Ana sayfaya dön)
  const durdur = () => {
    if (renderer.xr.isPresenting) return;
    girdi.etkin = false; girdi.sifirla(); girdi.kilidiAc();
    arayuz.duraklat(true);
  };
  girdi.kilitDegisti = (kilitli) => { if (!kilitli && !dokunmatikMi() && girdi.etkin) durdur(); };
  // İmleç kilitli değilken (sürükleyerek bakarken) Esc yine menüyü açsın
  addEventListener('keydown', (e) => { if (e.code === 'Escape' && girdi.etkin && !girdi.kilitli) durdur(); });
  arayuz.dokunmatikDugmeler({ kos: (acik) => { girdi.kosDokunmatik = acik; }, menu: durdur });
  renderer.domElement.addEventListener('click', () => { if (girdi.etkin && !girdi.kilitli) girdi.kilitle(); });

  // Hata ayıklama: konsoldan  window.gezinti.oyuncu.ucus = true  ile uçabilirsiniz
  window.gezinti = ortam;

  const saat = new THREE.Clock();
  const kare = (sabitDt) => {
    const dt = sabitDt ?? Math.min(saat.getDelta(), 0.05);
    const xrAcik = renderer.xr.isPresenting;
    girdi.oku(xrAcik ? renderer.xr.getSession() : null);
    if (girdi.etkin) oyuncu.guncelle(dt, girdi, xrAcik);
    else { oyuncu.rig.rotation.y = oyuncu.yaw; oyuncu.kamera.position.y = oyuncu.goz; }
    for (const f of guncelleyiciler) f(dt, ortam);
    tabelalar.guncelle(dt, rig.position, xrAcik, kamera);
    golgeTakip();
    if (haritaResmi) haritaGuncelle(arayuz.harita, haritaResmi, harita, rig.position, oyuncu.yaw, tabelalar.liste);
    if (birlestirici && !xrAcik) birlestirici.render(dt); else renderer.render(sahne, kamera);
  };
  ortam.kare = kare; // hata ayıklama / test için tek kare çizdirme
  ortam.birlestirici = birlestirici;
  // test / ekran görüntüsü için: efektlerle birlikte tek kare çiz ve boyut değiştir
  ortam.ciz = () => { if (birlestirici) birlestirici.render(0.016); else renderer.render(sahne, kamera); };
  ortam.boyut = (w, h) => { renderer.setSize(w, h, false); birlestirici?.setSize(w, h); kamera.aspect = w / h; kamera.updateProjectionMatrix(); };
  renderer.setAnimationLoop(() => kare());
}

// Sahneyi yukarıdan (ortografik) bir kez çizer, mini harita için resim olarak saklar.
function haritaCiz(renderer, sahne, h, ortam) {
  const w = h.x1 - h.x0, d = h.z1 - h.z0;
  const kam = new THREE.OrthographicCamera(-w / 2, w / 2, d / 2, -d / 2, 1, 1000);
  kam.position.set((h.x0 + h.x1) / 2, 400, (h.z0 + h.z1) / 2);
  kam.up.set(0, 0, -1);
  kam.lookAt((h.x0 + h.x1) / 2, 0, (h.z0 + h.z1) / 2);
  const gizle = h.gizle?.(ortam) || [];
  gizle.forEach((o) => { o.userData._gorunur = o.visible; o.visible = false; });
  const eskiSis = sahne.fog; sahne.fog = null;
  const boyut = new THREE.Vector2(); renderer.getSize(boyut);
  const oran = renderer.getPixelRatio();
  const S = 512;
  renderer.setPixelRatio(1);
  renderer.setSize(S, Math.round(S * d / w), false);
  renderer.render(sahne, kam);
  const c = document.createElement('canvas'); c.width = S; c.height = Math.round(S * d / w);
  c.getContext('2d').drawImage(renderer.domElement, 0, 0, c.width, c.height);
  renderer.setPixelRatio(oran);
  renderer.setSize(boyut.x, boyut.y, false);
  sahne.fog = eskiSis;
  gizle.forEach((o) => { o.visible = o.userData._gorunur; });
  return c;
}

function haritaGuncelle(tuval, resim, h, p, yaw, tabelalar) {
  const g = tuval.getContext('2d');
  const W = tuval.width, H = tuval.height;
  const olcek = h.olcek ?? 2.2; // piksel / metre
  const rx = resim.width / (h.x1 - h.x0), rz = resim.height / (h.z1 - h.z0);
  g.save();
  g.fillStyle = '#20332c'; g.fillRect(0, 0, W, H);
  g.beginPath(); g.arc(W / 2, H / 2, W / 2 - 3, 0, Math.PI * 2); g.clip();
  g.translate(W / 2, H / 2);
  g.scale(olcek, olcek);
  g.translate(-p.x, -p.z);
  g.drawImage(resim, h.x0, h.z0, resim.width / rx, resim.height / rz);
  for (const s of tabelalar) {
    const q = s.grup.position;
    g.fillStyle = '#e3b85a'; g.strokeStyle = '#0d2f33'; g.lineWidth = 1 / olcek * 2;
    g.beginPath(); g.arc(q.x, q.z, 4 / olcek, 0, Math.PI * 2); g.fill(); g.stroke();
  }
  g.restore();
  // oyuncu oku (her zaman ortada)
  g.save(); g.translate(W / 2, H / 2); g.rotate(-yaw);
  g.fillStyle = '#ffffff'; g.strokeStyle = '#c0392b'; g.lineWidth = 2.5;
  g.beginPath(); g.moveTo(0, -11); g.lineTo(7, 8); g.lineTo(0, 4); g.lineTo(-7, 8); g.closePath();
  g.fill(); g.stroke();
  g.restore();
  g.strokeStyle = 'rgba(227,184,90,0.9)'; g.lineWidth = 3;
  g.beginPath(); g.arc(W / 2, H / 2, W / 2 - 2, 0, Math.PI * 2); g.stroke();
}

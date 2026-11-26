// Patina (eskime): 450 yıllık bir yapıya yakışan lekeler, yağmur akıntıları,
// zemine yakın nem/kir izleri ve hafif renk dalgalanması.
// Dokuya ek resim gerekmez: gölgelendiricide (shader) dünya koordinatına göre hesaplanır.
//
// Kullanım: patina(malzeme, { leke: 0.35, akinti: 0.4, nem: 0.4, zemin: 1.1 })
//   leke   : düzensiz koyu lekelerin gücü (0..1)
//   akinti : dikey yüzeylerde yukarıdan aşağı inen yağmur izlerinin gücü (0..1)
//   nem    : zemine yakın kısımların koyulaşması (0..1)
//   zemin  : nem izinin başladığı zemin yüksekliği (m)
//   renk   : kir rengi (koyu gri-kahve)

const GURULTU = /* glsl */`
float pt_hash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float pt_gurultu(vec3 x) {
  vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(pt_hash(i + vec3(0,0,0)), pt_hash(i + vec3(1,0,0)), f.x),
                 mix(pt_hash(i + vec3(0,1,0)), pt_hash(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(pt_hash(i + vec3(0,0,1)), pt_hash(i + vec3(1,0,1)), f.x),
                 mix(pt_hash(i + vec3(0,1,1)), pt_hash(i + vec3(1,1,1)), f.x), f.y), f.z);
}
float pt_fbm(vec3 p) { float s = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { s += a * pt_gurultu(p); p *= 2.03; a *= 0.5; } return s; }
`;

let sayac = 0;

export function patina(mat, { leke = 0.35, akinti = 0.35, nem = 0.35, zemin = 0, renk = [0.5, 0.44, 0.37], olcek = 1, guc = 1.6, ortam = 0.45 } = {}) {
  if (mat.envMapIntensity === 1) mat.envMapIntensity = ortam; // gök yansımasının taşları mavileştirmesini azalt
  leke *= guc; akinti *= guc; nem *= guc;
  const kimlik = 'patina' + (sayac++);
  const onceki = mat.onBeforeCompile;
  mat.onBeforeCompile = (sh, r) => {
    if (onceki) onceki(sh, r);
    sh.uniforms.ptAyar = { value: [leke, akinti, nem, zemin] };
    sh.uniforms.ptRenk = { value: renk };
    sh.uniforms.ptOlcek = { value: olcek };
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vPtP; varying vec3 vPtN;')
      .replace('#include <worldpos_vertex>', `#include <worldpos_vertex>
        {
          vec4 ptw = vec4(transformed, 1.0);
          #ifdef USE_INSTANCING
            ptw = instanceMatrix * ptw;
          #endif
          ptw = modelMatrix * ptw;
          vPtP = ptw.xyz;
          vec3 ptn = objectNormal;
          #ifdef USE_INSTANCING
            ptn = mat3(instanceMatrix) * ptn;
          #endif
          vPtN = normalize(mat3(modelMatrix) * ptn);
        }`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec3 vPtP; varying vec3 vPtN;
        uniform float ptAyar[4]; uniform vec3 ptRenk; uniform float ptOlcek;
        ${GURULTU}`)
      .replace('#include <map_fragment>', `#include <map_fragment>
        {
          vec3 p = vPtP * ptOlcek;
          float dikey = 1.0 - abs(vPtN.y);
          // geniş lekeler
          float l = pt_fbm(p * 0.35);
          float lekeM = smoothstep(0.45, 0.85, l) * ptAyar[0];
          // küçük noktalar / taş gözenekleri
          float ince = pt_gurultu(p * 9.0);
          lekeM += (ince - 0.5) * 0.10 * ptAyar[0];
          // yağmur akıntıları (dikey yüzeylerde, aşağı doğru uzayan çizgiler)
          float ak = pt_fbm(vec3(p.x * 2.2 + p.z * 2.2, p.y * 0.12, p.z * 0.4 - p.x * 0.4));
          float akM = smoothstep(0.52, 0.8, ak) * dikey * ptAyar[1];
          // zemine yakın nem / kir
          float nemM = (1.0 - smoothstep(ptAyar[3], ptAyar[3] + 1.6, vPtP.y)) * ptAyar[2] * (0.6 + 0.4 * pt_gurultu(p * 1.3));
          float toplam = clamp(lekeM + akM + nemM, 0.0, 0.9);
          diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * ptRenk, toplam);
          // hafif renk dalgalanması (her taş biraz farklı)
          float ton = pt_gurultu(floor(p * vec3(1.6, 2.2, 1.6)) + 0.5) - 0.5;
          diffuseColor.rgb *= 1.0 + ton * 0.16;
        }`);
  };
  const eskiAnahtar = mat.customProgramCacheKey?.bind(mat);
  mat.customProgramCacheKey = () => (eskiAnahtar ? eskiAnahtar() : '') + kimlik;
  mat.needsUpdate = true;
  return mat;
}

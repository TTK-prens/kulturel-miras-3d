// Ana sayfa: dil seçimi ve küçük ayrıntılar
import { bindLangToggle, onLangChange, getLang, vurgula } from './i18n.js';

function ayrintilar() {
  const dil = getLang();
  // resimlerin alternatif metinleri
  document.querySelectorAll('img[data-tr-alt]').forEach((img) => {
    img.alt = dil === 'en' ? img.dataset.enAlt : img.dataset.trAlt;
  });
  // "(DOĞRULANACAK)" etiketlerini sarı renkle göster
  document.querySelectorAll('.not-kutusu span[data-tr]').forEach((el) => {
    el.innerHTML = vurgula(el.dataset[dil]);
  });
  document.title = dil === 'en' ? 'Cultural Heritage 3D Tour' : 'Kültürel Miras 3D Gezi';
}

bindLangToggle();
ayrintilar();
onLangChange(ayrintilar);

// Resim henüz yoksa kartta düz renkli zemin kalsın
document.querySelectorAll('.yapi-karti img').forEach((img) => {
  img.addEventListener('error', () => { img.style.visibility = 'hidden'; });
});

// Dil sistemi (Türkçe / English)
// Kullanım:
//   HTML içinde:  <span data-tr="Merhaba" data-en="Hello"></span>
//   JS içinde:    t({ tr: 'Merhaba', en: 'Hello' })
// Varsayılan dil İngilizcedir (eTwinning projesinin ortak dili). Seçilen dil tarayıcıda hatırlanır;
// bütün sayfalar aynı dili kullanır.

const ANAHTAR = 'kmg-dil-v2'; // varsayılan İngilizceye geçerken eski kayıt sıfırlansın diye yeni anahtar
const dinleyiciler = [];

function kayitliDil() {
  try { return localStorage.getItem(ANAHTAR); } catch (e) { return null; }
}

let dil = kayitliDil() === 'tr' ? 'tr' : 'en';

export function getLang() { return dil; }

export function t(metin) {
  if (metin == null) return '';
  if (typeof metin === 'string') return metin;
  return metin[dil] ?? metin.tr ?? '';
}

// "DOĞRULANACAK" / "TO BE VERIFIED" ifadelerini sarı etiketle vurgular.
export function vurgula(metin) {
  const guvenli = String(metin)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  return guvenli.replace(/\((DOĞRULANACAK|TO BE VERIFIED)\)/g,
    '<span class="dogrulanacak">$1</span>');
}

export function applyLang(kok = document) {
  document.documentElement.lang = dil;
  kok.querySelectorAll('[data-tr]').forEach((el) => {
    const deger = el.dataset[dil];
    if (deger != null) el.textContent = deger;
  });
  kok.querySelectorAll('[data-tr-title]').forEach((el) => {
    el.title = dil === 'en' ? el.dataset.enTitle : el.dataset.trTitle;
    el.setAttribute('aria-label', el.title);
  });
  kok.querySelectorAll('.dil-secici button').forEach((b) => {
    b.setAttribute('aria-pressed', String(b.dataset.dil === dil));
  });
}

export function setLang(yeni) {
  if (yeni !== 'tr' && yeni !== 'en') return;
  dil = yeni;
  try { localStorage.setItem(ANAHTAR, yeni); } catch (e) { /* gizli pencere: önemli değil */ }
  applyLang();
  dinleyiciler.forEach((f) => f(dil));
}

export function onLangChange(f) { dinleyiciler.push(f); }

// <div class="dil-secici"> içindeki TR / EN düğmelerini çalıştırır.
export function bindLangToggle(kok = document) {
  kok.querySelectorAll('.dil-secici button').forEach((b) => {
    b.addEventListener('click', () => setLang(b.dataset.dil));
  });
  applyLang();
}

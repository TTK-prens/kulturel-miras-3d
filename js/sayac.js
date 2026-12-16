// Ziyaretçi sayacı: ücretsiz, hesap gerektirmeyen Abacus sayaç servisi (abacus.jasoncameron.dev).
// Yalnızca yayındaki sitede (github.io) sayar; bilgisayarda denerken sayılar değişmez.
// Servise kişisel bilgi gönderilmez; yalnızca sayfa adına göre bir sayı artırılır.
// Sayıları görmek için:  https://abacus.jasoncameron.dev/get/ttkprens-kulturel-miras-3d/ana-sayfa
const AD = 'ttkprens-kulturel-miras-3d';
const ADRES = 'https://abacus.jasoncameron.dev';
export const yayinda = () => location.hostname.endsWith('github.io');

async function iste(tur, anahtar) {
  try {
    const r = await fetch(`${ADRES}/${tur}/${AD}/${anahtar}`, { cache: 'no-store' });
    if (!r.ok) return null;
    const j = await r.json();
    return typeof j.value === 'number' ? j.value : null;
  } catch (e) { return null; }
}

// Sayıyı oku (artırmadan)
export function oku(anahtar) { return yayinda() ? iste('get', anahtar) : Promise.resolve(null); }

// Bu ziyareti say ve yeni toplamı döndür. Aynı sekmede sayfayı yenilemek yeniden sayılmaz.
export function say(anahtar) {
  if (!yayinda()) return Promise.resolve(null);
  const k = 'kmg-sayildi-' + anahtar;
  try {
    if (sessionStorage.getItem(k)) return oku(anahtar);
    sessionStorage.setItem(k, '1');
  } catch (e) { /* gizli pencere: önemli değil */ }
  return iste('hit', anahtar);
}

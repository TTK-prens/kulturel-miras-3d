// Ana sayfa: dil seçimi, ziyaretçi sayacı, eşleştirme oyunu, bağlantı kopyalama
import { bindLangToggle, onLangChange, getLang, vurgula, t } from './i18n.js';
import { say, oku } from './sayac.js';

function ayrintilar() {
  const dil = getLang();
  document.querySelectorAll('img[data-tr-alt]').forEach((img) => {
    img.alt = dil === 'en' ? img.dataset.enAlt : img.dataset.trAlt;
  });
  document.querySelectorAll('.not-kutusu span[data-tr]').forEach((el) => {
    el.innerHTML = vurgula(el.dataset[dil]);
  });
  document.title = dil === 'en' ? 'Digital Museum — Cultural Heritage 3D Tour' : 'Ecdadın İzinde Dijital Müze — Kültürel Miras 3D Gezi';
}

bindLangToggle();
ayrintilar();
onLangChange(ayrintilar);

document.querySelectorAll('.yapi-karti img').forEach((img) => {
  img.addEventListener('error', () => { img.style.visibility = 'hidden'; });
});

// ---------- Ziyaretçi sayacı ----------
const sayiYaz = (n) => n.toLocaleString(getLang() === 'tr' ? 'tr-TR' : 'en-GB');
say('ana-sayfa').then((n) => {
  if (n == null) return;
  document.querySelectorAll('.sayac-toplam').forEach((b) => { b.textContent = sayiYaz(n); });
  document.querySelectorAll('.sayac, .sayac-satir').forEach((e) => { e.hidden = false; });
});
document.querySelectorAll('.kart-sayac').forEach(async (el) => {
  const n = await oku(el.dataset.anahtar);
  if (n == null) return;
  const yaz = () => { el.textContent = '👀 ' + sayiYaz(n); el.title = t({ tr: n + ' kez gezildi', en: 'explored ' + n + ' times' }); };
  yaz(); onLangChange(yaz);
});

// ---------- Bağlantıyı kopyala ----------
document.querySelector('.kopyala')?.addEventListener('click', async (e) => {
  const b = e.currentTarget, s = b.querySelector('span');
  try { await navigator.clipboard.writeText('https://ttk-prens.github.io/kulturel-miras-3d/'); } catch (err) { return; }
  const eski = s.textContent;
  s.textContent = t({ tr: 'Kopyalandı ✓', en: 'Copied ✓' });
  setTimeout(() => { s.textContent = eski; }, 1800);
});

// ---------- Eşleştirme oyunu ----------
const YAPILAR = [
  { id: 'selimiye', ad: { tr: 'Selimiye Camii', en: 'Selimiye Mosque' }, renk: 'var(--r-selimiye)' },
  { id: 'malabadi', ad: { tr: 'Malabadi Köprüsü', en: 'Malabadi Bridge' }, renk: 'var(--r-malabadi)' },
  { id: 'ishakpasa', ad: { tr: 'İshak Paşa Sarayı', en: 'İshak Paşa Palace' }, renk: 'var(--r-ishakpasa)' },
  { id: 'ankara', ad: { tr: 'Ankara Kalesi', en: 'Ankara Castle' }, renk: 'var(--r-ankara)' },
];
const TURLAR = [
  { baslik: { tr: '1. tur: Hangi şehirde?', en: 'Round 1: In which city?' }, cevap: {
    selimiye: { tr: 'Edirne', en: 'Edirne' }, malabadi: { tr: 'Diyarbakır – Batman arasında', en: 'Between Diyarbakır and Batman' },
    ishakpasa: { tr: 'Ağrı, Doğubayazıt', en: 'Ağrı, Doğubayazıt' }, ankara: { tr: 'Türkiye\'nin başkenti', en: 'The capital of Türkiye' } } },
  { baslik: { tr: '2. tur: Kim, ne zaman?', en: 'Round 2: Who and when?' }, cevap: {
    selimiye: { tr: '16. yüzyıl, Mimar Sinan', en: '16th century, Mimar Sinan' }, malabadi: { tr: '12. yüzyıl, Artuklular', en: '12th century, the Artuqids' },
    ishakpasa: { tr: '18. yüzyıl, Osmanlı dönemi', en: '18th century, Ottoman period' }, ankara: { tr: 'Galatlar\'dan beri; Bizans, Selçuklu ve Osmanlı onarımları', en: 'Since the Galatians; Byzantine, Seljuk and Ottoman repairs' } } },
  { baslik: { tr: '3. tur: STEAM – hangi özellik?', en: 'Round 3: STEAM – which feature?' }, cevap: {
    selimiye: { tr: '31 m çaplı kubbe, sekiz ayağa oturur', en: 'A 31 m dome resting on eight piers' }, malabadi: { tr: '38,60 m açıklıklı sivri taş kemer', en: 'A pointed stone arch spanning 38.60 m' },
    ishakpasa: { tr: 'Avlulu plan, harem ve hamam; Ağrı Dağı manzarası', en: 'Courtyard plan, harem and bath; view of Mount Ararat' }, ankara: { tr: 'Çoğu beşgen 42 burç ve andezit surlar', en: '42 mostly pentagonal towers and andesite walls' } } },
];

const oyun = document.querySelector('.oyun');
if (oyun) {
  const sol = oyun.querySelector('.oyun-sol'), sag = oyun.querySelector('.oyun-sag');
  const son = oyun.querySelector('.oyun-son'), alan = oyun.querySelector('.oyun-alan');
  let tur = 0, puan = 0, hata = 0, secili = null, eslesen = 0, sonYazi = null;
  const karistir = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const ust = () => {
    oyun.querySelector('.oyun-tur').textContent = tur < TURLAR.length ? t(TURLAR[tur].baslik) : t({ tr: 'Bitti!', en: 'Done!' });
    oyun.querySelector('.oyun-puan').textContent = t({ tr: 'Puan: ', en: 'Score: ' }) + puan;
  };
  let sagSira = [];
  const ciz = () => {
    ust();
    sol.innerHTML = ''; sag.innerHTML = '';
    if (tur >= TURLAR.length) return;
    const T = TURLAR[tur];
    for (const y of YAPILAR) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'parca'; b.dataset.id = y.id; b.style.setProperty('--renk', y.renk);
      b.textContent = t(y.ad);
      if (b.dataset.id && oyun.dataset['bitti_' + y.id]) b.classList.add('dogru');
      b.onclick = () => {
        if (b.classList.contains('dogru')) return;
        sol.querySelectorAll('.secili').forEach((e) => e.classList.remove('secili'));
        secili = y.id; b.classList.add('secili');
      };
      sol.appendChild(b);
    }
    for (const id of sagSira) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'parca'; b.dataset.id = id;
      b.textContent = t(T.cevap[id]);
      b.style.setProperty('--renk', YAPILAR.find((y) => y.id === id).renk);
      if (oyun.dataset['bitti_' + id]) b.classList.add('dogru');
      b.onclick = () => {
        if (b.classList.contains('dogru')) return;
        if (!secili) { b.classList.remove('yanlis'); void b.offsetWidth; b.classList.add('yanlis'); return; }
        if (secili === id) {
          oyun.dataset['bitti_' + id] = '1';
          puan += 10; eslesen++;
          sol.querySelector(`[data-id="${id}"]`).classList.replace('secili', 'dogru');
          b.classList.add('dogru'); secili = null; ust();
          if (eslesen === YAPILAR.length) setTimeout(sonrakiTur, 700);
        } else {
          hata++; puan = Math.max(0, puan - 2); ust();
          b.classList.remove('yanlis'); void b.offsetWidth; b.classList.add('yanlis');
        }
      };
      sag.appendChild(b);
    }
  };
  const baslat = (yeniTur) => {
    tur = yeniTur; eslesen = 0; secili = null;
    for (const y of YAPILAR) delete oyun.dataset['bitti_' + y.id];
    sagSira = karistir(YAPILAR.map((y) => y.id));
    alan.hidden = false; son.hidden = true; sonYazi = null;
    ciz();
  };
  const sonrakiTur = () => {
    if (tur + 1 < TURLAR.length) { baslat(tur + 1); return; }
    tur = TURLAR.length; ust();
    alan.hidden = true; son.hidden = false;
    const yaz = () => {
      son.querySelector('.oyun-son-yazi').textContent = t({
        tr: `Tebrikler! Üç turu da bitirdin: ${puan} puan, ${hata} yanlış.`,
        en: `Well done! You finished all three rounds: ${puan} points, ${hata} ${hata === 1 ? 'mistake' : 'mistakes'}.`,
      });
    };
    yaz(); sonYazi = yaz;
    konfeti();
  };
  oyun.querySelector('.oyun-tekrar').onclick = () => { puan = 0; hata = 0; baslat(0); };
  onLangChange(() => { if (tur < TURLAR.length) ciz(); else { ust(); sonYazi?.(); } });
  baslat(0);
}

function konfeti() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const renkler = ['#ffd166', '#06d6a0', '#4cc9f0', '#f72585', '#6b3fd6', '#ff6f61'];
  for (let i = 0; i < 90; i++) {
    const k = document.createElement('i');
    k.className = 'konfeti';
    k.style.left = Math.random() * 100 + 'vw';
    k.style.background = renkler[i % renkler.length];
    k.style.animationDelay = Math.random() * 0.8 + 's';
    k.style.animationDuration = 2 + Math.random() * 1.5 + 's';
    document.body.appendChild(k);
    setTimeout(() => k.remove(), 4500);
  }
}

# Ecdadın İzinde Dijital Müze — "Kültürel Mirası STEAM ile Canlandır"

eTwinning projesi için tarayıcıda çalışan, üç boyutlu ve sesli anlatımlı kültürel miras gezisi (Ankara Atatürk Anadolu Lisesi).
Giriş ekranı, dört sergi salonu (yapı), taşıyıcı biçim çizimleri, eşleştirme oyunu ve QR kod ana sayfadadır.
Three.js (r170) ile yapıldı; kurulum veya derleme gerekmez.

| Yapı | Durum | Nasıl yapıldı |
|---|---|---|
| **Selimiye Camii** (Edirne) | Hazır | Tamamen kodla, ölçüler fotogrametrik taramadan (gerçek boyut): dış cephe, iki katlı yan galeriler, mihrap çıkıntısı, payandalar, dört minare (yivli gövde, üçer şerefe), kubbe ve ağırlık kuleleri, revaklı avlu (18 kubbe, şadırvan), son cemaat yeri, iç mekân ve hat yazıları |
| **Malabadi Köprüsü** (Diyarbakır–Batman) | Hazır | Tamamen kodla, kaynaklardaki ölçülerle (150 m, 7,20 m, açıklık 38,60 m, yükseklik 19 m) ve fotoğraflara bakılarak: kayaya oturan sivri ana kemer, suyun içinde sel yaranlı ayak, geçit cephesi ve kitabe kuşağı, odaların pencereleri, kapı kulesi ve kulübe, dirsekli uzun yaklaşım ve tahliye gözleri, kireçtaşı kıyı, turkuaz nehir |
| **İshak Paşa Sarayı** (Ağrı) | Hazır | Proje ekibinin 1:1 ölçekli 3B modeli (115 × 50 m, OBJ), bugünkü haline benzetildi: eskimiş kızıl-kahve taş, harem üstünde cam koruma çatısı, girilebilen zindan ve selamlık odaları, müze kulübesi, banklar, sergilenen oyma taşlar; arazi ve Ağrı Dağı kodla eklendi |
| **Ankara Kalesi** (Ankara) | Hazır | Tamamen kodla, temsilî (plan küçültüldü): andezit İç Kale surları (13 m) ve beşgen burçlar, Hisar Kapısı, devşirme mermer taşlar ve yazıt, merdivenle çıkılan Ak Kale (bayraklı, en yüksek nokta), içine girilen Alâeddin Camii (ahşap sütunlar, mihrap, minber), renkli iki katlı Ankara evleri (cumbalı, ahşap çatkılı), yer yer yıkık Dış Kale ve çevrede şehir |

## Siteyi açmak

3B modeller güvenlik nedeniyle dosyaya çift tıklayarak açılmaz; küçük bir sunucu gerekir.

1. Bilgisayarda [Node.js](https://nodejs.org) kurulu olmalı.
2. Bu klasördeki **`BASLAT.bat`** dosyasına çift tıklayın. Tarayıcı kendiliğinden açılır.
   (Ya da komut satırında bu klasördeyken `node sunucu.js` yazın ve tarayıcıda `http://localhost:8080` adresini açın.)
3. Kapatmak için siyah pencerede `Ctrl + C`.

Siteyi internette yayınlamak isterseniz klasörün tamamını herhangi bir statik web barındırma
hizmetine (ör. GitHub Pages, Netlify) yüklemeniz yeterlidir.

## Kontroller

- **Bilgisayar:** `W A S D` / ok tuşları yürü, fare ile bak, `Shift` koş, `Esc` duraklat.
- **Telefon / tablet:** sol alttaki daire (joystick) ile yürü, ekranı kaydırarak bak.
- **VR gözlük:** "VR gözlükle gez" düğmesi (WebXR destekli tarayıcıda). Sol kol çubuğu yürü, sağ kol çubuğu dön.
- Parlayan **i** işaretli tabelalara yaklaşınca iki dilli bilgi kartı açılır.
- **Sesli anlatım:** bir tabelaya yaklaşınca o yerin anlatımı kendiliğinden başlar (Türkçe ya da İngilizce, seçili dile göre). Gezintiye başlarken karşılama anlatımı çalar. `L` yeniden dinle, `M` ya da sağ üstteki hoparlör düğmesi sesi aç/kapat.
- Site varsayılan olarak **İngilizce** açılır (eTwinning). Sağ üstteki **TR / EN** düğmesi tüm yazıların dilini değiştirir (seçim hatırlanır).
- Yavaş bir cihazda adres sonuna `?kalite=dusuk` ekleyebilirsiniz (ör. `selimiye.html?kalite=dusuk`).

## Tabela yazılarını değiştirmek

Bütün bilgi metinleri iki dosyada, kod bilmeden düzenlenebilecek şekilde durur:

- `js/veri/selimiye.js` — Selimiye tabelaları
- `js/veri/malabadi.js` — Malabadi tabelaları

Her tabelada `tr` (Türkçe) ve `en` (İngilizce) metin vardır. **(DOĞRULANACAK)** yazan bilgileri
güvenilir bir kaynaktan kontrol edip etiketi silin; sitede bu etiket sarı renkle görünür.

### Doğrulanması gereken bilgiler

- Selimiye: Sinan'ın camiyi yaptığı yaş (80'li yaşlar). (Kubbe 31,30 m / 42,25 m, minareler 70,89 m,
  18 kubbeli avlu gibi ölçüler TDV İslâm Ansiklopedisi'nden alındı.)
- Malabadi: kabartma figürlerin köprüdeki tam yeri; kervan odalarının iç ölçüleri ve merdivenlerin yeri
  (canlandırmada iki odaya da merdivenle inilebilir, bu kısımlar temsilîdir). (Ölçüler, tarihler, odalar ve kapılar Küre Ansiklopedisi
  ile Türkçe/İngilizce Vikipedi'den alındı. Ana kemer açıklığı için bazı haberlerde 40,86 m de geçer.)

## Sesli anlatımı güncellemek

Ses dosyaları `assets/ses/<sahne>/<tabela-id>.<tr|en>.mp3` adındadır ve tabela metinlerinden üretilir
(Microsoft Edge sinir ağı sesleri: Türkçe **Emel**, İngilizce **Ava**). Bir tabela yazısını değiştirdikten sonra:

```
pip install edge-tts
node araclar/metinler.mjs > metinler.json
python araclar/ses-uret.py metinler.json
```

Yalnızca yazısı değişen tabelaların sesi yeniden üretilir (`.imza` dosyaları bunu takip eder).

## Ziyaretçi sayacı

Yayındaki sitede (github.io) her sayfa açılışı ücretsiz [Abacus](https://abacus.jasoncameron.dev) sayacıyla sayılır;
kişisel bilgi gönderilmez. Ana sayfada toplam ziyaret ve her yapının kartında kaç kez gezildiği görünür.
Sayıları doğrudan görmek için: `https://abacus.jasoncameron.dev/get/ttkprens-kulturel-miras-3d/ana-sayfa`
(`ana-sayfa` yerine `selimiye`, `malabadi`, `ishakpasa`, `ankara`). Bilgisayarda (localhost) denerken sayılmaz.

## Klasör yapısı

```
index.html              Ana sayfa (kartlar, STEAM, Kaynaklar)
selimiye.html           Selimiye gezintisi
malabadi.html           Malabadi gezintisi
ishakpasa.html          İshak Paşa Sarayı gezintisi
css/style.css           Bütün tasarım
js/i18n.js              Türkçe / İngilizce dil sistemi
js/home.js              Ana sayfa
js/engine/              Ortak 3B motor
  motor.js              Sahne, gökyüzü, güneş, gölgeler, VR, mini harita
  girdi.js              Klavye, fare, dokunmatik joystick, VR kolları
  oyuncu.js             Yürüme ve çarpışma
  tabelalar.js          Bilgi tabelaları
  arayuz.js             Ekrandaki düğmeler, kartlar, yükleniyor ekranı
  mimari.js             Sivri kemer, pencereli duvar, sütun, mukarnas…
  dokular.js            Kodla çizilen dokular (taş, mermer, çini, halı…)
  dogal.js              Arazi ve ağaçlar
js/scenes/              Her yapının sahnesi
js/veri/                Tabela metinleri (düzenlenebilir)
assets/models/          ishak_pasa_sarayi_115x50m.obj (İshak Paşa Sarayı modeli, proje ekibinden)
assets/img/             Ana sayfa kart resimleri
sunucu.js, BASLAT.bat   Yerel sunucu
```

## Kaynaklar ve lisanslar

- **Selimiye ölçü kaynağı (tarama):** "Edirne Selimiye Camisi Fotogrametrik 3d Modeli" — FSMVÜ KURAM
  (sketchfab.com/kuram); Zenodo açıklamasına göre modeli Cengiz Erdoğan hazırlamıştır.
  Lisans: **CC BY 4.0**. Kaynak: Sketchfab ve Zenodo (Objaverse 1.0), DOI 10.5281/zenodo.10242410.
  Nasıl kullanıldı: tarama sitede gösterilmiyor; caminin bütün ölçüleri (gövde, galeriler, mihrap
  çıkıntısı, kubbe, minareler ve şerefe yükseklikleri, avlu) bu taramada ölçüldü ve cami kodla yeniden kuruldu.
- **İshak Paşa Sarayı modeli:** "Ishak Pasa Sarayi 1:1 Mimari 3B Modeli (115m x 50m)"; proje ekibi Google Gemini
  yapay zekâsıyla üretti. Proje ekibine aittir, ekibin izniyle paylaşılır. Bilgiler: TDV İslâm Ansiklopedisi ve Küre Ansiklopedisi.
- **Selimiye Camii ve Malabadi Köprüsü sahneleri:** bu proje için tamamen kodla üretildi. Süslemeler temsilîdir.
- **Ölçü ve bilgi kaynağı:** TDV İslâm Ansiklopedisi, "Selimiye Camii ve Külliyesi (Edirne)".
  Malabadi için Küre Ansiklopedisi "Malabadi Köprüsü", Türkçe ve İngilizce Vikipedi; görünüş için Wikimedia Commons fotoğrafları.
  Görsel benzerlik için Wikimedia Commons fotoğrafları incelendi; sitede fotoğraf kullanılmadı.
- **Three.js:** MIT lisansı. **Yazı tipleri:** Inter ve Playfair Display (SIL Open Font License).

## Bilinen sınırlamalar

- Selimiye'nin ölçüleri taramadan alındı; süslemeler (pencere şebekeleri, kalem işleri, bazı kitabeler)
  fotoğraflara bakılarak temsilî olarak çizildi.
- İç mekân ve köprü temsilî canlandırmalardır; ölçüler yaklaşıktır.
- VR ve telefon desteği tarayıcı öykünücüsünde denendi; gerçek bir VR gözlükte ve telefonda ayrıca denenmelidir.
- İshak Paşa Sarayı'nın iç bölümleri ve süslemeleri modeldeki kadardır (temsilî); Ağrı Dağı ve arazi gerçek ölçekte değildir.
  Modelden çıkarılanlar: 9 yazısız tabela, harem avlusundaki taş koniler, zindan hücrelerindeki piramitler.
  Eklenenler: selamlık odalarına kapılar (temsilî yer), zindan merdiveninin girişi, cam koruma çatısı (biçimi temsilî),
  dış cephe pencereleri (yerleri temsilî), ahşap-demir kapı kanatları.
  Onarılanlar: parçalar arasındaki 0,5–40 cm'lik ışık sızan aralıklar taşla dolduruldu; kapı nişlerindeki
  dört mukarnasın ayrık taşlarının arkası ve sıra araları örüldü (aralarından gök görünmüyor).
  Kalan küçük kusur: bazı duvar birleşimlerinde 5–6 cm'lik kademe çizgileri modelin kendisinden gelir.
- **Harem hamamı ve mutfağı** (`js/scenes/ishakpasa-hamam.js`): modeldeki uydurma hamam (havada duran tek
  kubbe, göbek taşı, dört kurna) ve içi boş mutfak kaldırıldı; ikisi de kaynaklara ve fotoğraflara göre yeniden kuruldu.
  Hamam: sekizgen soyunmalık (geniş ve dar yüzler, sivri kemerli nişler, yarım yuvarlak sütunçeler, dilimli küçük
  nişler, kafesli pencere, kartuşlu kapı, silmeli korniş, tepesi çökmüş/açık kubbe), Türk üçgenli yıkanmalık ve
  tabanındaki bazalt kenarlı çukur, moloz duvarlı havuz odası (bazalt kenarlı havuz, iki kafesli pencere, külahlı ocak).
  Mutfak: dört kesişen bazalt kemer, ortada aydınlık feneri, iki bazalt ayak arasında ocak, pencere bölmelerinde
  basık kemerler, kuzey duvarında süslü niş, bugünkü çelik gergi çubukları; kuzey kısmı servis holü olarak kaldı.
  Ölçüler fotoğraflardan oranlandı; oda sırası, kapı ve pencere yerleri temsilîdir (DOĞRULANACAK).
  Kaynaklar: TDV İslâm Ansiklopedisi; Karaköse Haber (10.11.2025); Wikimedia Commons'ta Francesco Bini (2022) ve
  Dosseman (2012) fotoğrafları (CC BY-SA 4.0; yalnızca örnek alındı, sitede gösterilmez).
- **Aralıklar kapatıldı (2. onarım):** oda bölmelerinin dış duvara 45–75 cm ulaşmadığı yerler (selamlık odaları,
  ikinci avlunun kuzey odaları, harem üst kat duvarları), caminin doğu duvarı ile avlu duvarı arasındaki 70 cm'lik
  yarık ve harem tavanı ile duvar arasındaki 70 cm'lik açıklık taşla dolduruldu (iki büyük duvar ya da dam arasında 76 cm'ye kadar).
- **Cami halısı:** caminin harimine kırmızı zeminli, saf saf seccade nişli, lacivert-altın bordürlü cami halısı serildi;
  mihrap güney duvarında olduğu için nişlerin ucu mihraba bakar (desen temsilîdir).
- **Hamam ayrıntıları:** yıkanmalık çukurunda tuğla cehennemlik ayakları (pilpaye), iki kubbede yıldız biçimli fil gözleri,
  soyunmalık nişlerinde taş sekiler, havuz odasında duvara gömülü pişmiş toprak künkler ve taş lüle (hepsi Osmanlı
  hamamlarına bakılarak temsilî eklendi).
- Gölgede kalan yüzeylerin mavimsi görünmesi düzeltildi: Three.js sahnenin ortam ışığını kullanan malzemelerde
  "yansıma azaltma" ayarını yok sayıyordu; ortam haritası her malzemeye açıkça verildi.
- Yürüme hızı gerçek insan hızıdır: yürüme 2,2 m/sn, Shift ile koşma 5 m/sn.

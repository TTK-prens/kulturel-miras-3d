// SELİMİYE CAMİİ — tabela metinleri
// Bu dosyayı düzenleyerek tabelalardaki yazıları değiştirebilirsiniz.
// "(DOĞRULANACAK)" yazan bilgileri bir kaynaktan kontrol edip sonra bu etiketi silin.
// Ölçüler ve mimari ayrıntılar için ana kaynak:
//   TDV İslâm Ansiklopedisi, "Selimiye Camii ve Külliyesi (Edirne)"
//   https://islamansiklopedisi.org.tr/selimiye-camii-ve-kulliyesi--edirne
// konum: [x, y, z] metre cinsinden; yon: tabelanın baktığı yön (derece).
// y değeri "otomatik" ise zemin yüksekliği kod tarafından bulunur.

export const DIS_TABELALAR = [
  {
    id: 'hosgeldin', konum: [3.6, 'otomatik', 87], yon: -40,
    baslik: { tr: 'Selimiye Camii', en: 'Selimiye Mosque' },
    metin: {
      tr: 'Edirne\'deki Selimiye Camii, Osmanlı padişahı II. Selim adına Mimar Sinan tarafından yapıldı. İnşaatı 1568–1575 yılları arasında sürdü. Sinan bu camiyi "ustalık eserim" olarak anmıştır. Selimiye Camii ve Külliyesi 2011 yılında UNESCO Dünya Mirası Listesi\'ne alındı.',
      en: 'The Selimiye Mosque in Edirne was built by the architect Mimar Sinan for the Ottoman Sultan Selim II. Construction lasted from 1568 to 1575. Sinan called it his "masterpiece". The Selimiye Mosque and its Social Complex was added to the UNESCO World Heritage List in 2011.',
    },
    steam: {
      tr: 'Önündeki yoldan avlu kapısına yürü. Yol boyunca minarelerin ve kubbenin nasıl büyüdüğüne dikkat et: perspektif!',
      en: 'Walk along the path to the courtyard gate. Notice how the minarets and the dome seem to grow as you get closer: perspective!',
    },
  },
  {
    id: 'sinan', konum: [-4.6, 'otomatik', 84], yon: 33,
    baslik: { tr: 'Mimar Sinan', en: 'Mimar Sinan' },
    metin: {
      tr: '16. yüzyılda yaşamış Osmanlı baş mimarıdır. Yüzlerce eser verdiği kabul edilir. Sinan, İstanbul\'daki Şehzade Camii\'ni "çıraklık", Süleymaniye Camii\'ni "kalfalık", Selimiye Camii\'ni ise "ustalık" eseri olarak nitelendirmiştir. Selimiye\'yi yaptığında 80 yaşın üzerindeydi (DOĞRULANACAK).',
      en: 'He was the chief architect of the Ottoman Empire in the 16th century and is credited with hundreds of buildings. Sinan described the Şehzade Mosque in Istanbul as his "apprentice" work, the Süleymaniye Mosque as his "journeyman" work and the Selimiye Mosque as his "master" work. He was over 80 years old when he built Selimiye (TO BE VERIFIED).',
    },
  },
  {
    id: 'avlu', konum: [5.8, 'otomatik', 51], yon: -33,
    baslik: { tr: 'Avlu ve Şadırvan', en: 'Courtyard and Ablution Fountain' },
    metin: {
      tr: 'Avlu, harim (ibadet mekânı) ile yaklaşık aynı büyüklüktedir (yaklaşık 60 × 44 m). Dört yandan revaklarla çevrilidir ve revakların üstünde 18 kubbe vardır. Sivri kemerler, mukarnaslı başlıklı granit ve mermer sütunlara oturur; kemer taşları kırmızı ve beyaz, iki renklidir. Ortadaki mermer şadırvanın haznesi on altı kenarlıdır, üst kısmı delikli (ajurlu) geometrik süslemelidir ve üstü açıktır.',
      en: 'The courtyard is about the same size as the prayer hall (about 60 × 44 m). It is surrounded on four sides by porticoes covered by 18 domes. The pointed arches rest on granite and marble columns with muqarnas capitals, and their stones are two-coloured, red and white. The marble ablution fountain in the middle has a sixteen-sided basin, a pierced geometric upper part and no roof.',
    },
    steam: {
      tr: 'Matematik: Avlunun çevresindeki 18 kubbeyi say: hangi kenarda kaç tane var? Avlunun kat planını kâğıda çiz.',
      en: 'Maths: Count the 18 domes around the courtyard: how many are on each side? Draw a floor plan of the courtyard.',
    },
  },
  {
    id: 'minare', konum: [-13.5, 'otomatik', 38], yon: 59,
    baslik: { tr: 'Dört Minare', en: 'Four Minarets' },
    metin: {
      tr: 'Caminin ana yapısının dört köşesinde birer minare yükselir. Minarelerin yüksekliği 70,89 metredir. Her minarede üç şerefe (balkon) ve üç ayrı merdiven vardır: biri en üst şerefeye, biri alt ve orta şerefelere, biri ise bütün şerefelere çıkar.',
      en: 'A minaret rises at each of the four corners of the main building. The minarets are 70.89 metres tall. Each has three balconies (şerefe) and three separate staircases: one to the top balcony, one to the lower and middle balconies, and one to all of them.',
    },
    steam: {
      tr: 'Matematik: Güneşli bir günde bir çubuğun ve minarenin gölgesini ölçerek benzer üçgenlerle minarenin yüksekliğini hesaplayabilirsin.',
      en: 'Maths: On a sunny day you can measure the shadow of a stick and of the minaret, then use similar triangles to calculate the minaret\'s height.',
    },
  },
  {
    id: 'soncemaat', konum: [4.2, 'otomatik', 28.5], yon: -20,
    baslik: { tr: 'Son Cemaat Yeri ve Ana Kapı', en: 'Portico and Main Entrance' },
    metin: {
      tr: 'Ana kapının önündeki bu revaklı bölüme "son cemaat yeri" denir. Yedi bölümlüdür ve bunların beşi kubbelidir; ortadaki kubbe dilimlidir. Mermer ana kapı mukarnaslı bir kavsarayla taçlanır. Kapıdan geçerek caminin içine girebilirsin.',
      en: 'This covered area in front of the main door is called the "son cemaat yeri" (late-comers\' portico). It has seven bays, five of them domed; the central dome is ribbed. The marble main door is crowned by a muqarnas hood. Walk through the door to enter the mosque.',
    },
  },
  {
    id: 'fotogrametri', konum: [33.5, 'otomatik', 8], yon: 90,
    baslik: { tr: 'Bu Model Nasıl Yapıldı?', en: 'How Was This Model Made?' },
    metin: {
      tr: 'Bu gezideki caminin tamamı (dış cephe, minareler, kubbe, avlu ve iç mekân) bu proje için kodla kuruldu. Ölçüler gerçek bir 3B taramadan alındı: Fotogrametri yönteminde bir yapının yüzlerce fotoğrafı farklı açılardan çekilir ve bilgisayar bu fotoğraflardan gerçek boyutlu bir 3B model oluşturur. Biz bu modelde duvarların, galerilerin, kubbenin ve minarelerin ölçülerini tek tek aldık. Tarama: FSMVÜ KURAM, lisans: CC BY 4.0.',
      en: 'The whole mosque in this tour (façades, minarets, dome, courtyard and interior) was built in code for this project. The measurements come from a real 3D scan: in photogrammetry, hundreds of photos of a building are taken from different angles and a computer builds a real-size 3D model from them. We measured the walls, galleries, dome and minarets on that model one by one. Scan: FSMVÜ KURAM, licence: CC BY 4.0.',
    },
    steam: {
      tr: 'Matematik: Taramada ölçtüğümüze göre minarelerin şerefeleri yaklaşık 37,3 m, 49,3 m ve 61,3 m yükseklikte. Art arda iki şerefe arasında kaç metre var? Bu sayılar bir aritmetik dizi oluşturur mu?',
      en: 'Maths: According to our measurements on the scan, the minaret balconies are at about 37.3 m, 49.3 m and 61.3 m. How many metres are there between two balconies in a row? Do these numbers form an arithmetic sequence?',
    },
  },
];

export const IC_TABELALAR = [
  {
    id: 'kubbe', konum: [-7.5, 'otomatik', 8.5], yon: 38,
    baslik: { tr: 'Büyük Kubbe', en: 'The Great Dome' },
    metin: {
      tr: 'Merkezî kubbenin çapı 31,30 metre, yüksekliği 42,25 metredir. Kubbe, on iki kenarlı sekiz fil ayağına (büyük taşıyıcı ayağa) oturur. Kubbe içi; lacivert göbekli, madalyonlu ve rumi motifli kalem işleriyle süslüdür. Bu kubbe sık sık İstanbul\'daki Ayasofya\'nın kubbesiyle karşılaştırılır.',
      en: 'The central dome is 31.30 metres in diameter and 42.25 metres high. It rests on eight twelve-sided piers. Inside, it is painted with a dark blue central medallion, roundels and arabesques. It is often compared with the dome of Hagia Sophia in Istanbul.',
    },
    steam: {
      tr: 'Mühendislik: Kubbenin ağırlığı kemerler aracılığıyla ayaklara, oradan da zemine aktarılır. Kâğıttan bir kemer yapıp üzerine yük koyarak dene!',
      en: 'Engineering: The weight of the dome is carried by the arches down to the piers and then to the ground. Build a paper arch and test it with a load!',
    },
  },
  {
    id: 'mahfil', konum: [4.3, 'otomatik', 4.6], yon: 40,
    baslik: { tr: 'Müezzin Mahfili', en: 'Muezzins\' Platform' },
    metin: {
      tr: 'Kubbenin tam altında, mermer sütunlara oturan dilimli kemerler üzerinde yükselen ahşap bir platformdur. Müezzinler burada bulunur. Kuzeybatı köşesindeki çokgen ayaktan merdivenle çıkılır. Altında fıskiyeli bir havuz vardır. Ahşap yüzeyleri boyalı bitkisel süslemelerle kaplıdır.',
      en: 'A wooden platform directly beneath the dome, raised on multifoil arches that rest on marble columns. The muezzins sit here. A stair rises from the polygonal pier at its north-west corner, and there is a pool with a fountain underneath. Its wooden surfaces are painted with floral designs.',
    },
    steam: {
      tr: 'Matematik: Mahfil kare, kubbe ise dairedir. Sekizgen plan, kareden daireye geçişi nasıl kolaylaştırır?',
      en: 'Maths: The platform is square, the dome is round. How does an octagonal plan help the transition from a square to a circle?',
    },
  },
  {
    id: 'mihrap', konum: [-3.4, 'otomatik', -16.4], yon: 5,
    baslik: { tr: 'Mihrap', en: 'Mihrab' },
    metin: {
      tr: 'Mihrap, kıble yönünü (Mekke\'deki Kâbe\'nin yönünü) gösteren nişdir. Selimiye\'de mihrap, kıble duvarından derin bir sofa gibi dışarı taşan bir bölümün içindedir. Mermer mihrap mukarnaslıdır. Bu bölümün duvarları, ikinci sıra pencerelerin altına kadar çinilerle kaplıdır.',
      en: 'The mihrab is the niche that shows the qibla, the direction of the Kaaba in Mecca. At Selimiye it stands in a deep recess projecting from the qibla wall. The marble mihrab has a muqarnas hood, and the walls of the recess are covered with tiles up to the second row of windows.',
    },
    steam: {
      tr: 'Sanat: İznik çinilerinde kobalt mavisi, firuze ve "mercan kırmızısı" renkleri öne çıkar. Kendi lale motifli çini desenini tasarla.',
      en: 'Art: İznik tiles are famous for cobalt blue, turquoise and "coral red". Design your own tile pattern with a tulip motif.',
    },
  },
  {
    id: 'minber', konum: [2.6, 'otomatik', -10.6], yon: -29,
    baslik: { tr: 'Minber', en: 'Minbar' },
    metin: {
      tr: 'Minber, cuma namazında hutbenin okunduğu merdivenli kürsüdür. Mihrabın sağında yer alır. Selimiye\'nin minberi mermerdendir; yan yüzleri delikli geometrik oymalarla bezenmiştir ve köşkünde çiniler vardır.',
      en: 'The minbar is the stepped pulpit from which the Friday sermon is given. It stands to the right of the mihrab. Selimiye\'s minbar is made of marble; its sides are decorated with pierced geometric carving and its canopy has tiles.',
    },
  },
  {
    id: 'hunkar', konum: [-12.6, 'otomatik', -10.2], yon: 40,
    baslik: { tr: 'Hünkâr Mahfili ve Ters Lale', en: 'Sultan\'s Loge and the Upside-Down Tulip' },
    metin: {
      tr: 'Hünkâr mahfili, padişahın namaz kılması için yapılmış yükseltilmiş özel bölümdür; harimin doğu köşesindedir, sütunlara oturan kemerler üzerindedir ve duvarları çinilerle süslüdür. Mahfilin mermer sütunlarından birinde ters işlenmiş bir lale motifi bulunur. Bir rivayete göre caminin yapıldığı yer, arazisini satmak istemeyen bir kadının lale bahçesiydi; ters lale bu hikâyeyi anlatır. Bu bir efsanedir, tarihî kesinliği yoktur.',
      en: 'The sultan\'s loge is a raised private area built for the sultan to pray in; it stands in the east corner of the prayer hall on arches carried by columns, and its walls are decorated with tiles. One of its marble columns carries a tulip motif carved upside down. According to a legend, the site of the mosque was the tulip garden of a woman who did not want to sell her land, and the upside-down tulip tells this story. It is a legend, not a confirmed historical fact.',
    },
    steam: {
      tr: 'Sanat: Yanındaki sütunda ters lale motifini bul. Bu simülasyondaki motif temsilîdir.',
      en: 'Art: Find the upside-down tulip on the column next to you. The motif in this simulation is representative.',
    },
  },
  {
    id: 'ayaklar', konum: [13.4, 'otomatik', -1.8], yon: -80,
    baslik: { tr: 'Sekiz Fil Ayağı', en: 'Eight Piers' },
    metin: {
      tr: 'Kubbe, sekizgen bir düzende yerleştirilmiş on iki kenarlı sekiz büyük ayağa ve bunları birbirine bağlayan kırmızı-beyaz taşlı kemerlere dayanır. Köşelerde dört yarım kubbe vardır. Bu sekizgen plan sayesinde iç mekân geniş, aydınlık ve bölünmemiş görünür.',
      en: 'The dome rests on eight large twelve-sided piers arranged in an octagon and on the red-and-white arches that link them. Four semi-domes fill the corners. Thanks to this octagonal plan the interior feels wide, bright and undivided.',
    },
    steam: {
      tr: 'Matematik: Sekizgenin her bir iç açısı kaç derecedir? (İpucu: (n − 2) × 180 / n)',
      en: 'Maths: What is each interior angle of a regular octagon? (Hint: (n − 2) × 180 / n)',
    },
  },
  {
    id: 'isik', konum: [-13, 'otomatik', 12.5], yon: 130,
    baslik: { tr: 'Işık ve Pencereler', en: 'Light and Windows' },
    metin: {
      tr: 'Selimiye, kubbe eteğindeki, yarım kubbelerdeki ve kemer alınlıklarındaki çok sayıda pencere sayesinde içi çok aydınlık bir camidir. Üst sıralardaki renkli camlı pencerelere "revzen" denir.',
      en: 'Thanks to the many windows around the base of the dome, in the semi-domes and in the arch tympana, Selimiye has a very bright interior. The stained-glass windows in the upper rows are called "revzen".',
    },
    steam: {
      tr: 'Fen: Bu simülasyonda güneşin yönü hesaplanır; pencerelerden giren ışığın yere düşen izlerini incele. Güneş yükseldikçe izler nasıl değişirdi?',
      en: 'Science: In this simulation the sun\'s direction is calculated; look at the patches of light falling through the windows. How would they change as the sun rises higher?',
    },
  },
];

export const BOLGELER = {
  dis: { tr: 'Selimiye Camii — Dış Mekân', en: 'Selimiye Mosque — Exterior' },
  avlu: { tr: 'Avlu', en: 'Courtyard' },
  ic: { tr: 'Harim (İbadet Mekânı)', en: 'Prayer Hall' },
};

export const IC_UYARI = {
  tr: 'İç mekân, gerçek ölçüler (kubbe 31,30 m çap, 42,25 m yükseklik) ve fotoğraflar esas alınarak kodla kurulmuş bir canlandırmadır; süslemeler temsilîdir.',
  en: 'The interior was coded from real measurements (dome 31.30 m wide, 42.25 m high) and photographs; the decorations are representative.',
};

// Sahneye girince çalan karşılama anlatımı
export const KARSILAMA = {
  tr: "Selimiye Camii'ne hoş geldin! Mimar Sinan'ın ustalık eserim dediği bu caminin avlusunu, minarelerini ve dev kubbesini birlikte gezelim. Parlayan bilgi tabelalarına yaklaştıkça sana anlatmaya başlayacağım.",
  en: "Welcome to the Selimiye Mosque! Let's explore the courtyard, the minarets and the great dome of the building Mimar Sinan called his masterpiece. As you get close to the glowing info signs, I will start telling you about it.",
};

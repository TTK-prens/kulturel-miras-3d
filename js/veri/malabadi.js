// MALABADİ KÖPRÜSÜ — tabela metinleri
// Bu dosyayı düzenleyerek tabelalardaki yazıları değiştirebilirsiniz.
// Kaynaklar: Küre Ansiklopedisi "Malabadi Köprüsü", Türkçe ve İngilizce Vikipedi "Malabadi Köprüsü / Malabadi Bridge".
// "(DOĞRULANACAK)" yazan bilgileri bir kaynaktan kontrol edip sonra bu etiketi silin.
// konum: [x, y, z] metre; y "otomatik" ise zemin/köprü yüksekliği kod tarafından bulunur. yon: derece.

export const TABELALAR = [
  {
    id: 'malabadi', konum: [54, 'otomatik', -41], yon: 141,
    baslik: { tr: 'Malabadi Köprüsü', en: 'Malabadi Bridge' },
    metin: {
      tr: 'Batman Çayı üzerinde, Diyarbakır\'ın Silvan ilçesi ile Batman\'ın Kozluk ilçesi arasındaki tarihî taş köprü. Artuklu hükümdarı Hüsameddin Timurtaş yaptırmıştır. Kitabesinde Timurtaş\'ın adı ve Hicrî 542 (Miladî 1147/48) yılı geçer; köprünün 1154 civarında tamamlandığı yazılır. Uzunluğu yaklaşık 150 m, genişliği 7,20 m\'dir.',
      en: 'A historic stone bridge over the Batman River, between the Silvan district of Diyarbakır and the Kozluk district of Batman. It was commissioned by the Artuqid ruler Husam al-Din Timurtash. Its inscription bears his name and the year AH 542 (1147/48 CE); it is said to have been completed around 1154. It is about 150 m long and 7.20 m wide.',
    },
    steam: {
      tr: 'Köprünün üstüne çık ve en yüksek noktaya kadar yürü. Yol neden ortada yükseliyor? (İpucu: büyük kemerin tepesi.)',
      en: 'Climb onto the bridge and walk to its highest point. Why does the road rise in the middle? (Hint: the top of the great arch.)',
    },
  },
  {
    id: 'kemer', konum: [-3, 'otomatik', -2.4], yon: 90,
    baslik: { tr: 'Büyük Kemer', en: 'The Great Arch' },
    metin: {
      tr: 'Şu an büyük kemerin tam üstündesin. Sivri kemerin açıklığı 38,60 m\'dir (bazı kaynaklarda 40,86 m). En alçak su seviyesinden kilit taşına kadar yükseklik 19 m\'dir. Malabadi, açıklığı en geniş taş kemer köprülerden biridir. Evliya Çelebi, Ayasofya\'nın kubbesinin bu kemerin altına rahatça sığacağını yazmıştır.',
      en: 'You are right above the great arch. The pointed arch spans 38.60 m (some sources give 40.86 m). From the lowest water level to the keystone it is 19 m high. Malabadi is one of the widest-spanning stone arch bridges. Evliya Çelebi wrote that the dome of Hagia Sophia would easily fit under this arch.',
    },
    steam: {
      tr: 'Mühendislik: Taşlar birbirini sıkıştırarak kemeri ayakta tutar; yük kemer boyunca iki yakadaki ayaklara iletilir. Kemerin bir ayağı doğrudan ana kayaya oturur. Sence neden?',
      en: 'Engineering: the stones press against each other and hold the arch up; the load travels along the arch to the supports on both banks. One foot of the arch sits directly on the bedrock. Why do you think that is?',
    },
  },
  {
    id: 'odalar', konum: [-22.6, 'otomatik', 0.6], yon: 90,
    baslik: { tr: 'Köprüdeki Odalar', en: 'Rooms in the Bridge' },
    metin: {
      tr: 'Büyük kemerin iki yanında, köprünün gövdesinin içinde tonozlu küçük odalar vardır. Kervanlar ve yolcular özellikle kışın burada barınırdı. Odaların küçük pencereleri köprünün yan yüzlerinde görülür. Fotoğraflarda köprünün üstünde odalara merdivenle inilen kapılar hâlâ görülür. Bu canlandırmada iki odaya da inebilirsin: bu yakada yanındaki taş kulübenin kapısından, öbür yakada kapı kulesinin içinden. Odaların iç ölçüleri ve merdivenlerin yeri temsilîdir.',
      en: 'On both sides of the great arch there are small vaulted rooms inside the body of the bridge. Caravans and travellers sheltered here, especially in winter. Their small windows can be seen on the sides of the bridge. Photographs still show doorways on the bridge with steps going down to the rooms. In this model you can go down into both rooms: on this side through the door of the stone hut next to you, on the other side through the gate tower. The inner dimensions of the rooms and the positions of the stairs are representative.',
    },
    steam: {
      tr: 'Tarih: Bir köprü neden aynı zamanda bir han (konaklama yeri) gibi kullanılmış olabilir? İpek Yolu ve kervanları düşün.',
      en: 'History: why might a bridge also have been used like an inn? Think about caravans and trade routes.',
    },
  },
  {
    id: 'kapi', konum: [27.5, 'otomatik', 2.45], yon: 90,
    baslik: { tr: 'Kapılar ve Gümrük', en: 'Gates and Tolls' },
    metin: {
      tr: 'Kaynaklara göre köprünün üstünde geçişi denetleyen 5 m genişliğinde bir orta kapı ve iki yan kapı vardı; bugün yalnızca Batman tarafındaki yan kapı ayaktadır. Büyük kemerin iki yanında birer gümrük (geçiş ücreti) yeri bulunduğu da yazılır. Buradaki kule, fotoğraflardaki kapı kulesine benzetilerek temsilî olarak yapılmıştır.',
      en: 'According to sources, a 5 m wide central gate and two side gates once controlled passage on the bridge; today only the side gate on the Batman side survives. There was also a toll point on each side of the great arch. The tower here is a representative model based on photographs of the gate tower.',
    },
  },
  {
    id: 'egim', konum: [56.9, 'otomatik', 3.3], yon: 74,
    baslik: { tr: 'Kırık Yaklaşım ve Eğim', en: 'The Bent Approach and the Slope' },
    metin: {
      tr: 'Köprünün yolu nehre dik değil, açılı geçer; bu yüzden uzun yaklaşım yolu bir yerde kırılarak yön değiştirir. Yol, yakalardan büyük kemerin tepesine doğru yükselir.',
      en: 'The roadway does not cross the river at a right angle, so the long approach bends and changes direction. The road rises from the banks to the top of the great arch.',
    },
    steam: {
      tr: 'Matematik: Bu canlandırmada yol, kemerin tepesinde yaklaşık 19,5 m, bu uçta ise yaklaşık 2,6 m yüksekliktedir ve arada yatayda yaklaşık 105 m vardır. Ortalama eğim yüzde kaç? (Eğim = yükselme ÷ yatay uzaklık)',
      en: 'Maths: in this model the road is about 19.5 m high at the top of the arch and about 2.6 m at this end, about 105 m apart horizontally. What is the average slope as a percentage? (slope = rise ÷ run)',
    },
  },
  {
    id: 'tahliye', konum: [50.7, 'otomatik', -9.5], yon: 160,
    baslik: { tr: 'Küçük Kemerler (Tahliye Gözleri)', en: 'Small Arches (Flood Openings)' },
    metin: {
      tr: 'Yaklaşım yollarındaki küçük kemerler, taşkın zamanlarında fazla suyun geçmesini sağlar ve köprünün ağırlığını azaltır. Kaynaklara göre köprüde, aralarında 3 m\'lik basık bir kemerin de bulunduğu toplam beş göz vardır. Bu canlandırmada küçük gözlerin yerleri fotoğraflara bakılarak yaklaşık verilmiştir.',
      en: 'The small arches in the approaches let extra water through during floods and make the bridge lighter. According to sources the bridge has five openings in total, including a 3 m basket-handle arch. In this model the positions of the small openings are approximate, based on photographs.',
    },
    steam: {
      tr: 'Fen: Taşkın sırasında su neden köprüye zarar verebilir? Sel yaranlar (ayağın önündeki üçgen çıkıntı) suyu nasıl yarar?',
      en: 'Science: why can flood water damage a bridge? How does a cutwater (the triangular projection in front of the pier) split the water?',
    },
  },
  {
    id: 'gecit', konum: [30.5, 'otomatik', -9], yon: 180,
    baslik: { tr: 'Ayak ve Geçit Cephesi', en: 'The Pier and the Passage Façade' },
    metin: {
      tr: 'Kemerin bu yakadaki ayağı suyun içinde durur; akıntıya karşı yüzünde üçgen bir sel yaran, öbür yüzünde yarım yuvarlak bir payanda vardır. Ayağın arkasındaki gövdenin altından kemerli bir geçit geçer; iki yanında sağır kemerler ve yarım sütunlar, yukarıda bir kitabe kuşağı bulunur (fotoğraflara göre). Kitabe yazısı burada temsilîdir.',
      en: 'On this bank the arch rests on a pier standing in the water, with a triangular cutwater on its upstream face and a semicircular buttress on the other. An arched passage runs under the body behind the pier, flanked by blind arches and half-columns, with an inscription band above (based on photographs). The inscription text here is representative.',
    },
  },
  {
    id: 'figurler', konum: [-24, 'otomatik', -9.5], yon: 180,
    baslik: { tr: 'Taş Kabartmalar', en: 'Stone Reliefs' },
    metin: {
      tr: 'Kaynaklara göre köprünün batı ayağında biri ayakta, biri oturan iki insan figürü kabartması vardır. Bu canlandırmada figürler temsilîdir; yerleri yaklaşıktır (DOĞRULANACAK).',
      en: 'According to sources, the western pier of the bridge has two carved human figures, one standing and one seated. In this model the figures are representative and their position is approximate (TO BE VERIFIED).',
    },
  },
  {
    id: 'tarihce', konum: [36, 'otomatik', -26], yon: 130,
    baslik: { tr: 'Köprünün Hikâyesi', en: 'The Bridge\'s Story' },
    metin: {
      tr: 'Bugünkü köprüden önce aynı yerde daha eski bir köprü vardı ve yıkılmıştı. Yapımı sırasında seller ayaklardan birini yıktı, iş yeniden başlatıldı. Köprü 1950\'lerde yakınına yeni bir karayolu köprüsü yapılana kadar kullanıldı. 1989\'da Silvan Belediyesi tarafından onarıldı ve 2016\'da UNESCO Dünya Mirası Geçici Listesi\'ne girdi.',
      en: 'An older bridge stood on the same spot before and had collapsed. During construction a flood destroyed one of the footings and the work was restarted. The bridge was used until the 1950s, when a new road bridge was built nearby. It was restored by Silvan Municipality in 1989 and added to UNESCO\'s Tentative List of World Heritage in 2016.',
    },
    steam: {
      tr: 'Teknoloji: Yaklaşık 880 yıl önce, bilgisayar ve vinç olmadan bu kemer nasıl kurulmuş olabilir? (İpucu: kemer içindeki sıra sıra deliklere bak; bunlar iskele kirişleri içindir.)',
      en: 'Technology: how could this arch have been built about 880 years ago without computers or cranes? (Hint: look at the rows of holes inside the arch; they were for scaffolding beams.)',
    },
  },
];

export const BOLGELER = {
  kopru: { tr: 'Malabadi Köprüsü', en: 'Malabadi Bridge' },
  vadi: { tr: 'Batman Çayı Vadisi', en: 'Batman River Valley' },
};

export const UYARI = {
  tr: 'Bu köprü tamamen kodla kurulmuş bir canlandırmadır. Ana ölçüler kaynaklardan alındı (uzunluk ~150 m, genişlik 7,20 m, açıklık 38,60 m, yükseklik 19 m); süslemeler ve küçük ayrıntılar fotoğraflara bakılarak temsilî yapıldı.',
  en: 'This bridge is a reconstruction built entirely in code. The main dimensions come from sources (length ~150 m, width 7.20 m, span 38.60 m, height 19 m); decoration and small details are representative, based on photographs.',
};

// Sahneye girince çalan karşılama anlatımı
export const KARSILAMA = {
  tr: "Malabadi Köprüsü'ne hoş geldin! Batman Çayı'nın üzerinde, yaklaşık dokuz yüz yıldır ayakta duran bu taş köprüyü birlikte keşfedelim. Köprüye doğru yürü; parlayan bilgi tabelalarına yaklaştıkça sana köprünün hikâyesini anlatacağım.",
  en: "Welcome to the Malabadi Bridge! Let's explore this stone bridge that has stood over the Batman River for almost nine hundred years. Walk towards the bridge; as you get close to the glowing info signs, I will tell you its story.",
};

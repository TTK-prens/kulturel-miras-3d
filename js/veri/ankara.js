// ANKARA KALESİ — tabela metinleri
// Bu dosyayı düzenleyerek tabelalardaki yazıları değiştirebilirsiniz.
// Kaynaklar: Türkiye Turizm Ansiklopedisi "Ankara Kalesi", İngilizce Vikipedi "İç Kale", Ankara Kalesi tarihçe sayfası (ankarakalesi.com).
// "(DOĞRULANACAK)" yazan bilgileri bir kaynaktan kontrol edip sonra bu etiketi silin.
// konum: [x, y, z] metre; y "otomatik" ise zemin yüksekliği kod tarafından bulunur. yon: derece.

export const TABELALAR = [
  {
    id: 'kale', konum: [5, 'otomatik', 58], yon: -40,
    baslik: { tr: 'Ankara Kalesi', en: 'Ankara Castle' },
    metin: {
      tr: 'Başkentin en eski yerleşim yeri olan Ankara Kalesi, şehre yaklaşık 110 metre yükseklikten bakan bir tepenin üstündedir. Kale iki bölümden oluşur: tepenin en yüksek kısmını kaplayan İç Kale ve onu çevreleyen Dış Kale. Kalenin ilk ne zaman yapıldığı tam olarak bilinmez; Galatlar döneminde var olduğu bilinir. Romalılar, Bizanslılar, Selçuklular ve Osmanlılar kaleyi onarıp güçlendirmiştir.',
      en: 'Ankara Castle, the oldest settled part of the capital, stands on a hill rising about 110 metres above the city. It has two parts: the Inner Castle on the highest part of the hill and the Outer Castle around it. Nobody knows exactly when it was first built; it is known to have existed in the time of the Galatians. Romans, Byzantines, Seljuks and Ottomans all repaired and strengthened it.',
    },
    steam: {
      tr: 'Tarih: Bir şehir neden bir tepenin üstüne kurulur? Savunma, su ve yolları düşünerek üç neden bul.',
      en: 'History: why would a town be built on top of a hill? Think about defence, water and roads, and find three reasons.',
    },
  },
  {
    id: 'hisar', konum: [-6.5, 'otomatik', 50], yon: -15,
    baslik: { tr: 'Hisar Kapısı', en: 'The Citadel Gate (Hisar Kapısı)' },
    metin: {
      tr: 'İç Kale\'nin iki ana kapısı vardır: Dış Kapı ve Hisar Kapısı. Önündeki kapı, iki güçlü burcun arasına yerleştirilmiştir; saldıranlar kapıya yaklaşırken iki yandan savunulabilirdi. Kaynaklara göre kapının üzerinde İlhanlılardan kalma bir kitabe bulunur. Kapının ölçüleri ve biçimi bu canlandırmada temsilîdir.',
      en: 'The Inner Castle has two main gates: the Outer Gate and the Citadel Gate. The gate in front of you is set between two strong towers, so attackers approaching it could be fired on from both sides. According to sources there is an Ilkhanid inscription above the gate. The size and shape of the gate in this model are representative.',
    },
    steam: {
      tr: 'Mühendislik: Kapının üstündeki yuvarlak kemer, üstündeki taş duvarın ağırlığını nasıl taşır? Kemer taşları birbirini iterek yükü iki yandaki ayaklara aktarır.',
      en: 'Engineering: how does the round arch over the gate carry the weight of the wall above it? The arch stones push against each other and pass the load to the piers on both sides.',
    },
  },
  {
    id: 'devsirme', konum: [10.5, 'otomatik', 49], yon: 10,
    baslik: { tr: 'Devşirme Taşlar', en: 'Reused Stones (Spolia)' },
    metin: {
      tr: 'Surlara yakından bak: koyu andezit taşların arasında beyaz mermer bloklar, yan yatırılmış sütun gövdeleri ve yazıtlı taşlar görülür. Bunlar daha eski Roma ve Bizans yapılarından alınıp surlarda yeniden kullanılmış "devşirme" taşlardır. Ankara Kalesi bu yüzden açık havada bir taş müzesi gibidir. Buradaki taşların yerleri temsilîdir.',
      en: 'Look closely at the walls: among the dark andesite stones you can see white marble blocks, column shafts laid on their sides and inscribed stones. These are "spolia": stones taken from older Roman and Byzantine buildings and reused in the walls. That is why Ankara Castle is like an open-air museum of stone. The positions of the stones here are representative.',
    },
    steam: {
      tr: 'Fen: Yeniden kullanmak (geri dönüşüm) yalnızca bugünün fikri değil. Eski taşları yeniden kullanmak zaman, emek ve taş ocağından taşıma açısından ne kazandırır?',
      en: 'Science: reusing materials is not only a modern idea. What did reusing old stones save in time, work and transport from the quarry?',
    },
  },
  {
    id: 'burc', konum: [25.5, 'otomatik', 47], yon: 5,
    baslik: { tr: 'Beşgen Burçlar', en: 'Pentagonal Towers' },
    metin: {
      tr: 'İç Kale\'nin 14–16 metre yüksekliğindeki surları boyunca, çoğu beş köşeli 42 burç (kule) vardır. Burçların sivri köşesi dışarı bakar. Bu canlandırmada burç sayısı azaltılmış, surların planı küçültülmüştür.',
      en: 'Along the 14–16 metre high walls of the Inner Castle there are 42 towers, most of them five-sided. The pointed corner of each tower faces outwards. In this model there are fewer towers and the plan of the walls has been made smaller.',
    },
    steam: {
      tr: 'Matematik: Düzgün bir beşgenin iç açılarının toplamı kaç derecedir? (İpucu: (n − 2) × 180°.) Sivri köşe dışarı bakınca taş ve gülle duvara dik çarpmaz, kayar. Neden işe yarar?',
      en: 'Maths: what is the sum of the interior angles of a regular pentagon? (Hint: (n − 2) × 180°.) With the pointed corner facing out, stones and cannonballs glance off instead of hitting the wall head-on. Why does that help?',
    },
  },
  {
    id: 'tarihce', konum: [6, 0, 30], yon: 0,
    baslik: { tr: 'Kalenin Hikâyesi', en: 'The Castle\'s Story' },
    metin: {
      tr: 'Kaynaklara göre Dış Kale\'nin surları 7. yüzyılda Bizans İmparatoru II. Justinianus döneminde yapıldı; İmparator Leon 740 yılında surları onarıp İç Kale duvarlarını yükseltti. Kale 1073\'te Selçukluların eline geçti, 1101\'de Haçlılar aldı, sonra yeniden Selçuklulara geçti. I. Alâeddin Keykubad kaleyi onarttı. 1832\'de İbrahim Paşa dış duvarları genişletti.',
      en: 'According to sources, the walls of the Outer Castle were built in the 7th century under the Byzantine Emperor Justinian II; Emperor Leo repaired them in 740 and raised the walls of the Inner Castle. The castle passed to the Seljuks in 1073, was taken by the Crusaders in 1101, then returned to the Seljuks. Sultan Alaeddin Kayqubad I had it repaired. In 1832 İbrahim Pasha extended the outer walls.',
    },
    steam: {
      tr: 'Matematik: 740 yılında yükseltilen duvarlar bugün kaç yaşında? Bir zaman çizelgesi çiz ve kalenin el değiştirdiği yılları üzerine işaretle.',
      en: 'Maths: how old are the walls raised in 740 today? Draw a timeline and mark the years when the castle changed hands.',
    },
  },
  {
    id: 'andezit', konum: [-17, 0, 29.5], yon: 15,
    baslik: { tr: 'Andezit: Kalenin Taşı', en: 'Andesite: the Castle\'s Stone' },
    metin: {
      tr: 'Ankara Kalesi\'nin surları büyük ölçüde koyu renkli andezit taşıyla örülmüştür. Andezit, yanardağ lavının soğumasıyla oluşan sert ve dayanıklı bir taştır. Ankara çevresinde bol bulunduğu için uzaklardan taşımak gerekmezdi. Bu taş, eski Ankara evlerinin temellerinde de kullanılmıştır.',
      en: 'The walls of Ankara Castle are mostly built of dark andesite. Andesite is a hard, durable stone formed when volcanic lava cools. It is plentiful around Ankara, so it did not have to be carried from far away. The same stone was also used in the foundations of old Ankara houses.',
    },
    steam: {
      tr: 'Fen: Volkanik kayaçlar nasıl oluşur? Andezit ile mermerin oluşumunu karşılaştır: biri lavdan, öbürü ısı ve basınçla değişen kireçtaşından oluşur.',
      en: 'Science: how do volcanic rocks form? Compare andesite and marble: one forms from lava, the other from limestone changed by heat and pressure.',
    },
  },
  {
    id: 'evler', konum: [6, 0, 12], yon: 0,
    baslik: { tr: 'Kale İçindeki Ankara Evleri', en: 'Ankara Houses inside the Castle' },
    metin: {
      tr: 'Kalenin içinde dar sokaklar boyunca iki katlı geleneksel Ankara evleri sıralanır. Zemin kat taştan, üst kat ahşap çatkı arasına kerpiç doldurularak yapılır. Üst katın sokağa taşan çıkmaları (cumbalar) odaları büyütür ve sokağı gölgeler. Restore edilen evlerin cepheleri bugün sarı, pembe, mavi gibi canlı renklere boyalıdır. Bu evlerin yerleri ve renkleri temsilîdir.',
      en: 'Inside the castle, two-storey traditional Ankara houses line the narrow streets. The ground floor is stone; the upper floor is a timber frame filled with mud brick. Upper-floor bay windows (cumba) that jut over the street make the rooms bigger and shade the street. Today the façades of restored houses are painted in bright colours such as yellow, pink and blue. The positions and colours of these houses are representative.',
    },
    steam: {
      tr: 'Mühendislik ve Sanat: Ahşap çatkıdaki çapraz (eğik) kirişler neden konur? Bir dikdörtgen çerçeveyi itince bozulur; bir çapraz eklersen iki üçgen olur ve çerçeve sağlamlaşır.',
      en: 'Engineering and Art: why are there diagonal beams in the timber frame? A rectangle frame collapses when pushed; add a diagonal and it becomes two triangles, which are rigid.',
    },
  },
  {
    id: 'cami', konum: [-19, 0, -1], yon: 90,
    baslik: { tr: 'Alâeddin Camii', en: 'Alaeddin Mosque' },
    metin: {
      tr: 'İç Kale\'deki Alâeddin Camii, Ankara\'nın en eski camilerinden biridir. Kitabesine göre Selçuklular döneminde, 1178 yılında yapılmıştır (DOĞRULANACAK). İçeride ahşap sütunlar ve ahşap tavan vardır; bazı sütun başlıkları eski Roma yapılarından alınmış devşirme parçalardır. Mihrap güneydedir, çünkü Ankara\'dan bakınca kıble güney yönündedir. İçeri doğu kapısından girebilirsin.',
      en: 'The Alaeddin Mosque in the Inner Castle is one of the oldest mosques in Ankara. According to its inscription it was built in the Seljuk period, in 1178 (TO BE VERIFIED). Inside there are wooden columns and a wooden ceiling; some column capitals are reused pieces from Roman buildings. The mihrab is on the south side, because from Ankara the qibla lies to the south. You can go in through the east door.',
    },
    steam: {
      tr: 'Matematik: Pusula ile kıble yönünü bul. Ankara\'dan Mekke\'ye bakan yön yaklaşık güneydoğu-güneydir; açıölçerle kuzeyden kaç derece olduğunu tahmin et.',
      en: 'Maths: find the qibla direction with a compass. From Ankara, Mecca lies roughly south-southeast; estimate the angle from north with a protractor.',
    },
  },
  {
    id: 'akkale', konum: [53, 17, 4.2], yon: -90,
    baslik: { tr: 'Ak Kale', en: 'Ak Kale (the White Keep)' },
    metin: {
      tr: 'Şu an kalenin en yüksek yeri olan Ak Kale\'nin üstündesin; halk arasında Alitaşı da denir. Buradan bütün Ankara görünür. Eskiden nöbetçiler yaklaşan düşmanı buradan uzaktan görür, ateş ya da bayrakla haber verirdi. Bu canlandırmada Ak Kale\'nin yeri ve ölçüleri temsilîdir.',
      en: 'You are now on top of Ak Kale, the highest point of the castle; locals also call it Alitaşı. You can see all of Ankara from here. Long ago, guards spotted approaching enemies from far away and sent warnings with fire or flags. In this model the position and size of Ak Kale are representative.',
    },
    steam: {
      tr: 'Matematik: Ufuk uzaklığı yaklaşık 3,57 × √(yükseklik) km\'dir. 110 m yükseklikteki bir tepeden ufuk kaç km uzakta olur?',
      en: 'Maths: The distance to the horizon is about 3.57 × √(height) km. How far away is the horizon from a hill 110 m high?',
    },
  },
  {
    id: 'diskale', konum: [-22, 'otomatik', 73], yon: 40,
    baslik: { tr: 'Dış Kale', en: 'The Outer Castle' },
    metin: {
      tr: 'İç Kale\'yi çevreleyen Dış Kale, eski Ankara şehrini kuşatan surlardır ve 20\'ye yakın kulesi vardır. Surların bazı bölümleri yıkılmış, bazı bölümleri evlerin duvarına dönüşmüştür. Bu canlandırmada dış surların yalnızca bir kısmı, yer yer yıkık olarak gösterilmiştir.',
      en: 'The Outer Castle around the Inner Castle is the ring of walls that once enclosed old Ankara, with about 20 towers. Some parts of the walls have collapsed, and some have become walls of houses. In this model only part of the outer walls is shown, broken in places.',
    },
  },
];

export const BOLGELER = {
  diskale: { tr: 'Dış Kale', en: 'Outer Castle' },
  ickale: { tr: 'İç Kale', en: 'Inner Castle' },
  cami: { tr: 'Alâeddin Camii', en: 'Alaeddin Mosque' },
  akkale: { tr: 'Ak Kale', en: 'Ak Kale (White Keep)' },
};

export const UYARI = {
  tr: 'Bu kale kodla kurulmuş temsilî bir canlandırmadır. Sur yüksekliği (14–16 m) ve beşgen burçlar kaynaklardan alındı; kalenin planı küçültüldü, evlerin, caminin ve Ak Kale\'nin yerleri yaklaşıktır.',
  en: 'This castle is a representative reconstruction built in code. The wall height (14–16 m) and the pentagonal towers come from sources; the plan has been made smaller, and the positions of the houses, the mosque and Ak Kale are approximate.',
};

// Sahneye girince çalan karşılama anlatımı
export const KARSILAMA = {
  tr: 'Ankara Kalesi\'ne hoş geldin! Karşındaki yokuştan yukarı yürü, Hisar Kapısı\'ndan İç Kale\'ye gir. Parlayan bilgi tabelalarına yaklaştıkça sana kalenin hikâyesini anlatacağım.',
  en: 'Welcome to Ankara Castle! Walk up the slope in front of you and enter the Inner Castle through the Citadel Gate. As you get close to the glowing info signs, I will tell you the story of the castle.',
};

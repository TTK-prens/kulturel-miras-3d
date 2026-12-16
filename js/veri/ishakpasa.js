// İSHAK PAŞA SARAYI — tabela metinleri
// Bu dosyayı düzenleyerek tabelalardaki yazıları değiştirebilirsiniz.
// Kaynaklar: TDV İslâm Ansiklopedisi "İshak Paşa Sarayı"; Küre Ansiklopedisi "İshak Paşa Sarayı".
// "(DOĞRULANACAK)" yazan bilgileri bir kaynaktan kontrol edip sonra bu etiketi silin.
// konum: [x, y, z] metre; y "otomatik" ise zemin yüksekliği kod tarafından bulunur. yon: derece.

export const TABELALAR = [
  {
    id: 'saray', konum: [47.5, 'otomatik', 34], yon: 0,
    baslik: { tr: 'İshak Paşa Sarayı', en: 'İshak Paşa Palace' },
    metin: {
      tr: 'Ağrı\'nın Doğubayazıt ilçesinde, şehre hâkim bir tepenin üstündedir. Dikdörtgen planlı saray 50 × 115 m boyutlarında olup yaklaşık 7600 m² alan kaplar. Harem dairesinin kapısındaki kitabeye göre 1199 (1784/85) yılında Çıldır hânedanından İshak Paşa tarafından yaptırılmıştır. Bazı kaynaklar yapıma 1685\'te Çolak Abdi Paşa\'nın başladığını yazar.',
      en: 'It stands on a hill overlooking the town of Doğubayazıt in Ağrı. The rectangular palace measures 50 × 115 m and covers about 7,600 m². According to the inscription over the door of the harem, it was built in 1199 AH (1784/85) by İshak Paşa of the Çıldır dynasty. Some sources say construction was started in 1685 by Çolak Abdi Paşa.',
    },
    steam: {
      tr: 'Matematik: 50 m × 115 m\'lik bir dikdörtgenin alanı kaç m²? Kaynaktaki "yaklaşık 7600 m²" ile karşılaştır; fark neden olabilir?',
      en: 'Maths: what is the area of a 50 m × 115 m rectangle? Compare it with the "about 7,600 m²" in the sources; why might they differ?',
    },
  },
  {
    id: 'tackapi', konum: [56, 'otomatik', 33], yon: 0,
    baslik: { tr: 'Cümle Kapısı', en: 'The Main Gate' },
    metin: {
      tr: 'Saraya sivri kemerli, gösterişli bir taç kapıdan girilir. Kaynaklara göre bu kapıda Selçuklu etkileri ağır basar, Avrupa ampir üslubunun izleri de görülür; bitki motifli kabartmalarla süslüdür. Kapının iç kısmındaki sarkıt biçimli süslemelere mukarnas denir.',
      en: 'You enter the palace through a showy gate with a pointed arch. According to sources, Seljuk influences dominate here, with traces of the European Empire style; it is decorated with plant-motif reliefs. The hanging, stalactite-like decoration inside the arch is called muqarnas.',
    },
    steam: {
      tr: 'Sanat: Mukarnas, küçük kemercikler üst üste dizilerek oluşturulur. Kâğıttan küçük üçgenler katlayıp üst üste yapıştırarak bir mukarnas modeli yapmayı dene.',
      en: 'Art: muqarnas is made by stacking small niches on top of each other. Try making a muqarnas model by folding small paper triangles and gluing them in rows.',
    },
  },
  {
    id: 'birinciAvlu', konum: [41, 'otomatik', 3], yon: 90,
    baslik: { tr: 'Birinci Avlu', en: 'The First Courtyard' },
    metin: {
      tr: 'Kapıdan girince birinci avluya ulaşılır. Kaynaklara göre burada bir çeşme, muhafız hücreleri, bodrumu zindan ve üstü kışla olarak kullanılan mekânlar ile ahır bulunur. Bu canlandırmada bölümlerin yerleri modele göredir.',
      en: 'Through the gate you reach the first courtyard. According to sources it held a fountain, guard rooms, spaces used as a dungeon below and barracks above, and stables. In this model the positions of these parts follow the 3D model.',
    },
  },
  {
    id: 'ikinciAvlu', konum: [17, 'otomatik', 9], yon: 90,
    baslik: { tr: 'İkinci Avlu ve Selamlık', en: 'The Second Courtyard and the Selamlık' },
    metin: {
      tr: 'İkinci avluda selamlık dairesi (erkeklerin ve konukların kabul edildiği bölüm), divan sofası, mabeyin dairesi, cami ve camiye bitişik türbe yer alır.',
      en: 'The second courtyard holds the selamlık (the part where men and guests were received), the divan hall, the mabeyin apartments, the mosque and the tomb next to it.',
    },
  },
  {
    id: 'cami', konum: [9, 'otomatik', -3.6], yon: 0,
    baslik: { tr: 'Cami ve İki Renkli Minare', en: 'The Mosque and the Two-Coloured Minaret' },
    metin: {
      tr: 'Saray camisi tek kubbelidir ve sarayın en sağlam kalan bölümlerindendir; yüksekliği sarayın iki katı kadardır. Minaresi iki renk taşla örülmüştür; bu canlandırmada kırmızı ve açık renkli taş bantlarla gösterilmiştir.',
      en: 'The palace mosque has a single dome and is one of the best-preserved parts of the palace; it is as tall as two storeys of the palace. Its minaret is built of stones of two colours, shown here as red and light-coloured bands.',
    },
    steam: {
      tr: 'Mühendislik: Kubbe, ağırlığını dört bir yana dağıtarak ayakta durur. Bir yumurta kabuğunun neden zor kırıldığını düşün.',
      en: 'Engineering: a dome stands by spreading its weight in every direction. Think about why an egg shell is hard to crush from the top.',
    },
  },
  {
    id: 'turbe', konum: [15.3, 'otomatik', -0.8], yon: 90,
    baslik: { tr: 'Türbe', en: 'The Tomb' },
    metin: {
      tr: 'Kaynaklara göre türbe sekizgen planlıdır ve kırık piramit biçimli bir külahla örtülüdür. Geometrik ve bitkisel motiflerle süslüdür. Bu canlandırmada türbe, modeldeki sekiz sütunlu ve piramit külahlı yapıyla temsil edilir (konumu temsilîdir).',
      en: 'According to sources the tomb is octagonal and covered with a broken pyramidal roof, decorated with geometric and plant motifs. In this model it is represented by the eight-columned structure with a pyramid roof (its position is representative).',
    },
  },
  {
    id: 'harem', konum: [-11, 'otomatik', 0], yon: 90,
    baslik: { tr: 'Harem Dairesi', en: 'The Harem' },
    metin: {
      tr: 'Harem, ailenin yaşadığı bölümdür. Harem taç kapısında karşılıklı aslan figürleri ve bitkisel süslemeler bulunur. İçinde kabul salonu, hamam, mutfak ve servis mekânları vardır; zemin katta on iki gözlü bir oda grubu yer alır.',
      en: 'The harem is where the family lived. Its portal has a pair of facing lion figures and plant decoration. Inside are a reception hall, a bath, a kitchen and service rooms; on the ground floor there is a group of twelve rooms.',
    },
  },
  {
    id: 'isitma', konum: [-29, 'otomatik', 0], yon: 90,
    baslik: { tr: 'Isıtma Sistemi', en: 'The Heating System' },
    metin: {
      tr: 'Kaynaklara göre sarayda merkezi bir ısıtma sistemi bulunuyordu. Doğu Anadolu\'nun çok soğuk kışlarında bu, büyük bir konfordu. Mutfak, dört büyük kemerin karşılıklı kurulmasıyla örtülmüş yaklaşık 100 m²\'lik bir mekândır.',
      en: 'According to sources the palace had a central heating system, a great comfort in the very cold winters of Eastern Anatolia. The kitchen is a space of about 100 m², roofed by four large arches set opposite each other.',
    },
    steam: {
      tr: 'Fen: Sıcak hava neden yükselir? Bir binayı ortadan ısıtmanın, her odada ayrı ateş yakmaya göre avantajları neler olabilir?',
      en: 'Science: why does warm air rise? What could be the advantages of heating a building from one central place instead of lighting a fire in every room?',
    },
  },
  {
    id: 'manzara', konum: [30, 'otomatik', 40], yon: 30,
    baslik: { tr: 'Tepedeki Saray', en: 'A Palace on a Hill' },
    metin: {
      tr: 'Saray, kayalık yamaçların önünde, ovaya bakan bir tepenin üstüne kurulmuştur. Kuzeydoğu yönünde Türkiye\'nin en yüksek dağı olan Ağrı Dağı görülür. Bu canlandırmada dağlar ve ova temsilîdir; uzaklıklar gerçek ölçekte değildir.',
      en: 'The palace was built on a hill in front of rocky slopes, overlooking the plain. To the north-east you can see Mount Ağrı (Ararat), the highest mountain in Türkiye. In this model the mountains and the plain are representative; distances are not to scale.',
    },
  },
];

TABELALAR.push(
  {
    id: 'zindan', konum: [24.5, 'otomatik', -7.6], yon: 180,
    baslik: { tr: 'Zindan', en: 'The Dungeon' },
    metin: {
      tr: 'TDV İslâm Ansiklopedisi’ne göre birinci avludaki bu yapının bodrumu zindan, üst katı kışla olarak kullanılmıştır. Yanındaki merdivenden zindana inebilirsin. Hücrelerin parmaklıkları, zincirleri ve taş sekileri modeldeki gibidir; hücre sayısı ve iç düzeni temsilîdir (DOĞRULANACAK).',
      en: 'According to the TDV Encyclopedia of Islam, the basement of this building in the first courtyard was a dungeon and the floor above was used as barracks. You can go down to the dungeon by the stairs next to you. The bars, chains and stone benches of the cells follow the model; the number of cells and their layout are representative (TO BE VERIFIED).',
    },
    steam: {
      tr: 'Fen: Yerin altındaki odalar yazın serin, kışın daha ılık kalır. Toprak neden ısıyı iyi yalıtır?',
      en: 'Science: rooms underground stay cool in summer and milder in winter. Why is soil a good insulator?',
    },
  },
  {
    id: 'camcati', konum: [-41, 'otomatik', -3], yon: 0,
    baslik: { tr: 'Cam Koruma Çatısı', en: 'The Glass Protective Roof' },
    metin: {
      tr: 'Bugün sarayın harem bölümünün üstünde, kalıntıları yağmurdan ve kardan korumak için yapılmış ahşap kemerli bir cam çatı vardır. Bu çatı restorasyon sırasında eklenmiştir ve tartışma da yaratmıştır; tarihî yapının parçası değildir. Bu canlandırmada çatının biçimi fotoğraflara bakılarak temsilî yapılmıştır.',
      en: 'Today a glass roof on curved wooden arches covers the harem section, built to protect the remains from rain and snow. It was added during restoration and caused debate; it is not part of the historic building. In this model its shape is representative, based on photographs.',
    },
    steam: {
      tr: 'Mühendislik ve tartışma: Tarihî bir yapıyı korumak için ona modern bir çatı eklemek doğru mu? Artılarını ve eksilerini yaz.',
      en: 'Engineering and debate: is it right to add a modern roof to a historic building to protect it? List the pros and cons.',
    },
  },
  {
    id: 'hamam', konum: [-34.2, 'otomatik', 2.6], yon: 90,
    baslik: { tr: 'Harem Hamamı', en: 'The Harem Bath' },
    metin: {
      tr: 'TDV İslâm Ansiklopedisi’ne göre hamam haremin güney tarafındadır; kubbeli ve iki gözlüdür: biri soyunma, diğeri yıkanma yeridir. Soyunmalık sekizgen planlıdır; köşelerinde yarım yuvarlak sütunçeler, duvarlarında sivri kemerli nişler vardır. Kubbenin bir kısmı zamanla çökmüştür; bugün üstü cam çatıyla korunur. Yıkanmalığın tabanında bugün koyu bazalt taşlı bir çukur açıktadır. Osmanlı hamamlarında böyle bir çukurda, döşemeyi taşıyan tuğla ayaklar (cehennemlik) bulunur: külhandan gelen sıcak duman bu ayakların arasında dolaşarak döşemeyi ısıtır. Kubbelerdeki yıldız biçimli küçük camlara fil gözü denir; içeriye yumuşak bir gün ışığı süzerler. Soyunmalıkta nişlerin dibinde taş sekiler, havuz odasında ise suyu taşıyan pişmiş toprak künkler görülür. Cehennemlik, fil gözleri, sekiler ve künkler Osmanlı hamamlarına bakılarak temsilî eklenmiştir. Bu canlandırmada odaların ölçüleri ve yerleri fotoğraflara göre temsilîdir (DOĞRULANACAK).',
      en: 'According to the TDV Encyclopedia of Islam, the bath is on the south side of the harem; it is domed and has two rooms: one for undressing and one for washing. The undressing room is octagonal, with half-round colonnettes at the corners and pointed-arch niches in the walls. Part of the dome has collapsed over time; today a glass roof protects it. In the floor of the washing room a pit lined with dark basalt is open today. In Ottoman baths such a pit holds the brick pillars (hypocaust) that carry the floor: hot smoke from the furnace flows between the pillars and warms the floor. The small star-shaped glass openings in the domes are called “elephant eyes” (fil gözü); they let in soft daylight. Stone benches sit in the niches of the undressing room, and clay water pipes run along the wall of the pool room. The hypocaust, elephant eyes, benches and pipes are representative, based on other Ottoman baths. In this model the sizes and positions of the rooms are representative, based on photographs (TO BE VERIFIED).',
    },
    steam: {
      tr: 'Fen: Sıcak hava ve buhar yukarı çıkar. Hamamların kubbesinde neden açıklıklar ve fil gözleri bulunur? Döşemeyi alttan ısıtmak, odayı ateşle ısıtmaktan neden daha verimli olabilir? Isının iletimle (taş döşeme) ve taşınımla (sıcak hava) nasıl yayıldığını düşün.',
      en: 'Science: hot air and steam rise. Why do baths have openings and “elephant eyes” in their domes? Why might heating the floor from below be more efficient than heating the room with a fire? Think about how heat spreads by conduction (the stone floor) and convection (hot air).',
    },
  },
  {
    id: 'mutfak', konum: [-30.4, 'otomatik', 8.0], yon: 180,
    baslik: { tr: 'Harem Mutfağı', en: 'The Harem Kitchen' },
    metin: {
      tr: 'TDV İslâm Ansiklopedisi’ne göre mutfak yaklaşık 100 m²’lik bir mekândır ve dört büyük kemerle örtülüdür; ocağı ve güneye bakan iki penceresi vardır. Mutfağa büyük bir servis holünden geçilir. Fotoğraflarda kemerlerin koyu bazalt taşından olduğu, ortada duman ve ışık için bir açıklık bulunduğu, duvarların yüzyılların isiyle lekelendiği görülür. Kemerlerin arasındaki siyah çelik çubuklar sonradan eklenmiştir. Bu canlandırmada mutfağın ölçüleri temsilîdir (DOĞRULANACAK).',
      en: 'According to the TDV Encyclopedia of Islam, the kitchen is a space of about 100 m², roofed by four large arches, with a hearth and two windows facing south. You reach it through a large service hall. Photographs show that the arches are made of dark basalt, that there is an opening in the middle for smoke and light, and that the walls are stained by centuries of soot. The black steel rods between the arches were added later. In this model the size of the kitchen is representative (TO BE VERIFIED).',
    },
    steam: {
      tr: 'Mühendislik: Birbirini kesen kemerler ağır taş örtünün yükünü duvarlara nasıl aktarır? Kağıttan iki kemer yapıp çaprazlayarak dene.',
      en: 'Engineering: how do crossing arches carry the weight of a heavy stone roof down to the walls? Try it with two paper arches placed across each other.',
    },
  },
  {
    id: 'selamlikOdalar', konum: [-1, 'otomatik', 7.5], yon: 180,
    baslik: { tr: 'Selamlık Odaları', en: 'The Selamlık Rooms' },
    metin: {
      tr: 'İkinci avlunun güneyinde iki sıra halinde küçük odalar bulunur. Modelde bu odaların kapıları yoktu; içlerine girebilmen için her odaya bir kapı açtık (kapıların yeri temsilîdir). Önlerinde sarayda bulunmuş oyma taş parçaları sergileniyor; desenler temsilîdir.',
      en: 'South of the second courtyard there are two rows of small rooms. In the model these rooms had no doors, so we opened a doorway into each one so you can go inside (door positions are representative). In front of them, carved stone fragments found in the palace are on display; their patterns are representative.',
    },
  },
);

export const BOLGELER = {
  dis: { tr: 'Saray Çevresi', en: 'Around the Palace' },
  birinci: { tr: 'Birinci Avlu', en: 'First Courtyard' },
  ikinci: { tr: 'İkinci Avlu · Selamlık ve Cami', en: 'Second Courtyard · Selamlık and Mosque' },
  harem: { tr: 'Harem Dairesi', en: 'The Harem' },
};

export const UYARI = {
  tr: 'Bu saray, proje ekibinin hazırladığı 1:1 ölçekli 3B modelle, bugünkü haline benzetilerek gösterilmektedir: eskimiş taşlar, haremin üstündeki cam koruma çatısı, müze kulübesi ve banklar. Ana ölçüler gerçeğe uygundur; iç bölümler ve süslemeler temsilîdir.',
  en: 'This palace is shown with a 1:1 scale 3D model made by the project team, styled after how it looks today: weathered stone, the glass protective roof over the harem, the museum kiosk and benches. The main dimensions are true to life; the interior layout and decoration are representative.',
};

// Sahneye girince çalan karşılama anlatımı
export const KARSILAMA = {
  tr: "İshak Paşa Sarayı'na hoş geldin! Ağrı Dağı'na bakan bu tepedeki sarayın taç kapısından gir; avluları, camiyi, hamamı ve harem dairesini birlikte gezelim. Parlayan bilgi tabelalarına yaklaştıkça sana anlatacağım.",
  en: "Welcome to İshak Paşa Palace! Enter through the grand gate of this palace on a hill facing Mount Ararat, and let's explore the courtyards, the mosque, the bath and the harem together. As you get close to the glowing info signs, I will tell you about them.",
};

// Sandıklı & Afyonkarahisar SEO/GEO Açılış Sayfaları Veri Modülü
// 8 Ana Emlak Kategorisi + 4 Mahalle/Bölge Rehberi + 4 Otorite & Kurumsal Sayfa (16 Sayfa)

const CATEGORY_PAGES = [
  {
    slug: 'sandikli-kiralik-daire',
    group: 'category',
    shortLabel: 'Sandıklı Kiralık Daire',
    navLabel: 'Kiralık Daire',
    icon: '🔑',
    schemaType: 'CollectionPage',
    title: 'Sandıklı Kiralık Daire & Kiralık Ev İlanları | Uludağ Emlak',
    metaDescription:
      "Afyonkarahisar Sandıklı'da güncel kiralık daire ve kiralık ev ilanları. Sanjet jeotermal ısıtmalı, yerden ısıtmalı, sıfır, eşyalı ve eşyasız 1+0, 1+1, 2+1, 3+1 kiralık daireler.",
    eyebrow: 'SANDIKLI KİRALIK KONUT PORTFÖYÜ',
    h1: 'Sandıklı Kiralık Daire & Kiralık Ev İlanları',
    intro:
      "Afyonkarahisar Sandıklı ilçe merkezinde; Ece Mahallesi, Hisar Mahallesi, Cuma Mahallesi, Çakır Mahallesi ve Zafer Mahallesi TOKİ çevresinde Sanjet jeotermal veya yerden ısıtmalı, asansörlü, kapalı otoparklı güncel kiralık daire ve kiralık ev seçeneklerini inceleyin.",
    filterSpec: {
      listingTypes: ['kiralik'],
      propertyTypes: ['daire', 'mustakil', 'villa'],
    },
    featuredSnippet: {
      heading: '2026 Sandıklı Kiralık Daire Piyasa Özeti',
      summary:
        "Sandıklı'da kiralık daire fiyatları oda sayısı, eşya durumu, bina yaşı ve Sanjet jeotermal/yerden ısıtma özelliğine göre aylık 12.000 TL ile 22.000 TL bandında değişmektedir.",
      tableHeaders: ['Daire Tipi', 'Öne Çıkan Mahalleler', 'Isıtma / Özellik', 'Ortalama Kira Bandı'],
      tableRows: [
        ['1+0 Stüdyo & 1+1 Eşyalı', 'Ece Mah., Şehir Merkezi', 'Jeotermal (Sanjet), Eşyalı', '12.500 – 16.500 TL/ay'],
        ['2+1 Eşyasız / Aile Tipi', 'Çarşamba Pazarı, Çakır, Ece', 'Jeotermal, Okul & Market Yakını', '12.000 – 16.000 TL/ay'],
        ['3+1 Sıfır & Modern', 'Hisar Mah., Zafer (TOKİ), Ece', 'Yerden Isıtma, Asansör, Otopark', '16.000 – 22.000 TL/ay'],
      ],
    },
    guideHtml: `
      <h2>Sandıklı'da Kiralık Daire ve Kiralık Ev Tutarken Dikkat Edilmesi Gerekenler</h2>
      <p>Sandıklı, hem Afyon Kocatepe Üniversitesi Sandıklı Meslek Yüksekokulu öğrencileri hem de memur ve aileler için hareketli bir kiralık konut piyasasına sahiptir. Özellikle kış aylarında ekonomik ve kesintisiz ısınma sunan <strong>Sanjet jeotermal ısıtma</strong> altyapısına sahip binalar ile yeni nesil <strong>yerden ısıtmalı</strong> daireler en çok tercih edilen seçeneklerdir.</p>
      <p><strong>Ece Mahallesi</strong> belediye, bankalar, sağlık ocağı ve çarşı merkezine yürüme mesafesinde 1+0 ve 1+1 eşyalı kiralık daireler için öne çıkarken; <strong>Hisar Mahallesi</strong> Barbaros Ortaokulu, Hisar Meslek Lisesi ve Yunus Emre Lisesi çevresinde sıfır 3+1 aile daireleriyle dikkat çeker. <strong>Zafer Mahallesi TOKİ</strong> ve <strong>Millet Bahçesi çevresi</strong> ise geniş yaşam alanı arayan ailelerin ilk tercihleri arasındadır.</p>
      <p>Uludağ Emlak olarak portföyümüzdeki tüm kiralık evleri yerinde görüp kira sözleşmesi, depozito şartları ve bina aidat/jeotermal abonelik detaylarını şeffaf biçimde sunuyoruz.</p>
    `,
    faqs: [
      {
        q: "Sandıklı'da kiralık ev ve daire fiyatları ne kadar?",
        a: "2026 yılı itibarıyla Sandıklı merkezde 1+0 ve 1+1 eşyalı kiralık daireler ortalama 12.500–16.000 TL, 2+1 daireler 12.500–16.000 TL, sıfır ve kapalı otoparklı 3+1 kiralık daireler ise 16.000–22.000 TL aralığındadır.",
      },
      {
        q: "Sandıklı'da memur ve öğrenci için hangi mahalleler daha uygundur?",
        a: "Okullara ve yeni konutlara yakınlık isteyen memur aileler için Hisar ve Zafer Mahallesi; belediye, market ve toplu taşımaya yürüme mesafesi arayan öğrenciler ve tek yaşayan çalışanlar için Ece Mahallesi ve şehir merkezi idealdir.",
      },
      {
        q: "Sandıklı'daki kiralık dairelerde Sanjet jeotermal ısıtma var mı?",
        a: "Sandıklı merkez mahallelerinin büyük bölümünde Sanjet jeotermal merkezi ısıtma sistemi yaygındır. İlan detay sayfalarımızda her dairenin ısıtma tipi (Jeotermal, Yerden Isıtma, Kombi) açıkça belirtilmektedir.",
      },
      {
        q: 'Kiralık daireleri yerinde görmek için nasıl randevu alabilirim?',
        a: 'Beğendiğiniz ilanın sayfasından tek tıkla Ercan Uludağ (0532 453 11 71) veya Hüseyin Uludağ (0538 632 28 78) ile telefon ya da WhatsApp üzerinden aynı gün randevu alabilirsiniz.',
      },
    ],
    relatedSlugs: [
      'sandikli-esyali-kiralik-daire',
      'sandikli-ece-mahallesi-emlak',
      'sandikli-hisar-mahallesi-emlak',
      'sandikli-satilik-daire',
      'sandikli-gunluk-kiralik',
    ],
  },
  {
    slug: 'sandikli-satilik-daire',
    group: 'category',
    shortLabel: 'Sandıklı Satılık Daire',
    navLabel: 'Satılık Daire',
    icon: '🏢',
    schemaType: 'CollectionPage',
    title: 'Sandıklı Satılık Daire & Satılık Ev İlanları | Uludağ Emlak',
    metaDescription:
      "Afyonkarahisar Sandıklı'da satılık daire ve satılık ev ilanları. Hisar Mahallesi, Ece Mahallesi ve merkezde sıfır, asansörlü, kapalı otoparklı, yerden ısıtmalı ve Sanjetli 2+1, 3+1 satılık evler ve daireler.",
    eyebrow: 'SANDIKLI SATILIK DAİRE PORTFÖYÜ',
    h1: 'Sandıklı Satılık Daire & Satılık Ev İlanları',
    intro:
      "Sandıklı'nın gelişen ve değer kazanan mahallelerinde oturuma ve yatırıma uygun satılık daire ve satılık evler. Krediye uygun, kat mülkiyetli, kapalı otoparklı, asansörlü ve jeotermal ısıtmalı güncel satılık ev ve daire portföyümüzü inceleyin.",
    filterSpec: {
      listingTypes: ['satilik'],
      propertyTypes: ['daire'],
    },
    featuredSnippet: {
      heading: 'Sandıklı Satılık Daire Özellik ve Bölge Rehberi',
      summary:
        "Sandıklı'da satılık daire talebi özellikle Hisar Mahallesi (okullar ve Millet Bahçesi bölgesi), Ece Mahallesi (çarşı merkez) ve Zafer Mahallesi çevresinde yoğunlaşmaktadır.",
      tableHeaders: ['Kriter', 'Yeni / Sıfır Binalar', 'Merkezi / Yatırımlık Daireler'],
      tableRows: [
        ['Popüler Oda Tipleri', '3+1, 4+1, Dubleks', '1+1, 2+1, 3+1'],
        ['Öne Çıkan Bölgeler', 'Hisar Mah., Zafer Mah., Millet Bahçesi', 'Ece Mah., Cuma Mah., Çakır Mah.'],
        ['Aranan Donanımlar', 'Kapalı otopark, asansör, yerden ısıtma', 'Sanjet jeotermal, yüksek kira getirisi'],
      ],
    },
    guideHtml: `
      <h2>Sandıklı'da Satılık Ev ve Daire Alırken Değerleme ve Tapu Süreci</h2>
      <p>Sandıklı konut piyasasında son yıllarda özellikle <strong>Hisar Mahallesi</strong> ve <strong>Millet Bahçesi çevresi</strong> yeni yapılaşması, okullara yürüme mesafesi ve kapalı otoparklı modern projeleriyle öne çıkmaktadır. Yatırım amaçlı satılık daire arayanlar ise kira getirisi yüksek 1+1 ve 3+1 daireleri tercih etmektedir.</p>
      <p>Satın alma öncesinde dairenin kat mülkiyeti/kat irtifakı durumu, krediye uygunluğu, iskan belgesi ve Sanjet/doğalgaz tesisatı Uludağ Emlak ekibi tarafından kontrol edilerek alıcı ve satıcı arasında şeffaf pazarlık ortamı sağlanır.</p>
    `,
    faqs: [
      {
        q: "Sandıklı'da satılık ev ve 3+1 daire fiyatları hangi aralıkta?",
        a: 'Bina yaşı, konum, metrekare ve kapalı otopark/asansör gibi donanımlara bağlı olarak Sandıklı merkezde satılık 3+1 daireler genellikle 3.000.000 TL ile 5.000.000 TL aralığında değişmektedir.',
      },
      {
        q: "Sandıklı'daki satılık daireler konut kredisine uygun mu?",
        a: 'Portföyümüzdeki kat mülkiyetli ve iskanlı dairelerin tamamına yakını banka konut kredisine uygundur; kredi uygunluğu her ilan için ofisimizce önceden teyit edilir.',
      },
      {
        q: 'Pazarlık ve tapu devir işlemlerinde destek veriyor musunuz?',
        a: 'Evet. Uludağ Emlak olarak mal sahibi ile yüz yüze şeffaf pazarlık, Web Tapu başvurusu, belediye rayiç bedel ve Tapu Müdürlüğü devir sürecinin tamamında yanınızdayız.',
      },
      {
        q: 'Sandıklı Hisar Mahallesi satılık daire açısından neden tercih ediliyor?',
        a: 'Barbaros İlkokulu/Ortaokulu, Hisar Meslek Lisesi ve Yunus Emre Lisesi gibi okullara yürüme mesafesinde olması, yeni binalarda kapalı otopark ve yerden ısıtma sunması nedeniyle ailelerin gözdesidir.',
      },
    ],
    relatedSlugs: [
      'sandikli-hisar-mahallesi-emlak',
      'sandikli-mustakil-ev',
      'sandikli-kiralik-daire',
      'sandikli-satilik-arsa',
      'sandikli-emlak-rehberi',
    ],
  },
  {
    slug: 'sandikli-satilik-arsa',
    group: 'category',
    shortLabel: 'Sandıklı Satılık Arsa',
    navLabel: 'Satılık Arsa',
    icon: '📐',
    schemaType: 'CollectionPage',
    title: 'Sandıklı Satılık Arsa & İmarlı Arazi İlanları | Uludağ Emlak',
    metaDescription:
      "Afyonkarahisar Sandıklı'da satılık arsa ilanları. Fatih Mahallesi, Ece, Hisar ve gelişen bölgelerde konut imarlı, inşaata hazır, müstakil tapulu yatırımlık satılık arsalar.",
    eyebrow: 'SANDIKLI SATILIK ARSA PORTFÖYÜ',
    h1: 'Sandıklı Satılık Arsa & İmarlı Arazi İlanları',
    intro:
      "Afyonkarahisar Sandıklı'da konut veya ticari inşaata uygun, ada/parsel bilgileri doğrulanmış, gelişme aksı üzerindeki güncel satılık arsa ilanlarını inceleyin.",
    filterSpec: {
      listingTypes: ['satilik'],
      propertyTypes: ['arsa'],
    },
    featuredSnippet: {
      heading: 'Sandıklı Satılık Arsa Yatırım Bölgeleri',
      summary:
        "Sandıklı'da imarlı satılık arsalar özellikle Fatih Mahallesi, Millet Bahçesi aksı, Antalya karayolu çevresi ve köy içi yerleşim alanlarında yoğun talep görmektedir.",
      tableHeaders: ['Bölge', 'Arsa Niteliği', 'Öne Çıkan Avantaj'],
      tableRows: [
        ['Fatih Mahallesi', '300–500 m² Konut İmarlı Arsalar', 'İnşaata uygun, gelişen bölge, yatırım fırsatı'],
        ['Hisar & Millet Bahçesi', 'Müstakil / Villa Parselleri', 'Sosyal alanlara ve okullara yakın'],
        ['Antalya Yolu & Termal Aks', 'Ticari & Karma Yatırımlık Arsalar', 'Ana yol cephesi ve yüksek değer artışı'],
      ],
    },
    guideHtml: `
      <h2>Sandıklı'da Arsa Yatırımı Yaparken Parsel ve İmar Kontrolü</h2>
      <p>Arsa yatırımı, Sandıklı'da en yüksek orta-uzun vadeli değer artışı sağlayan gayrimenkul sınıfıdır. Özellikle <strong>Fatih Mahallesi</strong>'nde yer alan müstakil tapulu 323 m² – 421 m² bandındaki konut imarlı arsalar hem kendi müstakil evini yapmak isteyenler hem de yatırımcılar için cazip fırsatlar sunar.</p>
      <p>Uludağ Emlak olarak her arsa ilanında <strong>Ada / Parsel</strong> bilgisini, TKGM sınır durumunu, yola cephesini, kat/emsal (TAKS/KAKS) imar bilgisini ve altyapı (elektrik, su, kanalizasyon, doğalgaz) erişimini Sandıklı Belediyesi imar kayıtlarıyla doğruluyoruz.</p>
    `,
    faqs: [
      {
        q: "Sandıklı'da imarlı satılık arsa hangi mahallelerde bulunuyor?",
        a: 'Özellikle Fatih Mahallesi, Hisar Mahallesi, Zafer Mahallesi ve gelişen çevre aksında konut imarlı ve inşaata hazır arsalar bulunmaktadır.',
      },
      {
        q: 'Arsa alırken ada ve parsel sorgulaması yapıyor musunuz?',
        a: 'Evet, portföyümüzdeki tüm arsa ve tarlaların Ada/Parsel numaraları TKGM Parsel Sorgulama ve Sandıklı Belediyesi imar durumu üzerinden kontrol edilmektedir.',
      },
      {
        q: 'Hisseli mi yoksa müstakil (tek) tapulu arsalar mı mevcut?',
        a: 'Portföyümüzde öncelikli olarak satışı ve inşaat ruhsat süreci sorunsuz olan müstakil (tek) tapulu arsalar yer almaktadır.',
      },
      {
        q: 'Arsamı Uludağ Emlak aracılığıyla satabilir miyim?',
        a: 'Elbette. Ada/parsel ve iletişim bilginizi ilettiğinizde ücretsiz piyasa değerlemesi yapıp sitemizde ve sosyal medya kanallarımızda yayınlıyoruz.',
      },
    ],
    relatedSlugs: [
      'sandikli-satilik-tarla',
      'sandikli-fatih-zafer-mahallesi-emlak',
      'sandikli-hudai-kaplicalari-sorkun-tarla-arsa',
      'sandikli-mustakil-ev',
    ],
  },
  {
    slug: 'sandikli-satilik-tarla',
    group: 'category',
    shortLabel: 'Sandıklı Satılık Tarla',
    navLabel: 'Satılık Tarla',
    icon: '🌾',
    schemaType: 'CollectionPage',
    title: 'Sandıklı Satılık Tarla, Bağ, Bahçe & Arazi İlanları | Uludağ Emlak',
    metaDescription:
      "Afyonkarahisar Sandıklı'da satılık tarla, bağ, hobi bahçesi ve tarım arazisi ilanları. Sorkun, Kusura, Karacaören, Yolkonak, Ekinhisar ve Hüdai Kaplıcaları çevresi satılık tarlalar.",
    eyebrow: 'SANDIKLI SATILIK TARLA & ARAZİ PORTFÖYÜ',
    h1: 'Sandıklı Satılık Tarla, Bağ, Bahçe & Yatırımlık Arazi İlanları',
    intro:
      "Sandıklı merkez ve köylerinde (Sorkun, Kusura, Karacaören, Örenkaya, Yolkonak, Ekinhisar, Sanjet sera bölgesi ve Hüdai Kaplıcaları aksı) yola cepheli, müstakil tapulu satılık tarla ve bağ-bahçe fırsatları.",
    filterSpec: {
      listingTypes: ['satilik'],
      propertyTypes: ['tarla', 'bahce'],
      includeArsaMatchingText: /tarla|arazi|sorkun|bağ|bahçe|bahce|dönüm|donum|sera|tarım|tarim/i,
    },
    featuredSnippet: {
      heading: 'Sandıklı Satılık Tarla & Sera Arazisi Bölgeleri',
      summary:
        "Sandıklı, verimli tarım ovaları ve Sanjet jeotermal seracılık bölgesi sayesinde Afyonkarahisar'ın en güçlü arazi yatırım merkezlerinden biridir.",
      tableHeaders: ['Lokasyon', 'Arazi Türü', 'Yatırım Özelliği'],
      tableRows: [
        ['Sorkun & Kusura Aksı', 'Tarım Tarlası & Yatırımlık Arazi', 'Uygun m² birim fiyatı, düz topoğrafya'],
        ['Sanjet / Seralar Bölgesi', 'Jeotermal Sera & Tarım Arazisi', 'Yüksek katma değerli tarım ve sanayi potansiyeli'],
        ['Karacaören, Örenkaya, Yolkonak', 'Köy İçi Parsel & Hobi Bahçesi', 'Müstakil yaşam ve meyve bahçesi kurulumu'],
      ],
    },
    guideHtml: `
      <h2>Sandıklı'da Tarla ve Bağ-Bahçe Satın Alma Rehberi</h2>
      <p>Sandıklı Ovası; patates, şeker pancarı, tahıl üretimi ve dünyaca bilinen <strong>jeotermal seracılık</strong> faaliyetleriyle tarım arazisi yatırımcılarının odağındadır. <strong>Sorkun</strong>, <strong>Kusura</strong>, <strong>Ekinhisar</strong> ve <strong>Başağaç</strong> çevrelerindeki tarlalar ulaşım kolaylığı ve verimli toprak yapısıyla öne çıkar.</p>
      <p>Tarla satın alırken parselin resmi kadastral yola cephesi, sulama durumu (DSİ / kuyu), toprak sınıfı (mutlak tarım / marjinal tarım), hisseli/müstakil tapu niteliği ve elektrik hattına mesafesi kritik önem taşır. Uludağ Emlak olarak tüm bu kontrolleri satış öncesinde sizin adınıza doğruluyoruz.</p>
    `,
    faqs: [
      {
        q: "Sandıklı'da en çok hangi bölgelerde satılık tarla aranıyor?",
        a: 'Sorkun, Kusura, Ekinhisar, Başağaç, Karacaören, Yolkonak ve Sanjet jeotermal seralar bölgesi çevresindeki kadastral yola cepheli tarlalar en yoğun talep gören lokasyonlardır.',
      },
      {
        q: 'Tarla alırken kadastral yol ve su durumu önemli mi?',
        a: 'Evet. Resmi kadastral yola cephesi olan tarlalar hem tarımsal makine erişimi hem de ileride yapılaşma/tarımsal yapı izni açısından büyük değer avantajı sağlar.',
      },
      {
        q: 'Tarla üzerine prefabrik veya bağ evi yapılabilir mi?',
        a: 'Tarım arazilerinde yapılaşma izni 5403 sayılı Toprak Koruma Kanunu ve ilçe imar/tarım müdürlüğü şartlarına (genellikle asgari parsel büyüklüğü ve kadastral yol şartına) tabidir. İlgilendiğiniz parselin durumunu ofisimizde netleştiriyoruz.',
      },
      {
        q: 'Tarla veya bahçemi satmak için nasıl ilan verebilirim?',
        a: 'Ada/parsel numarasını ve fotoğrafları WhatsApp hattımıza göndermeniz yeterlidir; güncel bölge rayiciyle ilana çıkarıyoruz.',
      },
    ],
    relatedSlugs: [
      'sandikli-hudai-kaplicalari-sorkun-tarla-arsa',
      'sandikli-satilik-arsa',
      'sandikli-mustakil-ev',
      'sandikli-emlak-rehberi',
    ],
  },
  {
    slug: 'sandikli-mustakil-ev',
    group: 'category',
    shortLabel: 'Sandıklı Müstakil Ev',
    navLabel: 'Müstakil Ev & Villa',
    icon: '🏡',
    schemaType: 'CollectionPage',
    title: 'Sandıklı Satılık Müstakil Ev, Bahçeli Ev & Villa İlanları | Uludağ Emlak',
    metaDescription:
      "Afyonkarahisar Sandıklı'da satılık müstakil ev, bahçeli 2 katlı ev ve villa ilanları. Millet Bahçesi yakını, merkez mahalleler ve Hüdai Kaplıcaları çevresi müstakil konutlar.",
    eyebrow: 'SANDIKLI MÜSTAKİL EV & VİLLA PORTFÖYÜ',
    h1: 'Sandıklı Satılık Müstakil Ev, Bahçeli Ev & Villa İlanları',
    intro:
      "Apartman kalabalığından uzak, geniş bahçeli, arsa payı yüksek, iki katlı veya tek katlı Sandıklı satılık müstakil ev ve villa ilanlarını keşfedin.",
    filterSpec: {
      listingTypes: ['satilik', 'kiralik'],
      propertyTypes: ['mustakil', 'villa'],
    },
    featuredSnippet: {
      heading: 'Sandıklı Müstakil Ev & Villa Seçenekleri',
      summary:
        "Sandıklı'da müstakil evler özellikle Millet Bahçesi çevresi, Hisar Mahallesi, Ece Mahallesi ve çevre köylerde geniş arsa payıyla yüksek yaşam konforu ve arsa değeri sunar.",
      tableHeaders: ['Konut Tipi', 'Örnek Metrekare', 'Öne Çıkan Avantaj'],
      tableRows: [
        ['Tek Katlı Bahçeli Müstakil Ev', '150 – 250 m² arsa içi 3+1', 'Merkezi konum, bahçe kullanımı, merdivensiz erişim'],
        ['2 Katlı Çift Daireli Müstakil Ev', '350 – 450 m² arsa içi 5+1 + 4+1', 'Geniş aile veya iki ailelik yaşam + yüksek arsa payı'],
        ['Termal & Doğa İçi Villa', 'Hüdai Kaplıcaları / Köy İçi', 'Şifalı termal kaynaklara yakın müstakil yaşam'],
      ],
    },
    guideHtml: `
      <h2>Sandıklı'da Müstakil Ev Almanın Avantajları</h2>
      <p>Müstakil ev satın aldığınızda yalnızca bir konut değil, aynı zamanda şehir merkezinde kıymetli bir <strong>arsa payı</strong> edinmiş olursunuz. Özellikle <strong>Millet Bahçesi</strong> çevresindeki müstakil evler; yürüyüş parkurlarına, okullara ve şehir merkezine yakınlığıyla hem huzurlu bir aile yaşamı hem de güçlü bir gelecek yatırımı sunar.</p>
      <p>İki ayrı daireden oluşan (örneğin alt kat 5+1, üst kat 4+1) müstakil yapılar iki kuşağın bir arada yaşayabileceği ya da bir katının kiraya verilerek ek gelir elde edilebileceği esnek çözümler sunar.</p>
    `,
    faqs: [
      {
        q: "Sandıklı'da bahçeli müstakil ev en çok hangi bölgede bulunur?",
        a: 'Millet Bahçesi çevresi, Hisar Mahallesi, eski merkez mahalleler ve Hüdai Kaplıcaları/köy içi bölgelerde bahçeli müstakil ev seçenekleri öne çıkar.',
      },
      {
        q: 'Müstakil evlerde arsa tapusu ve bina ruhsatı nasıl kontrol edilir?',
        a: 'Satış öncesinde tapudaki cins tashihi (arsa mı kargir ev mi), yapı kayıt/iskan durumu ve parsel sınırları ofisimizce kontrol edilir.',
      },
      {
        q: 'İki katlı müstakil evlerde katlar ayrı ayrı kullanılabilir mi?',
        a: 'Portföyümüzdeki 9+2 gibi çift mutfaklı ve çift daireli müstakil evler iki ayrı ailenin bağımsız yaşamasına tamamen uygundur.',
      },
    ],
    relatedSlugs: [
      'sandikli-hisar-mahallesi-emlak',
      'sandikli-satilik-arsa',
      'sandikli-satilik-daire',
      'sandikli-hudai-kaplicalari-sorkun-tarla-arsa',
    ],
  },
  {
    slug: 'sandikli-esyali-kiralik-daire',
    group: 'category',
    shortLabel: 'Eşyalı Kiralık Daire',
    navLabel: 'Eşyalı Kiralık',
    icon: '🛋️',
    schemaType: 'CollectionPage',
    title: 'Sandıklı Eşyalı Kiralık Daire & Eşyalı Ev (1+0, 1+1) | Uludağ Emlak',
    metaDescription:
      "Sandıklı merkezde eşyalı kiralık 1+0 stüdyo, 1+1 ve 2+1 daire ve eşyalı ev ilanları. Öğrenciler, memurlar ve tek yaşayanlar için Sanjet jeotermal ısıtmalı, bavulunu al gel hazır kiralık evler.",
    eyebrow: 'SANDIKLI EŞYALI KİRALIK PORTFÖYÜ',
    h1: 'Sandıklı Eşyalı Kiralık Daire & Eşyalı Ev İlanları',
    intro:
      "Eşya taşıma masrafı olmadan hemen yerleşebileceğiniz; buzdolabı, çamaşır makinesi, yatak, oturma grubu ve mutfak gereçleri hazır Sandıklı merkez eşyalı kiralık daire ilanları.",
    filterSpec: {
      listingTypes: ['kiralik'],
      propertyTypes: ['daire', 'mustakil'],
      requireFurnished: true,
    },
    featuredSnippet: {
      heading: 'Sandıklı Eşyalı Kiralık Daire Seçenekleri',
      summary:
        "Sandıklı şehir merkezinde eşyalı 1+0 ve 1+1 kiralık daireler genellikle 12.500 TL – 16.500 TL aralığında olup çoğunlukla Sanjet jeotermal ısıtmalıdır.",
      tableHeaders: ['Tip', 'Konum', 'Dahil Olan İmkanlar', 'Ortalama Kira'],
      tableRows: [
        ['1+0 Stüdyo Eşyalı', 'Ece Mah. / Belediye & Pazar Çevresi', 'Jeotermal, Amerikan Mutfak, Temel Beyaz Eşya', '12.500 – 15.000 TL/ay'],
        ['1+1 Eşyalı / Teraslı', 'Şehir Merkezi, Bankalar Yakını', 'Geniş Salon, Yatak Odası, Jeotermal', '15.000 – 16.500 TL/ay'],
      ],
    },
    guideHtml: `
      <h2>Sandıklı'da Öğrenci ve Çalışanlar İçin Eşyalı Kiralık Daireler</h2>
      <p>Sandıklı'ya tayin olan kamu personeli, sağlık çalışanları, özel sektör çalışanları ve üniversite öğrencileri için <strong>eşyalı 1+0 ve 1+1 daireler</strong> en pratik çözümdür. Belediye binasına, bankalara, marketlere, kafelere ve toplu taşıma duraklarına yürüme mesafesinde yer alan bu dairelerde jeotermal ısıtma sayesinde kışın yüksek doğalgaz faturası sürprizi yaşanmaz.</p>
    `,
    faqs: [
      {
        q: "Sandıklı'da eşyalı 1+0 ve 1+1 dairelerde hangi eşyalar bulunuyor?",
        a: 'Daireye göre değişmekle birlikte genellikle baza/yatak, koltuk takımı, buzdolabı, çamaşır makinesi, ocak, gardırop ve perde bulunmaktadır. Detaylar her ilanda belirtilir.',
      },
      {
        q: 'Eşyalı kiralık dairelerde depozito şartı nedir?',
        a: 'Genellikle 1 kira bedeli tutarında (örneğin 12.500–15.000 TL) depozito talep edilmekte olup kira sözleşmesinde eşya listesiyle birlikte güvence altına alınır.',
      },
      {
        q: 'Kısa veya uzun dönem kiralama yapılabiliyor mu?',
        a: 'Standart olarak yıllık sözleşme yapılmakla birlikte dönemsel konaklama ihtiyaçlarınız için güncel uygunluk durumunu telefonla teyit edebilirsiniz.',
      },
    ],
    relatedSlugs: [
      'sandikli-kiralik-daire',
      'sandikli-gunluk-kiralik',
      'sandikli-ece-mahallesi-emlak',
      'sandikli-hisar-mahallesi-emlak',
    ],
  },
  {
    slug: 'sandikli-gunluk-kiralik',
    group: 'category',
    shortLabel: 'Günlük Kiralık Sandıklı',
    navLabel: 'Günlük Kiralık',
    icon: '🗓️',
    schemaType: 'CollectionPage',
    title: 'Sandıklı Günlük Kiralık Ev, Daire & Termal Apart | Uludağ Emlak',
    metaDescription:
      "Afyonkarahisar Sandıklı'da günlük kiralık ev, daire, apart ve Hüdai Kaplıcaları çevresi termal konaklama seçenekleri. Güvenilir, temiz ve merkezi günlük kiralık ev bilgileri.",
    eyebrow: 'SANDIKLI GÜNLÜK KİRALIK & TERMAL KONAKLAMA',
    h1: 'Sandıklı Günlük Kiralık Ev, Daire & Termal Konaklama',
    intro:
      "Sandıklı ilçe merkezinde kısa süreli konaklamalar, iş seyahatleri, hasta yakınları ve dünyaca ünlü Sandıklı Hüdai Kaplıcaları termal ziyaretleri için günlük kiralık daire ve konaklama seçenekleri.",
    filterSpec: {
      listingTypes: ['gunluk'],
      propertyTypes: ['daire', 'villa', 'mustakil'],
    },
    featuredSnippet: {
      heading: 'Sandıklı Günlük Kiralık Konaklama Alanları',
      summary:
        "Sandıklı'da günlük kiralık konaklamalar iki ana noktada yoğunlaşır: ilçe merkezindeki apart/daireler ve şifalı sularıyla bilinen Hüdai Kaplıcaları termal bölgesi.",
      tableHeaders: ['Bölge', 'Konaklama Tipi', 'Kimler İçin Uygun'],
      tableRows: [
        ['Sandıklı Şehir Merkezi', '1+0, 1+1 Günlük Kiralık Apart / Daire', 'İş seyahati, sınav, hastane ve kısa ziyaretler'],
        ['Hüdai Kaplıcaları Bölgesi', 'Termal Villa & Devremülk / Apart', 'Şifalı kaplıca kür ve aile tatilleri'],
      ],
    },
    guideHtml: `
      <h2>Sandıklı'da Güvenilir Günlük Kiralık ve Termal Konaklama</h2>
      <p>Sandıklı, <strong>Hüdai Kaplıcaları</strong> ve çamur banyoları sayesinde yılın dört mevsimi Türkiye'nin dört bir yanından ziyaretçi ağırlar. Kısa süreli seyahatlerinizde yetkili ve sabit ofisli bir emlak danışmanından bilgi almak, konaklama güvenliği açısından büyük önem taşır. Aktif günlük kiralık portföyümüz dönemsel olarak güncellenmekte olup mevcut müsaitlik için doğrudan bizi arayabilirsiniz.</p>
    `,
    faqs: [
      {
        q: "Sandıklı'da günlük kiralık daire için nasıl müsaitlik sorabilirim?",
        a: 'Sayfadaki aktif ilanları inceleyebilir veya konaklama tarihlerinizi WhatsApp hattımıza yazarak aynı gün müsait daire ve termal konut bilgisini alabilirsiniz.',
      },
      {
        q: 'Hüdai Kaplıcaları Sandıklı merkeze ne kadar uzaklıkta?',
        a: 'Hüdai Kaplıcaları Sandıklı ilçe merkezine yaklaşık 7-8 km (araçla 8-10 dakika) mesafededir.',
      },
      {
        q: 'Aylık eşyalı kiralık daire seçeneğiniz de var mı?',
        a: 'Evet, uzun süreli kalışlar için Sandıklı Eşyalı Kiralık Daire sayfamızdaki güncel 1+0 ve 1+1 seçeneklerimize göz atabilirsiniz.',
      },
    ],
    relatedSlugs: [
      'sandikli-esyali-kiralik-daire',
      'sandikli-kiralik-daire',
      'sandikli-hudai-kaplicalari-sorkun-tarla-arsa',
      'iletisim',
    ],
  },
  {
    slug: 'sandikli-dukkan-isyeri',
    group: 'category',
    shortLabel: 'Dükkan & İş Yeri',
    navLabel: 'Dükkan & İş Yeri',
    icon: '🏪',
    schemaType: 'CollectionPage',
    title: 'Sandıklı Satılık & Kiralık Dükkan, Ofis ve Devren İş Yeri İlanları | Uludağ Emlak',
    metaDescription:
      "Afyonkarahisar Sandıklı'da satılık ve kiralık dükkan, mağaza, ofis ve devren iş yeri ilanları. Çarşı merkezi, İstasyon ve ana cadde üzeri ticari gayrimenkuller.",
    eyebrow: 'SANDIKLI TİCARİ GAYRİMENKUL PORTFÖYÜ',
    h1: 'Sandıklı Satılık & Kiralık Dükkan, Ofis ve Devren İş Yeri İlanları',
    intro:
      "Sandıklı çarşı merkezi, belediye çevresi, Çarşamba Pazarı ve ana caddeler üzerinde yüksek yaya/araç trafiğine sahip satılık, kiralık ve devren ticari gayrimenkul fırsatları.",
    filterSpec: {
      listingTypes: ['satilik', 'kiralik'],
      propertyTypes: ['dukkan', 'ofis', 'devren'],
    },
    featuredSnippet: {
      heading: 'Sandıklı Ticari Emlak & Devren İş Yeri Rehberi',
      summary:
        "Sandıklı'da dükkan, ofis ve devren iş yerleri; cadde cephesi genişliği, depo/baca ruhsatı, otopark erişimi ve merkezi yaya yoğunluğuna göre fiyatlanır.",
      tableHeaders: ['Ticari Tip', 'Aranan Özellikler', 'Uygun Sektörler'],
      tableRows: [
        ['Cadde Üzeri Dükkan', 'Geniş vitrin, düz giriş, depo', 'Market, butik, kafe, restoran, eczane'],
        ['Merkezi Ofis / Büro', 'Asansörlü bina, merkezi ısıtma', 'Muhasebe, avukatlık, sigorta, klinik'],
        ['Devren İş Yeri / Ekipman', 'Hazır ruhsat ve kurulu düzen', 'Gıda, restoran, kafe, servis işletmeleri'],
      ],
    },
    guideHtml: `
      <h2>Sandıklı'da İş Yeri Kiralama, Satın Alma ve Devir İşlemleri</h2>
      <p>Uludağ Emlak yalnızca konut ve arsa değil; Sandıklı'daki restoran, kafe, mağaza, büro ve devren ekipmanlı iş yeri alım-satım/kiralama süreçlerinde de aktif danışmanlık verir. Ticari mülk kiralarken stopaj/KDV durumu, iskan ruhsatı sınıfı ve iş yeri açma ruhsatına uygunluk ofisimizce değerlendirilir.</p>
    `,
    faqs: [
      {
        q: "Sandıklı'da devren dükkan veya restoran ekipmanı ilanları yayınlıyor musunuz?",
        a: 'Evet, hazır kurulu düzen iş yerleri ve devren ticari gayrimenkuller için ilan kabul ediyor ve alıcı/kiracı eşleştirmesi yapıyoruz.',
      },
      {
        q: 'Ticari iş yeri kiralarken kontrat ve stopaj nasıl düzenlenir?',
        a: 'Mülk sahibinin vergi mükellefiyetine göre stopajlı veya KDV faturalı kira sözleşmesi şartları başlangıçta şeffaf biçimde belirlenir.',
      },
      {
        q: 'Sandıklı merkezde yeni dükkan veya ofis portföyü geldiğinde nasıl haberdar olabilirim?',
        a: 'Aradığınız metrekare ve cadde kriterini WhatsApp hattımıza yazarak talep kaydı oluşturabilirsiniz.',
      },
    ],
    relatedSlugs: [
      'sandikli-ece-mahallesi-emlak',
      'sandikli-satilik-arsa',
      'sandikli-kiralik-daire',
      'iletisim',
    ],
  },

  // ==================== 4 MAHALLE & BÖLGE REHBERİ (LOCAL GEO SILO) ====================
  {
    slug: 'sandikli-ece-mahallesi-emlak',
    group: 'neighborhood',
    shortLabel: 'Ece Mahallesi Emlak',
    navLabel: 'Ece Mahallesi',
    icon: '📍',
    schemaType: 'CollectionPage',
    title: 'Sandıklı Ece Mahallesi Satılık & Kiralık Daire, Ev ve Emlak İlanları | Uludağ Emlak',
    metaDescription:
      "Uludağ Emlak ofisinin de bulunduğu Sandıklı Ece Mahallesi'nde satılık ve kiralık daire, eşyalı 1+0/1+1, 2+1, 3+1 ev ve dükkan ilanları.",
    eyebrow: 'MAHALLE REHBERİ • SANDIKLI MERKEZ',
    h1: 'Sandıklı Ece Mahallesi Satılık & Kiralık Emlak İlanları',
    intro:
      "Uludağ Emlak ofisinin (Ece Mah. Fenerli Sok. No 3) da yer aldığı Ece Mahallesi; belediye, hastane, bankalar, marketler ve çarşıya yürüme mesafesindeki konumuyla Sandıklı'nın en hareketli yerleşim merkezidir.",
    filterSpec: {
      locationRegex: /ece|merkez|çarşamba|carsamba|belediye/i,
    },
    featuredSnippet: {
      heading: 'Ece Mahallesi Neden En Çok Tercih Edilen Bölge?',
      summary:
        'Ece Mahallesi; kamu kurumları, sağlık ocağı, bankalar, marketler ve sosyal alanlara araçsız ulaşım imkanı ile yüksek Sanjet jeotermal ısıtma oranına sahiptir.',
      tableHeaders: ['Avantaj', 'Detay'],
      tableRows: [
        ['Ulaşım & Konum', 'Sandıklı şehir merkezi, Belediye, Çarşamba Pazarı ve ana caddelere yürüme mesafesi'],
        ['Konut Profili', 'Eşyalı 1+0, 1+1 daireler, aile tipi 2+1 / 3+1 daireler ve ticari dükkanlar'],
        ['Isıtma Altyapısı', 'Yaygın Sanjet jeotermal ısıtma ve doğalgaz seçenekleri'],
      ],
    },
    guideHtml: `
      <h2>Ece Mahallesi Emlak Piyasası ve Yaşam</h2>
      <p>Sandıklı'ya yeni taşınanlar ve yatırımcılar için <strong>Ece Mahallesi</strong> her zaman yüksek likiditeye sahiptir. Bir daire satın aldığınızda kiracı bulma süresi çok kısadır; kiralamak istediğinizde ise günlük tüm ihtiyaçlarınızı yürüme mesafesinde çözersiniz. Ofisimiz de doğrudan Ece Mahallesi Fenerli Sokak No 3 adresinde olduğu için mahalledeki güncel tüm daireleri dakikalar içinde yerinde gösterebiliyoruz.</p>
    `,
    faqs: [
      {
        q: 'Uludağ Emlak ofisi Ece Mahallesi içinde nerede?',
        a: 'Ofisimiz Afyonkarahisar Sandıklı Ece Mahallesi Fenerli Sokak No 3 adresindedir.',
      },
      {
        q: "Ece Mahallesi'nde en çok hangi tip kiralık daireler bulunur?",
        a: 'Eşyalı 1+0 stüdyo, 1+1 teraslı/balkonlu daireler ve 2+1 / 3+1 merkezi aile daireleri yoğunluktadır.',
      },
      {
        q: 'Ece Mahallesi yatırım için uygun mu?',
        a: 'Evet, merkezi konumu ve yüksek kiralama talebi sayesinde yıl boyu boş kalma riski en düşük mahallelerden biridir.',
      },
    ],
    relatedSlugs: [
      'sandikli-kiralik-daire',
      'sandikli-esyali-kiralik-daire',
      'sandikli-hisar-mahallesi-emlak',
      'iletisim',
    ],
  },
  {
    slug: 'sandikli-hisar-mahallesi-emlak',
    group: 'neighborhood',
    shortLabel: 'Hisar Mahallesi & Millet Bahçesi',
    navLabel: 'Hisar & Millet Bahçesi',
    icon: '🌳',
    schemaType: 'CollectionPage',
    title: 'Sandıklı Hisar Mahallesi & Millet Bahçesi Satılık/Kiralık Daire ve Müstakil Ev | Uludağ Emlak',
    metaDescription:
      "Sandıklı Hisar Mahallesi ve Millet Bahçesi çevresinde sıfır satılık 3+1 daire, kapalı otoparklı yerden ısıtmalı kiralık daire ve bahçeli müstakil ev ilanları.",
    eyebrow: 'MAHALLE REHBERİ • HİSAR & MİLLET BAHÇESİ',
    h1: 'Sandıklı Hisar Mahallesi & Millet Bahçesi Çevresi Emlak İlanları',
    intro:
      "Barbaros İlkokulu/Ortaokulu, Hisar Meslek Lisesi, Yunus Emre Lisesi ve Sandıklı Millet Bahçesi'ne komşu konumuyla ailelerin en çok tercih ettiği Hisar Mahallesi'ndeki güncel satılık, kiralık ve müstakil ev ilanları.",
    filterSpec: {
      locationRegex: /hisar|hısar|millet\s*bah[çc]e|barbaros/i,
    },
    featuredSnippet: {
      heading: 'Hisar Mahallesi Öne Çıkan Özellikler',
      summary:
        'Hisar Mahallesi; yeni sıfır binaları, kapalı otoparklı asansörlü siteleri, yerden ısıtmalı daireleri ve Millet Bahçesi yakını müstakil evleriyle Sandıklı modern konut aksıdır.',
      tableHeaders: ['Özellik', 'Hisar Mahallesi Durumu'],
      tableRows: [
        ['Okullar', 'Barbaros İlk/Ortaokulu, Hisar Meslek Lisesi, Yunus Emre Lisesi yürüme mesafesinde'],
        ['Sosyal Alan', 'Sandıklı Millet Bahçesi, parklar ve spor alanlarına doğrudan komşu'],
        ['Yapı Kalitesi', '1-5 yaş arası sıfır/yeni binalar, yerden ısıtma, kapalı otopark, asansör'],
      ],
    },
    guideHtml: `
      <h2>Hisar Mahallesi ve Millet Bahçesi Çevresinde Konut Fırsatları</h2>
      <p>Son dönemde Sandıklı'da modern apartman projelerinin yoğunlaştığı <strong>Hisar Mahallesi</strong>, sakin ve nezih sokak dokusuyla memur aileler ve çocuklu haneler tarafından yoğun talep görmektedir. Bölgedeki sıfır 3+1 dairelerde kapalı otopark, ısı yalıtımı, yerden ısıtma ve jeotermal donanımları standart haline gelmiştir. Ayrıca Millet Bahçesi'ne 400 metre mesafedeki geniş parselli müstakil evler bölgenin prestijli seçenekleri arasındadır.</p>
    `,
    faqs: [
      {
        q: "Hisar Mahallesi'nde kapalı otoparklı ve yerden ısıtmalı sıfır daire var mı?",
        a: 'Evet, Hisar Mahallesi portföyümüzde hem satılık hem kiralık kapalı otoparklı, asansörlü ve yerden ısıtmalı sıfır 3+1 daire seçeneklerimiz aktif olarak yer almaktadır.',
      },
      {
        q: 'Millet Bahçesi yakını müstakil evler değer kazanıyor mu?',
        a: 'Millet Bahçesi çevresi yüksek yaşam kalitesi ve sınırlı müstakil arsa stoğu nedeniyle Sandıklı genelinde en istikrarlı değer artışı gösteren bölgelerdendir.',
      },
      {
        q: 'Okullara yakınlık avantajı hangi okulları kapsıyor?',
        a: 'Barbaros İlkokulu, Barbaros Ortaokulu, Hisar Meslek Lisesi ve Yunus Emre Lisesi mahalle çevresinde yürüme mesafesindedir.',
      },
    ],
    relatedSlugs: [
      'sandikli-satilik-daire',
      'sandikli-mustakil-ev',
      'sandikli-kiralik-daire',
      'sandikli-fatih-zafer-mahallesi-emlak',
    ],
  },
  {
    slug: 'sandikli-fatih-zafer-mahallesi-emlak',
    group: 'neighborhood',
    shortLabel: 'Fatih & Zafer (TOKİ)',
    navLabel: 'Fatih & Zafer Mah.',
    icon: '🏗️',
    schemaType: 'CollectionPage',
    title: 'Sandıklı Fatih & Zafer Mahallesi (TOKİ) Satılık Arsa ve Daire İlanları | Uludağ Emlak',
    metaDescription:
      "Afyonkarahisar Sandıklı Fatih Mahallesi satılık imarlı arsalar ve Zafer Mahallesi (TOKİ) satılık/kiralık daire ilanları. Gelişen bölge yatırım fırsatları.",
    eyebrow: 'MAHALLE REHBERİ • FATİH & ZAFER (TOKİ)',
    h1: 'Sandıklı Fatih & Zafer Mahallesi (TOKİ) Emlak İlanları',
    intro:
      "Sandıklı'nın yeni gelişme ve imarlı arsa aksı olan Fatih Mahallesi ile TOKİ konutları ve yeni yerleşim alanlarını kapsayan Zafer Mahallesi'ndeki güncel arsa ve konut fırsatları.",
    filterSpec: {
      locationRegex: /fatih|zafer|toki/i,
    },
    featuredSnippet: {
      heading: 'Fatih & Zafer Mahallesi Gayrimenkul Profili',
      summary:
        'Fatih Mahallesi 300–450 m² arası konut imarlı satılık arsalarıyla öne çıkarken, Zafer Mahallesi düzenli TOKİ blokları ve aile tipi 3+1 daireleriyle bilinir.',
      tableHeaders: ['Mahalle', 'Öne Çıkan Gayrimenkul', 'Kimler İçin İdeal'],
      tableRows: [
        ['Fatih Mahallesi', 'İmarlı satılık arsalar (323 m², 421 m² vb.)', 'Kendi evini yapmak isteyenler & arsa yatırımcıları'],
        ['Zafer Mahallesi', 'TOKİ ve yeni apartman 2+1 / 3+1 daireler', 'Uygun bütçeli aile konutu ve memur kiracılar'],
      ],
    },
    guideHtml: `
      <h2>Fatih Mahallesi İmarlı Arsalar ve Zafer Mahallesi Konut Piyasası</h2>
      <p>Sandıklı'da orta ölçekli bütçeyle arsa yatırımı yapmak isteyenlerin ilk baktığı lokasyonlardan biri <strong>Fatih Mahallesi</strong>'dir. Gelişme bölgesinde yer alan müstakil tapulu parseller, hem müteahhit/bireysel inşaat için hazır altyapı sunar hem de ilçenin büyüme yönünde yer aldığı için prim potansiyeli taşır.</p>
      <p><strong>Zafer Mahallesi</strong> ise özellikle TOKİ etapları ve çevresindeki yeni binalarla planlı sokak yapısı, otopark alanları ve aile yaşamına uygun daire planlarıyla dikkat çeker.</p>
    `,
    faqs: [
      {
        q: "Fatih Mahallesi'ndeki arsalar inşaata uygun mu?",
        a: 'Evet, portföyümüzdeki Fatih Mahallesi arsaları imarlı ve inşaata uygun niteliktedir; her parselin ada/parsel ve kat izni detayı ofisimizce paylaşılmaktadır.',
      },
      {
        q: "Zafer Mahallesi TOKİ bölgesinde kiralık veya satılık daire bulabilir miyim?",
        a: 'Bölgedeki güncel portföyümüzü siteden inceleyebilir, aradığınız kriterde daire geldiğinde öncelikli bilgi almak için bize ulaşabilirsiniz.',
      },
    ],
    relatedSlugs: [
      'sandikli-satilik-arsa',
      'sandikli-hisar-mahallesi-emlak',
      'sandikli-satilik-daire',
      'sandikli-emlak-rehberi',
    ],
  },
  {
    slug: 'sandikli-hudai-kaplicalari-sorkun-tarla-arsa',
    group: 'neighborhood',
    shortLabel: 'Hüdai Kaplıcaları & Sorkun',
    navLabel: 'Hüdai & Sorkun',
    icon: '♨️',
    schemaType: 'CollectionPage',
    title: 'Sandıklı Hüdai Kaplıcaları, Sorkun & Köyler Yatırımlık Tarla ve Arsa Rehberi | Uludağ Emlak',
    metaDescription:
      "Sandıklı Hüdai Kaplıcaları çevresi, Sorkun, Kusura, Ekinhisar, Karacaören ve Sanjet sera bölgesinde satılık tarla, termal arsa ve hobi bahçesi fırsatları.",
    eyebrow: 'BÖLGE REHBERİ • TERMAL & TARIM AKSI',
    h1: 'Sandıklı Hüdai Kaplıcaları, Sorkun & Köyler Tarla ve Arsa Rehberi',
    intro:
      "Termal turizm merkezi Hüdai Kaplıcaları, jeotermal seracılık bölgesi ve Sorkun, Kusura, Karacaören, Yolkonak gibi verimli Sandıklı köylerindeki satılık tarla, bağ, bahçe ve arazi yatırımları.",
    filterSpec: {
      locationRegex: /sorkun|sorukun|hüdai|hudai|kaplıca|kaplica|kusura|karacaören|karacaoren|ekinhisar|yolkonak|örenkaya|orenkaya|başağaç|basagac/i,
      fallbackPropertyTypes: ['tarla', 'arsa', 'bahce'],
    },
    featuredSnippet: {
      heading: 'Hüdai Kaplıcaları & Çevre Köyler Yatırım Haritası',
      summary:
        'Sandıklı merkez dışındaki en yüksek yatırım ilgisi termal turizm aksı (Hüdai Kaplıcaları), Sanjet sera bölgesi ve Sorkun/Kusura/Karacaören tarım parsellerinde toplanmaktadır.',
      tableHeaders: ['Bölge', 'Öne Çıkan Arazi Tipi', 'Potansiyel'],
      tableRows: [
        ['Sorkun & Kusura', 'Satılık Tarla (1.500 m² – 20+ Dönüm)', 'Tarım ve uzun vadeli arazi değer artışı'],
        ['Hüdai Kaplıcaları Çevresi', 'Termal İmarlı / Yakın Parsel & Apart', 'Termal turizm, günlük/sezonluk konaklama'],
        ['Karacaören, Örenkaya, Yolkonak', 'Köy İçi İmarlı Arsa & Hobi Bahçesi', 'Müstakil köy evi ve meyve bahçesi'],
      ],
    },
    guideHtml: `
      <h2>Termal Enerji ve Tarımın Buluştuğu Sandıklı Yatırım Koridoru</h2>
      <p>Sandıklı, yalnızca Afyonkarahisar'ın büyük ilçelerinden biri olmakla kalmaz; <strong>Hüdai Kaplıcaları</strong> ve <strong>jeotermal ısıtmalı sera tesisleri</strong> sayesinde Türkiye'de eşi az bulunan bir termal-tarım ekonomisine sahiptir. Bu dinamik, başta <strong>Sorkun</strong>, <strong>Ekinhisar</strong> ve <strong>Kusura</strong> olmak üzere çevre köylerdeki tarla ve arsaların değerini uzun vadede desteklemektedir.</p>
    `,
    faqs: [
      {
        q: "Sorkun ve çevre köylerde küçük veya büyük ölçekli satılık tarla var mı?",
        a: 'Evet, 1.500–2.000 m² ölçeğindeki erişilebilir parsellerden büyük dönümlü tarım arazilerine kadar güncel satılık tarlalar portföyümüzde yer almaktadır.',
      },
      {
        q: 'Antalya karayolu üzeri veya sera bölgesindeki araziler neden değerli?',
        a: 'Ana karayolu bağlantısı ve jeotermal hatlara yakınlık, tarımsal lojistik ve ticari kullanım imkanını artırdığı için yüksek yatırımcı talebi çeker.',
      },
    ],
    relatedSlugs: [
      'sandikli-satilik-tarla',
      'sandikli-satilik-arsa',
      'sandikli-gunluk-kiralik',
      'sandikli-emlak-rehberi',
    ],
  },

  // ==================== 4 OTORİTE & KURUMSAL SAYFA (E-E-A-T) ====================
  {
    slug: 'sandikli-emlak-rehberi',
    group: 'guide',
    shortLabel: '2026 Sandıklı Emlak Rehberi',
    navLabel: 'Emlak Rehberi',
    icon: '📘',
    schemaType: 'Article',
    title: '2026 Sandıklı Emlak Rehberi: Mahalleler, Kira & Arsa Fiyatları, Sanjet ve Tapu | Uludağ Emlak',
    metaDescription:
      "Afyonkarahisar Sandıklı 2026 kapsamlı emlak rehberi. Mahallelere göre satılık daire, kiralık ev, arsa ve tarla piyasası, Sanjet jeotermal ısıtma, TKGM parsel sorgulama ve tapu masrafları.",
    eyebrow: 'KAPSAMLI BÖLGE & YATIRIM REHBERİ',
    h1: '2026 Sandıklı Emlak Piyasası, Mahalleler ve Yatırım Rehberi',
    intro:
      "Sandıklı'da ev kiralamak, daire satın almak veya arsa/tarla yatırımı yapmak isteyenler için yerel piyasa gerçekleri, mahalle karşılaştırmaları, Sanjet jeotermal ısıtma sistemi ve tapu/parsel kontrol listesi.",
    filterSpec: {
      all: true,
      limit: 6,
    },
    featuredSnippet: {
      heading: 'Sandıklı Emlak Kategorileri & Mahalle Karşılaştırma Tablosu',
      summary:
        "Sandıklı'da doğru gayrimenkulü seçmek için yaşam amacınıza (oturum, memur/öğrenci kiralama, ticari, tarımsal veya uzun vadeli arsa yatırımı) göre mahalle seçmelisiniz.",
      tableHeaders: ['Hedef', 'Önerilen Bölgeler', 'Öne Çıkan İlan Türleri', 'İlgili Sayfa'],
      tableRows: [
        ['Merkezi & Araçsız Yaşam', 'Ece Mah., Cuma Mah., Çakır Mah.', 'Eşyalı 1+0/1+1, 2+1 Kiralık, Dükkan', 'Ece Mahallesi Rehberi'],
        ['Sıfır Bina & Okula Yakın Aile Evi', 'Hisar Mah., Millet Bahçesi', '3+1 Yerden Isıtmalı Daire, Müstakil Ev', 'Hisar Mahallesi Rehberi'],
        ['İmarlı Arsa & TOKİ Konutları', 'Fatih Mah., Zafer Mah.', '300-450 m² Konut İmarlı Arsa, 3+1 Daire', 'Fatih & Zafer Rehberi'],
        ['Tarım, Sera & Termal Yatırım', 'Sorkun, Kusura, Hüdai Kaplıcaları', 'Müstakil Tapulu Tarla, Hobi Bahçesi', 'Hüdai & Sorkun Rehberi'],
      ],
    },
    guideHtml: `
      <h2>1. Sandıklı'da Isıtma Sistemi Farkı: Sanjet Jeotermal vs. Yerden Isıtma & Doğalgaz</h2>
      <p>Sandıklı iklimi gereği kışları soğuk geçen bir ilçedir; bu nedenle konut seçiminde en belirleyici teknik kalem ısıtma sistemidir. İlçe merkezindeki köklü binaların pek çoğunda belediye iştiraki <strong>Sanjet jeotermal ısıtma</strong> bulunur. Yeni yapılan modern binalarda ise <strong>doğalgaz kombi</strong> veya jeotermal beslemeli <strong>yerden ısıtma</strong> tercih edilmektedir. Her iki sistem de yüksek ısıl konfor sağlar; kiralama veya satın alma öncesi binanın mevcut aboneliğini ve aylık ısınma giderini sizin için kontrol ediyoruz.</p>
      <h2>2. Arsa ve Tarla Yatırımında TKGM Parsel & İmar Kontrolü</h2>
      <p>Arsa ve tarla ilanlarında metrekare fiyatı kadar <strong>tapu niteliği (müstakil/hisseli)</strong>, <strong>imar durumu (konut/ticari/tarla)</strong> ve <strong>kadastral yola cephe</strong> belirleyicidir. Uludağ Emlak olarak ilan portföyümüze aldığımız taşınmazların tapu bilgilerini resmi kayıtlarla eşleştirerek sürprizleri ortadan kaldırıyoruz.</p>
      <h2>3. Neden Yerel ve Sabit Ofisli Emlak Danışmanı?</h2>
      <p>İlan portallarında aynı mülk farklı fiyatlarla veya güncel olmayan bilgilerle yer alabilir. Ece Mahallesi Fenerli Sokak No 3 adresindeki ofisimizle sahada aktif çalışıyor, mal sahipleriyle birebir iletişim kuruyor ve güncel fiyatlı gerçek ilanları doğrudan sitemizde yayınlıyoruz.</p>
    `,
    faqs: [
      {
        q: "Sandıklı'da ev veya arsa alırken tapu masrafı ne kadardır?",
        a: 'Türkiye genelinde olduğu gibi tapu harcı, satış bedeli üzerinden toplam %4 (genellikle alıcı %2 ve satıcı %2 veya taraflar arası anlaşmaya göre) ve döner sermaye bedeli şeklinde hesaplanır.',
      },
      {
        q: "Sandıklı'da emlak komisyon oranı nedir?",
        a: 'Taşınmaz Ticareti Hakkında Yönetmelik uyarınca alım-satımlarda satış bedeli üzerinden alıcı ve satıcıdan ayrı ayrı yasal tavan oran dahilinde; kiralamalarda ise bir aylık kira bedeli tutarında hizmet bedeli uygulanır.',
      },
      {
        q: 'Şehir dışından Sandıklı emlak yatırımı yapabilir miyim?',
        a: 'Evet. YouTube video tanıtımımız, detaylı fotoğraflarımız ve canlı görüntülü görüşme desteğimizle şehir dışındaki yatırımcılarımıza şeffaf ön inceleme imkanı sunuyoruz.',
      },
    ],
    relatedSlugs: [
      'sandikli-kiralik-daire',
      'sandikli-satilik-daire',
      'sandikli-satilik-arsa',
      'sandikli-satilik-tarla',
      'sss',
    ],
  },
  {
    slug: 'hakkimizda',
    group: 'company',
    shortLabel: 'Hakkımızda',
    navLabel: 'Hakkımızda',
    icon: '🏛️',
    schemaType: 'AboutPage',
    title: 'Hakkımızda — Uludağ Emlak Sandıklı | Ercan & Hüseyin Uludağ',
    metaDescription:
      "Afyonkarahisar Sandıklı'nın güvenilir gayrimenkul ofisi Uludağ Emlak. Ercan Uludağ ve Hüseyin Uludağ yönetiminde satılık, kiralık daire, arsa, tarla ve müstakil ev danışmanlığı.",
    eyebrow: 'KURUMSAL • ULUDAĞ EMLAK SANDIKLI',
    h1: 'Hakkımızda — Uludağ Emlak Sandıklı',
    intro:
      "Afyonkarahisar Sandıklı'da dürüst ticaret, yerinde tapu-imar doğrulaması ve şeffaf pazarlık ilkesiyle hizmet veren yerel gayrimenkul danışmanlık ofisiniz.",
    filterSpec: {
      all: true,
      limit: 3,
    },
    featuredSnippet: {
      heading: 'Uludağ Emlak Kurumsal Kimlik Kartı',
      summary:
        'Uludağ Emlak; Sandıklı merkez ve tüm çevre köylerinde konut, arsa, tarla ve ticari gayrimenkul alım-satım ve kiralama süreçlerini uçtan uca yönetir.',
      tableHeaders: ['Bilgi', 'Detay'],
      tableRows: [
        ['Firma Adı', 'Uludağ Emlak'],
        ['Yetkililer', 'Ercan Uludağ & Hüseyin Uludağ'],
        ['Ofis Adresi', 'Ece Mah. Fenerli Sok. No 3, 03500 Sandıklı / Afyonkarahisar'],
        ['Telefonlar', '0532 453 11 71 (Ercan Uludağ) • 0538 632 28 78 (Hüseyin Uludağ)'],
        ['Çalışma Saatleri', 'Pazartesi – Cumartesi: 09:00 – 18:00'],
        ['Instagram', '@uludagemlak03'],
      ],
    },
    guideHtml: `
      <h2>Güven Temelli Yerel Gayrimenkul Danışmanlığı</h2>
      <p><strong>Uludağ Emlak</strong> olarak Ercan Uludağ ve Hüseyin Uludağ öncülüğünde, Sandıklı ve Afyonkarahisar bölgesinde gayrimenkul almak, satmak veya kiralamak isteyen tüm hemşehrilerimize ve yatırımcılarımıza profesyonel destek sunuyoruz.</p>
      <p>Her bir ilanı yayınlamadan önce yerinde inceliyor; mülkün fiziksel durumu, tapu kaydı, imar bilgisi ve piyasa rayicini şeffaf biçimde değerlendiriyoruz. Amacımız yalnızca tek seferlik bir işlem gerçekleştirmek değil, tapu tesliminden sonra da yüz yüze selamlaşabileceğimiz kalıcı güven ilişkileri kurmaktır.</p>
    `,
    faqs: [
      {
        q: 'Uludağ Emlak hangi bölgelerde hizmet veriyor?',
        a: 'Başta Sandıklı ilçe merkezi (Ece, Hisar, Fatih, Zafer, Cuma, Çakır, Şirinevler mahalleleri) olmak üzere Hüdai Kaplıcaları ve Sorkun, Kusura, Karacaören, Yolkonak, Ekinhisar gibi tüm Sandıklı köylerinde hizmet veriyoruz.',
      },
      {
        q: 'Müşteri memnuniyeti yorumlarını nerede görebilirim?',
        a: 'Ana sayfamızdaki Müşteri Memnuniyeti bölümünde tapu teslimi gerçekleştirdiğimiz danışanlarımızın gerçek geri bildirimlerini ve fotoğraflarını inceleyebilirsiniz.',
      },
    ],
    relatedSlugs: [
      'iletisim',
      'sandikli-kiralik-daire',
      'sandikli-satilik-arsa',
      'sandikli-emlak-rehberi',
    ],
  },
  {
    slug: 'iletisim',
    group: 'company',
    shortLabel: 'İletişim & İlan Ver',
    navLabel: 'İletişim',
    icon: '📞',
    schemaType: 'ContactPage',
    title: 'İletişim & Ücretsiz Ekspertiz | Uludağ Emlak Sandıklı (Ece Mah.)',
    metaDescription:
      "Uludağ Emlak Sandıklı iletişim bilgileri: Ece Mah. Fenerli Sok. No 3. Ercan Uludağ (0532 453 11 71) ve Hüseyin Uludağ (0538 632 28 78). Satılık veya kiralık mülkünüz için bize ulaşın.",
    eyebrow: 'BİZE ULAŞIN • SANDIKLI OFİS',
    h1: 'İletişim, Ofis Konumu & Ücretsiz Emlak Değerleme',
    intro:
      "Satılık veya kiralık daire, arsa, tarla ve iş yeri talepleriniz için Ece Mahallesi Fenerli Sokak No 3 adresindeki ofisimizi ziyaret edebilir veya telefon/WhatsApp üzerinden doğrudan bize ulaşabilirsiniz.",
    includeMap: true,
    includeValuationCta: true,
    featuredSnippet: {
      heading: 'Uludağ Emlak Doğrudan İletişim Kanalları',
      summary:
        'Pazartesi – Cumartesi 09:00 – 18:00 saatleri arasında Sandıklı merkez ofisimizde ve telefon/WhatsApp hatlarımızda hizmetinizdeyiz.',
      tableHeaders: ['Danışman / Kanal', 'İletişim Bilgisi', 'Hızlı İşlem'],
      tableRows: [
        ['Ercan Uludağ', '0532 453 11 71', 'Ara veya WhatsApp Mesajı Gönder'],
        ['Hüseyin Uludağ', '0538 632 28 78', 'Ara veya WhatsApp Mesajı Gönder'],
        ['Ofis Adresi', 'Ece Mah. Fenerli Sok. No 3, Sandıklı / Afyonkarahisar', 'Google Haritalarda Yol Tarifi'],
        ['Instagram', '@uludagemlak03', 'Yeni İlan & Tapu Paylaşımları'],
      ],
    },
    guideHtml: `
      <h2>Mülkünüzü Satmak veya Kiralamak İçin Bize Ulaşın</h2>
      <p>Sandıklı'da satılık veya kiralık daireniz, müstakil eviniz, arsanız, tarlanız ya da iş yeriniz varsa ücretsiz ön değerleme ve profesyonel ilan sunumu için bizimle iletişime geçebilirsiniz. Yerinde fotoğraf çekimi, YouTube video tanıtımı ve hem web sitemizde hem Instagram (@uludagemlak03) kanalımızda ilan yayını sağlıyoruz.</p>
    `,
    faqs: [
      {
        q: 'Ofisiniz hafta sonu açık mı?',
        a: 'Cumartesi günleri 09:00 – 18:00 saatleri arasında ofisimiz açıktır. Pazar günleri randevulu gösterimler için telefon üzerinden önceden planlama yapabilirsiniz.',
      },
      {
        q: 'WhatsApp üzerinden konum veya parsel bilgisi paylaşabilir miyim?',
        a: 'Evet, satmak istediğiniz arsa/tarlanın ada-parsel numarasını veya daire bilgilerini WhatsApp üzerinden iletmeniz ön inceleme için yeterlidir.',
      },
    ],
    relatedSlugs: [
      'hakkimizda',
      'sandikli-ece-mahallesi-emlak',
      'sandikli-kiralik-daire',
      'sandikli-satilik-tarla',
    ],
  },
  {
    slug: 'sss',
    group: 'guide',
    shortLabel: 'Sıkça Sorulan Sorular',
    navLabel: 'SSS',
    icon: '❓',
    schemaType: 'FAQPage',
    title: 'Sandıklı Emlak Sıkça Sorulan Sorular (Kira, Tapu, İmar, Sanjet) | Uludağ Emlak',
    metaDescription:
      "Afyonkarahisar Sandıklı'da ev kiralama, daire/arsa/tarla satın alma, Sanjet jeotermal ısıtma, tapu harcı ve Uludağ Emlak hizmetleri hakkında sıkça sorulan sorular ve yanıtları.",
    eyebrow: 'BİLGİ BANKASI • SANDIKLI EMLAK SSS',
    h1: 'Sandıklı Emlak — Sıkça Sorulan Sorular',
    intro:
      "Sandıklı'da daire kiralarken, ev veya tarla satın alırken en sık sorulan soruların net, güncel ve yerel mevzuata uygun yanıtları.",
    featuredSnippet: {
      heading: 'Hızlı Özet: Sandıklı Emlak İşlemleri',
      summary:
        'Sandıklı bölgesinde kiralama, satış, Sanjet jeotermal abonelik ve arsa/tarla parsel kontrollerinde bilmeniz gereken temel yanıtlar aşağıdadır.',
      tableHeaders: ['Konu', 'Kısa Yanıt'],
      tableRows: [
        ['En Popüler Kiralık Bölgeler', 'Ece Mah. (Merkez), Hisar Mah. (Okullar), Zafer Mah. (TOKİ)'],
        ['Isıtma Sistemi', 'Sanjet Jeotermal merkezi ısıtma, yerden ısıtma ve doğalgaz'],
        ['Arsa & Tarla Bölgeleri', 'Fatih Mah. (İmarlı Arsa), Sorkun & Kusura & Sera Bölgesi (Tarla)'],
        ['Doğrudan İletişim', 'Ercan Uludağ (0532 453 11 71) • Hüseyin Uludağ (0538 632 28 78)'],
      ],
    },
    guideHtml: `
      <h2>Aklınızdaki Diğer Sorular İçin Ofisimize Bekleriz</h2>
      <p>Burada yer almayan özel bir parsel, kredi, tapu veya kiralama sorunuz varsa Ece Mahallesi Fenerli Sokak No 3 adresindeki ofisimize uğrayabilir ya da doğrudan telefonla danışabilirsiniz.</p>
    `,
    faqs: [
      {
        q: "Sandıklı'da kiralık daire ve kiralık ev fiyatları 2026 yılında ne kadar?",
        a: 'Eşyalı 1+0 ve 1+1 daireler ortalama 12.500–16.000 TL, 2+1 daireler 12.500–16.000 TL, sıfır ve otoparklı 3+1 daireler ise 16.000–22.000 TL aralığındadır.',
      },
      {
        q: "Sandıklı'da satılık tarla ve arsa alırken nelere dikkat edilmeli?",
        a: 'Tapunun müstakil (tek) tapu olup olmadığı, resmi kadastral yola cephesi, imar durumu (konut/ticari/tarla) ve sulama/altyapı imkanları mutlaka kontrol edilmelidir.',
      },
      {
        q: "Sandıklı'da Sanjet jeotermal ısıtma nedir?",
        a: 'Sandıklı ilçesinin yeraltı termal su kaynaklarıyla binaları ekonomik ve kesintisiz ısıtan merkezi jeotermal ısıtma sistemidir.',
      },
      {
        q: 'İlanlardaki fotoğraflar ve bilgiler güncel mi?',
        a: 'Evet, sitemizdeki tüm ilanlar Uludağ Emlak tarafından doğrudan yönetilir; satılan veya kiralanan mülkler sistemden güncellenir.',
      },
      {
        q: 'Mülkümü Uludağ Emlak üzerinden nasıl satabilir veya kiraya verebilirim?',
        a: 'Telefon veya WhatsApp üzerinden mülk bilginizi ilettiğinizde ücretsiz yerinde inceleme, fotoğraf/video çekimi ve çok kanallı ilan yayını başlatılır.',
      },
      {
        q: 'Uludağ Emlak adres ve telefon bilgileri nelerdir?',
        a: 'Adres: Ece Mah. Fenerli Sok. No 3, Sandıklı, Afyonkarahisar. Telefonlar: Ercan Uludağ (0532 453 11 71) ve Hüseyin Uludağ (0538 632 28 78).',
      },
    ],
    relatedSlugs: [
      'sandikli-kiralik-daire',
      'sandikli-satilik-daire',
      'sandikli-satilik-arsa',
      'sandikli-satilik-tarla',
      'sandikli-emlak-rehberi',
    ],
  },
];

const PAGES_MAP = Object.fromEntries(CATEGORY_PAGES.map((p) => [p.slug, p]));

module.exports = {
  CATEGORY_PAGES,
  PAGES_MAP,
};

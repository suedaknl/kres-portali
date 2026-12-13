const Haber = require('../models/Haber');

// Ana sayfa: GET /
exports.anasayfa = (req, res) => {
  // baslik: sekme başlığı, aktif: menüde hangi linkin seçili görüneceği
  res.render('anasayfa', { baslik: 'Ana Sayfa', aktif: 'anasayfa' });
};

// Hakkımızda: GET /hakkimizda
exports.hakkimizda = (req, res) => {
  res.render('hakkimizda', { baslik: 'Hakkımızda', aktif: 'hakkimizda' });
};

// Sınıflarımız: GET /siniflar
exports.siniflar = (req, res) => {
  res.render('siniflar', { baslik: 'Sınıflarımız', aktif: 'siniflar' });
};

// İletişim: GET /iletisim
exports.iletisim = (req, res) => {
  res.render('iletisim', { baslik: 'İletişim', aktif: 'iletisim' });
};

// İnsanlar için site haritası: GET /site-haritasi
exports.siteHaritasi = async (req, res, next) => {
  try {
    // Herkese açık haberler de haritada listelensin
    const haberler = await Haber.find({ tur: 'haber' }).sort({ createdAt: -1 });
    res.render('site-haritasi', { baslik: 'Site Haritası', aktif: '', haberler });
  } catch (hata) {
    next(hata);
  }
};

// Arama motorları için site haritası: GET /sitemap.xml
exports.sitemapXml = async (req, res, next) => {
  try {
    // Sitenin adresi: şu an http://localhost:3000, gerçek sunucuda alan adı neyse o olur
    // req.protocol → "http", req.get('host') → "localhost:3000"
    const siteAdresi = `${req.protocol}://${req.get('host')}`;

    // Herkese açık sabit sayfalar
    // DİKKAT: /admin, /veli, /galeri burada YOK → giriş gerektiren sayfalar Google'da görünmesin
    const sabitSayfalar = ['/', '/hakkimizda', '/siniflar', '/haberler', '/iletisim', '/site-haritasi'];

    // Herkese açık haberler (duyurular velilere özel olduğu için dahil değil)
    // Yeni haber eklendiğinde otomatik olarak sitemap'e girer → dinamik site haritası
    const haberler = await Haber.find({ tur: 'haber' }).sort({ updatedAt: -1 });

    // Tarayıcıya "bu bir HTML sayfası değil, XML dosyası" diyoruz
    res.type('application/xml');
    res.render('sitemap', { siteAdresi, sabitSayfalar, haberler });
  } catch (hata) {
    next(hata);
  }
};
const Haber = require('../models/Haber');
const Kullanici = require('../models/Kullanici');

// Panel ana sayfası: GET /admin
exports.anasayfa = async (req, res, next) => {
  try {
    // countDocuments: koşula uyan kayıt sayısını verir (kayıtların kendisini getirmez, daha hızlı)
    const haberSayisi = await Haber.countDocuments({ tur: 'haber' });
    const duyuruSayisi = await Haber.countDocuments({ tur: 'duyuru' });
    const kullaniciSayisi = await Kullanici.countDocuments();

    res.render('admin/index', {
      baslik: 'Panel',
      menu: 'panel', // yan menüde hangi linkin seçili görüneceği
      haberSayisi,
      duyuruSayisi,
      kullaniciSayisi
    });
  } catch (hata) {
    next(hata);
  }
};

// Haber ve duyuru listesi: GET /admin/icerikler
exports.icerik_liste = async (req, res, next) => {
  try {
    // Roller tablosuna göre: öğretmen sadece duyuruları yönetir, yönetici hepsini
    // Bu yüzden öğretmene haberleri hiç göstermiyoruz
    const filtre = req.session.kullanici.rol === 'ogretmen' ? { tur: 'duyuru' } : {};

    // En yeniden eskiye sırala
    const icerikler = await Haber.find(filtre).sort({ createdAt: -1 });

    res.render('admin/icerik-liste', {
      baslik: 'Haber ve Duyurular',
      menu: 'icerikler',
      icerikler
    });
  } catch (hata) {
    next(hata);
  }
};
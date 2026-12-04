// Modeli dahil ediyoruz: veritabanıyla Model üzerinden konuşacağız
const Haber = require('../models/Haber');

// Haber listesi: /haberler
exports.liste = async (req, res) => {
  try {
    // Sadece herkese açık haberleri bul, en yeniden eskiye sırala
    const haberler = await Haber.find({ tur: 'haber' }).sort({ createdAt: -1 });

    // haberler.ejs sayfasını göster ve haber listesini ona gönder
    res.render('haberler', { baslik: 'Haberler', aktif: 'haberler', haberler });
  } catch (hata) {
    console.error(hata);
    res.status(500).send('Bir hata oluştu');
  }
};

// Haber detayı: /haberler/bir-haberin-slugi
exports.detay = async (req, res) => {
  try {
    // req.params.slug: adresteki değişken kısım (/haberler/BURASI)
    const haber = await Haber.findOne({ slug: req.params.slug, tur: 'haber' });

    // Böyle bir haber yoksa 404 (bulunamadı) döndür
    if (!haber) {
      return res.status(404).send('Haber bulunamadı');
    }

    res.render('haber-detay', { baslik: haber.baslik, aktif: 'haberler', haber });
  } catch (hata) {
    console.error(hata);
    res.status(500).send('Bir hata oluştu');
  }
};
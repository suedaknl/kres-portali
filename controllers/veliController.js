const Haber = require('../models/Haber');
const Fotograf = require('../models/Fotograf');

// Veli sayfası: GET /veli
// Velilere özel duyurular ve galerideki son fotoğraflar
exports.anasayfa = async (req, res, next) => {
  try {
    // Sadece duyurular (haberler zaten sitede herkese açık), en yeniden eskiye, en fazla 10 tane
    // limit: kaç kayıt getirileceğini sınırlar
    const duyurular = await Haber.find({ tur: 'duyuru' }).sort({ createdAt: -1 }).limit(10);

    // Galeriye son eklenen 8 fotoğraf (önizleme olarak)
    const sonFotograflar = await Fotograf.find().sort({ createdAt: -1 }).limit(8);

    res.render('veli', {
      baslik: 'Veli Sayfası',
      aktif: '',
      duyurular,
      sonFotograflar
    });
  } catch (hata) {
    next(hata);
  }
};
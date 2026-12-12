const Ziyaret = require('../models/Ziyaret');

// Her istekte çalışan ziyaretçi sayacı
// Bir ziyaretçiyi session başına BİR KEZ sayar (her sayfa yenilemede değil)
// Sonuçları res.locals.ziyaret'e koyar → footer ve admin paneli gösterebilsin
module.exports = async (req, res, next) => {
  try {
    // Bugünün tarihi, Türkiye saatine göre "YYYY-AA-GG" biçiminde (örnek: "2026-12-12")
    // ('sv-SE' bu biçimi veren bir tarih formatı; timeZone ile Türkiye saati kullanılıyor)
    const bugun = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Istanbul' });

    let bugunKayit;

    if (!req.session.ziyaretSayildi) {
      // Bu ziyaretçi bu oturumda ilk kez geliyor → say ve session'a işaret koy
      req.session.ziyaretSayildi = true;

      // findOneAndUpdate + $inc: bugünün kaydını bul ve sayısını 1 artır
      // upsert: true → bugün için kayıt yoksa (günün ilk ziyaretçisi) yeni kayıt oluştur
      // returnDocument: 'after' → güncellenmiş hâlini döndür
      bugunKayit = await Ziyaret.findOneAndUpdate(
        { tarih: bugun },
        { $inc: { sayi: 1 } },
        { upsert: true, returnDocument: 'after' }
      );
    } else {
      // Daha önce sayıldı, sadece bugünün sayısını oku
      bugunKayit = await Ziyaret.findOne({ tarih: bugun });
    }

    // Toplam ziyaret: tüm günlerin sayi alanlarını topla
    // aggregate: veritabanına hesaplama yaptırır. $group ile hepsini tek grupta toplayıp $sum ile topluyoruz
    const sonuc = await Ziyaret.aggregate([
      { $group: { _id: null, toplam: { $sum: '$sayi' } } }
    ]);

    res.locals.ziyaret = {
      bugun: bugunKayit ? bugunKayit.sayi : 0,
      toplam: sonuc.length > 0 ? sonuc[0].toplam : 0
    };

    next();
  } catch (hata) {
    next(hata);
  }
};
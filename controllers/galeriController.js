const path = require('path');
const Fotograf = require('../models/Fotograf');

// Fotoğrafların bulunduğu klasör (middleware/upload.js ile aynı)
const klasor = path.join(__dirname, '..', 'uploads', 'galeri');

// Galeri sayfası: GET /galeri
// Albümlere göre gruplanmış tüm fotoğraflar
exports.galeri = async (req, res, next) => {
  try {
    // Tüm fotoğraflar, en yeniden eskiye
    const fotograflar = await Fotograf.find().sort({ createdAt: -1 });

    // Fotoğrafları albüm adına göre grupla (admin galeri sayfasındakiyle aynı mantık):
    // { "Yılbaşı Şenliği": [foto1, foto2], "Sanat Atölyesi": [foto3] }
    const albumler = {};
    fotograflar.forEach((foto) => {
      if (!albumler[foto.album]) albumler[foto.album] = []; // bu albüm ilk kez görülüyorsa boş liste aç
      albumler[foto.album].push(foto);
    });

    res.render('galeri', { baslik: 'Galeri', aktif: 'galeri', albumler });
  } catch (hata) {
    next(hata);
  }
};

// Fotoğraf dosyasını gönder: GET /galeri/dosya/:dosyaAdi
// Bu route isAuth ile korunuyor → fotoğrafları sadece giriş yapanlar görebilir
exports.dosyaGoster = (req, res) => {
  // path.basename: adresteki "../../.env" gibi hileleri temizler, sadece dosya adını bırakır
  // Bu olmasaydı biri /galeri/dosya/..%2F..%2F.env yazarak klasör dışındaki dosyaları okuyabilirdi
  // (Path Traversal saldırısı)
  const dosyaAdi = path.basename(req.params.dosyaAdi);

  // sendFile: dosyayı tarayıcıya gönderir. Dosya yoksa 404
  res.sendFile(path.join(klasor, dosyaAdi), (hata) => {
    if (hata && !res.headersSent) res.status(404).end();
  });
};
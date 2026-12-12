const path = require('path');

// Fotoğrafların bulunduğu klasör (middleware/upload.js ile aynı)
const klasor = path.join(__dirname, '..', 'uploads', 'galeri');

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
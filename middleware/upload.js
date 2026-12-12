const multer = require('multer');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

// Fotoğrafların kaydedileceği klasör: proje/uploads/galeri
// public'in DIŞINDA → express.static bu klasörü herkese açmıyor
// __dirname: bu dosyanın bulunduğu klasör (middleware), '..' ile bir üst klasöre çıkıyoruz
const klasor = path.join(__dirname, '..', 'uploads', 'galeri');

// Klasör yoksa oluştur (recursive: üst klasörler de yoksa onları da oluşturur)
fs.mkdirSync(klasor, { recursive: true });

// Dosyalar nereye ve hangi adla kaydedilsin?
const depolama = multer.diskStorage({
  destination: (req, file, cb) => cb(null, klasor),

  filename: (req, file, cb) => {
    // Kullanıcının verdiği dosya adını KULLANMIYORUZ:
    // aynı adla iki dosya birbirinin üstüne yazılabilir, adda Türkçe karakter/boşluk sorun çıkarabilir
    // Bunun yerine: zaman damgası + rastgele karakterler + orijinal uzantı → "1765443210-a3f9c1e2b7d0.jpg"
    const uzanti = path.extname(file.originalname).toLowerCase();
    const rastgele = crypto.randomBytes(6).toString('hex');
    cb(null, `${Date.now()}-${rastgele}${uzanti}`);
  }
});

// Sadece resim dosyalarına izin ver
const izinliTurler = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const dosyaFiltresi = (req, file, cb) => {
  if (izinliTurler.includes(file.mimetype)) {
    cb(null, true);  // kabul
  } else {
    cb(new Error('Sadece resim dosyaları yüklenebilir (jpg, png, webp, gif).')); // reddet
  }
};

const yukleyici = multer({
  storage: depolama,
  fileFilter: dosyaFiltresi,
  limits: {
    fileSize: 5 * 1024 * 1024, // dosya başına en fazla 5 MB
    files: 10                  // tek seferde en fazla 10 fotoğraf
  }
});

// Route'larda kullanacağımız middleware
// multer hata verirse (çok büyük dosya, resim olmayan dosya) 500 sayfası yerine
// galeri sayfasına anlaşılır bir mesajla geri dönüyoruz
module.exports = (req, res, next) => {
  // array('fotograflar', 10): formdaki name="fotograflar" alanından en fazla 10 dosya al
  yukleyici.array('fotograflar', 10)(req, res, (hata) => {
    if (hata) {
      const metin = hata.code === 'LIMIT_FILE_SIZE'
        ? 'Her fotoğraf en fazla 5 MB olabilir.'
        : hata.code === 'LIMIT_FILE_COUNT' || hata.code === 'LIMIT_UNEXPECTED_FILE'
          ? 'Tek seferde en fazla 10 fotoğraf yükleyebilirsiniz.'
          : hata.message;
      req.session.mesaj = { metin, sinif: 'danger' };
      return res.redirect('/admin/galeri');
    }
    next(); // hata yoksa controller'a geç; dosyalar req.files içinde
  });
};
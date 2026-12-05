const session = require('express-session');

const configSession = session({
  secret: process.env.SESSION_SECRET, // cookie'yi imzalamak için gizli anahtar (.env'den)
  resave: false,             // session değişmediyse tekrar kaydetme
  saveUninitialized: false,  // giriş yapmayan ziyaretçiler için boş session oluşturma
  rolling: true,             // her istekte süreyi baştan başlat (aktif kullanıcı atılmasın)
  cookie: {
    maxAge: 1000 * 60 * 60 * 2, // 2 saat hareketsiz kalınca oturum sona ersin (milisaniye)
                                // 1000 ms = 1 sn → × 60 = 1 dk → × 60 = 1 saat → × 2 = 2 saat
    httpOnly: true              // cookie'ye tarayıcıdaki JavaScript ile erişilemesin (XSS'e karşı)
  }
});

module.exports = configSession;
// .env dosyasındaki değerleri yükle. En üstte olmalı ki diğer dosyalar da kullanabilsin
require('dotenv').config();

const express = require('express');
const baglan = require('./config/db');

// Session ayarları ve tüm sayfalara ortak değişkenler (middleware klasöründen)
const configSession = require('./middleware/config_Session');
const locals = require('./middleware/locals');

// CSRF koruması (hocanın derste kullandığı paket)
const csurf = require('csurf');

const app = express();

// Port artık .env'den geliyor; orada yoksa 3000 kullanılıyor
const PORT = process.env.PORT || 3000;

// Veritabanına bağlan
baglan();

// View motoru: EJS
app.set('view engine', 'ejs');

// public klasöründeki dosyalar (css, resim, js) doğrudan erişilebilir olsun
// DİKKAT: uploads klasörü burada YOK → galeri fotoğrafları herkese açık değil
app.use(express.static('public'));

// Formdan gelen verileri (email, şifre) okuyabilmek için. Bu olmadan req.body boş gelir
// (Dosya yükleyen formları bu okuyamaz; onları multer okuyor → middleware/upload.js)
app.use(express.urlencoded({ extended: true }));

// Session ve locals, rotalardan ÖNCE gelmeli ki her rota bunları kullanabilsin
// Sıra önemli: locals, session'daki kullanıcıyı okuduğu için session'dan sonra gelmeli
app.use(configSession);
app.use(locals);

// CSRF koruması: session'dan SONRA gelmeli, çünkü token'ın gizli anahtarı session'da tutuluyor
// Bundan sonra TÜM POST isteklerinde geçerli bir _csrf token'ı olması gerekiyor, yoksa istek reddedilir
// locals'tan da sonra koyduk ki CSRF hatası olduğunda hata sayfasındaki menü kullanıcıyı bilsin
app.use(csurf());

// Rotalar
const homeRoutes = require('./routes/homeRoutes');
app.use('/', homeRoutes);

const haberRoutes = require('./routes/haberRoutes');
app.use('/haberler', haberRoutes);

// Giriş ve çıkış: /auth/giris, /auth/cikis
const authRoutes = require('./routes/authRoutes');
app.use('/auth', authRoutes);

// Yönetici ve öğretmen paneli: /admin
const adminRoutes = require('./routes/adminRoutes');
app.use('/admin', adminRoutes);

// Veli sayfası: /veli
const veliRoutes = require('./routes/veliRoutes');
app.use('/veli', veliRoutes);

// Galeri (sadece giriş yapanlar): /galeri, /galeri/dosya/...
const galeriRoutes = require('./routes/galeriRoutes');
app.use('/galeri', galeriRoutes);

// Hata yakalayıcı: 4 parametreli (hata, req, res, next) middleware Express'te özel anlam taşır
// Controller'larda next(hata) dediğimizde ya da bir middleware hata fırlattığında buraya düşer
// Tüm route'lardan SONRA, en sonda olmalı
app.use((hata, req, res, next) => {
  // csurf, token yoksa ya da yanlışsa bu kodla hata fırlatır
  if (hata.code === 'EBADCSRFTOKEN') {
    return res.status(403).render('hata', {
      baslik: 'Geçersiz İstek',
      aktif: '',
      ikon: 'fa-shield-alt',
      mesaj: 'Formun güvenlik süresi dolmuş ya da form başka bir siteden gönderilmiş. Sayfayı yenileyip tekrar deneyin.'
    });
  }

  // Beklenmeyen diğer tüm hatalar
  console.error(hata);
  res.status(500).render('hata', {
    baslik: 'Sunucu Hatası',
    aktif: '',
    ikon: 'fa-exclamation-triangle',
    mesaj: 'Beklenmeyen bir hata oluştu. Lütfen daha sonra tekrar deneyin.'
  });
});

app.listen(PORT, () => {
  console.log(`Sunucu çalışıyor: http://localhost:${PORT}`);
});
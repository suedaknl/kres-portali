// .env dosyasındaki değerleri yükle. En üstte olmalı ki diğer dosyalar da kullanabilsin
require('dotenv').config();

const express = require('express');
const http = require('http');                 // Node.js'in kendi HTTP sunucusu
const { Server } = require('socket.io');      // Online kullanıcı sayısı için (WebSocket)
const baglan = require('./config/db');
const socketAyarla = require('./config/socket');

// Session ayarları ve tüm sayfalara ortak değişkenler (middleware klasöründen)
const configSession = require('./middleware/config_Session');
const locals = require('./middleware/locals');

// Ziyaretçi sayacı
const ziyaretSayaci = require('./middleware/ziyaretSayaci');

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
// static, ziyaretçi sayacından ÖNCE olduğu için css/resim istekleri sayaca hiç uğramıyor
app.use(express.static('public'));

// Formdan gelen verileri (email, şifre) okuyabilmek için. Bu olmadan req.body boş gelir
// (Dosya yükleyen formları bu okuyamaz; onları multer okuyor → middleware/upload.js)
app.use(express.urlencoded({ extended: true }));

// Session ve locals, rotalardan ÖNCE gelmeli ki her rota bunları kullanabilsin
// Sıra önemli: locals, session'daki kullanıcıyı okuduğu için session'dan sonra gelmeli
app.use(configSession);
app.use(locals);

// Ziyaretçi sayacı: session'dan SONRA (ziyaretçinin sayılıp sayılmadığını session'da tutuyor)
// csurf'ten ÖNCE: CSRF hatası olsa bile hata sayfasının footer'ı sayıları gösterebilsin
app.use(ziyaretSayaci);

// CSRF koruması: session'dan SONRA gelmeli, çünkü token'ın gizli anahtarı session'da tutuluyor
// Bundan sonra TÜM POST isteklerinde geçerli bir _csrf token'ı olması gerekiyor, yoksa istek reddedilir
// locals'tan da sonra koyduk ki CSRF hatası olduğunda hata sayfasındaki menü kullanıcıyı bilsin
app.use(csurf());

// Rotalar
// (Hakkımızda, Sınıflarımız, İletişim ve site haritası da homeRoutes içinde)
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

// 404 - Sayfa bulunamadı
// Yukarıdaki route'ların HİÇBİRİ isteğe uymadıysa istek buraya düşer
// Bu yüzden tüm route'lardan SONRA, hata yakalayıcıdan ÖNCE olmalı
// (Hoca derste app.use("*", ...) yazmıştı; bizim kullandığımız Express 5 sürümünde "*" hata verdiği için
//  adres yazmadan app.use kullanıyoruz, anlamı aynı: "geriye kalan her istek")
app.use((req, res) => {
  res.status(404).render('hata', {
    baslik: 'Sayfa Bulunamadı',
    aktif: '',
    ikon: 'fa-map-signs',
    mesaj: 'Aradığınız sayfa bulunamadı. Adres yanlış yazılmış ya da sayfa kaldırılmış olabilir.'
  });
});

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

// Sunucuyu başlat
// Eskiden app.listen kullanıyorduk. Socket.io'nun Express ile AYNI sunucuya bağlanabilmesi için
// sunucuyu http.createServer ile kendimiz oluşturup ikisine de veriyoruz
const sunucu = http.createServer(app);
const io = new Server(sunucu);
socketAyarla(io); // online kullanıcı sayma mantığı (config/socket.js)

sunucu.listen(PORT, () => {
  console.log(`Sunucu çalışıyor: http://localhost:${PORT}`);
});
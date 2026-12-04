// Express kütüphanesini projeye dahil ediyoruz
const express = require('express');

// Express uygulamamızı oluşturuyoruz
const app = express();

// Sunucunun çalışacağı port numarası
const PORT = 3000;

// Sayfaları EJS ile oluşturacağımızı söylüyoruz (View katmanı)
app.set('view engine', 'ejs');

// public klasöründeki dosyalar (css, resim, js) doğrudan erişilebilir olsun
app.use(express.static('public'));

// Rotalarımızı dahil ediyoruz
const homeRoutes = require('./routes/homeRoutes');
app.use('/', homeRoutes);

// Sunucuyu başlatıyoruz
app.listen(PORT, () => {
  console.log(`Sunucu çalışıyor: http://localhost:${PORT}`);
});
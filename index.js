// .env dosyasındaki değerleri yükle. En üstte olmalı ki diğer dosyalar da kullanabilsin
require('dotenv').config();

const express = require('express');
const baglan = require('./config/db');

const app = express();

// Port artık .env'den geliyor; orada yoksa 3000 kullanılıyor
const PORT = process.env.PORT || 3000;

// Veritabanına bağlan
baglan();

// View motoru: EJS
app.set('view engine', 'ejs');

// public klasöründeki dosyalar (css, resim, js) doğrudan erişilebilir olsun
app.use(express.static('public'));

// Rotalar
const homeRoutes = require('./routes/homeRoutes');
app.use('/', homeRoutes);

const haberRoutes = require('./routes/haberRoutes');
app.use('/haberler', haberRoutes);

app.listen(PORT, () => {
  console.log(`Sunucu çalışıyor: http://localhost:${PORT}`);
});
// .env dosyasındaki değerleri yükle. En üstte olmalı ki diğer dosyalar da kullanabilsin
require('dotenv').config();

const express = require('express');
const baglan = require('./config/db');

// Session ayarları ve tüm sayfalara ortak değişkenler (middleware klasöründen)
const configSession = require('./middleware/config_Session');
const locals = require('./middleware/locals');

const app = express();

// Port artık .env'den geliyor; orada yoksa 3000 kullanılıyor
const PORT = process.env.PORT || 3000;

// Veritabanına bağlan
baglan();

// View motoru: EJS
app.set('view engine', 'ejs');

// public klasöründeki dosyalar (css, resim, js) doğrudan erişilebilir olsun
app.use(express.static('public'));

// Formdan gelen verileri (email, şifre) okuyabilmek için. Bu olmadan req.body boş gelir
app.use(express.urlencoded({ extended: true }));

// Session ve locals, rotalardan ÖNCE gelmeli ki her rota bunları kullanabilsin
// Sıra önemli: locals, session'daki kullanıcıyı okuduğu için session'dan sonra gelmeli
app.use(configSession);
app.use(locals);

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

app.listen(PORT, () => {
  console.log(`Sunucu çalışıyor: http://localhost:${PORT}`);
});
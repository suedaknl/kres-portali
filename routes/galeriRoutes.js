const express = require('express');
const router = express.Router();
const galeriController = require('../controllers/galeriController');

// Koruma middleware'i
const isAuth = require('../middleware/isAuth');

// Galerinin her şeyi giriş yapmış kişilere özel
// (veli, öğretmen, yönetici hepsi görebilir; o yüzden rolKontrol gerekmiyor)
router.use(isAuth);

// Fotoğraf dosyası: /galeri/dosya/1765443210-a3f9c1e2b7d0.jpg
// <img src="..."> etiketleri fotoğrafları bu adresten istiyor
router.get('/dosya/:dosyaAdi', galeriController.dosyaGoster);

// Galeri sayfası Parça 2'de buraya gelecek

module.exports = router;
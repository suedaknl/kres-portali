const express = require('express');

// Router: adresleri controller fonksiyonlarına bağlayan yapı
const router = express.Router();

// Controller dosyamızı dahil ediyoruz
const homeController = require('../controllers/homeController');

// Biri ana sayfaya ("/") girerse homeController içindeki anasayfa fonksiyonu çalışsın
router.get('/', homeController.anasayfa);

// Bu router'ı index.js kullanabilsin diye dışarı aktarıyoruz
module.exports = router;
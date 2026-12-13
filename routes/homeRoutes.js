const express = require('express');

// Router: adresleri controller fonksiyonlarına bağlayan yapı
const router = express.Router();

// Controller dosyamızı dahil ediyoruz
const homeController = require('../controllers/homeController');

// Biri ana sayfaya ("/") girerse homeController içindeki anasayfa fonksiyonu çalışsın
router.get('/', homeController.anasayfa);

// Herkese açık tanıtım sayfaları
router.get('/hakkimizda', homeController.hakkimizda);
router.get('/siniflar', homeController.siniflar);
router.get('/iletisim', homeController.iletisim);

// Site haritası: insanlar için sayfa ve arama motorları için XML
router.get('/site-haritasi', homeController.siteHaritasi);
router.get('/sitemap.xml', homeController.sitemapXml);

// Bu router'ı index.js kullanabilsin diye dışarı aktarıyoruz
module.exports = router;
const express = require('express');
const router = express.Router();
const veliController = require('../controllers/veliController');

// Koruma middleware'i
const isAuth = require('../middleware/isAuth');

// Veli sayfasında duyurular ve galeri olacak
// Roller tablosuna göre bunları herkes (veli, öğretmen, yönetici) görebilir
// O yüzden sadece "giriş yapmış mı?" kontrolü yeterli, rolKontrol gerekmiyor
router.get('/', isAuth, veliController.anasayfa);

module.exports = router;
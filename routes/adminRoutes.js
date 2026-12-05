const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');

// Koruma middleware'leri
const isAuth = require('../middleware/isAuth');
const rolKontrol = require('../middleware/rolKontrol');

// Sıra önemli: önce isAuth (giriş yapmış mı?), sonra rolKontrol (rolü uygun mu?), en son controller
// Yönetim paneline sadece yönetici ve öğretmen girebilir
router.get('/', isAuth, rolKontrol('yonetici', 'ogretmen'), adminController.anasayfa);

module.exports = router;
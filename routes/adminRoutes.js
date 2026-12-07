const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');

// Koruma middleware'leri
const isAuth = require('../middleware/isAuth');
const rolKontrol = require('../middleware/rolKontrol');

// Sıra önemli: önce isAuth (giriş yapmış mı?), sonra rolKontrol (rolü uygun mu?), en son controller
// router.use: bu dosyadaki TÜM route'lara uygulanır
// Böylece her satıra tek tek isAuth, rolKontrol yazmamıza gerek kalmıyor
// Yönetim paneline sadece yönetici ve öğretmen girebilir
router.use(isAuth, rolKontrol('yonetici', 'ogretmen'));

// Panel ana sayfası (istatistik kartları): /admin
router.get('/', adminController.anasayfa);

// Haber ve duyuru listesi: /admin/icerikler
router.get('/icerikler', adminController.icerik_liste);

module.exports = router;
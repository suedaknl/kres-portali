const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');

// Koruma middleware'leri
const isAuth = require('../middleware/isAuth');
const rolKontrol = require('../middleware/rolKontrol');

// Form içeren sayfalara CSRF token'ı ekleyen middleware
const csrf = require('../middleware/csrf');

// Sıra önemli: önce isAuth (giriş yapmış mı?), sonra rolKontrol (rolü uygun mu?), en son controller
// router.use: bu dosyadaki TÜM route'lara uygulanır
// Böylece her satıra tek tek isAuth, rolKontrol yazmamıza gerek kalmıyor
// Yönetim paneline sadece yönetici ve öğretmen girebilir
router.use(isAuth, rolKontrol('yonetici', 'ogretmen'));

// Panel ana sayfası (istatistik kartları): /admin
router.get('/', adminController.anasayfa);

// Haber ve duyuru listesi: /admin/icerikler
router.get('/icerikler', adminController.icerik_liste);

// Yeni içerik ekleme: /admin/icerik/ekle
// POST'ta da csrf var: kayıt hatalı olursa formu tekrar gösteriyoruz ve formun yine token'a ihtiyacı oluyor
router.get('/icerik/ekle', csrf, adminController.get_icerikEkle);
router.post('/icerik/ekle', csrf, adminController.post_icerikEkle);

module.exports = router;
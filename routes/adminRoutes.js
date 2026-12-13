const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');

// Koruma middleware'leri
const isAuth = require('../middleware/isAuth');
const rolKontrol = require('../middleware/rolKontrol');

// Form içeren sayfalara CSRF token'ı ekleyen middleware
const csrf = require('../middleware/csrf');

// Fotoğraf yükleme middleware'i (multer)
const galeriYukle = require('../middleware/upload');

// Sıra önemli: önce isAuth (giriş yapmış mı?), sonra rolKontrol (rolü uygun mu?), en son controller
// router.use: bu dosyadaki TÜM route'lara uygulanır
// Böylece her satıra tek tek isAuth, rolKontrol yazmamıza gerek kalmıyor
// Yönetim paneline sadece yönetici ve öğretmen girebilir
router.use(isAuth, rolKontrol('yonetici', 'ogretmen'));

// Panel ana sayfası (istatistik kartları): /admin
router.get('/', adminController.anasayfa);

// Haber ve duyuru listesi: /admin/icerikler
// csrf: silme onay penceresindeki form bu sayfada olduğu için token gerekiyor
router.get('/icerikler', csrf, adminController.icerik_liste);

// Yeni içerik ekleme: /admin/icerik/ekle
// POST'ta da csrf var: kayıt hatalı olursa formu tekrar gösteriyoruz ve formun yine token'a ihtiyacı oluyor
router.get('/icerik/ekle', csrf, adminController.get_icerikEkle);
router.post('/icerik/ekle', csrf, adminController.post_icerikEkle);

// İçerik düzenleme: /admin/icerik/duzenle/6578abc...
// :id → düzenlenecek kaydın veritabanındaki id'si, controller'da req.params.id ile okunuyor
router.get('/icerik/duzenle/:id', csrf, adminController.get_icerikDuzenle);
router.post('/icerik/duzenle/:id', csrf, adminController.post_icerikDuzenle);

// İçerik silme: sadece POST (hocanın önerdiği güvenli yöntem)
// Silinecek kaydın id'si adreste değil, formun içinde gizli input olarak geliyor (req.body.id)
router.post('/icerik/sil', adminController.post_icerikSil);

// Galeri yönetimi: /admin/galeri (yükleme formu + albümler)
router.get('/galeri', csrf, adminController.galeri_liste);

// Fotoğraf yükleme: önce galeriYukle (multer dosyaları diske kaydeder), sonra controller (veritabanına yazar)
router.post('/galeri/yukle', galeriYukle, adminController.post_galeriYukle);

// Fotoğraf silme (POST)
router.post('/galeri/sil', adminController.post_fotografSil);

// Kullanıcı yönetimi: SADECE yönetici
// Yukarıdaki router.use zaten "yönetici ya da öğretmen" kontrolü yaptı
// Buradaki rolKontrol('yonetici') bunu daha da daraltıyor → öğretmen bu sayfalara giremez
// (Katmanlı kontrol: önce panele girebilir mi, sonra bu sayfaya girebilir mi)
router.get('/kullanicilar', rolKontrol('yonetici'), csrf, adminController.kullanici_liste);
router.get('/kullanici/ekle', rolKontrol('yonetici'), csrf, adminController.get_kullaniciEkle);
router.post('/kullanici/ekle', rolKontrol('yonetici'), csrf, adminController.post_kullaniciEkle);
router.post('/kullanici/sil', rolKontrol('yonetici'), adminController.post_kullaniciSil);

module.exports = router;
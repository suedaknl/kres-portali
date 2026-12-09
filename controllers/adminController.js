const mongoose = require('mongoose');
const Haber = require('../models/Haber');
const Kullanici = require('../models/Kullanici');

// ---------- Yardımcı fonksiyonlar ----------

// Bu kullanıcı bu içeriği düzenleyip silebilir mi?
// Roller tablosuna göre: yönetici her şeyi, öğretmen sadece duyuruları
const yetkiliMi = (kullanici, kayit) => kullanici.rol === 'yonetici' || kayit.tur === 'duyuru';

// Kayıt bulunamadığında gösterilecek sayfa (404)
const bulunamadi = (res) => res.status(404).render('hata', {
  baslik: 'İçerik Bulunamadı',
  aktif: '',
  ikon: 'fa-search',
  mesaj: 'Aradığınız içerik bulunamadı. Silinmiş ya da adres yanlış olabilir.'
});

// ---------- Panel ----------

// Panel ana sayfası: GET /admin
exports.anasayfa = async (req, res, next) => {
  try {
    // countDocuments: koşula uyan kayıt sayısını verir (kayıtların kendisini getirmez, daha hızlı)
    const haberSayisi = await Haber.countDocuments({ tur: 'haber' });
    const duyuruSayisi = await Haber.countDocuments({ tur: 'duyuru' });
    const kullaniciSayisi = await Kullanici.countDocuments();

    res.render('admin/index', {
      baslik: 'Panel',
      menu: 'panel', // yan menüde hangi linkin seçili görüneceği
      haberSayisi,
      duyuruSayisi,
      kullaniciSayisi
    });
  } catch (hata) {
    next(hata);
  }
};

// ---------- Listeleme ----------

// Haber ve duyuru listesi: GET /admin/icerikler
exports.icerik_liste = async (req, res, next) => {
  try {
    // Roller tablosuna göre: öğretmen sadece duyuruları yönetir, yönetici hepsini
    // Bu yüzden öğretmene haberleri hiç göstermiyoruz
    const filtre = req.session.kullanici.rol === 'ogretmen' ? { tur: 'duyuru' } : {};

    // En yeniden eskiye sırala
    const icerikler = await Haber.find(filtre).sort({ createdAt: -1 });

    // Ekleme/düzenleme/silme sonrası gelen başarı mesajını al ve sil (bir kez gösterilsin)
    // Girişteki hata mesajıyla aynı yöntem: redirect veri taşıyamadığı için session'la taşıyoruz
    const mesaj = req.session.mesaj;
    delete req.session.mesaj;

    res.render('admin/icerik-liste', {
      baslik: 'Haber ve Duyurular',
      menu: 'icerikler',
      icerikler,
      mesaj
    });
  } catch (hata) {
    next(hata);
  }
};

// ---------- Ekleme ----------

// Yeni içerik formunu göster: GET /admin/icerik/ekle
exports.get_icerikEkle = (req, res) => {
  res.render('admin/icerik-form', {
    baslik: 'Yeni İçerik',
    menu: 'ekle',
    kayit: {},                     // boş form (düzenlemede kayıtlı içerikle dolu gelecek)
    action: '/admin/icerik/ekle',  // form nereye gönderilecek
    mesaj: null
  });
};

// Yeni içeriği kaydet: POST /admin/icerik/ekle
exports.post_icerikEkle = async (req, res, next) => {
  // Formdaki input'ların name değerleri req.body'de aynı adla geliyor
  const { baslik, ozet, icerik, tur } = req.body;

  // Sunucu tarafı yetki kontrolü:
  // Öğretmenin formunda tür seçeneği yok, ama biri tarayıcıda formu kurcalayıp tur=haber gönderebilir
  // Bu yüzden öğretmen ne gönderirse göndersin içerik duyuru olarak kaydedilir
  const guvenliTur = req.session.kullanici.rol === 'ogretmen' ? 'duyuru' : tur;

  try {
    // create: modeldeki kuralları (required, enum) kontrol eder ve slug hook'unu çalıştırır
    await Haber.create({ baslik, ozet, icerik, tur: guvenliTur });

    req.session.mesaj = { metin: 'İçerik başarıyla eklendi.', sinif: 'success' };
    res.redirect('/admin/icerikler');
  } catch (hata) {
    // Kullanıcının düzeltebileceği hatalar: formu yazdıklarıyla birlikte tekrar göster
    // ValidationError: modeldeki bir kural sağlanmadı (örneğin başlık boş)
    // 11000: unique kuralı çiğnendi (aynı başlık → aynı slug zaten var)
    if (hata.name === 'ValidationError' || hata.code === 11000) {
      const metin = hata.code === 11000
        ? 'Bu başlıkla bir içerik zaten var. Lütfen farklı bir başlık yazın.'
        : Object.values(hata.errors).map((e) => e.message).join(' '); // modeldeki Türkçe mesajlar

      return res.render('admin/icerik-form', {
        baslik: 'Yeni İçerik',
        menu: 'ekle',
        kayit: req.body,  // yazılanlar kaybolmasın, form dolu gelsin
        action: '/admin/icerik/ekle',
        mesaj: { metin, sinif: 'danger' }
      });
    }

    // Beklenmeyen hata: index.js'teki hata yakalayıcıya gönder
    next(hata);
  }
};

// ---------- Düzenleme ----------

// Düzenleme formunu göster: GET /admin/icerik/duzenle/:id
exports.get_icerikDuzenle = async (req, res, next) => {
  try {
    const { id } = req.params; // adresteki :id kısmı

    // id geçerli bir MongoDB id'si değilse (örneğin /duzenle/abc) aramaya gerek yok
    if (!mongoose.Types.ObjectId.isValid(id)) return bulunamadi(res);

    // findById: id'ye göre tek kayıt bulur
    const kayit = await Haber.findById(id);
    if (!kayit) return bulunamadi(res);

    // Öğretmen bir haberin düzenleme adresini elle yazarsa engelle
    if (!yetkiliMi(req.session.kullanici, kayit)) {
      return res.status(403).render('yetkisiz', { baslik: 'Yetkiniz Yok', aktif: '' });
    }

    // Ekleme formunun AYNISI, sadece dolu ve farklı adrese gönderiliyor
    res.render('admin/icerik-form', {
      baslik: 'İçeriği Düzenle',
      menu: 'icerikler',
      kayit,                                   // form bu kayıtla dolu açılır
      action: `/admin/icerik/duzenle/${kayit._id}`,
      mesaj: null
    });
  } catch (hata) {
    next(hata);
  }
};

// Değişiklikleri kaydet: POST /admin/icerik/duzenle/:id
exports.post_icerikDuzenle = async (req, res, next) => {
  const { id } = req.params;
  const { baslik, ozet, icerik, tur } = req.body;

  try {
    if (!mongoose.Types.ObjectId.isValid(id)) return bulunamadi(res);

    const kayit = await Haber.findById(id);
    if (!kayit) return bulunamadi(res);

    // GET'te kontrol ettik ama POST'ta da kontrol ediyoruz:
    // biri formu hiç açmadan doğrudan bu adrese POST isteği gönderebilir
    if (!yetkiliMi(req.session.kullanici, kayit)) {
      return res.status(403).render('yetkisiz', { baslik: 'Yetkiniz Yok', aktif: '' });
    }

    // Kaydın alanlarını formdan gelenlerle değiştir
    kayit.baslik = baslik;
    kayit.ozet = ozet;
    kayit.icerik = icerik;
    // Türü sadece yönetici değiştirebilir (öğretmenin duyurusu duyuru olarak kalır)
    if (req.session.kullanici.rol === 'yonetici') kayit.tur = tur;

    // save: kuralları kontrol eder ve pre('validate') hook'unu çalıştırır
    // → başlık değiştiyse slug da otomatik güncellenir
    // (findByIdAndUpdate kullansaydık hook çalışmaz, slug eski kalırdı)
    await kayit.save();

    req.session.mesaj = { metin: 'İçerik güncellendi.', sinif: 'success' };
    res.redirect('/admin/icerikler');
  } catch (hata) {
    // Eklemedeki gibi: düzeltilebilir hatalarda formu yazılanlarla tekrar göster
    if (hata.name === 'ValidationError' || hata.code === 11000) {
      const metin = hata.code === 11000
        ? 'Bu başlıkla bir içerik zaten var. Lütfen farklı bir başlık yazın.'
        : Object.values(hata.errors).map((e) => e.message).join(' ');

      return res.render('admin/icerik-form', {
        baslik: 'İçeriği Düzenle',
        menu: 'icerikler',
        kayit: req.body,
        action: `/admin/icerik/duzenle/${id}`,
        mesaj: { metin, sinif: 'danger' }
      });
    }

    next(hata);
  }
};

// ---------- Silme ----------

// İçeriği sil: POST /admin/icerik/sil
exports.post_icerikSil = async (req, res, next) => {
  try {
    // id, onay penceresindeki formun gizli input'undan geliyor
    const { id } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) return bulunamadi(res);

    const kayit = await Haber.findById(id);
    if (!kayit) return bulunamadi(res);

    // Öğretmen haber silemez
    if (!yetkiliMi(req.session.kullanici, kayit)) {
      return res.status(403).render('yetkisiz', { baslik: 'Yetkiniz Yok', aktif: '' });
    }

    await kayit.deleteOne();

    req.session.mesaj = { metin: `"${kayit.baslik}" silindi.`, sinif: 'success' };
    res.redirect('/admin/icerikler');
  } catch (hata) {
    next(hata);
  }
};
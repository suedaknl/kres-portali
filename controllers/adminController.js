const mongoose = require('mongoose');
const path = require('path');
const fs = require('fs');
const Haber = require('../models/Haber');
const Kullanici = require('../models/Kullanici');
const Fotograf = require('../models/Fotograf');

// Galeri fotoğraflarının diskteki klasörü (middleware/upload.js ile aynı)
const galeriKlasoru = path.join(__dirname, '..', 'uploads', 'galeri');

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

// Diskteki fotoğraf dosyasını sil (dosya zaten yoksa hata vermesin)
const dosyaSil = (dosyaAdi) => fs.promises.unlink(path.join(galeriKlasoru, dosyaAdi)).catch(() => {});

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

// ---------- Galeri ----------

// Galeri yönetimi: GET /admin/galeri
exports.galeri_liste = async (req, res, next) => {
  try {
    // Tüm fotoğraflar, en yeniden eskiye
    const fotograflar = await Fotograf.find().sort({ createdAt: -1 });

    // Fotoğrafları albüm adına göre grupla:
    // { "Yılbaşı Şenliği": [foto1, foto2], "Bahar Pikniği": [foto3] }
    const albumler = {};
    fotograflar.forEach((foto) => {
      if (!albumler[foto.album]) albumler[foto.album] = []; // bu albüm ilk kez görülüyorsa boş liste aç
      albumler[foto.album].push(foto);
    });

    // Yükleme sonrası gelen mesajı al ve sil (bir kez gösterilsin)
    const mesaj = req.session.mesaj;
    delete req.session.mesaj;

    res.render('admin/galeri', {
      baslik: 'Galeri',
      menu: 'galeri',
      albumler,
      mesaj
    });
  } catch (hata) {
    next(hata);
  }
};

// Fotoğraf yükle: POST /admin/galeri/yukle
// Buraya gelindiğinde multer (middleware/upload.js) dosyaları diske kaydetmiş oluyor
// req.files: kaydedilen dosyaların listesi, req.body: formdaki metin alanları (albüm adı)
exports.post_galeriYukle = async (req, res, next) => {
  const album = (req.body.album || '').trim();
  const dosyalar = req.files || [];

  try {
    if (dosyalar.length === 0) {
      req.session.mesaj = { metin: 'Lütfen en az bir fotoğraf seçin.', sinif: 'danger' };
      return res.redirect('/admin/galeri');
    }

    // Her dosya için veritabanına bir kayıt oluştur
    // insertMany: birden fazla kaydı tek seferde ekler
    await Fotograf.insertMany(dosyalar.map((dosya) => ({
      album,
      dosyaAdi: dosya.filename,                   // multer'ın verdiği yeni ad
      yukleyenAd: req.session.kullanici.adSoyad
    })));

    req.session.mesaj = { metin: `${dosyalar.length} fotoğraf "${album}" albümüne yüklendi.`, sinif: 'success' };
    res.redirect('/admin/galeri');
  } catch (hata) {
    // Veritabanına yazılamadıysa diske kaydedilen dosyalar boşta kalmasın, sil
    await Promise.all(dosyalar.map((dosya) => dosyaSil(dosya.filename)));

    if (hata.name === 'ValidationError') {
      req.session.mesaj = { metin: 'Albüm adı zorunludur.', sinif: 'danger' };
      return res.redirect('/admin/galeri');
    }
    next(hata);
  }
};

// Fotoğraf sil: POST /admin/galeri/sil
exports.post_fotografSil = async (req, res, next) => {
  try {
    const { id } = req.body;
    if (!mongoose.Types.ObjectId.isValid(id)) return bulunamadi(res);

    const foto = await Fotograf.findById(id);
    if (!foto) return bulunamadi(res);

    // Önce veritabanından, sonra diskten sil
    await foto.deleteOne();
    await dosyaSil(foto.dosyaAdi);

    req.session.mesaj = { metin: 'Fotoğraf silindi.', sinif: 'success' };
    res.redirect('/admin/galeri');
  } catch (hata) {
    next(hata);
  }
};

// ---------- Kullanıcı yönetimi (sadece yönetici) ----------

// Kullanıcı listesi: GET /admin/kullanicilar
exports.kullanici_liste = async (req, res, next) => {
  try {
    // select('-sifre'): şifre alanını HİÇ getirme
    // Şifreler hash'li olsa bile sayfaya hiç gelmemeleri en güvenlisi (gerekmeyen veriyi taşımıyoruz)
    // sort: önce role, sonra ada göre alfabetik
    const kullanicilar = await Kullanici.find().select('-sifre').sort({ rol: 1, adSoyad: 1 });

    // Ekleme/silme sonrası mesajı al ve sil (bir kez gösterilsin)
    const mesaj = req.session.mesaj;
    delete req.session.mesaj;

    res.render('admin/kullanici-liste', {
      baslik: 'Kullanıcılar',
      menu: 'kullanicilar',
      kullanicilar,
      mesaj
    });
  } catch (hata) {
    next(hata);
  }
};

// Yeni kullanıcı formu: GET /admin/kullanici/ekle
exports.get_kullaniciEkle = (req, res) => {
  res.render('admin/kullanici-form', {
    baslik: 'Yeni Kullanıcı',
    menu: 'kullanicilar',
    kayit: {},
    mesaj: null
  });
};

// Yeni kullanıcıyı kaydet: POST /admin/kullanici/ekle
exports.post_kullaniciEkle = async (req, res, next) => {
  const { adSoyad, email, sifre, sifreTekrar, rol } = req.body;

  // Hata olursa formu tekrar gösteren yardımcı fonksiyon
  // Şifreleri forma geri GÖNDERMİYORUZ (sayfa kaynağında görünmesin), kullanıcı tekrar yazar
  const formuTekrarGoster = (metin) => res.render('admin/kullanici-form', {
    baslik: 'Yeni Kullanıcı',
    menu: 'kullanicilar',
    kayit: { adSoyad, email, rol },
    mesaj: { metin, sinif: 'danger' }
  });

  // Sunucu tarafı kontroller (tarayıcıdaki kontroller atlatılabileceği için)
  if (!sifre || sifre.length < 6) {
    return formuTekrarGoster('Şifre en az 6 karakter olmalıdır.');
  }
  if (sifre !== sifreTekrar) {
    return formuTekrarGoster('Şifreler birbiriyle uyuşmuyor.');
  }

  try {
    // create → Kullanici modelindeki pre('save') hook'u şifreyi bcrypt ile hash'leyip öyle kaydeder
    // rol: modeldeki enum kuralı sadece 'yonetici', 'ogretmen', 'veli' değerlerine izin verir
    await Kullanici.create({ adSoyad, email, sifre, rol });

    req.session.mesaj = { metin: `${adSoyad} kullanıcısı eklendi.`, sinif: 'success' };
    res.redirect('/admin/kullanicilar');
  } catch (hata) {
    // 11000: email alanı unique, aynı e-postayla ikinci kullanıcı olamaz
    if (hata.code === 11000) {
      return formuTekrarGoster('Bu e-posta adresiyle kayıtlı bir kullanıcı zaten var.');
    }
    // Modeldeki kurallardan biri sağlanmadı (boş ad, geçersiz rol gibi)
    if (hata.name === 'ValidationError') {
      return formuTekrarGoster(Object.values(hata.errors).map((e) => e.message).join(' '));
    }
    next(hata);
  }
};

// Kullanıcı sil: POST /admin/kullanici/sil
exports.post_kullaniciSil = async (req, res, next) => {
  try {
    const { id } = req.body;
    if (!mongoose.Types.ObjectId.isValid(id)) return bulunamadi(res);

    // Yönetici kendi hesabını silemez
    // (Silebilseydi sistem yöneticisiz kalabilir, kimse panele giremezdi)
    if (id === req.session.kullanici.id) {
      req.session.mesaj = { metin: 'Kendi hesabınızı silemezsiniz.', sinif: 'danger' };
      return res.redirect('/admin/kullanicilar');
    }

    const silinen = await Kullanici.findByIdAndDelete(id);
    if (!silinen) return bulunamadi(res);

    req.session.mesaj = { metin: `${silinen.adSoyad} kullanıcısı silindi.`, sinif: 'success' };
    res.redirect('/admin/kullanicilar');
  } catch (hata) {
    next(hata);
  }
};
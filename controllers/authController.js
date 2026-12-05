const bcrypt = require('bcryptjs');
const Kullanici = require('../models/Kullanici');

// Role göre giriş sonrası gidilecek sayfa
const panelAdresi = (rol) => (rol === 'veli' ? '/veli' : '/admin');

// Giriş formunu göster: GET /auth/giris
exports.get_giris = (req, res) => {
  // Zaten giriş yapmışsa formu gösterme, paneline gönder
  if (req.session.kullanici) {
    return res.redirect(panelAdresi(req.session.kullanici.rol));
  }

  // Önceki denemeden kalan hata mesajını al ve sil (bir kez gösterilsin)
  const mesaj = req.session.mesaj;
  delete req.session.mesaj;

  res.render('auth/giris', {
    baslik: 'Giriş Yap',
    aktif: 'giris',
    mesaj,
    url: req.query.url || '' // giriş sonrası dönülecek sayfa (isAuth buraya ?url= ile gönderiyor)
  });
};

// Giriş kontrolü: POST /auth/giris
exports.post_giris = async (req, res, next) => {
  try {
    const { email, sifre, url } = req.body;

    // 1. Bu e-postayla kayıtlı kullanıcı var mı?
    const kullanici = await Kullanici.findOne({ email: (email || '').toLowerCase().trim() });

    // 2. Kullanıcı yoksa ya da şifre yanlışsa → aynı mesajı ver
    //    (Ayrı mesaj verseydik, saldırgan hangi e-postaların kayıtlı olduğunu öğrenebilirdi)
    if (!kullanici || !(await bcrypt.compare(sifre, kullanici.sifre))) {
      req.session.mesaj = { metin: 'E-posta veya şifre hatalı.', sinif: 'danger' };
      // Dönülecek sayfa bilgisi kaybolmasın diye url'yi tekrar ekliyoruz
      return res.redirect('/auth/giris' + (url ? '?url=' + encodeURIComponent(url) : ''));
    }

    // 3. Giriş başarılı → kullanıcı bilgisini session'a yaz (şifreyi YAZMIYORUZ)
    req.session.kullanici = {
      id: kullanici._id.toString(),
      adSoyad: kullanici.adSoyad,
      rol: kullanici.rol
    };

    // 4. Geldiği sayfa varsa oraya, yoksa rolüne göre paneline gönder
    //    url "/" ile başlamalı ki başka bir siteye yönlendirme yapılamasın
    const guvenliUrl = url && url.startsWith('/') && !url.startsWith('//') ? url : null;
    res.redirect(guvenliUrl || panelAdresi(kullanici.rol));
  } catch (hata) {
    next(hata);
  }
};

// Çıkış: GET /auth/cikis
exports.cikis = (req, res, next) => {
  // Session'ı sunucudan tamamen sil
  req.session.destroy((hata) => {
    if (hata) return next(hata);
    res.redirect('/');
  });
};
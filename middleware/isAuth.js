// Giriş yapmış mı kontrolü
// Route'larda controller'dan ÖNCE yazılır: router.get('/', isAuth, controller.fonksiyon)
module.exports = (req, res, next) => {
  if (!req.session.kullanici) {
    // Giriş yapmamışsa giriş sayfasına gönder
    // Girmeye çalıştığı adresi (?url=) de ekle ki giriş yapınca oraya geri dönsün
    return res.redirect('/auth/giris?url=' + encodeURIComponent(req.originalUrl));
  }

  next(); // giriş yapmışsa sıradaki middleware'e / controller'a geç
};
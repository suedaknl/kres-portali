// Rol kontrolü: kullanıcının rolü izin verilen rollerden biri mi?
// Kullanımı: rolKontrol('yonetici')  ya da  rolKontrol('yonetici', 'ogretmen')
// Mutlaka isAuth'tan SONRA kullanılmalı, çünkü giriş yapmış kullanıcının rolüne bakıyor

// ...izinliRoller: kaç tane rol yazılırsa hepsini bir dizide toplar → ['yonetici', 'ogretmen']
module.exports = (...izinliRoller) => {
  // Bu fonksiyon bir middleware DÖNDÜRÜYOR. Böylece her route için farklı roller verebiliyoruz
  return (req, res, next) => {
    if (!izinliRoller.includes(req.session.kullanici.rol)) {
      // 403 = Forbidden: "kim olduğunu biliyorum ama bu sayfaya yetkin yok"
      return res.status(403).render('yetkisiz', { baslik: 'Yetkiniz Yok', aktif: '' });
    }

    next(); // rolü uygunsa devam et
  };
};
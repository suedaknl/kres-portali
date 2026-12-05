// res.locals'a koyulan değerlere tüm EJS sayfalarından erişilebilir
// Böylece her controller'da kullanıcı bilgisini ayrıca göndermemize gerek kalmaz
module.exports = (req, res, next) => {
  res.locals.kullanici = req.session.kullanici || null;
  next(); // sıradaki middleware'e / route'a geç
};
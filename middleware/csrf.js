// csurf, her isteğe req.csrfToken() fonksiyonunu ekliyor; bu fonksiyon yeni bir token üretir
// Bu middleware token'ı res.locals'a koyar → EJS'de <%= csrfToken %> ile forma yazılabilir
// Böylece her controller'dan ayrıca göndermemize gerek kalmaz
// Sadece form gösteren route'larda kullanılır
module.exports = (req, res, next) => {
  res.locals.csrfToken = req.csrfToken();
  next();
};
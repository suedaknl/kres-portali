// req: gelen istek (request), res: göndereceğimiz cevap (response)
exports.anasayfa = (req, res) => {
  // baslik: sekme başlığı, aktif: menüde hangi linkin seçili görüneceği
  res.render('anasayfa', { baslik: 'Ana Sayfa', aktif: 'anasayfa' });
};
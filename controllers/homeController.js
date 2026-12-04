// req: gelen istek (request), res: göndereceğimiz cevap (response)
exports.anasayfa = (req, res) => {
  // views klasöründeki anasayfa.ejs dosyasını göster ve ona "baslik" verisini gönder
  res.render('anasayfa', { baslik: 'Minik Adımlar Kreşi' });
};
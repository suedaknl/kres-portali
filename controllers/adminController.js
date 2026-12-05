exports.anasayfa = (req, res) => {
  res.render('panel-gecici', { baslik: 'Yönetim Paneli', aktif: '' });
};
const mongoose = require('mongoose');

// async: bu fonksiyonun içinde beklememiz gereken işler var (veritabanına bağlanmak zaman alır)
const baglan = async () => {
  try {
    // await: bağlantı kurulana kadar bekle, sonra alt satıra geç
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB bağlantısı başarılı ✅');
  } catch (hata) {
    // Bağlantı başarısız olursa hatayı yazdır ve uygulamayı durdur
    console.error('MongoDB bağlantı hatası:', hata.message);
    process.exit(1);
  }
};

module.exports = baglan;
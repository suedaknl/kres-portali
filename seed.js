require('dotenv').config();
const mongoose = require('mongoose');
const Haber = require('./models/Haber');

const ornekHaberler = [
  {
    baslik: 'Yeni Dönem Kayıtlarımız Başladı',
    ozet: '2027 dönemi için ön kayıtlarımız açıldı.',
    icerik: 'Sınırlı kontenjanımız için ön kayıtlarımız başlamıştır. Detaylı bilgi için bizimle iletişime geçebilirsiniz.',
    tur: 'haber'
  },
  {
    baslik: 'Yılbaşı Şenliğimize Davetlisiniz',
    ozet: 'Çocuklarımızın hazırladığı gösteri 30 Aralık\'ta.',
    icerik: 'Minik öğrencilerimizin haftalardır hazırlandığı yılbaşı gösterisine tüm ailelerimizi bekliyoruz.',
    tur: 'haber'
  },
  {
    baslik: 'Bu Haftanın Yemek Menüsü',
    ozet: 'Haftalık menümüz yayında.',
    icerik: 'Pazartesi: mercimek çorbası, Salı: sebzeli makarna, Çarşamba: fırın tavuk...',
    tur: 'duyuru'
  }
];

const calistir = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    await Haber.deleteMany({}); // önceki örnek verileri temizle

    for (const haber of ornekHaberler) {
      await Haber.create(haber); // create, slug hook'unu da çalıştırır
    }

    console.log(`${ornekHaberler.length} haber eklendi ✅`);
  } catch (hata) {
    console.error('Hata:', hata.message);
  } finally {
    await mongoose.disconnect(); // iş bitince bağlantıyı kapat
  }
};

calistir();
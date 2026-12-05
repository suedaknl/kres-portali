require('dotenv').config();
const mongoose = require('mongoose');
const Haber = require('./models/Haber');
const Kullanici = require('./models/Kullanici');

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

// Test kullanıcıları. Şifreler burada düz yazılı ama
// Kullanici modelindeki pre('save') hook'u bunları kaydetmeden önce hash'liyor
const ornekKullanicilar = [
  { adSoyad: 'Kreş Yöneticisi', email: 'yonetici@minikadimlar.com', sifre: 'Yonetici123', rol: 'yonetici' },
  { adSoyad: 'Ayşe Öğretmen',   email: 'ogretmen@minikadimlar.com', sifre: 'Ogretmen123', rol: 'ogretmen' },
  { adSoyad: 'Mehmet Veli',     email: 'veli@minikadimlar.com',     sifre: 'Veli123',     rol: 'veli' }
];

const calistir = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);

    // Önceki örnek verileri temizle
    await Haber.deleteMany({});
    await Kullanici.deleteMany({});

    // create, modeldeki hook'ları çalıştırır (slug üretme, şifre hash'leme)
    for (const haber of ornekHaberler) {
      await Haber.create(haber);
    }
    for (const kullanici of ornekKullanicilar) {
      await Kullanici.create(kullanici);
    }

    console.log(`${ornekHaberler.length} haber ve ${ornekKullanicilar.length} kullanıcı eklendi ✅`);
  } catch (hata) {
    console.error('Hata:', hata.message);
  } finally {
    await mongoose.disconnect();
  }
};

calistir();
const mongoose = require('mongoose');

// Galeri fotoğrafı: dosyanın kendisi diskte (uploads/galeri), veritabanında sadece bilgisi duruyor
// Dosyayı veritabanına koymuyoruz çünkü büyük dosyalar veritabanını yavaşlatır ve şişirir
const fotografSchema = new mongoose.Schema(
  {
    album: {
      type: String,
      required: [true, 'Albüm adı zorunludur'],
      trim: true
      // Örnek: "Yılbaşı Şenliği", "Bahar Pikniği". Veli sayfasında fotoğraflar albümlere göre gruplanacak
    },
    dosyaAdi: {
      type: String,
      required: true
      // Diskteki dosyanın adı, örnek: "1765443210-a3f9c1.jpg"
    },
    yukleyenAd: {
      type: String
      // Fotoğrafı yükleyen öğretmenin/yöneticinin adı
    }
  },
  {
    timestamps: true,
    collection: 'fotograflar'
  }
);

module.exports = mongoose.model('Fotograf', fotografSchema);
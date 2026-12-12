const mongoose = require('mongoose');

// Günlük ziyaret sayısı: her gün için tek bir kayıt
// Örnek: { tarih: "2026-12-12", sayi: 37 }
// Toplam ziyaret = tüm günlerin toplamı
const ziyaretSchema = new mongoose.Schema(
  {
    tarih: {
      type: String,
      required: true,
      unique: true  // aynı gün için iki kayıt olmasın
    },
    sayi: {
      type: Number,
      default: 0
    }
  },
  {
    collection: 'ziyaretler'
  }
);

module.exports = mongoose.model('Ziyaret', ziyaretSchema);
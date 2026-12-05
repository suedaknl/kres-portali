const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const kullaniciSchema = new mongoose.Schema(
  {
    adSoyad: {
      type: String,
      required: [true, 'Ad soyad zorunludur'],
      trim: true
    },
    email: {
      type: String,
      required: [true, 'E-posta zorunludur'],
      unique: true,     // aynı e-postayla iki kullanıcı olamaz
      lowercase: true,  // "Ayse@Mail.com" → "ayse@mail.com"
      trim: true
    },
    sifre: {
      type: String,
      required: [true, 'Şifre zorunludur']
    },
    rol: {
      type: String,
      enum: ['yonetici', 'ogretmen', 'veli'], // sadece bu üç rolden biri
      default: 'veli'
    }
  },
  {
    timestamps: true,
    collection: 'kullanicilar'
  }
);

// Kaydetmeden önce şifreyi hash'le
// Böylece şifre veritabanına asla düz metin olarak yazılmaz
kullaniciSchema.pre('save', async function () {
  // Şifre değişmediyse (örneğin sadece ad güncellendiyse) tekrar hash'leme
  if (!this.isModified('sifre')) return;

  // 10: hash'in kaç tur işlemden geçeceği (salt rounds). Yükseldikçe güvenlik artar ama yavaşlar
  this.sifre = await bcrypt.hash(this.sifre, 10);
});

module.exports = mongoose.model('Kullanici', kullaniciSchema);
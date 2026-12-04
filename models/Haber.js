const mongoose = require('mongoose');
const slugify = require('slugify');

// Şema: bir haberin hangi alanlardan oluştuğunu ve kurallarını tanımlar
const haberSchema = new mongoose.Schema(
  {
    baslik: {
      type: String,
      required: [true, 'Başlık zorunludur'], // boş bırakılamaz
      trim: true                              // baştaki ve sondaki boşlukları siler
    },
    slug: {
      type: String,
      unique: true  // iki haberin adresi aynı olamaz
    },
    ozet: {
      type: String,
      trim: true
    },
    icerik: {
      type: String,
      required: [true, 'İçerik zorunludur']
    },
    tur: {
      type: String,
      enum: ['haber', 'duyuru'], // sadece bu iki değerden biri olabilir
      default: 'haber'
      // haber: herkese açık (sitede görünür)
      // duyuru: sadece giriş yapan velilere özel
    }
  },
  {
    timestamps: true,       // createdAt ve updatedAt tarihlerini otomatik ekler
    collection: 'haberler'  // veritabanındaki koleksiyonun adı
  }
);

// Kaydetmeden önce otomatik çalışan fonksiyon (middleware / hook)
// Başlıktan slug üretir: "Yeni Dönem Kayıtları" → "yeni-donem-kayitlari"
haberSchema.pre('validate', function () {
  if (this.isModified('baslik')) {
    this.slug = slugify(this.baslik, { lower: true, strict: true });
  }
});

// Şemadan model oluşturup dışarı aktarıyoruz
module.exports = mongoose.model('Haber', haberSchema);
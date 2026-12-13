// Online kullanıcı sayısı (Socket.io)
// Her açık sekme sunucuyla sürekli açık kalan bir bağlantı (WebSocket) kurar
// Bağlantı kurulunca sayı artar, sekme kapanınca bağlantı kopar ve sayı azalır
// Sayı veritabanında değil, sunucunun hafızasında tutuluyor (anlık bir bilgi, kalıcı olması gerekmiyor)

// İLK HÂLİ: bağlantıları sayıyorduk → aynı kişinin 3 sekmesi = 3 kişi
// Ayrıca sayfa geçişlerinde eski bağlantının koptuğu birkaç saniye geç fark edildiği için
// tek sekmede gezinirken bile sayı geçici olarak 3, 6 gibi değerlere çıkıyordu
//
// YENİ HÂLİ: TARAYICILARI sayıyoruz
// Her tarayıcının bir session cookie'si var (connect.sid). Aynı cookie'den gelen bağlantılar = aynı kişi
// Map yapısı: { "tarayıcının cookie değeri" → o tarayıcıdan kaç bağlantı açık }
// Online sayısı = Map'teki tarayıcı sayısı (baglantilar.size)
const baglantilar = new Map();

// Bağlantının hangi tarayıcıdan geldiğini bul
const tarayiciAnahtari = (socket) => {
  // handshake: bağlantı kurulurken tarayıcının gönderdiği bilgiler (cookie'ler dahil)
  const cerezler = socket.handshake.headers.cookie || '';

  // Cookie'lerin arasından connect.sid değerini çek
  const eslesme = cerezler.match(/connect\.sid=([^;]+)/);

  // Cookie yoksa (çok nadir) bağlantının kendi id'sini kullan
  return eslesme ? eslesme[1] : socket.id;
};

module.exports = (io) => {
  // 'connection': yeni bir tarayıcı sekmesi bağlandığında çalışır
  io.on('connection', (socket) => {
    const anahtar = tarayiciAnahtari(socket);

    // Bu tarayıcının açık bağlantı sayısını 1 artır (ilk bağlantıysa 0'dan başla)
    baglantilar.set(anahtar, (baglantilar.get(anahtar) || 0) + 1);

    // io.emit: bağlı OLAN HERKESE yeni sayıyı gönder (sayfalar yenilenmeden güncellenir)
    io.emit('onlineSayisi', baglantilar.size);

    // 'disconnect': sekme kapanınca ya da başka sayfaya geçilince bağlantı kopar
    socket.on('disconnect', () => {
      const kalan = baglantilar.get(anahtar) - 1;

      if (kalan <= 0) {
        // Bu tarayıcının hiç açık sekmesi kalmadı → online listesinden çıkar
        baglantilar.delete(anahtar);
      } else {
        // Hâlâ açık sekmesi var → sadece bağlantı sayısını azalt, kişi online kalmaya devam ediyor
        baglantilar.set(anahtar, kalan);
      }

      io.emit('onlineSayisi', baglantilar.size);
    });
  });
};
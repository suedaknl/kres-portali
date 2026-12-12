// Online kullanıcı sayısı (Socket.io)
// Her açık sekme sunucuyla sürekli açık kalan bir bağlantı (WebSocket) kurar
// Bağlantı kurulunca sayı artar, sekme kapanınca bağlantı kopar ve sayı azalır
// Sayı veritabanında değil, sunucunun hafızasında tutuluyor (anlık bir bilgi, kalıcı olması gerekmiyor)

let onlineSayisi = 0;

module.exports = (io) => {
  // 'connection': yeni bir tarayıcı sekmesi bağlandığında çalışır
  io.on('connection', (socket) => {
    onlineSayisi++;

    // io.emit: bağlı OLAN HERKESE yeni sayıyı gönder (sayfalar yenilenmeden güncellenir)
    io.emit('onlineSayisi', onlineSayisi);

    // 'disconnect': sekme kapanınca ya da başka sayfaya geçilince bağlantı kopar
    socket.on('disconnect', () => {
      onlineSayisi--;
      io.emit('onlineSayisi', onlineSayisi);
    });
  });
};
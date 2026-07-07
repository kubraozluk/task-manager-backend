// JWT oluşturma ve doğrulama işlemleri için jsonwebtoken paketini dahil eder.
const jwt = require("jsonwebtoken");

/*
  Bu middleware, korumalı endpoint'lere gelen isteklerde
  Authorization header'ındaki JWT'yi kontrol eder.

  Beklenen header formatı:

  Authorization: Bearer TOKEN
*/
const authMiddleware = (req, res, next) => {
  /*
    Authorization header'ını alır.

    Express header isimlerini küçük harfle erişilebilir hâle getirir.
    Bu nedenle req.headers.authorization kullanılabilir.
  */
  const authHeader = req.headers.authorization;

  /*
    Authorization header hiç gönderilmemişse
    kullanıcının kimliğini doğrulayamayız.
  */
  if (!authHeader) {
    return res.status(401).json({
      message: "Token bulunamadı, yetkisiz erişim",
    });
  }

  /*
    Header'ı boşluk karakterinden iki parçaya ayırır.

    Örnek:

    "Bearer eyJhbGciOi..."

    scheme = "Bearer"
    token  = "eyJhbGciOi..."
  */
  const [scheme, token] = authHeader.split(" ");

  /*
    Header'ın başlangıcı Bearer değilse veya token bölümü yoksa
    gönderilen header formatı geçersizdir.
  */
  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({
      message: "Token formatı geçersiz",
    });
  }

  try {
    /*
      Token'ı JWT_SECRET ile doğrular.

      jwt.verify şu kontrolleri yapar:
      - Token'ın imzası doğru mu?
      - Token değiştirilmiş mi?
      - Token'ın süresi dolmuş mu?
      - Token geçerli bir JWT formatında mı?

      Token geçersizse bu fonksiyon hata fırlatır
      ve catch bloğu çalışır.
    */
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    /*
      Login sırasında JWT payload'ına şu bilgiyi koymuştuk:

      { id: user._id }

      Token doğrulandıktan sonra decoded.id ile
      kullanıcı ID'sine erişebiliriz.

      Kullanıcının doğrulanmış ID'sini req.user içine ekliyoruz.
      Bundan sonraki controller veya route fonksiyonu
      req.user.id üzerinden kullanıcıya ulaşabilir.
    */
    req.user = {
      id: decoded.id,
    };

    /*
      Güvenlik kontrolü başarıyla tamamlandı.

      next() çağrısı isteği sıradaki middleware'e
      veya route controller'ına gönderir.
    */
    return next();
  } catch (error) {
    /*
      Token bozuksa, değiştirilmişse veya süresi dolmuşsa
      korumalı endpoint'e erişime izin verilmez.
    */
    return res.status(401).json({
      message: "Geçersiz veya süresi dolmuş token",
    });
  }
};

// Middleware'i route dosyalarında kullanabilmek için dışa aktarır.
module.exports = authMiddleware;

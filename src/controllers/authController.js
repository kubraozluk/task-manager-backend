// Register ve login işlemlerini yönetir.

const User = require("../models/User");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");

// Kayıt olma işlemi
exports.register = async (req, res) => {
  try {
    // Frontend'den gönderilen verileri request body'den alır.
    const { username, email, password } = req.body;

    // Zorunlu alanlardan biri eksikse işlemi devam ettirmez.
    if (!username || !email || !password) {
      return res.status(400).json({
        message: "Username, email ve şifre zorunludur",
      });
    }

    // Çok kısa şifrelerin kullanılmasını engeller.
    if (password.length < 6) {
      return res.status(400).json({
        message: "Şifre en az 6 karakter olmalıdır",
      });
    }

    /*
      Kullanıcının yanlışlıkla boşluklu veya büyük harfli
      email göndermesine karşı veriyi standart hâle getirir.

      Örnek:
      "  TEST@EXAMPLE.COM " → "test@example.com"
    */
    const normalizedEmail = email.trim().toLowerCase();
    const normalizedUsername = username.trim();

    // Sadece boşluklardan oluşan username kullanımını engeller.
    if (!normalizedUsername) {
      return res.status(400).json({
        message: "Geçerli bir username giriniz",
      });
    }

    /*
      Email veya username daha önce kullanılmış mı kontrol eder.

      User modelinde hem email hem username unique olduğu için
      controller seviyesinde ikisini de kontrol ediyoruz.
    */
    const existingUser = await User.findOne({
      $or: [{ email: normalizedEmail }, { username: normalizedUsername }],
    });

    if (existingUser) {
      return res.status(409).json({
        message: "Email veya username zaten kullanımda",
      });
    }

    /*
      Şifreyi veritabanına düz metin olarak kaydetmiyoruz.

      bcrypt.hash:
      - Şifreyi geri döndürülemeyen bir hash'e çevirir.
      - 10 değeri bcrypt'in işlem maliyetidir.
    */
    const hashedPassword = await bcrypt.hash(password, 10);

    // Kullanıcıyı hash'lenmiş şifre ile MongoDB'ye kaydeder.
    const newUser = await User.create({
      username: normalizedUsername,
      email: normalizedEmail,
      password: hashedPassword,
    });

    /*
      Başarılı kayıt cevabı.

      Password alanını response içinde kesinlikle göndermiyoruz.
    */
    return res.status(201).json({
      message: "Kullanıcı başarıyla kaydedildi",
      user: {
        id: newUser._id,
        username: newUser.username,
        email: newUser.email,
      },
    });
  } catch (error) {
    /*
      Aynı anda gelen iki istekte controller kontrolü yeterli
      olmayabilir. MongoDB unique index'i duplicate key hatası
      oluşturursa bunu da 409 olarak yakalarız.
    */
    if (error.code === 11000) {
      return res.status(409).json({
        message: "Email veya username zaten kullanımda",
      });
    }

    // Gerçek hata ayrıntısı yalnızca backend terminaline yazılır.
    console.error("Register hatası:", error);

    // Kullanıcıya sistemin iç hata ayrıntılarını göndermeyiz.
    return res.status(500).json({
      message: "Sunucu hatası",
    });
  }
};

// Giriş yapma işlemi
exports.login = async (req, res) => {
  try {
    // Kullanıcının gönderdiği email ve şifreyi alır.
    const { email, password } = req.body;

    // Eksik alan varsa veritabanı sorgusu yapmadan hata döner.
    if (!email || !password) {
      return res.status(400).json({
        message: "Email ve şifre zorunludur",
      });
    }

    // Register işleminde kullandığımız email formatıyla aynı hâle getirir.
    const normalizedEmail = email.trim().toLowerCase();

    // Kullanıcıyı email adresine göre veritabanında arar.
    const user = await User.findOne({
      email: normalizedEmail,
    });

    /*
      Kullanıcı bulunamadığında genel bir mesaj döneriz.

      "Bu email kayıtlı değil" demeyerek sistemde hangi
      email adreslerinin bulunduğunu açıklamamış oluruz.
    */
    if (!user) {
      return res.status(401).json({
        message: "Geçersiz email veya şifre",
      });
    }

    /*
      Kullanıcının gönderdiği düz şifreyi,
      veritabanında bulunan bcrypt hash'i ile karşılaştırır.
    */
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return res.status(401).json({
        message: "Geçersiz email veya şifre",
      });
    }

    /*
      JWT oluşturur.

      Payload içine yalnızca kullanıcı ID'sini koyuyoruz.
      Bu yapı authMiddleware içindeki decoded.id ile uyumludur.
    */
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: "1h",
    });

    // Başarılı login cevabı; password kesinlikle döndürülmez.
    return res.status(200).json({
      message: "Giriş başarılı",
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
      },
    });
  } catch (error) {
    // Hata detayını yalnızca backend terminalinde gösterir.
    console.error("Login hatası:", error);

    return res.status(500).json({
      message: "Sunucu hatası",
    });
  }
};

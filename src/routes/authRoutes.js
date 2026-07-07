// Endpoint adreslerini controller fonksiyonlarına bağlar.

const express = require("express");

// Register ve login işlemlerini içeren controller dosyasını dahil eder.
const authController = require("../controllers/authController");

// JWT kontrolünü yapan middleware'i dahil eder.
const authMiddleware = require("../middleware/authMiddleware");

// Express Router nesnesi oluşturur.
// Route'ları ana app.js dosyasından ayrı yönetmemizi sağlar.
const router = express.Router();

/*
  POST /api/auth/register

  Yeni kullanıcı kaydı oluşturur.
  Bu route herkese açıktır, bu yüzden authMiddleware kullanılmaz.
*/
router.post("/register", authController.register);

/*
  POST /api/auth/login

  Kullanıcının email ve şifresini doğrular.
  Bilgiler doğruysa JWT döndürür.
  Bu route da herkese açıktır.
*/
router.post("/login", authController.login);

/*
  GET /api/auth/profile

  Bu route korumalıdır.
  Önce authMiddleware çalışır.

  Token geçerliyse:
  - authMiddleware req.user nesnesini oluşturur.
  - Ardından aşağıdaki callback çalışır.

  Token yoksa veya geçersizse:
  - Middleware 401 cevabı döndürür.
  - Bu callback hiç çalışmaz.
*/
router.get("/profile", authMiddleware, (req, res) => {
  return res.status(200).json({
    message: "Yetkilendirme başarılı",
    user: req.user,
  });
});

// Bu router'ı app.js içerisinde kullanabilmek için dışa aktarır.
module.exports = router;

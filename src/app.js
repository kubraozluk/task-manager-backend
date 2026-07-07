const express = require("express");
const dotenv = require("dotenv");
const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const taskRoutes = require("./routes/taskRoutes");

// .env dosyasındaki çevre değişkenlerini yükler.
dotenv.config();

// Express uygulamasını oluşturur.
const app = express();

// Gelen JSON verilerini req.body üzerinden okunabilir hâle getirir.
app.use(express.json());

// Auth route'larını /api/auth adresinin altına bağlar.
app.use("/api/auth", authRoutes);

// Task route'larını /api/tasks adresinin altına bağlar.
app.use("/api/tasks", taskRoutes);

// .env dosyasında PORT varsa onu, yoksa 5000'i kullanır.
const PORT = process.env.PORT || 5000;

// API'nin çalışıp çalışmadığını kontrol etmek için kullanılan route.
app.get("/", (req, res) => {
  return res.status(200).send("API sorunsuz çalışıyor");
});

/*
  Önce MongoDB bağlantısını kurar.
  Bağlantı başarılı olursa Express sunucusunu başlatır.

  MongoDB bağlantısı başarısız olursa db.js içindeki
  process.exit(1) uygulamayı durdurur.
*/
const startServer = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log(
      `Sunucu ${PORT} portunda başarıyla ayağa kalktı...`,
    );
  });
};

// Uygulamayı başlatır.
startServer();
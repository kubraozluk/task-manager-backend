const mongoose = require("mongoose");

const connectDB = async () => {
  if (!process.env.MONGO_URI) {
    console.error(
      "MongoDB bağlantı URI'si bulunamadı. Lütfen .env dosyasını kontrol edin.",
    );
    process.exit(1); // Eğer MONGO_URI yoksa uygulamayı durdurur.
  }
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB Bağlantısı Başarılı");
  } catch (error) {
    console.error("MongoDB Bağlantı Hatası", error.message);
    process.exit(1);
  }
};

module.exports = connectDB;

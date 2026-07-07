const mongoose = require("mongoose");

/*
  User şeması, kullanıcıların MongoDB'de
  hangi alanlarla saklanacağını belirler.
*/
const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,

      // Username alanı zorunludur.
      required: [true, "Username alanı zorunludur"],

      // Başındaki ve sonundaki boşlukları temizler.
      trim: true,

      // Her username yalnızca bir kullanıcıda bulunabilir.
      unique: true,
    },

    email: {
      type: String,

      // Email alanı zorunludur.
      required: [true, "Email alanı zorunludur"],

      // Başındaki ve sonundaki boşlukları temizler.
      trim: true,

      /*
        Email'i küçük harfle saklar.

        Örnek:
        TEST@EXAMPLE.COM → test@example.com
      */
      lowercase: true,

      // Her email yalnızca bir kullanıcıda bulunabilir.
      unique: true,
    },

    password: {
      type: String,

      // Hash'lenmiş password alanı zorunludur.
      required: [true, "Password alanı zorunludur"],
    },
  },
  {
    /*
      Mongoose otomatik olarak şu alanları oluşturur:

      createdAt: Kaydın oluşturulma zamanı
      updatedAt: Kaydın son güncellenme zamanı
    */
    timestamps: true,
    // timestamps: true, // mongoose veritabanına kaydedilen her verinin içine otomatik olarak createdAt(oluşturulma tarihi) ve updatedAt(güncellenme tarihi) alanlarını ekler. ve bunları kendisi yönetirir. Bu sayede veritabanında kayıtların ne zaman oluşturulduğunu ve güncellendiğini takip edebiliriz.
  },
);

// User modelini oluşturur ve diğer dosyalarda kullanılmasını sağlar.
module.exports = mongoose.model("User", userSchema);

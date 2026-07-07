const mongoose = require("mongoose"); // mongoose kütüphanesini dahil ediyoruz.
const taskSchema = new mongoose.Schema(
  {
    title: {
      // başlık alanı
      type: String,
      required: true, // zorunlu alan
      trim: true, // kenar boşlukları otomatik siler.
    },
    description: {
      // açıklama alanı
      type: String,
      required: false, //  açıklama alanını isteğe bağlı alan yaptık.
      trim: true, // kenar boşlukları otomatik siler.
    },
    status: {
      // durum alanı
      type: String,
      enum: ["todo", "in-progress", "completed"], //burada enum kullanarak status alanının alabileceği değerleri belirledik.
      default: "todo", // eğer birşey girilmezse varsayılan olarak 'todo' değeri atanır.
      //todo (Yapılacak)
      //in-progress (Yapılıyor)
      //completed (Yapıldı)
    },
    user: {
      // kullanıcı alanı
      type: mongoose.Schema.Types.ObjectId,
      //bu ID'nin User.js dosyasında tanımlanan 'User' modeline ait olduğunu belirtir.
      ref: "User", // ID numarasına hangi tablodan bakılacağını söyler.
      required: [true, "bir görev mutlaka bir kullanıcıya ait olmalıdır."],
    },
    category: {
      type: String,
      trim: true,
      default: "Genel", // eğer birşey girilmezse varsayılan olarak 'genel' değeri atanır.
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Task", taskSchema);

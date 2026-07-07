const express = require("express"); // express kütüphanesini çağırdık.
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware"); // authMiddleware dosyasını import ettik.

const {
  createTask,
  getTasks,
  updateTask,
  deleteTask,
} = require("../controllers/taskController"); // taskController dosyasından createTask,getTasks, updateTask ve deleteTask fonksiyonlarını import ettik.

router.use(authMiddleware); // Tüm görev rotaları için kimlik doğrulama middleware'ini uyguladık.
router.get("/", getTasks); // GET isteği ile görevleri listeleme rotasını tanımladık.
router.post("/", createTask); // POST isteği ile görev oluşturma rotasını tanımladık.
router.put("/:id", updateTask); // PUT isteği ile görev güncelleme rotasını tanımladık.
router.delete("/:id", deleteTask); // DELETE isteği ile görev silme rotasını tanımladık.

module.exports = router; // router'ı dışa aktardık, böylece diğer dosyalarda kullanılabilir.

const mongoose = require("mongoose");
const Task = require("../models/Task"); // Veritabanı işlemleri için Task modelini içe aktarır.

// yeni görev oluşturma
exports.createTask = async (req, res) => {
  try {
    const { title, description, category } = req.body;
    if (!title || !title.trim()) {
      return res.status(400).json({ message: "Görev başlığı zorunludur." });
    }

    const newTask = await Task.create({
      title,
      description,
      category,
      user: req.user.id, // Kullanıcı ID'sini görevle ilişkilendirir.
    });

    return res.status(201).json({
      message: "Görev başarıyla oluşturuldu.",
      task: newTask,
    });
    // görev başarıyla oluşturulduğunda 201 koduyla başarı mesajı  ve  yeni oluşan görevi döndürür.
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({
        message: error.message,
      });
    }
    console.error("Görev oluşturma hatası:", error);
    return res.status(500).json({
      message: "Sunucu hatası",
    });
  }
};

//Giriş yapan kullanıcının görevlerini listeleme fonksiyonu
exports.getTasks = async (req, res) => {
  try {
    const tasks = await Task.find({
      user: req.user.id,
    }).sort({
      createdAt: -1,
    }); // Kullanıcıya ait görevleri veritabanından çeker.
    return res.status(200).json({
      message: "Görevler başarıyla listelendi.",
      tasks,
    });
  } catch (error) {
    console.error("Görev listeleme hatası:", error);
    return res.status(500).json({
      message: "Sunucu hatası",
    });
  }
};

// Giriş yapan kullanıcıya ait görevi güncelleme
exports.updateTask = async (req, res) => {
  try {
    const taskId = req.params.id;

    // MongoDB ObjectId formatında olmayan değerleri erkenden reddeder.
    if (!mongoose.isValidObjectId(taskId)) {
      return res.status(400).json({
        message: "Geçersiz görev ID'si.",
      });
    }

    const { title, description, status, category } = req.body;

    /*
      Yalnızca kullanıcının gönderdiği ve değiştirmesine izin verilen
      alanları update nesnesine ekleriz.
    */
    const updates = {};

    if (title !== undefined) {
      if (typeof title !== "string" || !title.trim()) {
        return res.status(400).json({
          message: "Görev başlığı boş bırakılamaz.",
        });
      }

      updates.title = title.trim();
    }

    if (description !== undefined) {
      updates.description = description;
    }

    if (status !== undefined) {
      updates.status = status;
    }

    if (category !== undefined) {
      updates.category = category;
    }

    // Güncellenecek hiçbir alan gönderilmediyse isteği reddeder.
    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        message: "Güncellenecek en az bir alan gönderilmelidir.",
      });
    }

    /*
      Hem görev ID'sini hem de kullanıcı sahipliğini aynı sorguda kontrol eder.

      Başka kullanıcıya ait görev eşleşmez.
    */
    const updatedTask = await Task.findOneAndUpdate(
      {
        _id: taskId,
        user: req.user.id,
      },
      {
        $set: updates,
      },
      {
        new: true,
        runValidators: true,
      },
    );

    /*
      Görev yoksa veya başka kullanıcıya aitse aynı cevabı verir.
      Böylece başka kullanıcıya ait kaynağın varlığını açıklamayız.
    */
    if (!updatedTask) {
      return res.status(404).json({
        message: "Görev bulunamadı.",
      });
    }

    return res.status(200).json({
      message: "Görev başarıyla güncellendi.",
      task: updatedTask,
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({
        message: error.message,
      });
    }

    console.error("Görev güncelleme hatası:", error);

    return res.status(500).json({
      message: "Sunucu hatası",
    });
  }
};

// Giriş yapan kullanıcıya ait görevi silme
exports.deleteTask = async (req, res) => {
  try {
    const taskId = req.params.id;

    // Geçersiz MongoDB ID değerlerini reddeder.
    if (!mongoose.isValidObjectId(taskId)) {
      return res.status(400).json({
        message: "Geçersiz görev ID'si.",
      });
    }

    /*
      Yalnızca hem ID'si eşleşen hem de giriş yapan kullanıcıya
      ait olan görevi siler.
    */
    const deletedTask = await Task.findOneAndDelete({
      _id: taskId,
      user: req.user.id,
    });

    // Görev yoksa veya başka kullanıcıya aitse 404 döner.
    if (!deletedTask) {
      return res.status(404).json({
        message: "Görev bulunamadı.",
      });
    }

    return res.status(200).json({
      message: "Görev başarıyla silindi.",
      task: deletedTask,
    });
  } catch (error) {
    console.error("Görev silme hatası:", error);

    return res.status(500).json({
      message: "Sunucu hatası",
    });
  }
};

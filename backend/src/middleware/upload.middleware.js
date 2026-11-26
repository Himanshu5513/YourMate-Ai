const multer = require("multer");

// PDF memory me rakhte hain, text nikalne ke baad file save karne ki zarurat nahi
module.exports = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB
  fileFilter: (req, file, cb) => {
    if (file.mimetype !== "application/pdf") return cb(new Error("Only PDF files allowed"));
    cb(null, true);
  },
});

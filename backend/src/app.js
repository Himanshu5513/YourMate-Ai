const express = require("express");
const cors = require("cors");

const authRoutes = require("./routes/auth.route");
const chatRoutes = require("./routes/chat.route");
const studyRoutes = require("./routes/study.route");
const pdfRoutes = require("./routes/pdf.route");

const app = express();

app.use(cors());
app.use(express.json({ limit: "2mb" }));

app.get("/", (req, res) => res.json({ success: true, message: "YourMate AI API is running" }));

app.use("/api/auth", authRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/study", studyRoutes);
app.use("/api/pdf", pdfRoutes);

// 404
app.use((req, res) => res.status(404).json({ success: false, message: "Route not found" }));

// Central error handler (koi bhi error yahin aayega)
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ success: false, message: err.message || "Server error" });
});

module.exports = app;

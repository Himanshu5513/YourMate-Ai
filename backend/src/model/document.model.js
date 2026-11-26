const mongoose = require("mongoose");

const documentSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    filename: { type: String, required: true },
    pages: Number,
    chunks: [{ type: String }], // PDF ka text chhote tukdon me
  },
  { timestamps: true }
);

module.exports = mongoose.model("Document", documentSchema);

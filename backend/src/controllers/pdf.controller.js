const Document = require("../model/document.model");
const { extractChunks, findRelevantChunks } = require("../services/pdf.service");
const { generate } = require("../services/llm.service");
const asyncHandler = require("../utils/asyncHandler");
const httpError = require("../utils/httpError");

// POST /api/pdf/upload   form-data: file=<pdf>
exports.upload = asyncHandler(async (req, res) => {
  if (!req.file) throw httpError(400, "PDF file required (field name: file)");

  const { chunks, pages } = await extractChunks(req.file.buffer);
  if (chunks.length === 0) throw httpError(422, "No text found in PDF (scanned PDF may not work)");

  const doc = await Document.create({
    user: req.user._id,
    filename: req.file.originalname,
    pages,
    chunks,
  });

  res.status(201).json({
    success: true,
    message: "PDF uploaded",
    data: { id: doc._id, filename: doc.filename, pages, chunkCount: chunks.length },
  });
});

// GET /api/pdf
exports.list = asyncHandler(async (req, res) => {
  const docs = await Document.find({ user: req.user._id }).select("filename pages createdAt").sort({ createdAt: -1 });
  res.json({ success: true, data: docs });
});

// POST /api/pdf/:id/ask   body: { question }
exports.ask = asyncHandler(async (req, res) => {
  const { question } = req.body;
  if (!question) throw httpError(400, "question required");

  const doc = await Document.findOne({ _id: req.params.id, user: req.user._id });
  if (!doc) throw httpError(404, "PDF not found");

  const relevant = findRelevantChunks(doc.chunks, question);
  const context = relevant.join("\n\n---\n\n");

  const answer = await generate({
    system:
      "Answer the question ONLY using the PDF context given. " +
      'If the answer is not in the context, say "This is not in the PDF". ' +
      "Reply in the same language as the question.",
    messages: [{ role: "user", content: `PDF context:\n${context}\n\nQuestion: ${question}` }],
  });

  res.json({ success: true, data: { answer, sources: relevant.map((c) => c.slice(0, 120) + "...") } });
});

// DELETE /api/pdf/:id
exports.remove = asyncHandler(async (req, res) => {
  const doc = await Document.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!doc) throw httpError(404, "PDF not found");
  res.json({ success: true, message: "PDF deleted" });
});

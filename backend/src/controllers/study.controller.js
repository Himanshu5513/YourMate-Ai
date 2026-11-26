const { generate, parseJSON } = require("../services/llm.service");
const asyncHandler = require("../utils/asyncHandler");
const httpError = require("../utils/httpError");

// POST /api/study/explain   body: { topic, level? }  level: beginner | intermediate | advanced
exports.explain = asyncHandler(async (req, res) => {
  const { topic, level = "beginner" } = req.body;
  if (!topic) throw httpError(400, "topic required");

  const answer = await generate({
    system: `You are a study assistant. Explain topics for a ${level} level student with a simple example and key points.`,
    messages: [{ role: "user", content: `Explain: ${topic}` }],
  });
  res.json({ success: true, data: { answer } });
});

// POST /api/study/summarize   body: { text }
exports.summarize = asyncHandler(async (req, res) => {
  const { text } = req.body;
  if (!text) throw httpError(400, "text required");

  const summary = await generate({
    system: "Summarize the given study material into short bullet-point notes. Keep important terms and formulas.",
    messages: [{ role: "user", content: text }],
  });
  res.json({ success: true, data: { summary } });
});

// POST /api/study/quiz   body: { topic, count? }
exports.quiz = asyncHandler(async (req, res) => {
  const { topic, count = 5 } = req.body;
  if (!topic) throw httpError(400, "topic required");

  const raw = await generate({
    system:
      "You create MCQ quizzes. Return ONLY JSON in this format: " +
      '{"questions":[{"question":"","options":["","","",""],"answerIndex":0,"explanation":""}]}',
    messages: [{ role: "user", content: `Create ${count} MCQs on: ${topic}` }],
    json: true,
  });

  res.json({ success: true, data: parseJSON(raw) });
});

// POST /api/study/flashcards   body: { topic, count? }
exports.flashcards = asyncHandler(async (req, res) => {
  const { topic, count = 8 } = req.body;
  if (!topic) throw httpError(400, "topic required");

  const raw = await generate({
    system: 'Create flashcards. Return ONLY JSON: {"cards":[{"front":"","back":""}]}',
    messages: [{ role: "user", content: `Create ${count} flashcards on: ${topic}` }],
    json: true,
  });

  res.json({ success: true, data: parseJSON(raw) });
});

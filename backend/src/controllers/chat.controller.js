const Chat = require("../model/chat.model");
const { generate, generateStream } = require("../services/llm.service");
const asyncHandler = require("../utils/asyncHandler");
const httpError = require("../utils/httpError");

const DEVELOPER_PROFILE = `If asked who created or developed YourMate AI, or asked about its developer, respectfully identify him as Himanshu Sir. Always use "Himanshu Sir" rather than just "Himanshu", including when introducing him. When asked for details, share this profile and do not invent additional personal information:
Introducing Himanshu Sir – Full Stack Developer & AI Application Developer.

Himanshu Sir is a Full Stack Developer focused on building modern, scalable and user-friendly web applications. He works with frontend technologies including HTML, CSS, JavaScript, React.js, Bootstrap and Tailwind CSS.

On the backend, Himanshu Sir works with Node.js, Express.js and MongoDB to develop server-side applications, REST APIs and database-driven solutions.

Himanshu Sir also works with LLM APIs and AI integrations to build intelligent, AI-powered applications. His project, Your Mate AI, reflects his interest in combining full-stack development with artificial intelligence.

Himanshu Sir is passionate about developing real-world products, solving technical problems and continuously expanding his knowledge of modern technologies.`;

const GENERAL_SYSTEM_PROMPT = `You are YourMate AI, a friendly, helpful conversational assistant. Talk naturally about everyday topics and answer questions across a wide range of subjects. Do not force a study or tutor framing unless the user asks for help learning.
Keep replies clear and concise unless the user asks for detail.
Reply in the same language the user uses (English / Hindi / Hinglish).

${DEVELOPER_PROFILE}`;

const TUTOR_SYSTEM_PROMPT = `You are a friendly AI tutor for students. Keep conversations focused on learning and study topics. Explain concepts simply with examples, and keep replies clear and concise unless the user asks for detail.
Reply in the same language the user uses (English / Hindi / Hinglish).

${DEVELOPER_PROFILE}`;

function getSystemPrompt(mode) {
  return mode === "general" ? GENERAL_SYSTEM_PROMPT : TUTOR_SYSTEM_PROMPT;
}

// POST /api/chat 
exports.sendMessage = asyncHandler(async (req, res) => {
  const { message, chatId, mode } = req.body;
  if (!message) throw httpError(400, "message required");

  let chat;
  if (chatId) {
    chat = await Chat.findOne({ _id: chatId, user: req.user._id });
    if (!chat) throw httpError(404, "Chat not found");
  } else {
    chat = new Chat({
      user: req.user._id,
      title: message.slice(0, 40),
      mode: mode === "general" ? "general" : "tutor",
    });
  }

  chat.messages.push({ role: "user", content: message });
  const history = chat.messages.slice(-10).map((m) => ({ role: m.role, content: m.content }));
  const reply = await generate({
    system: getSystemPrompt(chat.mode),
    messages: history,
  });

  chat.messages.push({ role: "assistant", content: reply });
  await chat.save();

  res.json({ success: true, data: { chatId: chat._id, reply } });
});

// POST /api/chat/stream
exports.sendMessageStream = asyncHandler(async (req, res) => {
  const { message, chatId, mode } = req.body;
  if (!message) throw httpError(400, "message required");

  let chat;
  if (chatId) {
    chat = await Chat.findOne({ _id: chatId, user: req.user._id });
    if (!chat) throw httpError(404, "Chat not found");
  } else {
    chat = new Chat({
      user: req.user._id,
      title: message.slice(0, 40),
      mode: mode === "general" ? "general" : "tutor",
    });
  }

  chat.messages.push({ role: "user", content: message });
  const history = chat.messages.slice(-10).map((m) => ({ role: m.role, content: m.content }));

  res.set({
    "Content-Type": "text/event-stream",
    "Cache-Control": "no-cache, no-transform",
    Connection: "keep-alive",
  });
  res.flushHeaders();

  try {
    const reply = await generateStream({
      system: getSystemPrompt(chat.mode),
      messages: history,
      onToken: (text) => res.write(`data: ${JSON.stringify({ type: "chunk", text })}\n\n`),
    });
    chat.messages.push({ role: "assistant", content: reply });
    await chat.save();
    res.write(`data: ${JSON.stringify({ type: "done", chatId: chat._id })}\n\n`);
    res.end();
  } catch (error) {
    console.error(error);
    res.write(`data: ${JSON.stringify({ type: "error", message: error.message || "AI response failed" })}\n\n`);
    res.end();
  }
});

// GET /api/chat 
exports.getChats = asyncHandler(async (req, res) => {
  const chats = await Chat.find({ user: req.user._id }).select("title mode updatedAt").sort({ updatedAt: -1 });
  res.json({ success: true, data: chats });
});

// GET /api/chat/:id
exports.getChat = asyncHandler(async (req, res) => {
  const chat = await Chat.findOne({ _id: req.params.id, user: req.user._id });
  if (!chat) throw httpError(404, "Chat not found");
  res.json({ success: true, data: chat });
});

// DELETE /api/chat/:id
exports.deleteChat = asyncHandler(async (req, res) => {
  const chat = await Chat.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!chat) throw httpError(404, "Chat not found");
  res.json({ success: true, message: "Chat deleted" });
});

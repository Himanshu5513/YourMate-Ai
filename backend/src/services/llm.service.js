// Saari AI calls yahin se hoti hain. Kal provider badalna ho to sirf ye file badlo.
const BASE_URL = "https://generativelanguage.googleapis.com/v1beta/models";
const DEFAULT_MODEL = "gemini-3.8-flash";
const DEFAULT_CHAT_MODEL = "gemini-3.5-flash-lite";
const REQUEST_TIMEOUT_MS = 45_000;

function createBody({
  system,
  messages,
  json = false,
  maxOutputTokens,
  thinkingConfig,
}) {
  const body = {
    systemInstruction: { parts: [{ text: system }] },
    contents: messages.map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    })),
  };
  if (json || maxOutputTokens || thinkingConfig) {
    body.generationConfig = {
      ...(json ? { responseMimeType: "application/json" } : {}),
      ...(maxOutputTokens ? { maxOutputTokens } : {}),
      ...(thinkingConfig ? { thinkingConfig } : {}),
    };
  }
  return body;
}

async function request(modelName, body, streaming) {
  const method = streaming
    ? "streamGenerateContent?alt=sse"
    : "generateContent";
  return fetch(`${BASE_URL}/${modelName}:${method}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": process.env.GEMINI_API_KEY,
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });
}

async function getResponse(model, body, streaming) {
  let res;
  let fallbackModel = null;
  try {
    res = await request(model, body, streaming);
  } catch (error) {
    if (error.name !== "TimeoutError") throw error;
    if (model === DEFAULT_CHAT_MODEL)
      throw new Error(`LLM request timed out after ${REQUEST_TIMEOUT_MS / 1000} seconds.`);
    fallbackModel = DEFAULT_CHAT_MODEL;
  }

  if (!fallbackModel && !res.ok) {
    const text = await res.text();
    const modelRetired =
      res.status === 404 &&
      model !== DEFAULT_MODEL &&
      text.includes("no longer available");
    fallbackModel = modelRetired
      ? DEFAULT_MODEL
      : res.status === 503
        ? DEFAULT_CHAT_MODEL
        : null;
    if (!fallbackModel || fallbackModel === model)
      throw new Error(`LLM error (${res.status}): ${text.slice(0, 200)}`);
  }

  if (!fallbackModel) return res;
  console.warn(`Gemini model ${model} is unavailable; retrying with ${fallbackModel}.`);
  try {
    res = await request(fallbackModel, body, streaming);
  } catch (error) {
    if (error.name !== "TimeoutError") throw error;
    throw new Error(
      `LLM request timed out on fallback model ${fallbackModel} after ${REQUEST_TIMEOUT_MS / 1000} seconds.`,
    );
  }
  if (!res.ok) {
    const retryText = await res.text();
    throw new Error(`LLM error (${res.status}): ${retryText.slice(0, 200)}`);
  }
  return res;
}

async function generate({ system, messages, json = false }) {
  const model = process.env.GEMINI_MODEL || DEFAULT_MODEL;
  const res = await getResponse(
    model,
    createBody({ system, messages, json }),
    false,
  );
  const data = await res.json();
  return (
    data.candidates?.[0]?.content?.parts?.map((p) => p.text).join("") || ""
  );
}

async function generateStream({
  system,
  messages,
  onToken,
  maxOutputTokens = 128,
}) {
  const model = process.env.GEMINI_CHAT_MODEL || DEFAULT_CHAT_MODEL;
  const res = await getResponse(
    model,
    createBody({
      system,
      messages,
      maxOutputTokens,
      thinkingConfig: { thinkingLevel: "minimal" },
    }),
    true,
  );
  if (!res.body) throw new Error("LLM response did not include a stream");

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let reply = "";

  const readEvents = (input) => {
    buffer += input;
    const frames = buffer.split(/\r?\n\r?\n/);
    buffer = frames.pop() || "";
    for (const frame of frames) {
      const data = frame
        .split(/\r?\n/)
        .find((line) => line.startsWith("data:"))
        ?.slice(5)
        .trim();
      if (!data) continue;
      const event = JSON.parse(data);
      const text =
        event.candidates?.[0]?.content?.parts
          ?.map((part) => part.text || "")
          .join("") || "";
      if (text) {
        reply += text;
        onToken(text);
      }
    }
  };

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    readEvents(decoder.decode(value, { stream: true }));
  }
  readEvents(decoder.decode());
  if (buffer.trim()) readEvents("\n\n");
  return reply;
}

// AI kabhi kabhi JSON ke aage ```json laga deta hai, usse saaf karte hain
function parseJSON(text) {
  const clean = text.replace(/```json|```/g, "").trim();
  return JSON.parse(clean);
}

module.exports = { generate, generateStream, parseJSON };

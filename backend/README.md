# YourMate AI Backend

Node.js + Express + MongoDB + Gemini API.
Features: Auth, AI Chatbot, Study Assistant (explain / summarize / quiz / flashcards), PDF Q&A.

## Setup
```bash
npm install
cp .env.example .env      # phir .env me MONGO_URI, JWT_SECRET, GEMINI_API_KEY bharo
npm run dev
```
Free Gemini key: https://aistudio.google.com/apikey
MongoDB: local install ya free MongoDB Atlas.
Study tools default to `gemini-3.8-flash`; tutor chat defaults to the faster `gemini-3.1-flash-lite`. Set `GEMINI_MODEL` or `GEMINI_CHAT_MODEL` in `.env` to use other models available to your API key. If a configured model has been retired, the backend retries once with the default model.

## Folder structure
```
server.js              -> server start
src/app.js             -> express setup, routes jodna, error handler
src/db/db.js           -> MongoDB connection
src/model/             -> database schemas (user, chat, document)
src/routes/            -> URL -> controller mapping
src/controllers/       -> request handle karna (logic)
src/services/          -> AI call (llm.service) aur PDF processing (pdf.service)
src/middleware/        -> JWT auth, PDF upload
```

## API list
Sab responses: `{ success, message?, data? }`
Protected routes me header lagao: `Authorization: Bearer <token>`

| Method | URL | Body | Kaam |
|---|---|---|---|
| POST | /api/auth/register | name, email, password | Signup |
| POST | /api/auth/login | email, password | Login, token milega |
| GET | /api/auth/me | - | Current user |
| POST | /api/chat | message, chatId? | AI chatbot (chatId do to purani chat continue hogi) |
| POST | /api/chat/stream | message, chatId? | Tutor reply ko live stream karta hai |
| GET | /api/chat | - | Saari chats |
| GET | /api/chat/:id | - | Ek chat ke messages |
| DELETE | /api/chat/:id | - | Chat delete |
| POST | /api/study/explain | topic, level? | Topic samjhao |
| POST | /api/study/summarize | text | Notes summary |
| POST | /api/study/quiz | topic, count? | MCQ quiz (JSON) |
| POST | /api/study/flashcards | topic, count? | Flashcards (JSON) |
| POST | /api/pdf/upload | form-data: file | PDF upload |
| GET | /api/pdf | - | Meri PDFs |
| POST | /api/pdf/:id/ask | question | PDF se answer |
| DELETE | /api/pdf/:id | - | PDF delete |

## Example (frontend fetch)
```js
const res = await fetch("http://localhost:5000/api/chat", {
  method: "POST",
  headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
  body: JSON.stringify({ message: "Explain recursion" }),
});
const { data } = await res.json();
console.log(data.reply);
```

## Aage upgrade ideas
- PDF search ko embeddings + vector DB se improve karna
- Streaming responses (typing effect)
- Rate limiting (express-rate-limit)

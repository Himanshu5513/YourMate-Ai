# YourMate AI

YourMate AI is an AI-powered study workspace for asking questions, understanding difficult topics, and learning from PDFs. It combines a React web app with a Node.js API, MongoDB persistence, and Google's Gemini API.

> Built for Homingo Hack Days.

## Overview

YourMate AI brings common study workflows into one place:

- Have general conversations from Overview or study-focused conversations with the AI tutor.
- Ask for a topic explanation or generate flashcards in Study Studio.
- Upload a text-based PDF and ask questions using its extracted text.
- Create an account so chat history and PDF records are associated with the signed-in user.

The interface includes a responsive workspace, light and dark themes, individual chat deletion, and mobile navigation.

## Project objectives

- Make it straightforward to ask follow-up questions while studying.
- Turn a topic or study material into several useful review formats.
- Let learners query their own PDF notes instead of relying only on general questions.
- Keep each user's conversations and PDF records tied to their account.

## ✨ Features

### AI tutor

- Supports new and continued conversations.
- Streams tutor replies to the browser using Server-Sent Events (SSE).
- Stores conversations in MongoDB and lists them by most recently updated.
- Allows an individual conversation to be opened or deleted.
- Overview chats use a general conversational prompt; AI Tutor chats stay focused on learning.
- Chat mode is saved with each conversation so it opens in the correct workspace section.
- Replies use the user's language (English, Hindi, or Hinglish).

### Study studio

- **Explain:** explain a topic for beginner, intermediate, or advanced learners.
- **Flashcards:** generate cards with a front and back that can be flipped in the UI.

### PDF library

- Upload PDFs up to **10 MB**.
- Extracts PDF text, records page count, and saves text chunks for later questions.
- Ask questions about a selected PDF and see the answer and source excerpts.
- List or delete saved PDFs.

PDFs are processed in memory; extracted text chunks, rather than the original file, are stored. Image-only/scanned PDFs may not contain extractable text. Retrieval uses simple keyword-overlap scoring to select up to four text chunks; it does not use OCR, embeddings, or a vector database.

### Accounts and workspace

- Register and sign in with email and password.
- Passwords are hashed with `bcryptjs`; protected API routes use a seven-day JWT.
- Light/dark mode preference is saved in the browser.
- Responsive navigation and larger text support desktop and mobile layouts.

## 🧰 Technology stack

| Area | Technologies | How they are used |
|---|---|---|
| Frontend | React 19, React DOM, Vite 8, `@vitejs/plugin-react` | Single-page web app and development/build tooling |
| UI | CSS, inline SVG icons | Responsive layout, themes, and interface icons |
| Frontend linting | Oxlint | Checks frontend source |
| Backend | Node.js, Express 4, CORS, dotenv | REST API, JSON handling, cross-origin requests, and environment loading |
| Database | MongoDB, Mongoose 8 | Users, chat messages, and extracted PDF text |
| AI | Google Gemini API (Generative Language REST API) | Tutor replies, study tools, PDF answers |
| Authentication | JSON Web Token, bcryptjs | Bearer-token access and password hashing |
| PDF processing | Multer, pdf-parse | In-memory PDF uploads and text extraction |

The backend calls Gemini directly with `fetch`; it does not use a separate Gemini SDK. Chat uses Gemini's streaming generation endpoint, while study tools and PDF answers use regular generation requests. The defaults are `gemini-3.8-flash` for study/PDF generation and `gemini-3.5-flash-lite` for chat. Both can be configured with environment variables. The service retries once with a fallback model when Gemini reports temporary unavailability or the configured model times out.

### Dependencies

The package manifests are separate; install dependencies in both `backend` and `frontend`. There is no root `package.json`.

| Package | Runtime dependencies | Development dependencies |
|---|---|---|
| `backend` | `bcryptjs ^2.4.3`, `cors ^2.8.5`, `dotenv ^16.6.1`, `express ^4.22.3`, `jsonwebtoken ^9.0.3`, `mongoose ^8.24.6`, `multer ^1.4.5-lts.1`, `pdf-parse 1.1.1` | `nodemon ^1.14.10` |
| `frontend` | `react ^19.3.1`, `react-dom ^19.3.1` | `@types/react ^19.3.0`, `@types/react-dom ^19.3.0`, `@vitejs/plugin-react ^6.1.2`, `oxlint ^1.90.0`, `vite ^8.3.6` |

## 🗂️ Repository structure

text
<project-root>/
├── README.md
├── backend/
│   ├── .env.example
│   ├── .gitignore
│   ├── package.json
│   ├── package-lock.json
│   ├── README.md
│   ├── server.js
│   └── src/
│       ├── app.js
│       ├── controllers/
│       │   ├── auth.controller.js
│       │   ├── chat.controller.js
│       │   ├── pdf.controller.js
│       │   └── study.controller.js
│       ├── db/
│       │   └── db.js
│       ├── middleware/
│       │   ├── auth.middleware.js
│       │   └── upload.middleware.js
│       ├── model/
│       │   ├── chat.model.js
│       │   ├── document.model.js
│       │   └── user.model.js
│       ├── routes/
│       │   ├── auth.route.js
│       │   ├── chat.route.js
│       │   ├── pdf.route.js
│       │   └── study.route.js
│       ├── services/
│       │   ├── llm.service.js
│       │   └── pdf.service.js
│       └── utils/
│           ├── asyncHandler.js
│           └── httpError.js
└── frontend/
    ├── .gitignore
    ├── .oxlintrc.json
    ├── README.md
    ├── index.html
    ├── package.json
    ├── package-lock.json
    ├── vite.config.js
    ├── public/
    │   ├── favicon.svg
    │   └── icons.svg
    └── src/
        ├── App.jsx
        ├── App.css
        ├── index.css
        ├── main.jsx
        └── assets/
            ├── hero.png
            ├── react.svg
            └── vite.svg

`backend/src/routes` maps URLs to controllers; controllers apply business logic and call shared services. Mongoose schemas are in `model`, and authentication and upload handling are in `middleware`. The current frontend keeps its views and API calls in `src/App.jsx`, with styling in `App.css` and `index.css`.

## 📋 Prerequisites

- Node.js **20.19+** or **22.12+** and npm (required by the installed Vite 8 toolchain).
- A MongoDB instance, either local or MongoDB Atlas.
- A Google Gemini API key with access to the configured models. Create a key in [Google AI Studio](https://aistudio.google.com/apikey).

## 🚀 Installation and setup

### 1. Configure the backend

From the project root:

```powershell
cd .\backend
npm install
Copy-Item .env.example .env
```

Open `backend/.env` and set `MONGO_URI`, `JWT_SECRET`, and `GEMINI_API_KEY`. The example sets `PORT=3000` to match the frontend's default API URL. The backend itself defaults to port `5000` when `PORT` is not set.

For Bash shells, use `cp .env.example .env` instead of `Copy-Item`.

### 2. Install frontend dependencies

Open a second terminal at the project root:

```powershell
cd .\frontend
npm install
```

The frontend defaults to `http://localhost:3000` for API requests. If your backend uses a different port or host, create `frontend/.env` with:

```env
VITE_API_URL=http://localhost:5000
```

Restart the Vite server after changing frontend environment variables.

## 🔐 Environment variables

The safe template is [`backend/.env.example`](backend/.env.example). Copy it to `backend/.env` and replace the placeholder values:

| Variable | Required | Description |
|---|---:|---|
| `PORT` | No | Express port. The template uses `3000`; backend fallback is `5000`. |
| `MONGO_URI` | Yes | MongoDB connection string. |
| `JWT_SECRET` | Yes | Secret used to sign and verify seven-day login tokens. Use a long, random value. |
| `GEMINI_API_KEY` | Yes | Google Gemini API key. |
| `GEMINI_MODEL` | No | Model for explanations, summaries, quizzes, flashcards, and PDF answers. Default: `gemini-3.8-flash`. |
| `GEMINI_CHAT_MODEL` | No | Model for streamed chat. Default: `gemini-3.5-flash-lite`. |

Do not commit `backend/.env`, paste credentials into issues, or expose API keys in frontend code. The optional `VITE_API_URL` belongs in `frontend/.env`; Vite exposes `VITE_` variables to browser code, so it must contain only the API base URL—not secrets.

Generate a random JWT secret locally with:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

## ▶️ Running the application

Start MongoDB and then run the backend in one terminal:

```powershell
cd .\backend
npm run dev
```

The API starts on `http://localhost:3000` when using the supplied environment template. To run without Nodemon, use `npm start`.

In another terminal, start the frontend:

```powershell
cd .\frontend
npm run dev
```

Open the local URL printed by Vite (by default, `http://localhost:5173`). The backend health endpoint is `GET http://localhost:3000/`; it returns a JSON status message after the database connection succeeds.

### Available scripts

| Directory | Command | Description |
|---|---|---|
| `backend` | `npm run dev` | Start the API with Nodemon |
| `backend` | `npm start` | Start the API with Node.js |
| `frontend` | `npm run dev` | Start the Vite development server |
| `frontend` | `npm run build` | Create the frontend production build in `frontend/dist` |
| `frontend` | `npm run preview` | Preview the production build locally |
| `frontend` | `npm run lint` | Run Oxlint on the frontend |

There is no automated test script configured in either package at this time.

## 🔌 API reference

The API is mounted at `/api`. Successful JSON responses use `{ "success": true, "data": ... }` and may include a `message`. Errors use `{ "success": false, "message": "..." }`.

All `/api/chat`, `/api/study`, and `/api/pdf` routes, plus `/api/auth/me`, require:

```http
Authorization: Bearer <token>
```

Register and login are public. JSON request bodies should use `Content-Type: application/json`, except PDF upload, which uses `multipart/form-data`.

### Authentication

| Method | Endpoint | Body | Result |
|---|---|---|---|
| `POST` | `/api/auth/register` | `{ "name": "...", "email": "...", "password": "..." }` | Creates account; returns `{ token, user }` in `data`. |
| `POST` | `/api/auth/login` | `{ "email": "...", "password": "..." }` | Returns `{ token, user }` in `data`. |
| `GET` | `/api/auth/me` | — | Returns the authenticated user in `data`. |

### Tutor chats

| Method | Endpoint | Body | Result |
|---|---|---|---|
| `POST` | `/api/chat` | `{ "message": "...", "chatId": "optional-id", "mode": "general" }` | Non-streamed reply: `{ chatId, reply }`. Mode is `general` or `tutor`; new chats default to `tutor`. |
| `POST` | `/api/chat/stream` | `{ "message": "...", "chatId": "optional-id", "mode": "general" }` | SSE stream with `chunk`, `done`, or `error` events. Mode is saved with new chats. |
| `GET` | `/api/chat` | — | Current user's chats, ordered by most recently updated. |
| `GET` | `/api/chat/:id` | — | One chat, including its messages. |
| `DELETE` | `/api/chat/:id` | — | Deletes one of the current user's chats. |

The stream emits SSE frames like `data: {"type":"chunk","text":"..."}`. A successful stream ends with a `done` event containing `chatId`; stream failures emit an `error` event.

### Study tools

| Method | Endpoint | Body | Result |
|---|---|---|---|
| `POST` | `/api/study/explain` | `{ "topic": "...", "level": "beginner" }` | `{ "answer": "..." }`. `level` defaults to `beginner`; supported UI values are `beginner`, `intermediate`, and `advanced`. |
| `POST` | `/api/study/summarize` | `{ "text": "..." }` | `{ "summary": "..." }`. |
| `POST` | `/api/study/quiz` | `{ "topic": "...", "count": 5 }` | `{ "questions": [{ "question", "options", "answerIndex", "explanation" }] }`. `count` defaults to `5`. |
| `POST` | `/api/study/flashcards` | `{ "topic": "...", "count": 8 }` | `{ "cards": [{ "front", "back" }] }`. `count` defaults to `8`. |

### PDF library

| Method | Endpoint | Body | Result |
|---|---|---|---|
| `POST` | `/api/pdf/upload` | Multipart field `file` containing a PDF | Stores extracted text and returns `{ id, filename, pages, chunkCount }`. |
| `GET` | `/api/pdf` | — | Lists the current user's PDFs. |
| `POST` | `/api/pdf/:id/ask` | `{ "question": "..." }` | `{ "answer": "...", "sources": [...] }`. |
| `DELETE` | `/api/pdf/:id` | — | Deletes one of the current user's PDF records. |

Uploads must have the `application/pdf` media type and be no larger than 10 MB. PDFs with no extractable text are rejected.

## 🖼️ Screenshots

Add current screenshots to `docs/screenshots/` and replace these placeholders:

| Workspace | Screenshot |
|---|---|
| Chat home | ![Chat home screenshot placeholder](docs/screenshots/chat-home.png) |
| AI tutor | ![AI tutor screenshot placeholder](docs/screenshots/ai-tutor.png) |
| Study studio | ![Study studio screenshot placeholder](docs/screenshots/study-studio.png) |
| PDF library | ![PDF library screenshot placeholder](docs/screenshots/pdf-library.png) |

## 🎥 Demo video

**Demo video:** `PASTE_DEMO_VIDEO_URL_HERE`

## 🌐 Live deployment

- **Frontend:** `PASTE_LIVE_FRONTEND_URL_HERE`
- **API:** `PASTE_LIVE_API_URL_HERE`

The application currently expects a reachable MongoDB instance and Gemini API key. Configure environment variables, CORS, HTTPS, and secret storage in the hosting environment before deploying.

## 🏆 Homingo Hack Days

YourMate AI is prepared for **Homingo Hack Days**. The project demonstrates a full-stack study workflow: authenticated AI chat, structured study generation, and question answering over user-provided PDFs.

> Add the official submission link, team members, track, or event-specific links here when available.

## Troubleshooting

- **The backend exits during startup:** verify MongoDB is running and `MONGO_URI` points to a reachable database.
- **The browser cannot reach the API:** confirm the backend port and set `VITE_API_URL` in `frontend/.env` to the same API origin, then restart Vite.
- **Gemini requests fail:** check `GEMINI_API_KEY`, model availability for that key, and the provider's quota.
- **A PDF upload is rejected:** use a PDF under 10 MB with the `application/pdf` media type. Image-only/scanned PDFs may not contain extractable text.

## 🤝 Contributing

Contributions and improvements are welcome:

1. Fork the repository and create a focused branch.
2. Keep changes scoped and avoid committing `.env` files, API keys, database credentials, or build output.
3. Install dependencies in the affected package (`backend` or `frontend`).
4. For frontend changes, run `npm run lint` and `npm run build` from `frontend`.
5. Describe the change, validation performed, and any required environment variables in your pull request.

## 📄 License

The backend's `package.json` declares the **ISC** license, but the repository currently has no root `LICENSE` file. Add a root license file to make the licensing of the complete project explicit before redistribution.

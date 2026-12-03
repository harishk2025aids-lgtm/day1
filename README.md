# Orbit — Gemini AI Chat

A responsive, dark-first AI chat application built with React, Tailwind CSS, Express, and the Google Gemini API. Chat state is managed with React Context; the Gemini API key is used only by the backend.

## Requirements

- Node.js 18 or later
- A Google Gemini API key

## Run locally

1. Install dependencies from the repository root:

   ```bash
   npm install
   ```

2. Create `backend/.env` from `backend/.env.example` and set `GEMINI_API_KEY` to your own key. The key must never be placed in a frontend environment variable or committed to source control.

3. Start the frontend and backend:

   ```bash
   npm run dev
   ```

4. Open the Vite URL shown in the terminal (normally `http://localhost:5173`).

The frontend sends messages to `POST /api/ai/chat`; Vite proxies that path to the Express server on port 5000. The backend validates message size and conversation history, applies a per-IP rate limit, and sends the conversation to Gemini.

## API

`POST /api/ai/chat`

```json
{
  "message": "What is a black hole?",
  "history": [
    { "role": "user", "content": "Tell me about space." },
    { "role": "model", "content": "Space contains..." }
  ]
}
```

Success response: `{ "reply": "..." }`. Invalid input returns HTTP 400; rate-limited requests return HTTP 429. Configure `CLIENT_ORIGIN` in `backend/.env` when the frontend is hosted on a different origin. `VITE_API_URL` in `frontend/.env` can point the client at a separately hosted API.
Temporary Gemini 503 responses are retried twice with backoff; if Gemini remains unavailable, the API returns HTTP 503 with a retry message.

## Notes

- Theme toggle switches between dark and light appearance; dark is the default.
- Press Enter to send, Shift+Enter for a line break.
- The API accepts messages up to 4,000 characters and up to 20 prior turns.
- Conversation history is saved in this browser's local storage (up to 100 chats); it is not synced across browsers or devices.
- In-memory rate limiting is intended for a single server instance. Use a shared store if deploying multiple API instances.

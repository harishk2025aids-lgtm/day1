# Orbit — Gemini AI Chat

A responsive, dark-first AI chat application built with React, Tailwind CSS, Express, and the Google Gemini API. Chat state is managed with React Context; the Gemini API key is used only by the backend.

## Requirements

- Node.js 18 or later
- A MongoDB instance
- A Google Gemini API key

## Run locally

1. Install dependencies from the repository root:

   ```bash
   npm install
   ```

2. Create `backend/.env` from `backend/.env.example` and configure `MONGODB_URI`, a long random `JWT_SECRET`, and `GEMINI_API_KEY`. Keep these values private and never place them in frontend environment variables or commit them to source control.

3. Ensure MongoDB is running and accessible through `MONGODB_URI`, then start the frontend and backend:

   ```bash
   npm run dev
   ```

4. Open the Vite URL shown in the terminal (normally `http://localhost:5173`).

For a local MongoDB instance without installing MongoDB on the host, start a persistent Docker container once:

```bash
docker run --detach --name day1-mongodb --publish 127.0.0.1:27017:27017 --volume day1-mongodb-data:/data/db mongo:8.0
```

The database files remain in the `day1-mongodb-data` volume. Start the existing container again with `docker start day1-mongodb`.

The frontend sends messages to `POST /api/ai/chat`; Vite proxies API requests to the Express server on port 5000. Users create an account or sign in with an email and password. Passwords are hashed before storage, and a signed token protects account and chat endpoints. Each account's chat history is stored in MongoDB and is not shared with other accounts.

## API

`POST /api/auth/register` and `POST /api/auth/login` return a signed token and user profile. Include the token as `Authorization: Bearer <token>` on authenticated requests. `GET /api/chats` loads the signed-in user's conversations; `PUT /api/chats/:id` saves a conversation.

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
- Conversation history is stored in MongoDB (up to 100 conversations per account) and is cached in the current browser. Sign in to the same account to access chats on another device.
- In-memory rate limiting is intended for a single server instance. Use a shared store if deploying multiple API instances.

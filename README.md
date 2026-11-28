# Gather private chat

A real-time, one-to-one chat app built with React, Vite, Express, and Socket.IO. Users register and sign in, search registered members by name or username, open private conversations, and return to saved message history.

## Requirements

- Node.js 18 or newer
- npm

## Run locally

Open two terminals in the project folder.

**Terminal 1 — backend:**

```powershell
cd server
npm install
npm run dev
```

**Terminal 2 — frontend:**

```powershell
cd client
npm install
npm run dev
```

Open the Vite URL printed in the client terminal (usually `http://localhost:5173`). Register two accounts in separate browser profiles or incognito windows to search for each other and test private messages.

## Configuration and data

- `client/.env` sets `VITE_SERVER_URL` (default: `http://localhost:3001`).
- `server/.env` sets `PORT`, `CLIENT_ORIGIN`, and `JWT_SECRET`.
- Comma-separated values are supported for `CLIENT_ORIGIN`.
- Set `JWT_SECRET` to a unique random value of at least 32 characters before deploying; the example value is for local development only.
- Users, conversations, and messages persist in `server/data/chat-store.json`. This file is created automatically and is ignored by Git. Set `CHAT_DATA_DIR` to use another directory.

Copy `.env.example` to `.env` when setting up a fresh environment.

## API

- `GET /api/health` — health check
- `POST /api/auth/register` and `POST /api/auth/login` — create an account or sign in
- `GET /api/auth/me` — get the signed-in user
- `GET /api/users?q=...` — search users by name or username
- `GET /api/messages/conversations` — list the signed-in user's conversations
- `POST /api/messages/conversations` with `{ "userId": "..." }` — open or create a private conversation
- `GET /api/messages/conversations/:conversationId` — read its saved messages

API and Socket.IO chat operations require a signed-in user. Only a conversation's two participants can read its messages or join its real-time socket room. Passwords are hashed before storage.

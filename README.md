# Gather private chat

A real-time, one-to-one chat app built with React, Vite, Express, and Socket.IO. Users register and sign in, search registered members by name or username, open private conversations, and return to saved message history.

https://gather-gf3i0q5ah-saivarsha.vercel.app/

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

## MongoDB Atlas configuration

1. Create a MongoDB Atlas cluster and a database user with a strong password.
2. In Atlas **Network Access**, allow the IP address of the machine running the backend.
3. In `server/.env`, set `MONGODB_URI` to the Atlas connection string and replace its database name with `gather`. For example:

   ```dotenv
   MONGODB_URI=mongodb+srv://<db_username>:<url_encoded_password>@<cluster-host>/gather?retryWrites=true&w=majority
   ```

   URL-encode special characters in the database username or password. Keep this URI private; never commit it or paste it into source files.
4. Set `JWT_SECRET` to a unique random value of at least 32 characters.
5. Start the server. It connects to MongoDB before accepting requests; `GET /api/health` reports whether the database is connected.

The client uses `VITE_SERVER_URL` in `client/.env` (default: `http://localhost:3001`). The server reads `PORT`, `CLIENT_ORIGIN`, `JWT_SECRET`, and `MONGODB_URI` from `server/.env`. Comma-separated values are supported for `CLIENT_ORIGIN`.

Copy `.env.example` to `.env` when setting up a fresh environment. Users, conversations, and messages are stored in the `gather` database, in the `users`, `conversations`, and `messages` collections. Existing data in the old local JSON store is not automatically imported into MongoDB.

## API

- `GET /api/health` — health check
- `POST /api/auth/register` and `POST /api/auth/login` — create an account or sign in
- `GET /api/auth/me` — get the signed-in user
- `GET /api/users?q=...` — search users by name or username
- `GET /api/messages/conversations` — list the signed-in user's conversations
- `POST /api/messages/conversations` with `{ "userId": "..." }` — open or create a private conversation
- `GET /api/messages/conversations/:conversationId` — read its saved messages

API and Socket.IO chat operations require a signed-in user. Only a conversation's two participants can read its messages or join its real-time socket room. Passwords are hashed before storage.

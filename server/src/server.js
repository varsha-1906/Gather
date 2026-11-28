import "dotenv/config";
import { createServer } from "node:http";
import app from "./app.js";
import configureSocket from "./sockets/chatSocket.js";

const port = Number(process.env.PORT) || 3001;
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  throw new Error("JWT_SECRET must be set to at least 32 characters in server/.env.");
}
const httpServer = createServer(app);

configureSocket(httpServer);

httpServer.listen(port, () => {
  console.log(`Chat server listening on http://localhost:${port}`);
});

function shutdown(signal) {
  console.log(`${signal} received; closing server.`);
  httpServer.close((error) => {
    if (error) {
      console.error("Failed to close the HTTP server cleanly.", error);
      process.exitCode = 1;
    }
  });
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

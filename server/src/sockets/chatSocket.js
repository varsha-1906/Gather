import { Server } from "socket.io";
import { authenticateSocket } from "../middleware/authMiddleware.js";
import { readStore, updateStore } from "../models/database.js";
import { findConversation } from "../models/Conversation.js";
import { createMessage } from "../models/Message.js";

const MAX_MESSAGE_LENGTH = 1000;

export default function configureSocket(httpServer) {
  const allowedOrigins = (process.env.CLIENT_ORIGIN || "http://localhost:5173")
    .split(",")
    .map((origin) => origin.trim());
  const io = new Server(httpServer, {
    cors: { origin: allowedOrigins, methods: ["GET", "POST"] },
  });

  io.use(authenticateSocket);
  io.on("connection", (socket) => {
    socket.on("join_conversation", async (conversationId, acknowledge) => {
      try {
        const store = await readStore();
        const conversation = findConversation(store, conversationId);
        if (!conversation || !conversation.participantIds.includes(socket.data.userId)) {
          if (typeof acknowledge === "function") acknowledge({ error: "Conversation not found." });
          return;
        }
        await socket.join(`conversation:${conversation.id}`);
        if (typeof acknowledge === "function") acknowledge({ joined: true });
      } catch (error) {
        console.error("Could not join conversation:", error);
        if (typeof acknowledge === "function") acknowledge({ error: "Could not join conversation." });
      }
    });

    socket.on("leave_conversation", (conversationId) => {
      if (typeof conversationId === "string") socket.leave(`conversation:${conversationId}`);
    });

    socket.on("send_message", async (payload = {}, acknowledge) => {
      try {
        const { conversationId, text } = payload;
        if (typeof conversationId !== "string" || typeof text !== "string") {
          if (typeof acknowledge === "function") acknowledge({ error: "A conversation and message are required." });
          return;
        }
        const normalizedText = text.trim();
        if (!normalizedText || normalizedText.length > MAX_MESSAGE_LENGTH) {
          if (typeof acknowledge === "function") acknowledge({ error: "Message must be between 1 and 1000 characters." });
          return;
        }
        const message = await updateStore((store) => {
          const conversation = findConversation(store, conversationId);
          if (!conversation || !conversation.participantIds.includes(socket.data.userId)) {
            const error = new Error("Conversation not found.");
            error.status = 404;
            throw error;
          }
          const created = createMessage(conversationId, socket.data.userId, normalizedText);
          store.messages.push(created);
          return created;
        });
        io.to(`conversation:${conversationId}`).emit("new_message", message);
        if (typeof acknowledge === "function") acknowledge({ message });
      } catch (error) {
        if (error.status) {
          if (typeof acknowledge === "function") acknowledge({ error: error.message });
          return;
        }
        console.error("Could not save chat message:", error);
        if (typeof acknowledge === "function") acknowledge({ error: "Message could not be saved." });
      }
    });
  });

  return io;
}

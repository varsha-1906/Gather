import { randomUUID } from "node:crypto";

export function createMessage(conversationId, senderId, text) {
  return {
    id: randomUUID(),
    conversationId,
    senderId,
    text,
    createdAt: new Date().toISOString(),
  };
}

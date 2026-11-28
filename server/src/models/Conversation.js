import { randomUUID } from "node:crypto";

function participantKey(firstUserId, secondUserId) {
  return [firstUserId, secondUserId].sort().join(":");
}

export function findConversation(store, conversationId) {
  return store.conversations.find((conversation) => conversation.id === conversationId) || null;
}

export function findConversationBetween(store, firstUserId, secondUserId) {
  const key = participantKey(firstUserId, secondUserId);
  return store.conversations.find(
    (conversation) => participantKey(...conversation.participantIds) === key,
  ) || null;
}

export function createConversation(firstUserId, secondUserId) {
  return {
    id: randomUUID(),
    participantIds: [firstUserId, secondUserId].sort(),
    createdAt: new Date().toISOString(),
  };
}

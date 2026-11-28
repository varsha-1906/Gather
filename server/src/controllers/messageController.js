import { readStore, updateStore } from "../models/database.js";
import { createConversation, findConversation, findConversationBetween } from "../models/Conversation.js";
import { toPublicUser } from "../models/User.js";
import httpError from "../utils/httpError.js";

function conversationForUser(store, conversationId, userId) {
  const conversation = findConversation(store, conversationId);
  if (!conversation || !conversation.participantIds.includes(userId)) {
    throw httpError(404, "Conversation not found.");
  }
  return conversation;
}

function conversationSummary(store, conversation, currentUserId) {
  const otherUserId = conversation.participantIds.find((id) => id !== currentUserId);
  const otherUser = store.users.find((user) => user.id === otherUserId);
  const lastMessage = store.messages
    .filter((message) => message.conversationId === conversation.id)
    .at(-1) || null;
  return { id: conversation.id, user: toPublicUser(otherUser), lastMessage };
}

export async function listConversations(request, response) {
  const store = await readStore();
  const conversations = store.conversations
    .filter((conversation) => conversation.participantIds.includes(request.user.id))
    .map((conversation) => conversationSummary(store, conversation, request.user.id))
    .filter((conversation) => conversation.user)
    .sort((first, second) => (second.lastMessage?.createdAt || "").localeCompare(first.lastMessage?.createdAt || ""));
  response.json({ conversations });
}

export async function openConversation(request, response) {
  const partnerId = request.body?.userId;
  if (typeof partnerId !== "string" || partnerId === request.user.id) {
    throw httpError(400, "Choose another registered user to start a conversation.");
  }
  const conversation = await updateStore((store) => {
    if (!store.users.some((user) => user.id === partnerId)) throw httpError(404, "User not found.");
    const existing = findConversationBetween(store, request.user.id, partnerId);
    if (existing) return existing;
    const created = createConversation(request.user.id, partnerId);
    store.conversations.push(created);
    return created;
  });
  const store = await readStore();
  response.status(200).json({ conversation: conversationSummary(store, conversation, request.user.id) });
}

export async function getMessages(request, response) {
  const store = await readStore();
  const conversation = conversationForUser(store, request.params.conversationId, request.user.id);
  const messages = store.messages.filter((message) => message.conversationId === conversation.id);
  response.json({ messages });
}

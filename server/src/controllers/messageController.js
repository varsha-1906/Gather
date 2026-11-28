import Conversation, {
  createConversation,
  findConversation,
  findConversationBetween,
  isValidId,
} from "../models/Conversation.js";
import Message, { toPublicMessage } from "../models/Message.js";
import User, { toPublicUser } from "../models/User.js";
import httpError from "../utils/httpError.js";

function isParticipant(conversation, userId) {
  return conversation.participantIds.some((participantId) => participantId.toString() === userId.toString());
}

async function conversationSummary(conversation, currentUserId, lastMessage = null) {
  const otherUserId = conversation.participantIds.find(
    (participantId) => participantId.toString() !== currentUserId.toString(),
  );
  const otherUser = await User.findById(otherUserId);
  return {
    id: conversation._id.toString(),
    user: toPublicUser(otherUser),
    lastMessage: lastMessage ? toPublicMessage(lastMessage) : null,
  };
}

export async function listConversations(request, response) {
  const conversations = await Conversation.find({ participantIds: request.user._id })
    .sort({ lastMessageAt: -1, createdAt: -1 });
  const summaries = await Promise.all(conversations.map(async (conversation) => {
    const lastMessage = await Message.findOne({ conversationId: conversation._id })
      .sort({ createdAt: -1, _id: -1 });
    return conversationSummary(conversation, request.user._id, lastMessage);
  }));
  response.json({
    conversations: summaries.filter((conversation) => conversation.user),
  });
}

export async function openConversation(request, response) {
  const partnerId = request.body?.userId;
  if (typeof partnerId !== "string" || !isValidId(partnerId) || partnerId === request.user._id.toString()) {
    throw httpError(400, "Choose another registered user to start a conversation.");
  }
  const partner = await User.findById(partnerId);
  if (!partner) throw httpError(404, "User not found.");

  let conversation = await findConversationBetween(request.user._id, partner._id);
  if (!conversation) {
    try {
      conversation = await createConversation(request.user._id, partner._id);
    } catch (error) {
      if (error.code !== 11000) throw error;
      conversation = await findConversationBetween(request.user._id, partner._id);
      if (!conversation) throw error;
    }
  }

  response.json({
    conversation: await conversationSummary(conversation, request.user._id),
  });
}

export async function getMessages(request, response) {
  const conversation = await findConversation(request.params.conversationId);
  if (!conversation || !isParticipant(conversation, request.user._id)) {
    throw httpError(404, "Conversation not found.");
  }
  const messages = await Message.find({ conversationId: conversation._id })
    .sort({ createdAt: 1, _id: 1 });
  response.json({ messages: messages.map(toPublicMessage) });
}

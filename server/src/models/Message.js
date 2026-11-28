import mongoose from "mongoose";

const messageSchema = new mongoose.Schema({
  conversationId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Conversation",
    required: true,
    immutable: true,
  },
  senderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    immutable: true,
  },
  text: { type: String, required: true, trim: true, maxlength: 1000 },
  createdAt: { type: Date, default: Date.now, immutable: true },
});

messageSchema.index({ conversationId: 1, createdAt: 1 });

export function toPublicMessage(message) {
  return {
    id: message._id.toString(),
    conversationId: message.conversationId.toString(),
    senderId: message.senderId.toString(),
    text: message.text,
    createdAt: new Date(message.createdAt).toISOString(),
  };
}

const Message = mongoose.models.Message || mongoose.model("Message", messageSchema);
export default Message;

import mongoose from "mongoose";

const conversationSchema = new mongoose.Schema({
  participantIds: {
    type: [{ type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }],
    required: true,
    validate: {
      validator: (participants) => participants.length === 2
        && participants[0].toString() !== participants[1].toString(),
      message: "A private conversation requires two different participants.",
    },
  },
  participantKey: { type: String, required: true, unique: true },
  lastMessageAt: { type: Date, default: null },
  createdAt: { type: Date, default: Date.now, immutable: true },
});

conversationSchema.index({ participantIds: 1 });
conversationSchema.pre("validate", function sortParticipants() {
  if (!Array.isArray(this.participantIds) || this.participantIds.length !== 2) return;
  const sortedIds = this.participantIds.map((id) => id.toString()).sort();
  this.participantIds = sortedIds.map((id) => new mongoose.Types.ObjectId(id));
  this.participantKey = sortedIds.join(":");
});

export function isValidId(id) {
  return mongoose.isValidObjectId(id);
}

export function findConversation(conversationId) {
  if (!isValidId(conversationId)) return null;
  return Conversation.findById(conversationId);
}

export function findConversationBetween(firstUserId, secondUserId) {
  const key = [firstUserId.toString(), secondUserId.toString()].sort().join(":");
  return Conversation.findOne({ participantKey: key });
}

export async function createConversation(firstUserId, secondUserId) {
  return Conversation.create({
    participantIds: [firstUserId, secondUserId],
  });
}

const Conversation = mongoose.models.Conversation || mongoose.model("Conversation", conversationSchema);
export default Conversation;

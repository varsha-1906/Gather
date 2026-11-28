import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, minlength: 2, maxlength: 60 },
  username: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 24 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 254 },
  passwordHash: { type: String, required: true, select: false },
  createdAt: { type: Date, default: Date.now, immutable: true },
});

export function toPublicUser(user) {
  if (!user) return null;
  return {
    id: user._id.toString(),
    name: user.name,
    username: user.username,
    createdAt: new Date(user.createdAt).toISOString(),
  };
}

const User = mongoose.models.User || mongoose.model("User", userSchema);
export default User;

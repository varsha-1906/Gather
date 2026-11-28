import mongoose from "mongoose";
import Conversation from "../models/Conversation.js";
import Message from "../models/Message.js";
import User from "../models/User.js";

export default async function connectDatabase() {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) {
    throw new Error("MONGODB_URI is missing. Add your MongoDB connection string to server/.env.");
  }

  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 10000,
  });
  await Promise.all([User.init(), Conversation.init(), Message.init()]);
  console.log(`Connected to MongoDB database "${mongoose.connection.name}".`);
}

export async function disconnectDatabase() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}

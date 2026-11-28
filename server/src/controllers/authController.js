import bcrypt from "bcryptjs";
import User, { toPublicUser } from "../models/User.js";
import { signToken } from "../middleware/authMiddleware.js";
import httpError from "../utils/httpError.js";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const usernamePattern = /^[a-zA-Z0-9_]{3,24}$/;

function validateRegistration({ name, username, email, password }) {
  if (typeof name !== "string" || name.trim().length < 2 || name.trim().length > 60) {
    throw httpError(400, "Name must be between 2 and 60 characters.");
  }
  if (typeof username !== "string" || !usernamePattern.test(username.trim())) {
    throw httpError(400, "Username must be 3–24 letters, numbers, or underscores.");
  }
  if (typeof email !== "string" || email.length > 254 || !emailPattern.test(email.trim())) {
    throw httpError(400, "Enter a valid email address.");
  }
  if (typeof password !== "string" || password.length < 8 || Buffer.byteLength(password, "utf8") > 72) {
    throw httpError(400, "Password must be at least 8 characters and no more than 72 bytes.");
  }
}

export async function register(request, response) {
  const { name, username, email, password } = request.body || {};
  validateRegistration({ name, username, email, password });
  const normalizedEmail = email.trim().toLowerCase();
  const normalizedUsername = username.trim().toLowerCase();
  const passwordHash = await bcrypt.hash(password, 12);
  let user;
  try {
    user = await User.create({
      name: name.trim(),
      username: normalizedUsername,
      email: normalizedEmail,
      passwordHash,
    });
  } catch (error) {
    if (error.code === 11000) throw httpError(409, "That email or username is already registered.");
    throw error;
  }

  response.status(201).json({ user: toPublicUser(user), token: signToken(user._id.toString()) });
}

export async function login(request, response) {
  const { email, password } = request.body || {};
  if (typeof email !== "string" || typeof password !== "string") {
    throw httpError(400, "Email and password are required.");
  }
  const user = await User.findOne({ email: email.trim().toLowerCase() }).select("+passwordHash");
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw httpError(401, "Email or password is incorrect.");
  }
  response.json({ user: toPublicUser(user), token: signToken(user._id.toString()) });
}

export async function currentUser(request, response) {
  response.json({ user: toPublicUser(request.user) });
}

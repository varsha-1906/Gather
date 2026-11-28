import jwt from "jsonwebtoken";
import httpError from "../utils/httpError.js";
import { readStore } from "../models/database.js";
import { findUserById } from "../models/User.js";

const jwtSecret = process.env.JWT_SECRET;

export function signToken(userId) {
  if (!jwtSecret) throw new Error("JWT_SECRET is not configured.");
  return jwt.sign({ sub: userId }, jwtSecret, { expiresIn: "7d" });
}

export async function authenticateSocket(socket, next) {
  try {
    if (!jwtSecret) throw new Error("JWT_SECRET is not configured.");
    const token = socket.handshake.auth?.token;
    if (typeof token !== "string") throw new Error("Missing token.");
    const payload = jwt.verify(token, jwtSecret);
    const store = await readStore();
    if (!findUserById(store, payload.sub)) throw new Error("User no longer exists.");
    socket.data.userId = payload.sub;
    next();
  } catch {
    next(new Error("Authentication required."));
  }
}

export default async function authMiddleware(request, _response, next) {
  try {
    if (!jwtSecret) throw new Error("JWT_SECRET is not configured.");
    const [scheme, token] = (request.headers.authorization || "").split(" ");
    if (scheme !== "Bearer" || !token) throw httpError(401, "Please sign in to continue.");
    const payload = jwt.verify(token, jwtSecret);
    const store = await readStore();
    const user = findUserById(store, payload.sub);
    if (!user) throw httpError(401, "Your account could not be found. Please sign in again.");
    request.user = user;
    next();
  } catch (error) {
    if (error.status) return next(error);
    if (error.name === "TokenExpiredError" || error.name === "JsonWebTokenError") {
      return next(httpError(401, "Your session has expired. Please sign in again."));
    }
    next(error);
  }
}

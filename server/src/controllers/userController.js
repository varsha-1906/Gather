import User, { toPublicUser } from "../models/User.js";

export async function searchUsers(request, response) {
  const query = typeof request.query.q === "string" ? request.query.q.trim().toLowerCase().slice(0, 80) : "";
  const escapedQuery = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const results = query
    ? await User.find({
      _id: { $ne: request.user._id },
      $or: [
        { name: { $regex: escapedQuery, $options: "i" } },
        { username: { $regex: escapedQuery, $options: "i" } },
      ],
    }).sort({ username: 1 }).limit(30)
    : [];
  const users = results.map(toPublicUser);
  response.json({ users });
}

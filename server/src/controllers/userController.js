import { readStore } from "../models/database.js";
import { toPublicUser } from "../models/User.js";

export async function searchUsers(request, response) {
  const query = typeof request.query.q === "string" ? request.query.q.trim().toLowerCase().slice(0, 80) : "";
  const store = await readStore();
  const users = query
    ? store.users
      .filter((user) => user.id !== request.user.id
        && (user.name.toLowerCase().includes(query) || user.username.includes(query)))
      .slice(0, 30)
      .map(toPublicUser)
    : [];
  response.json({ users });
}

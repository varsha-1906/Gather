const API_URL = import.meta.env.VITE_SERVER_URL || "http://localhost:3001";

async function request(path, { token, method = "GET", body, signal } = {}) {
  const headers = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(`${API_URL}/api${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
    signal,
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(result.error || "The request could not be completed.");
    error.status = response.status;
    throw error;
  }
  return result;
}

export const api = {
  register: (details) => request("/auth/register", { method: "POST", body: details }),
  login: (details) => request("/auth/login", { method: "POST", body: details }),
  currentUser: (token) => request("/auth/me", { token }),
  searchUsers: (token, query, signal) =>
    request(`/users?q=${encodeURIComponent(query)}`, { token, signal }),
  conversations: (token) => request("/messages/conversations", { token }),
  openConversation: (token, userId) =>
    request("/messages/conversations", { token, method: "POST", body: { userId } }),
  messages: (token, conversationId) =>
    request(`/messages/conversations/${encodeURIComponent(conversationId)}`, { token }),
};

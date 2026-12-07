const API_URL = import.meta.env.VITE_API_URL || "";

async function request(path, { token, ...options } = {}) {
  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: {
        ...(options.body ? { "Content-Type": "application/json" } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers,
      },
    });
  } catch (error) {
    if (error?.name === "AbortError") throw error;
    throw new Error("Couldn't reach the server. Check your connection and try again.");
  }

  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    const requestError = new Error(result.error || "Something went wrong. Please try again.");
    requestError.status = response.status;
    throw requestError;
  }
  return result;
}

export async function sendChatMessage({ message, history, signal, token }) {
  const result = await request("/api/ai/chat", {
    method: "POST",
    body: JSON.stringify({ message, history }),
    signal,
    token,
  });
  if (typeof result.reply !== "string" || !result.reply.trim()) {
    throw new Error("The assistant returned an empty response. Please try again.");
  }
  return result.reply;
}

export async function loadChats(token) {
  const result = await request("/api/chats", { token });
  return result.chats;
}

export function saveChat(chat, token) {
  return request(`/api/chats/${encodeURIComponent(chat.id)}`, {
    method: "PUT",
    body: JSON.stringify(chat),
    token,
  });
}

export function deleteChat(chatId, token) {
  return request(`/api/chats/${encodeURIComponent(chatId)}`, {
    method: "DELETE",
    token,
  });
}


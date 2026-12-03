const API_URL = import.meta.env.VITE_API_URL || "";

export async function sendChatMessage({ message, history }) {
  let response;
  try {
    response = await fetch(`${API_URL}/api/ai/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message, history }),
    });
  } catch {
    throw new Error("Couldn't reach the server. Check your connection and try again.");
  }

  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(result.error || "Something went wrong. Please try again.");
  }
  if (typeof result.reply !== "string" || !result.reply.trim()) {
    throw new Error("The assistant returned an empty response. Please try again.");
  }
  return result.reply;
}


import { createContext, useCallback, useEffect, useMemo, useState } from "react";
import { sendChatMessage } from "../services/chatApi.js";

export const ChatContext = createContext(null);

const STORAGE_KEY = "feedback-chat-history";
const MAX_SAVED_CHATS = 100;

function readChatState() {
  try {
    const savedState = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    const chats = Array.isArray(savedState.chats)
      ? savedState.chats.filter(
          (chat) =>
            chat &&
            typeof chat.id === "string" &&
            typeof chat.title === "string" &&
            Array.isArray(chat.messages),
        )
      : [];
    const activeChatId = chats.some((chat) => chat.id === savedState.activeChatId)
      ? savedState.activeChatId
      : chats[0]?.id ?? null;

    return { chats, activeChatId };
  } catch {
    return { chats: [], activeChatId: null };
  }
}

function makeChatTitle(message) {
  const firstLine = message.split("\n", 1)[0].trim();
  return firstLine.length > 48 ? `${firstLine.slice(0, 48)}…` : firstLine;
}

export function ChatProvider({ children }) {
  const [initialState] = useState(readChatState);
  const [chats, setChats] = useState(initialState.chats);
  const [activeChatId, setActiveChatId] = useState(initialState.activeChatId);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const activeChat = chats.find((chat) => chat.id === activeChatId) ?? null;
  const messages = activeChat?.messages ?? [];

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ chats, activeChatId }),
      );
    } catch (storageError) {
      console.error("Could not save chat history:", storageError);
    }
  }, [chats, activeChatId]);

  const clearChat = useCallback(() => {
    if (isLoading) return;
    setActiveChatId(null);
    setError("");
  }, [isLoading]);

  const selectChat = useCallback(
    (chatId) => {
      if (isLoading || !chats.some((chat) => chat.id === chatId)) return;
      setActiveChatId(chatId);
      setError("");
    },
    [chats, isLoading],
  );

  const sendMessage = useCallback(
    async (rawMessage) => {
      const content = rawMessage.trim();
      if (!content || isLoading) return;

      const userMessage = { role: "user", content, id: crypto.randomUUID() };
      const previousMessages = messages;
      const chatId = activeChatId ?? crypto.randomUUID();
      const now = Date.now();
      setChats((current) => {
        const existingChat = current.find((chat) => chat.id === chatId);
        const updatedChat = {
          id: chatId,
          title: existingChat?.title || makeChatTitle(content),
          messages: [...(existingChat?.messages ?? []), userMessage],
          updatedAt: now,
        };
        return [
          updatedChat,
          ...current.filter((chat) => chat.id !== chatId),
        ].slice(0, MAX_SAVED_CHATS);
      });
      setActiveChatId(chatId);
      setError("");
      setIsLoading(true);

      try {
        const reply = await sendChatMessage({
          message: content,
          history: previousMessages.slice(-20).map(({ role, content: text }) => ({
            role: role === "assistant" ? "model" : "user",
            content: text,
          })),
        });
        setChats((current) =>
          current.map((chat) =>
            chat.id === chatId
              ? {
                  ...chat,
                  messages: [
                    ...chat.messages,
                    { role: "assistant", content: reply, id: crypto.randomUUID() },
                  ],
                  updatedAt: Date.now(),
                }
              : chat,
          ),
        );
      } catch (requestError) {
        setError(requestError.message);
      } finally {
        setIsLoading(false);
      }
    },
    [activeChatId, isLoading, messages],
  );

  const value = useMemo(
    () => ({
      messages,
      chats,
      activeChatId,
      isLoading,
      error,
      sendMessage,
      clearChat,
      selectChat,
      setError,
    }),
    [messages, chats, activeChatId, isLoading, error, sendMessage, clearChat, selectChat],
  );

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
}


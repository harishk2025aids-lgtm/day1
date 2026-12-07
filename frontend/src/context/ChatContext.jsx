import { createContext, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useAuth } from "./AuthContext.jsx";
import { deleteChat, loadChats, saveChat, sendChatMessage } from "../services/chatApi.js";

export const ChatContext = createContext(null);

const STORAGE_KEY_PREFIX = "feedback-chat-history";
const MAX_SAVED_CHATS = 100;

function readChatState(userId) {
  try {
    const savedState = JSON.parse(
      localStorage.getItem(`${STORAGE_KEY_PREFIX}:${userId}`) || "{}",
    );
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

export function ChatProvider({ children, user }) {
  const { token, logout } = useAuth();
  const [initialState] = useState(() => readChatState(user.id));
  const [chats, setChats] = useState([]);
  const [activeChatId, setActiveChatId] = useState(null);
  const [isHistoryLoaded, setIsHistoryLoaded] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const requestRef = useRef(null);

  const activeChat = chats.find((chat) => chat.id === activeChatId) ?? null;
  const messages = activeChat?.messages ?? [];

  useEffect(() => {
    let active = true;

    async function hydrateChats() {
      try {
        const savedChats = await loadChats(token);
        const chatsToUse = savedChats.length > 0 ? savedChats : initialState.chats;

        if (savedChats.length === 0) {
          for (const chat of initialState.chats) {
            try {
              await saveChat(chat, token);
            } catch (saveError) {
              if (active) setError(`Could not sync a saved conversation: ${saveError.message}`);
            }
          }
        }

        if (!active) return;
        setChats(chatsToUse);
        setActiveChatId(
          chatsToUse.some((chat) => chat.id === initialState.activeChatId)
            ? initialState.activeChatId
            : chatsToUse[0]?.id ?? null,
        );
      } catch (loadError) {
        if (loadError.status === 401) {
          logout();
          return;
        }
        if (active) {
          setChats(initialState.chats);
          setActiveChatId(initialState.activeChatId);
          setError(`Could not load saved conversations: ${loadError.message}`);
        }
      } finally {
        if (active) setIsHistoryLoaded(true);
      }
    }

    hydrateChats();
    return () => {
      active = false;
    };
  }, [initialState, logout, token]);

  useEffect(() => {
    if (!isHistoryLoaded) return;
    try {
      localStorage.setItem(
        `${STORAGE_KEY_PREFIX}:${user.id}`,
        JSON.stringify({ chats, activeChatId }),
      );
    } catch (storageError) {
      console.error("Could not save chat history locally:", storageError);
    }
  }, [activeChatId, chats, isHistoryLoaded, user.id]);

  const clearChat = useCallback(() => {
    if (isLoading || !isHistoryLoaded) return;
    setActiveChatId(null);
    setError("");
  }, [isHistoryLoaded, isLoading]);

  const selectChat = useCallback(
    (chatId) => {
      if (isLoading || !isHistoryLoaded || !chats.some((chat) => chat.id === chatId)) return;
      setActiveChatId(chatId);
      setError("");
    },
    [chats, isHistoryLoaded, isLoading],
  );

  const sendMessage = useCallback(
    async (rawMessage) => {
      const content = rawMessage.trim();
      if (!content || isLoading || !isHistoryLoaded) return;

      const userMessage = { role: "user", content, id: crypto.randomUUID() };
      const chatId = activeChatId ?? crypto.randomUUID();
      const existingChat = chats.find((chat) => chat.id === chatId);
      const updatedChat = {
        id: chatId,
        title: existingChat?.title || makeChatTitle(content),
        messages: [...(existingChat?.messages ?? []), userMessage],
        updatedAt: Date.now(),
      };
      const nextChats = [updatedChat, ...chats.filter((chat) => chat.id !== chatId)]
        .slice(0, MAX_SAVED_CHATS);
      const removedChats = chats.filter(
        (chat) => !nextChats.some((savedChat) => savedChat.id === chat.id),
      );

      setChats(nextChats);
      setActiveChatId(chatId);
      setError("");
      setIsLoading(true);
      const controller = new AbortController();
      requestRef.current = controller;

      try {
        await saveChat(updatedChat, token);
      } catch (saveError) {
        if (saveError.status === 401) logout();
        setError(`Could not save your conversation: ${saveError.message}`);
      }

      for (const removedChat of removedChats) {
        try {
          await deleteChat(removedChat.id, token);
        } catch (deleteError) {
          if (deleteError.status === 401) logout();
          setError(`Could not remove an older conversation: ${deleteError.message}`);
        }
      }

      try {
        const reply = await sendChatMessage({
          message: content,
          history: (existingChat?.messages ?? []).slice(-20).map(({ role, content: text }) => ({
            role: role === "assistant" ? "model" : "user",
            content: text,
          })),
          signal: controller.signal,
          token,
        });
        const completedChat = {
          ...updatedChat,
          messages: [
            ...updatedChat.messages,
            { role: "assistant", content: reply, id: crypto.randomUUID() },
          ],
          updatedAt: Date.now(),
        };
        setChats((current) =>
          current.map((chat) => chat.id === chatId ? completedChat : chat),
        );
        try {
          await saveChat(completedChat, token);
        } catch (saveError) {
          if (saveError.status === 401) logout();
          setError(`Could not save the assistant's reply: ${saveError.message}`);
        }
      } catch (requestError) {
        if (requestError.name !== "AbortError") {
          if (requestError.status === 401) logout();
          setError(requestError.message);
        }
      } finally {
        if (requestRef.current === controller) {
          requestRef.current = null;
          setIsLoading(false);
        }
      }
    },
    [activeChatId, chats, isHistoryLoaded, isLoading, logout, token],
  );

  const cancelMessage = useCallback(() => {
    requestRef.current?.abort();
    requestRef.current = null;
    setIsLoading(false);
  }, []);

  const regenerateLastResponse = useCallback(() => {
    if (isLoading || !activeChat) return;
    const lastUserMessage = [...messages].reverse().find((message) => message.role === "user");
    if (lastUserMessage) sendMessage(lastUserMessage.content);
  }, [activeChat, isLoading, messages, sendMessage]);

  const value = useMemo(
    () => ({
      messages,
      chats,
      activeChatId,
      isLoading,
      isHistoryLoaded,
      error,
      sendMessage,
      clearChat,
      selectChat,
      setError,
      cancelMessage,
      regenerateLastResponse,
    }),
    [
      messages,
      chats,
      activeChatId,
      isLoading,
      isHistoryLoaded,
      error,
      sendMessage,
      clearChat,
      selectChat,
      cancelMessage,
      regenerateLastResponse,
    ],
  );

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
}

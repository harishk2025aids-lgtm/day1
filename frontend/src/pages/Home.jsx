import { useEffect, useState } from "react";
import ChatWindow from "../components/ChatWindow.jsx";
import Header from "../components/Header.jsx";
import Sidebar from "../components/Sidebar.jsx";
import { useChat } from "../hooks/useChat.js";
import { useAuth } from "../context/AuthContext.jsx";

export default function Home({ user }) {
  const { chats, activeChatId, clearChat, selectChat } = useChat();
  const { logout } = useAuth();
  const [isLight, setIsLight] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    document.documentElement.dataset.theme = isLight ? "light" : "dark";
  }, [isLight]);

  useEffect(() => {
    function handleShortcut(event) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        clearChat();
      }
      if (event.key === "Escape") setSidebarOpen(false);
    }
    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, [clearChat]);

  function newChat() {
    clearChat();
    setSidebarOpen(false);
  }

  return (
    <div className="app-shell">
      <Sidebar
        chats={chats}
        activeChatId={activeChatId}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onNewChat={newChat}
        onSelectChat={selectChat}
      />
      <div className="app-content">
        <Header
          isLight={isLight}
          onMenu={() => setSidebarOpen(true)}
          onNewChat={newChat}
          onLogout={logout}
          userEmail={user.email}
          onThemeToggle={() => setIsLight((current) => !current)}
        />
        <ChatWindow />
      </div>
    </div>
  );
}


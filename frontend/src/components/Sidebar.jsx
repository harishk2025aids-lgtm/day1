import { MessageSquare, PanelLeftClose, Sparkles } from "lucide-react";

export default function Sidebar({
  isOpen,
  onClose,
  chats,
  activeChatId,
  onSelectChat,
  onNewChat,
}) {
  return (
    <>
      <button
        aria-label="Close navigation"
        className={`sidebar-backdrop ${isOpen ? "visible" : ""}`}
        onClick={onClose}
        tabIndex={isOpen ? 0 : -1}
        type="button"
      />
      <aside className={`sidebar ${isOpen ? "sidebar-open" : ""}`}>
        <div className="sidebar-heading">
          <div className="sidebar-logo">
            <Sparkles size={17} />
          </div>
          <span>FeedBack</span>
          <button
            aria-label="Close navigation"
            className="icon-button sidebar-close"
            onClick={onClose}
            type="button"
          >
            <PanelLeftClose size={18} />
          </button>
        </div>
        <button className="sidebar-new-chat" onClick={onNewChat} type="button">
          <MessageSquare size={17} />
          <span>New conversation</span>
          <span className="shortcut">⌘ K</span>
        </button>
        <div className="sidebar-label">YOUR SPACE</div>
        <div className="history-list">
          {chats.length === 0 ? (
            <p className="history-empty">Your conversations will appear here.</p>
          ) : (
            chats.map((chat) => (
              <button
                aria-current={chat.id === activeChatId ? "page" : undefined}
                className={`history-item ${chat.id === activeChatId ? "history-active" : ""}`}
                key={chat.id}
                onClick={() => {
                  onSelectChat(chat.id);
                  onClose();
                }}
                title={chat.title}
                type="button"
              >
                <MessageSquare size={15} />
                <span>{chat.title}</span>
              </button>
            ))
          )}
        </div>
        <div className="sidebar-bottom">
          <div className="sidebar-note">
            <div className="note-icon"><Sparkles size={15} /></div>
            <div>
              <strong>Made for curious minds</strong>
              <p>Ask anything. Explore everything.</p>
            </div>
          </div>
          <span className="sidebar-version">FEEDBACK · GEMINI POWERED</span>
        </div>
      </aside>
    </>
  );
}


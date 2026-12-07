import { LogOut, Menu, Plus, Sparkles } from "lucide-react";
import ThemeToggle from "./ThemeToggle.jsx";

export default function Header({
  isLight,
  onThemeToggle,
  onNewChat,
  onMenu,
  onLogout,
  userEmail,
}) {
  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          aria-label="Open navigation"
          className="icon-button mobile-menu"
          onClick={onMenu}
          type="button"
        >
          <Menu size={19} />
        </button>
        <div className="brand-mark" aria-hidden="true">
          <Sparkles size={17} />
        </div>
        <span className="brand-name">FeedBack</span>
      </div>
      <div className="topbar-actions">
        <span className="account-email" title={userEmail}>{userEmail}</span>
        <button aria-label="Sign out" className="icon-button logout-button" onClick={onLogout} type="button">
          <LogOut size={16} />
        </button>
        <button className="new-chat-button" onClick={onNewChat} type="button">
          <Plus size={16} />
          <span>New chat</span>
        </button>
        <ThemeToggle isLight={isLight} onToggle={onThemeToggle} />
      </div>
    </header>
  );
}


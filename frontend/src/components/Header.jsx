import { Menu, Plus, Sparkles } from "lucide-react";
import ThemeToggle from "./ThemeToggle.jsx";

export default function Header({ isLight, onThemeToggle, onNewChat, onMenu }) {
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
        <span className="brand-name">Feedback</span>
        <span className="model-pill">Gemini</span>
      </div>
      <div className="topbar-actions">
        <button className="new-chat-button" onClick={onNewChat} type="button">
          <Plus size={16} />
          <span>New chat</span>
        </button>
        <ThemeToggle isLight={isLight} onToggle={onThemeToggle} />
      </div>
    </header>
  );
}


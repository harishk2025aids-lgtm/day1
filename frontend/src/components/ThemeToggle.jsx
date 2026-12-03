import { Moon, Sun } from "lucide-react";

export default function ThemeToggle({ isLight, onToggle }) {
  return (
    <button
      aria-label={`Switch to ${isLight ? "dark" : "light"} mode`}
      className="icon-button"
      onClick={onToggle}
      title={`Switch to ${isLight ? "dark" : "light"} mode`}
      type="button"
    >
      {isLight ? <Moon size={18} /> : <Sun size={18} />}
    </button>
  );
}


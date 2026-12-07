import { ArrowUp, Square } from "lucide-react";
import { useRef, useState } from "react";

export default function ChatInput({ disabled, onSend, onStop }) {
  const [value, setValue] = useState("");
  const textareaRef = useRef(null);
  const canSend = value.trim().length > 0 && !disabled;

  function submit(event) {
    event.preventDefault();
    if (!canSend) return;
    onSend(value);
    setValue("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  }

  function updateValue(event) {
    setValue(event.target.value.slice(0, 4000));
    event.target.style.height = "auto";
    event.target.style.height = `${Math.min(event.target.scrollHeight, 160)}px`;
  }

  function handleKeyDown(event) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      event.currentTarget.form?.requestSubmit();
    }
  }

  return (
    <form className="composer" onSubmit={submit}>
      <textarea
        aria-label="Message FeedBack"
        autoComplete="off"
        maxLength={4000}
        onChange={updateValue}
        onKeyDown={handleKeyDown}
        placeholder="Ask FeedBack"
        ref={textareaRef}
        rows={1}
        value={value}
      />
      <div className="composer-footer">
        <div className="composer-hint">
          <span className="composer-status-dot" />
          <span>FeedBack can ask clarifying questions</span>
        </div>
        <div className="composer-send-area">
          <span className="character-count">{value.length}/4000</span>
          {disabled ? (
          <button
            aria-label="Stop generating"
            className="send-button stop-button"
            onClick={onStop}
            type="button"
          >
            <Square size={12} fill="currentColor" />
          </button>
          ) : (
          <button
            aria-label="Send message"
            className={`send-button ${canSend ? "send-ready" : ""}`}
            disabled={!canSend}
            type="submit"
          >
            <ArrowUp size={18} />
          </button>
          )}
        </div>
      </div>
    </form>
  );
}


import { Bot, Check, Copy, UserRound } from "lucide-react";
import { useState } from "react";

export default function ChatMessage({ message }) {
  const [copied, setCopied] = useState(false);
  const isAssistant = message.role === "assistant";

  async function copyMessage() {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  }

  return (
    <article className={`message-row ${isAssistant ? "assistant-row" : "user-row"}`}>
      {isAssistant ? (
        <div className="message-avatar assistant-avatar"><Bot size={17} /></div>
      ) : (
        <div className="message-avatar user-avatar"><UserRound size={16} /></div>
      )}
      <div className="message-body">
        <div className="message-author">{isAssistant ? "Feedback" : "You"}</div>
        <div className="message-content">{message.content}</div>
        {isAssistant && (
          <button
            aria-label={copied ? "Copied" : "Copy response"}
            className="copy-button"
            onClick={copyMessage}
            type="button"
          >
            {copied ? <Check size={14} /> : <Copy size={14} />}
            <span>{copied ? "Copied" : "Copy"}</span>
          </button>
        )}
      </div>
    </article>
  );
}


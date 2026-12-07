import { Check, Copy, RotateCcw, ThumbsDown, ThumbsUp } from "lucide-react";
import { useState } from "react";

export default function ChatMessage({ message, onRegenerate }) {
  const [copied, setCopied] = useState(false);
  const [feedback, setFeedback] = useState("");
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
      <div className="message-body">
        {isAssistant && <div className="gemini-mark" aria-label="FeedBack">✦</div>}
        <div className="message-content">{message.content}</div>
        {isAssistant && (
          <div className="message-actions">
            <button aria-label={copied ? "Copied" : "Copy response"} className="action-button" onClick={copyMessage} type="button">
              {copied ? <Check size={15} /> : <Copy size={15} />}
            </button>
            <button aria-label="Good response" className={`action-button ${feedback === "up" ? "active" : ""}`} onClick={() => setFeedback(feedback === "up" ? "" : "up")} type="button">
              <ThumbsUp size={15} />
            </button>
            <button aria-label="Poor response" className={`action-button ${feedback === "down" ? "active" : ""}`} onClick={() => setFeedback(feedback === "down" ? "" : "down")} type="button">
              <ThumbsDown size={15} />
            </button>
            {onRegenerate && (
              <button aria-label="Regenerate response" className="action-button" onClick={onRegenerate} type="button">
                <RotateCcw size={15} />
              </button>
            )}
          </div>
        )}
      </div>
    </article>
  );
}


import { Bot } from "lucide-react";

export default function TypingIndicator() {
  return (
    <div aria-label="Feedback is thinking" className="message-row assistant-row" role="status">
      <div className="message-avatar assistant-avatar"><Bot size={17} /></div>
      <div className="typing-bubble">
        <span />
        <span />
        <span />
      </div>
    </div>
  );
}


export default function TypingIndicator() {
  return (
    <div aria-label="FeedBack is thinking" className="message-row assistant-row" role="status">
      <div className="gemini-mark" aria-label="FeedBack">✦</div>
      <div className="typing-bubble">
        <span /><span /><span />
      </div>
    </div>
  );
}


import { useEffect, useRef } from "react";
import { useChat } from "../hooks/useChat.js";
import ChatInput from "./ChatInput.jsx";
import ChatMessage from "./ChatMessage.jsx";
import TypingIndicator from "./TypingIndicator.jsx";

const suggestions = [
  { eyebrow: "GET CREATIVE", title: "Give me a fresh perspective", prompt: "Give me a fresh perspective on how to build a creative habit." },
  { eyebrow: "LEARN SOMETHING", title: "Explain a big idea simply", prompt: "Explain how neural networks learn, as if I were a curious beginner." },
  { eyebrow: "GET IT DONE", title: "Help me plan my week", prompt: "Help me create a balanced, realistic plan for my week." },
];

export default function ChatWindow() {
  const {
    messages,
    isLoading,
    isHistoryLoaded,
    error,
    sendMessage,
    setError,
    cancelMessage,
  } = useChat();
  const bottomRef = useRef(null);
  const isEmpty = messages.length === 0;

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, isLoading]);

  return (
    <main className="chat-main">
      <div className={`chat-scroll ${isEmpty ? "chat-scroll-empty" : ""}`}>
        {isEmpty ? (
          <section className="welcome">
            <div className="welcome-orb">
              <span className="orb-ring orb-ring-one" />
              <span className="orb-ring orb-ring-two" />
              <span className="orb-core" />
            </div>
            <div className="welcome-eyebrow"><span /> YOUR THOUGHT PARTNER</div>
            <h1>A little more <em>curious.</em></h1>
            <p className="welcome-copy">
              Big questions, little ideas, half-formed thoughts.<br className="desktop-break" />
              Whatever’s on your mind, start here.
            </p>
            <div className="suggestion-grid">
              {suggestions.map((suggestion, index) => (
                <button
                  className="suggestion-card"
                  key={suggestion.eyebrow}
                  disabled={!isHistoryLoaded}
                  onClick={() => sendMessage(suggestion.prompt)}
                  type="button"
                >
                  <span className={`suggestion-number suggestion-number-${index + 1}`}>0{index + 1}</span>
                  <span className="suggestion-eyebrow">{suggestion.eyebrow}</span>
                  <span className="suggestion-title">{suggestion.title}</span>
                  <span className="suggestion-arrow">↗</span>
                </button>
              ))}
            </div>
          </section>
        ) : (
          <div className="message-list">
            {messages.map((message) => (
              <ChatMessage
                key={message.id}
                message={message}
              />
            ))}
            {isLoading && <TypingIndicator />}
            {error && (
              <div className="error-banner" role="alert">
                <span>{error}</span>
                <button onClick={() => setError("")} type="button">Dismiss</button>
              </div>
            )}
            <div ref={bottomRef} />
          </div>
        )}
      </div>
      <div className="composer-wrap">
        {isEmpty && error && <div className="error-banner composer-error" role="alert">{error}</div>}
        <ChatInput
          disabled={isLoading || !isHistoryLoaded}
          onSend={sendMessage}
          onStop={cancelMessage}
        />
        <p className="disclaimer">FeedBack can make mistakes, so double-check important information.</p>
      </div>
    </main>
  );
}


import { ArrowDown, ArrowLeft, MessageCircle, ShieldCheck } from "lucide-react";
import { useEffect, useRef } from "react";
import useDirectChat from "../hooks/useDirectChat.js";
import MessageInput from "./MessageInput.jsx";

function formatTime(value) {
  return new Date(value).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

export default function ChatWindow({ token, currentUser, conversation, onMessage, onBack }) {
  const { messages, ready, error, sendMessage } = useDirectChat({ token, conversation, onMessage });
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages]);

  if (!conversation) {
    return (
      <section className="conversation-empty">
        <div className="empty-illustration"><MessageCircle size={29} /></div>
        <span className="section-label">A LITTLE SPACE JUST FOR YOU TWO</span>
        <h1>Good conversations<br />start with hello.</h1>
        <p>Search for a person or open a conversation to pick up where you left off.</p>
        <span className="empty-scroll"><ArrowDown size={15} /> Your chats are on the left</span>
      </section>
    );
  }

  return (
    <section className="conversation-panel">
      <header className="conversation-header">
        <button className="back-to-chats" onClick={onBack} type="button" aria-label="Back to conversations">
          <ArrowLeft size={18} />
        </button>
        <div className="avatar conversation-avatar">{conversation.user.name.slice(0, 1).toUpperCase()}</div>
        <div className="conversation-person">
          <h1>{conversation.user.name}</h1>
          <p>@{conversation.user.username}</p>
        </div>
        <span className="private-badge"><ShieldCheck size={14} /> Private conversation</span>
      </header>
      <div className="conversation-messages" aria-live="polite">
        <div className="conversation-intro">
          <div className="avatar intro-avatar">{conversation.user.name.slice(0, 1).toUpperCase()}</div>
          <h2>{conversation.user.name}</h2>
          <p>@{conversation.user.username}</p>
          <span>You’re at the beginning of your private conversation.</span>
        </div>
        {messages.map((message) => {
          const own = message.senderId === currentUser.id;
          return (
            <article className={`direct-message ${own ? "mine" : ""}`} key={message.id}>
              {!own && <span className="avatar message-avatar">{conversation.user.name.slice(0, 1).toUpperCase()}</span>}
              <div className="direct-message-body">
                <div className="direct-message-meta">
                  <strong>{own ? "You" : conversation.user.name}</strong><time>{formatTime(message.createdAt)}</time>
                </div>
                <p>{message.text}</p>
              </div>
            </article>
          );
        })}
        <div ref={bottomRef} />
      </div>
      {error && <p className="conversation-error" role="alert">{error}</p>}
      <MessageInput onSend={sendMessage} disabled={!ready} />
    </section>
  );
}

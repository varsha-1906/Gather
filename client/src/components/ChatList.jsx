import { MessageCircle } from "lucide-react";

export default function ChatList({ conversations, selectedId, onSelect }) {
  return (
    <section className="chat-list-section">
      <div className="section-label chat-list-heading"><span>YOUR CONVERSATIONS</span><span>{conversations.length}</span></div>
      {conversations.length === 0 ? (
        <div className="empty-chats"><div><MessageCircle size={19} /></div><strong>No conversations yet</strong><span>Search for someone to say hello.</span></div>
      ) : (
        <div className="chat-list">
          {conversations.map((conversation) => (
            <button
              className={`chat-list-item ${selectedId === conversation.id ? "selected" : ""}`}
              key={conversation.id}
              onClick={() => onSelect(conversation)}
              type="button"
            >
              <span className="avatar">{conversation.user.name.slice(0, 1).toUpperCase()}</span>
              <span className="chat-list-copy">
                <strong>{conversation.user.name}</strong>
                <small>{conversation.lastMessage?.text || "Start a conversation"}</small>
              </span>
              <span className="chat-list-handle">@{conversation.user.username}</span>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}

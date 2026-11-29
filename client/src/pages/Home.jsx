import { useCallback, useEffect, useState } from "react";
import { MessageCircle, Sparkles } from "lucide-react";
import ChatList from "../components/ChatList.jsx";
import ChatWindow from "../components/ChatWindow.jsx";
import Navbar from "../components/Navbar.jsx";
import UserSearch from "../components/UserSearch.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { api } from "../services/api.js";
import { connectSocket, disconnectSocket } from "../services/socket.js";

export default function Home() {
  const { user, token } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    connectSocket(token);
    return disconnectSocket;
  }, [token]);

  useEffect(() => {
    let active = true;
    api.conversations(token)
      .then(({ conversations: loaded }) => {
        if (active) setConversations(loaded);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [token]);

  const handleMessage = useCallback((message) => {
    setConversations((current) => {
      const found = current.some((item) => item.id === message.conversationId);
      if (!found) return current;
      return current
        .map((item) => item.id === message.conversationId ? { ...item, lastMessage: message } : item)
        .sort((first, second) => (second.lastMessage?.createdAt || "").localeCompare(first.lastMessage?.createdAt || ""));
    });
  }, []);

  async function selectUser(selectedUser) {
    setError("");
    try {
      const { conversation } = await api.openConversation(token, selectedUser.id);
      setConversations((current) => [
        conversation,
        ...current.filter((item) => item.id !== conversation.id),
      ]);
      setSelectedConversation(conversation);
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  return (
    <main className="home-page">
      <Navbar />
      <div className={`home-layout ${selectedConversation ? "has-selected-conversation" : ""}`}>
        <aside className="people-sidebar">
          <div className="sidebar-welcome">
            <span className="welcome-sparkle"><Sparkles size={16} /></span>
            <p>Good to see you,</p>
            <h1>{user.name.split(" ")[0]}<span>.</span></h1>
            <small>A little space for good conversations.</small>
          </div>
          <UserSearch token={token} onSelect={selectUser} />
          {error && <p className="home-error" role="alert">{error}</p>}
          <ChatList
            conversations={conversations}
            selectedId={selectedConversation?.id}
            onSelect={setSelectedConversation}
          />
          <div className="sidebar-footer"><MessageCircle size={15} /> Private chats stay between you two.</div>
        </aside>
        <section className="main-chat-area">
          {loading ? (
            <div className="chat-loading"><span className="loading-mark">g.</span><p>Finding your conversations…</p></div>
          ) : (
            <ChatWindow
              key={selectedConversation?.id || "empty"}
              token={token}
              currentUser={user}
              conversation={selectedConversation}
              onMessage={handleMessage}
              onBack={() => setSelectedConversation(null)}
            />
          )}
        </section>
      </div>
    </main>
  );
}

import { useCallback, useEffect, useState } from "react";
import { api } from "../services/api.js";
import { socket } from "../services/socket.js";

function mergeMessages(current, incoming) {
  const byId = new Map(current.map((message) => [message.id, message]));
  for (const message of incoming) byId.set(message.id, message);
  return [...byId.values()].sort((first, second) => first.createdAt.localeCompare(second.createdAt));
}

export default function useDirectChat({ token, conversation, onMessage }) {
  const [messages, setMessages] = useState([]);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setMessages([]);
    setError("");
    setReady(false);
    if (!conversation) return undefined;

    let active = true;
    let loadingHistory = false;
    const conversationId = conversation.id;

    async function joinAndLoad() {
      if (loadingHistory || !socket.connected) return;
      loadingHistory = true;
      try {
        const joined = await new Promise((resolve, reject) => {
          socket.timeout(5000).emit("join_conversation", conversationId, (timeoutError, result) => {
            if (timeoutError) {
              reject(new Error("Could not connect to this conversation. Please try again."));
              return;
            }
            if (result?.error) reject(new Error(result.error));
            else resolve(result);
          });
        });
        if (!joined?.joined) throw new Error("Could not join this conversation.");
        const history = await api.messages(token, conversationId);
        if (!active) return;
        setMessages((current) => mergeMessages(current, history.messages));
        setReady(true);
        setError("");
      } catch (joinError) {
        if (active) setError(joinError.message);
      } finally {
        loadingHistory = false;
      }
    }

    function handleMessage(message) {
      if (message.conversationId !== conversationId) return;
      setMessages((current) => mergeMessages(current, [message]));
      onMessage(message);
    }

    socket.on("new_message", handleMessage);
    socket.on("connect", joinAndLoad);
    if (socket.connected) joinAndLoad();

    return () => {
      active = false;
      socket.off("new_message", handleMessage);
      socket.off("connect", joinAndLoad);
      if (socket.connected) socket.emit("leave_conversation", conversationId);
    };
  }, [conversation, onMessage, token]);

  const sendMessage = useCallback((text) => {
    if (!ready || !socket.connected) return false;
    setError("");
    return new Promise((resolve, reject) => {
      socket.timeout(5000).emit("send_message", { conversationId: conversation.id, text }, (timeoutError, result) => {
        if (timeoutError) {
          const sendError = new Error("Message could not be sent. Please try again.");
          setError(sendError.message);
          reject(sendError);
        } else if (result?.error) {
          const sendError = new Error(result.error);
          setError(sendError.message);
          reject(sendError);
        } else {
          resolve(true);
        }
      });
    });
  }, [conversation, ready]);

  return { messages, ready, error, sendMessage };
}

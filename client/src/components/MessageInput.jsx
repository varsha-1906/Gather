import { useState } from "react";
import { Send } from "lucide-react";

const MAX_LENGTH = 1000;

export default function MessageInput({ onSend, disabled }) {
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);

  async function submit(event) {
    event.preventDefault();
    const message = text.trim();
    if (!message || disabled || sending) return;
    setSending(true);
    try {
      if (await onSend(message)) setText("");
    } catch {
      // The chat displays the send error; keep the draft available for retry.
    } finally {
      setSending(false);
    }
  }

  return (
    <form className="direct-composer" onSubmit={submit}>
      <textarea
        aria-label="Write a private message"
        disabled={disabled}
        maxLength={MAX_LENGTH}
        onChange={(event) => setText(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter" && !event.shiftKey) {
            event.preventDefault();
            void submit(event);
          }
        }}
        placeholder={disabled ? "Connecting to this conversation…" : "Write a message…"}
        rows={1}
        value={text}
      />
      <button type="submit" disabled={disabled || sending || !text.trim()} aria-label="Send message"><Send size={17} /></button>
      <small><kbd>Enter</kbd> to send · <kbd>Shift + Enter</kbd> for a new line</small>
    </form>
  );
}

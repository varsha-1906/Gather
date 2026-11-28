import { useState } from "react";
import { Smile, Send } from "lucide-react";

const MAX_LENGTH = 1000;
const EMOJIS = [
  "😀", "😃", "😄", "😁", "😆", "😅", "😂", "🙂", "😉", "😊",
  "🥰", "😍", "😘", "😋", "😎", "🤩", "🥳", "🤗", "🤔", "🤭",
  "😴", "😭", "😮", "😅", "😬", "🙄", "😌", "😔", "😤", "🤯",
  "👋", "🙌", "👏", "🤝", "👍", "👎", "👌", "✌️", "🤞", "🙏",
  "💪", "🫶", "❤️", "🧡", "💛", "💚", "💙", "💜", "🖤", "💕",
  "💯", "✨", "🎉", "🎊", "🔥", "⭐", "🌈", "☀️", "☕", "🌻",
];

export default function MessageInput({ onSend, disabled }) {
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [emojiPickerOpen, setEmojiPickerOpen] = useState(false);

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

  function insertEmoji(emoji) {
    setText((current) => {
      if (current.length + emoji.length > MAX_LENGTH) return current;
      return current + emoji;
    });
    setEmojiPickerOpen(false);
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
          if (event.key === "Escape") setEmojiPickerOpen(false);
        }}
        placeholder={disabled ? "Connecting to this conversation…" : "Write a message…"}
        rows={1}
        value={text}
      />
      <div className="emoji-picker-wrap">
        {emojiPickerOpen && (
          <div className="emoji-picker" role="group" aria-label="Choose an emoji">
            <p>Pick an emoji</p>
            <div className="emoji-grid">
              {EMOJIS.map((emoji, index) => (
                <button
                  aria-label={`Insert emoji ${emoji}`}
                  key={`${emoji}-${index}`}
                  onClick={() => insertEmoji(emoji)}
                  type="button"
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>
        )}
        <button
          aria-expanded={emojiPickerOpen}
          aria-label={emojiPickerOpen ? "Close emoji picker" : "Choose an emoji"}
          className={`emoji-toggle ${emojiPickerOpen ? "is-open" : ""}`}
          disabled={disabled}
          onClick={() => setEmojiPickerOpen((open) => !open)}
          type="button"
        >
          <Smile size={19} />
        </button>
      </div>
      <button type="submit" disabled={disabled || sending || !text.trim()} aria-label="Send message"><Send size={17} /></button>
      <small><kbd>Enter</kbd> to send · <kbd>Shift + Enter</kbd> for a new line</small>
    </form>
  );
}

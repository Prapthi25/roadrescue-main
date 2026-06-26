import { useState, useEffect, useRef } from "react";
import { sendMessage, subscribeToMessages, ChatMessage } from "@/lib/db";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MessageCircle, Send } from "lucide-react";

interface ChatBoxProps {
  requestId: string;
  userId: string;
  userName: string;
  recipientName: string;
}

export default function ChatBox({ requestId, userId, userName, recipientName }: ChatBoxProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState("");
  const [sending, setSending] = useState(false);
  // Attach ref directly to a plain <div> — NOT to ScrollArea
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const unsubscribe = subscribeToMessages(requestId, setMessages);
    return () => unsubscribe();
  }, [requestId]);

  // Scroll to bottom whenever new messages arrive
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = inputText.trim();
    if (!text || sending) return;

    setSending(true);
    setInputText(""); // clear immediately for snappy UX
    try {
      await sendMessage(requestId, userId, userName, text);
    } catch (error) {
      console.error("Failed to send message", error);
      // Restore text on failure so user doesn't lose it
      setInputText(text);
    } finally {
      setSending(false);
      // Re-focus input so user can keep typing
      inputRef.current?.focus();
    }
  };

  // Allow pressing Enter to send (Shift+Enter for newline)
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage(e as any);
    }
  };

  return (
    <div className="flex flex-col rounded-xl border border-primary/10 shadow-md bg-white overflow-hidden" style={{ height: "380px" }}>
      {/* Header */}
      <div className="flex items-center gap-2 px-4 py-3 border-b bg-primary/5 flex-shrink-0">
        <MessageCircle className="h-4 w-4 text-accent" />
        <span className="text-sm font-bold text-primary">Chat with {recipientName}</span>
        <span className="ml-auto w-2 h-2 bg-green-500 rounded-full animate-pulse" title="Online" />
      </div>

      {/* Messages — scrollable area using a plain div with overflow-y-auto */}
      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3 min-h-0">
        {messages.length === 0 && (
          <p className="text-center text-gray-400 text-xs pt-8">
            No messages yet. Say hello! 👋
          </p>
        )}

        {messages.map((msg) => {
          const isMe = msg.senderId === userId;
          return (
            <div key={msg.id} className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}>
              <div
                className={`max-w-[78%] px-3 py-2 rounded-2xl text-sm leading-relaxed ${
                  isMe
                    ? "bg-primary text-white rounded-tr-sm"
                    : "bg-gray-100 text-gray-800 rounded-tl-sm"
                }`}
              >
                {msg.text}
              </div>
              <span className="text-[10px] text-gray-400 mt-1 px-1">
                {isMe ? "You" : msg.senderName}
                {" · "}
                {msg.createdAt
                  ? new Date(msg.createdAt.toDate()).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })
                  : "Just now"}
              </span>
            </div>
          );
        })}

        {/* Invisible anchor — scroll here on new messages */}
        <div ref={bottomRef} />
      </div>

      {/* Input bar — always pinned to bottom */}
      <form
        onSubmit={handleSendMessage}
        className="flex gap-2 px-3 py-2 border-t bg-gray-50 flex-shrink-0"
      >
        <Input
          ref={inputRef}
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type a message..."
          className="flex-1 bg-white border-gray-200 text-sm"
          autoComplete="off"
          disabled={sending}
        />
        <Button
          type="submit"
          size="icon"
          className="bg-accent text-accent-foreground shrink-0 hover:bg-accent/90"
          disabled={sending || !inputText.trim()}
        >
          <Send className="h-4 w-4" />
        </Button>
      </form>
    </div>
  );
}

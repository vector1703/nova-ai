
import { useState, useEffect, useRef } from "react";

export default function Chat({
  messages,
  onSend,
  loading,
  activeChat,
}) {
  const [input, setInput] = useState("");
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, loading]);

  async function handleSubmit(e) {
    e.preventDefault();

    const text = input.trim();

    if (!text || loading) return;

    setInput("");
    await onSend(text);
  }

  return (
    <div className="flex flex-col h-full bg-zinc-950">

      <header className="h-16 border-b border-zinc-800 flex items-center px-5 justify-between">
        <h2 className="font-semibold">Nova AI</h2>
        <span className="text-xs text-green-400">
          AI Assistant
        </span>
      </header>

      <div className="flex-1 overflow-y-auto p-5 space-y-6">

        {messages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-center">
            <h1 className="text-3xl font-bold mb-3">
              What can I help with?
            </h1>
            <p className="text-zinc-400">
              Ask anything and start a conversation.
            </p>
          </div>
        )}

        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${
              msg.role === "user"
                ? "justify-end"
                : "justify-start"
            }`}
          >
            <div
              className={`max-w-[85%] whitespace-pre-wrap rounded-2xl p-4 ${
                msg.role === "user"
                  ? "bg-blue-600"
                  : "bg-zinc-800"
              }`}
            >
              {msg.content}
            </div>
          </div>
        ))}

        {loading && (
          <p className="text-zinc-400 animate-pulse">
            Nova AI is thinking...
          </p>
        )}

        <div ref={bottomRef} />
      </div>

      <form
        onSubmit={handleSubmit}
        className="p-4 border-t border-zinc-800"
      >
        <div className="max-w-4xl mx-auto flex gap-2 bg-zinc-900 rounded-2xl p-2 border border-zinc-700">

          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Message Nova AI..."
            className="flex-1 bg-transparent p-3 outline-none min-w-0"
          />

          <button
            disabled={loading || !input.trim()}
            className="bg-blue-600 px-5 rounded-xl disabled:opacity-40"
          >
            Send
          </button>
        </div>
      </form>

    </div>
  );
}


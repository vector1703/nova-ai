
export default function Sidebar({
  conversations,
  activeChat,
  onNewChat,
  onSelectChat,
  onDeleteChat,
  onLogout,
}) {
  return (
    <aside className="w-64 bg-zinc-900 border-r border-zinc-800 h-full flex flex-col p-4">

      <h1 className="text-2xl font-bold mb-6">
        Nova AI
      </h1>

      <button
        onClick={onNewChat}
        className="bg-blue-600 p-3 rounded-lg mb-5"
      >
        + New Chat
      </button>

      <p className="text-xs text-zinc-500 mb-3">
        YOUR CONVERSATIONS
      </p>

      <div className="flex-1 overflow-y-auto space-y-2">
        {conversations.map((chat) => (
          <div
            key={chat.id}
            className={`flex items-center gap-1 rounded-lg ${
              activeChat === chat.id
                ? "bg-zinc-700"
                : "hover:bg-zinc-800"
            }`}
          >
            <button
              onClick={() => onSelectChat(chat.id)}
              className="flex-1 text-left p-3 truncate text-sm"
            >
              {chat.title}
            </button>

            <button
              onClick={() => onDeleteChat(chat.id)}
              className="px-2 text-zinc-400 hover:text-red-400"
              title="Delete chat"
            >
              ×
            </button>
          </div>
        ))}
      </div>

      <button
        onClick={onLogout}
        className="border border-zinc-700 p-3 rounded-lg mt-4"
      >
        Logout
      </button>
    </aside>
  );
}


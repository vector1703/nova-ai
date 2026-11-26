
import { useEffect, useState } from "react";
import { supabase } from "./lib/supabase";
import Auth from "./components/Auth";
import Chat from "./components/chat";
import Sidebar from "./components/Sidebar";

export default function App() {
  const [user, setUser] = useState(null);
  const [conversations, setConversations] = useState([]);
  const [activeChat, setActiveChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [ready, setReady] = useState(false);

  // Authentication
  useEffect(() => {
    let mounted = true;

    supabase.auth.getSession().then(({ data }) => {
      if (mounted) {
        setUser(data.session?.user ?? null);
        setReady(true);
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  // Load conversations
  async function loadConversations() {
    const { data, error } = await supabase
      .from("conversations")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error(error);
      return;
    }

    setConversations(data ?? []);
  }

  useEffect(() => {
    if (user) {
      loadConversations();
    } else {
      setConversations([]);
      setMessages([]);
      setActiveChat(null);
    }
  }, [user]);

  // Load selected conversation
  async function selectChat(id) {
    setActiveChat(id);
    setMessages([]);

    const { data, error } = await supabase
      .from("messages")
      .select("*")
      .eq("conversation_id", id)
      .order("created_at", { ascending: true });

    if (error) {
      console.error(error);
      return;
    }

    setMessages(data ?? []);
  }

  // Start new conversation
  function newChat() {
    setActiveChat(null);
    setMessages([]);
  }

  // Send message
  async function sendMessage(text) {
    setLoading(true);

    try {
      let chatId = activeChat;
      let currentMessages = [...messages];

      // Create conversation when needed
      if (!chatId) {
        const { data, error } = await supabase
          .from("conversations")
          .insert({
            user_id: user.id,
            title: text.slice(0, 40),
          })
          .select()
          .single();

        if (error) throw error;

        chatId = data.id;
        setActiveChat(chatId);
        setConversations((prev) => [data, ...prev]);
      }

      // Save user message
      const userMessage = {
        id: crypto.randomUUID(),
        role: "user",
        content: text,
      };

      const { error: saveError } = await supabase
        .from("messages")
        .insert({
          conversation_id: chatId,
          user_id: user.id,
          role: "user",
          content: text,
        });

      if (saveError) throw saveError;

      currentMessages = [...currentMessages, userMessage];
      setMessages(currentMessages);

      // Request AI response
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages: currentMessages.map(({ role, content }) => ({
            role,
            content,
          })),
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "AI request failed");
      }

      // Save AI response
      const { data: savedReply, error: replyError } =
        await supabase
          .from("messages")
          .insert({
            conversation_id: chatId,
            user_id: user.id,
            role: "assistant",
            content: result.reply,
          })
          .select()
          .single();

      if (replyError) throw replyError;

      setMessages((prev) => [...prev, savedReply]);

    } catch (error) {
      console.error(error);
      alert(error.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  // Delete conversation
  async function deleteChat(id) {
    const { error } = await supabase
      .from("conversations")
      .delete()
      .eq("id", id);

    if (error) {
      alert(error.message);
      return;
    }

    setConversations((prev) =>
      prev.filter((chat) => chat.id !== id)
    );

    if (activeChat === id) {
      newChat();
    }
  }

  async function logout() {
    await supabase.auth.signOut();
  }

  if (!ready) {
    return (
      <div className="h-screen flex items-center justify-center">
        Loading Nova AI...
      </div>
    );
  }

  if (!user) {
    return <Auth />;
  }

  return (
    <main className="h-screen flex overflow-hidden">

      <div className="hidden md:block">
        <Sidebar
          conversations={conversations}
          activeChat={activeChat}
          onNewChat={newChat}
          onSelectChat={selectChat}
          onDeleteChat={deleteChat}
          onLogout={logout}
        />
      </div>

      <section className="flex-1 min-w-0">
        <Chat
          messages={messages}
          onSend={sendMessage}
          loading={loading}
          activeChat={activeChat}
        />
      </section>

    </main>
  );
}


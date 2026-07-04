import { useState } from "react";
import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";
import Chat from "./components/chat";
import ResumeMode from "./components/ResumeMode";
import "./App.css";

const createEmptyChat = (title = "Jarvis Assistant") => ({
  id: Date.now() + Math.random(),
  title,
  messages: [{ sender: "bot", text: "Hello 👋 I am Jarvis Assistant. How can I help you today?" }],
});

function App() {
  const initialChat = createEmptyChat("Today's Chat");
  const [chats, setChats] = useState(() => [initialChat]);
  const [activeChatId, setActiveChatId] = useState(() => initialChat.id);
  const [appMode, setAppMode] = useState("chat"); // "chat" | "resume"

  const activeChat = chats.find((chat) => chat.id === activeChatId) || chats[0];

  const handleNewChat = () => {
    const newChat = createEmptyChat("New Chat");
    setChats((prev) => [newChat, ...prev]);
    setActiveChatId(newChat.id);
  };

  const handleSelectChat = (chatId) => {
    setActiveChatId(chatId);
  };

  const handleModeChange = (mode) => {
    setAppMode(mode);
  };

  const handleSendMessage = async (text, files = []) => {
    const trimmed = text.trim();
    if (!activeChat) return;
    if (!trimmed && files.length === 0) return;

    const fileSummary = files.map((file) => ({ name: file.name, type: file.type }));

    setChats((prev) =>
      prev.map((chat) =>
        chat.id === activeChat.id
          ? {
              ...chat,
              title:
                chat.title === "New Chat" || chat.title === "Today's Chat"
                  ? (trimmed || "Attachment").slice(0, 24)
                  : chat.title,
              messages: [
                ...chat.messages,
                { sender: "user", text: trimmed, files: fileSummary },
              ],
            }
          : chat
      )
    );

    try {
      const formData = new FormData();
      if (trimmed) formData.append("message", trimmed);
      formData.append("history", JSON.stringify(activeChat.messages));
      files.forEach((file) => formData.append("files", file));

      const response = await fetch("/api/chat", {
        method: "POST",
        body: formData,
      });
      const data = await response.json();

      setChats((prev) =>
        prev.map((chat) =>
          chat.id === activeChat.id
            ? {
                ...chat,
                messages: [
                  ...chat.messages,
                  { sender: "bot", text: data.reply || "Sorry, I could not get a reply." },
                ],
              }
            : chat
        )
      );
    } catch (error) {
      setChats((prev) =>
        prev.map((chat) =>
          chat.id === activeChat.id
            ? {
                ...chat,
                messages: [
                  ...chat.messages,
                  { sender: "bot", text: "Sorry, the chatbot backend is unavailable." },
                ],
              }
            : chat
        )
      );
    }
  };

  return (
    <div className="app">
      <Sidebar
        chats={chats}
        activeChatId={activeChatId}
        onNewChat={handleNewChat}
        onSelectChat={handleSelectChat}
        appMode={appMode}
        onModeChange={handleModeChange}
      />

      <div className="main">
        <Navbar title={appMode === "resume" ? "Resume Analyzer" : activeChat.title} mode={appMode} />
        {appMode === "resume" ? (
          <ResumeMode />
        ) : (
          <Chat messages={activeChat.messages} onSend={handleSendMessage} />
        )}
      </div>
    </div>
  );
}

export default App;
import { useEffect, useRef, useState } from "react";
import Message from "./Message";
import InputBox from "./InputBox";

const WELCOME_PROMPTS = [
  { icon: "💻", text: "Explain a concept or write code for me" },
  { icon: "📄", text: "Analyze a document or PDF I upload" },
  { icon: "🖼️", text: "Describe or answer questions about an image" },
  { icon: "✍️", text: "Help me write, proofread or improve text" },
];

function Chat({ messages, onSend }) {
  const [typing, setTyping] = useState(false);
  const [showScrollButton, setShowScrollButton] = useState(false);
  const messagesEndRef = useRef(null);
  const messagesContainerRef = useRef(null);

  const isWelcome = messages.length <= 1 && messages[0]?.sender === "bot";

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleScroll = () => {
    const container = messagesContainerRef.current;
    if (!container) return;
    const nearBottom =
      container.scrollHeight - container.scrollTop - container.clientHeight < 100;
    setShowScrollButton(!nearBottom);
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, typing]);

  useEffect(() => {
    const container = messagesContainerRef.current;
    if (!container) return;
    container.addEventListener("scroll", handleScroll);
    handleScroll();
    return () => container.removeEventListener("scroll", handleScroll);
  }, [messages.length]);

  const handleSend = async (text, files = []) => {
    setTyping(true);
    await onSend(text, files);
    setTyping(false);
  };

  return (
    <div className="chat">
      {isWelcome ? (
        /* ── Welcome / empty state ── */
        <div className="messages" ref={messagesContainerRef}>
          <div className="welcomeScreen">
            <div className="welcomeIcon">
              <img src="/jarvis-logo.png" alt="Jarvis AI" className="welcomeLogoImg" />
            </div>
            <div>
              <h1 className="welcomeTitle">Hi, I'm Jarvis</h1>
              <p className="welcomeSub">
                Your AI-powered assistant. Ask me anything — I can help with coding,
                writing, analysis, images, and PDF documents.
              </p>
            </div>
            <div className="welcomeCards">
              {WELCOME_PROMPTS.map((p, i) => (
                <div
                  key={i}
                  className="welcomeCard"
                  onClick={() => handleSend(p.text)}
                >
                  <div className="welcomeCardIcon">{p.icon}</div>
                  <div className="welcomeCardText">{p.text}</div>
                </div>
              ))}
            </div>
          </div>
          <div ref={messagesEndRef} />
        </div>
      ) : (
        /* ── Messages list ── */
        <div className="messages" ref={messagesContainerRef}>
          {messages.map((msg, index) => (
            <Message
              key={`${msg.sender}-${index}`}
              sender={msg.sender}
              text={msg.text}
              files={msg.files || []}
            />
          ))}

          {typing && (
            <div className="bot typingRow">
              <div className="botAvatar">
                <img src="/jarvis-logo.png" alt="Jarvis" className="botAvatarImg" />
              </div>
              <div className="bubble typingBubble">
                <span className="dot" />
                <span className="dot" />
                <span className="dot" />
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      )}

      {showScrollButton && (
        <button className="scrollButton" onClick={scrollToBottom}>
          ↓
        </button>
      )}

      <InputBox sendMessage={handleSend} />
    </div>
  );
}

export default Chat;
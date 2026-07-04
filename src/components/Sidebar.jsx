import { FaPlus, FaCommentAlt, FaFileAlt } from "react-icons/fa";

function Sidebar({ chats, activeChatId, onNewChat, onSelectChat, appMode, onModeChange }) {
  return (
    <div className="sidebar">
      {/* Brand */}
      <div className="brand">
        <div className="brandTop">
          <img src="/jarvis-logo.png" alt="Jarvis AI" className="brandLogoImg" />
          <div className="brandText">
            <div className="brandTitle">Jarvis</div>
            <div className="brandBadge">
              <span className="brandDot" />
              AI Active
            </div>
          </div>
        </div>
      </div>

      {/* Mode switcher */}
      <div className="modeSwitcher">
        <button
          className={`modeBtn ${appMode === "chat" ? "modeBtnActive" : ""}`}
          onClick={() => onModeChange("chat")}
        >
          <FaCommentAlt size={11} />
          Chat
        </button>
        <button
          className={`modeBtn ${appMode === "resume" ? "modeBtnActive" : ""}`}
          onClick={() => onModeChange("resume")}
        >
          <FaFileAlt size={11} />
          Resume
        </button>
      </div>

      {appMode === "chat" && (
        <>
          <button className="newChat" onClick={onNewChat}>
            <FaPlus size={11} />
            <span>New Chat</span>
          </button>

          <div className="historySection">
            <div className="historyLabel">Recent</div>
            <div className="history">
              {chats.map((chat) => (
                <button
                  key={chat.id}
                  className={`historyItem ${chat.id === activeChatId ? "active" : ""}`}
                  onClick={() => onSelectChat(chat.id)}
                >
                  {chat.title}
                </button>
              ))}
            </div>
          </div>
        </>
      )}

      {appMode === "resume" && (
        <div className="resumeSidebarHint">
          <div className="resumeSidebarCard">
            <p>📄 Upload your resume PDF to get AI-powered analysis, improvement tips, and job description matching.</p>
          </div>
        </div>
      )}

      {/* Footer */}
      <div className="sidebarFooter">
        <img src="/jarvis-logo.png" alt="Jarvis AI" className="sidebarFooterLogo" />
        <div className="sidebarFooterText">
          <span className="sidebarFooterName">Jarvis AI</span>
          <span className="sidebarFooterRole">Powered by Groq LLaMA 4</span>
        </div>
      </div>
    </div>
  );
}

export default Sidebar;
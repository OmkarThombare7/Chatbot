function Message({ sender, text, files = [] }) {
  const isBot = sender === "bot";

  const now = new Date();
  const timeStr = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  return (
    <div className={isBot ? "bot" : "user"}>
      {isBot && (
        <div className="botAvatar">
          <img src="/jarvis-logo.png" alt="Jarvis" className="botAvatarImg" />
        </div>
      )}

      <div className="bubble">
        {text ? <div className="messageText">{text}</div> : null}

        {files.length > 0 && (
          <div className="attachmentList inlineAttachments">
            {files.map((file, index) => (
              <div key={`${file.name}-${index}`} className="attachmentChip">
                <span>📎 {file.name}</span>
              </div>
            ))}
          </div>
        )}

        <span className="messageTime">{timeStr}</span>
      </div>

      {!isBot && <div className="userAvatar">You</div>}
    </div>
  );
}

export default Message;
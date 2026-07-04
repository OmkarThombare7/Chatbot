function Navbar({ title = "Jarvis Assistant", mode = "chat" }) {
  const isResume = mode === "resume";

  return (
    <div className="navbar">
      <div className="navLeft">
        <div className="navIconWrap">
          <img src="/jarvis-logo.png" alt="Jarvis" className="navLogoImg" />
        </div>
        <div className="navTitleGroup">
          <h2>{title}</h2>
          <p>{isResume ? "AI-powered resume review & job matching" : "Ask anything · Supports text, images & PDFs"}</p>
        </div>
      </div>

      <div className="navRight">
        <div className="navPill">
          <div className="navPillDot" />
          Online
        </div>
        <div className="navModelBadge">LLaMA 4</div>
      </div>
    </div>
  );
}

export default Navbar;
/**
 * MarkdownRenderer — converts a small subset of Markdown to rich HTML.
 * Supports: ## headings, **bold**, - bullet lists, and score lines.
 */
function MarkdownRenderer({ content }) {
  if (!content) return null;

  const lines = content.split("\n");
  const elements = [];
  let listBuffer = [];
  let keyCounter = 0;

  const flushList = () => {
    if (listBuffer.length === 0) return;
    elements.push(
      <ul key={`ul-${keyCounter++}`} className="md-list">
        {listBuffer.map((item, i) => (
          <li key={i} className="md-li" dangerouslySetInnerHTML={{ __html: parseBold(item) }} />
        ))}
      </ul>
    );
    listBuffer = [];
  };

  const parseBold = (text) =>
    text.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");

  const parseScoreLine = (text) => {
    // Extract "Match Score: 85%" → colored pill
    const match = text.match(/Match Score:\s*(\d+)%/i);
    if (!match) return null;
    const score = parseInt(match[1], 10);
    const color =
      score >= 80 ? "score-high" : score >= 60 ? "score-mid" : "score-low";
    return (
      <div key={`score-${keyCounter++}`} className="md-score-wrap">
        <span className={`md-score-pill ${color}`}>{score}% Match</span>
        <div className="md-score-bar-bg">
          <div
            className={`md-score-bar-fill ${color}`}
            style={{ width: `${score}%` }}
          />
        </div>
      </div>
    );
  };

  lines.forEach((line, idx) => {
    const trimmed = line.trim();

    if (!trimmed) {
      flushList();
      elements.push(<div key={`br-${idx}`} className="md-spacer" />);
      return;
    }

    // ## heading
    if (trimmed.startsWith("## ")) {
      flushList();
      const headingText = trimmed.slice(3);
      // Check if it contains a score
      const scoreLine = parseScoreLine(headingText);
      if (scoreLine) {
        const labelPart = headingText.replace(/\d+%.*/, "").trim();
        elements.push(
          <div key={`h-${idx}`} className="md-section-header">
            <h3 className="md-h2">{labelPart}</h3>
            {scoreLine}
          </div>
        );
      } else {
        elements.push(
          <h3 key={`h-${idx}`} className="md-h2">
            {headingText}
          </h3>
        );
      }
      return;
    }

    // # heading
    if (trimmed.startsWith("# ")) {
      flushList();
      elements.push(
        <h2 key={`h1-${idx}`} className="md-h1">
          {trimmed.slice(2)}
        </h2>
      );
      return;
    }

    // bullet list item
    if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
      listBuffer.push(trimmed.slice(2));
      return;
    }

    // regular paragraph
    flushList();
    elements.push(
      <p
        key={`p-${idx}`}
        className="md-p"
        dangerouslySetInnerHTML={{ __html: parseBold(trimmed) }}
      />
    );
  });

  flushList();

  return <div className="markdown-body">{elements}</div>;
}

export default MarkdownRenderer;

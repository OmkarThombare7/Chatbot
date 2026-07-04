import { useRef, useState } from "react";
import MarkdownRenderer from "./MarkdownRenderer";

const MODES = { IDLE: "idle", ANALYZING: "analyzing", MATCHING: "matching" };

function ResumeMode() {
  const [resumeFile, setResumeFile] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const [mode, setMode] = useState(MODES.IDLE);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [matchResult, setMatchResult] = useState(null);
  const [jobDesc, setJobDesc] = useState("");
  const [showMatchPanel, setShowMatchPanel] = useState(false);
  const [error, setError] = useState(null);
  const fileInputRef = useRef(null);

  /* ── File handling ── */
  const handleFileDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type === "application/pdf") {
      acceptFile(file);
    } else {
      setError("Please upload a PDF file.");
    }
  };

  const handleFileInput = (e) => {
    const file = e.target.files?.[0];
    if (file) acceptFile(file);
    e.target.value = "";
  };

  const acceptFile = (file) => {
    setResumeFile(file);
    setAnalysisResult(null);
    setMatchResult(null);
    setError(null);
    setShowMatchPanel(false);
  };

  /* ── Analyze ── */
  const handleAnalyze = async () => {
    if (!resumeFile) return;
    setMode(MODES.ANALYZING);
    setAnalysisResult(null);
    setMatchResult(null);
    setError(null);
    setShowMatchPanel(false);
    try {
      const formData = new FormData();
      formData.append("resume", resumeFile);
      const res = await fetch("/api/resume/analyze", { method: "POST", body: formData });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setAnalysisResult(data.analysis);
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setMode(MODES.IDLE);
    }
  };

  /* ── Match ── */
  const handleMatch = async () => {
    if (!resumeFile || !jobDesc.trim()) return;
    setMode(MODES.MATCHING);
    setMatchResult(null);
    setAnalysisResult(null);
    setError(null);
    try {
      const formData = new FormData();
      formData.append("resume", resumeFile);
      formData.append("job_description", jobDesc);
      const res = await fetch("/api/resume/match", { method: "POST", body: formData });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setMatchResult(data.result);
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setMode(MODES.IDLE);
    }
  };

  const isLoading = mode !== MODES.IDLE;

  const fileSizeStr = resumeFile
    ? resumeFile.size > 1024 * 1024
      ? `${(resumeFile.size / 1024 / 1024).toFixed(1)} MB`
      : `${(resumeFile.size / 1024).toFixed(0)} KB`
    : "";

  return (
    <div className="resumeMode">
      {/* Hero */}
      <div className="resumeHero">
        <div className="resumeHeroTop">
          <div className="resumeHeroIcon">
            <img src="/jarvis-logo.png" alt="Jarvis" className="resumeHeroLogoImg" />
          </div>
          <div>
            <h2 className="resumeHeroTitle">Resume Analyzer</h2>
            <p className="resumeHeroSub">
              AI-powered resume review · Job match scoring · Skill gap analysis
            </p>
          </div>
        </div>

        {/* Stats row */}
        <div className="resumeStats">
          <div className="resumeStatCard">
            <div className="resumeStatIcon">📋</div>
            <div className="resumeStatVal">AI</div>
            <div className="resumeStatLbl">Powered Review</div>
          </div>
          <div className="resumeStatCard">
            <div className="resumeStatIcon">🎯</div>
            <div className="resumeStatVal">ATS</div>
            <div className="resumeStatLbl">Match Scoring</div>
          </div>
          <div className="resumeStatCard">
            <div className="resumeStatIcon">💡</div>
            <div className="resumeStatVal">5+</div>
            <div className="resumeStatLbl">Tips Generated</div>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="resumeBody">
        {/* Upload Zone */}
        <div
          className={`uploadZone ${dragOver ? "dragOver" : ""} ${resumeFile ? "hasFile" : ""}`}
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleFileDrop}
          onClick={() => !resumeFile && fileInputRef.current?.click()}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf"
            className="hiddenInput"
            onChange={handleFileInput}
          />

          {resumeFile ? (
            <div className="uploadedFile">
              <div className="uploadedFileThumb">
                <span>📄</span>
                <span>PDF</span>
              </div>
              <div className="uploadedFileInfo">
                <span className="uploadedFileName">{resumeFile.name}</span>
                <span className="uploadedFileMeta">
                  {fileSizeStr} · PDF Document · Ready to analyze
                </span>
              </div>
              <button
                className="changeFileBtn"
                onClick={(e) => {
                  e.stopPropagation();
                  setResumeFile(null);
                  setAnalysisResult(null);
                  setMatchResult(null);
                  setError(null);
                }}
              >
                Change File
              </button>
            </div>
          ) : (
            <>
              <div className="uploadIconWrap">📂</div>
              <p className="uploadText">
                <strong>Drop your resume PDF here</strong>
              </p>
              <p className="uploadHint">or click anywhere to browse files</p>
              <div className="uploadHintFormats">
                <span className="uploadFormatTag">PDF</span>
                <span className="uploadFormatTag">Max 10 MB</span>
                <span className="uploadFormatTag">Text-based</span>
              </div>
            </>
          )}
        </div>

        {/* Action Cards — shown only after file uploaded */}
        {resumeFile && (
          <div className="actionCards">
            {/* Analyze card */}
            <div className="actionCard analyzeCard">
              <div className="actionCardTop">
                <div className="actionCardIconWrap">📋</div>
                <span className="actionCardBadge">AI Review</span>
              </div>
              <div>
                <h4 className="actionCardTitle">Analyze My Resume</h4>
                <p className="actionCardDesc">
                  Get a detailed expert review: strengths, weaknesses, improvement tips, and best-fit roles.
                </p>
              </div>
              <button
                className="actionBtn analyzeBtn"
                onClick={handleAnalyze}
                disabled={isLoading}
              >
                {mode === MODES.ANALYZING ? (
                  <span className="btnLoader">
                    <span className="dot" /><span className="dot" /><span className="dot" />
                  </span>
                ) : (
                  "Analyze Resume ✨"
                )}
              </button>
            </div>

            {/* Match card */}
            <div className="actionCard matchCard">
              <div className="actionCardTop">
                <div className="actionCardIconWrap">🎯</div>
                <span className="actionCardBadge">ATS Score</span>
              </div>
              <div>
                <h4 className="actionCardTitle">Match Job Description</h4>
                <p className="actionCardDesc">
                  Paste a job posting and instantly get a match percentage, matched skills, and missing gaps.
                </p>
              </div>
              <button
                className="actionBtn matchToggleBtn"
                onClick={() => setShowMatchPanel((p) => !p)}
                disabled={isLoading}
              >
                {showMatchPanel ? "Collapse ▲" : "Paste Job Description ▼"}
              </button>
            </div>
          </div>
        )}

        {/* JD Panel */}
        {showMatchPanel && (
          <div className="jdPanel">
            <label className="jdLabel">Job Description</label>
            <textarea
              className="jdTextarea"
              rows={7}
              placeholder="Paste the full job description here — include responsibilities, qualifications, and required skills..."
              value={jobDesc}
              onChange={(e) => setJobDesc(e.target.value)}
            />
            <button
              className="actionBtn matchBtn"
              onClick={handleMatch}
              disabled={isLoading || !jobDesc.trim()}
            >
              {mode === MODES.MATCHING ? (
                <span className="btnLoader">
                  <span className="dot" /><span className="dot" /><span className="dot" />
                </span>
              ) : (
                "Get Match Score 🎯"
              )}
            </button>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="resumeError">
            <span>⚠️</span>
            <span>{error}</span>
          </div>
        )}

        {/* Results */}
        {(analysisResult || matchResult) && (
          <div className="resumeResult">
            <div className="resumeResultHeader">
              <div className="resumeResultBadge">
                {analysisResult ? "📋 Resume Analysis" : "🎯 Job Match Report"}
                <span style={{ fontWeight: 400, color: "var(--text-muted)", marginLeft: 8 }}>
                  · Powered by LLaMA 4
                </span>
              </div>
            </div>
            <div className="resumeResultContent">
              <MarkdownRenderer content={analysisResult || matchResult} />
            </div>
          </div>
        )}

        {/* Empty state */}
        {!resumeFile && !error && (
          <div className="resumeEmptyHint">
            <p>Upload your resume PDF above to get started</p>
            <div className="resumeFeaturePills">
              <span className="featurePill">✅ Strengths &amp; Weaknesses</span>
              <span className="featurePill">💡 Actionable Tips</span>
              <span className="featurePill">🎯 ATS Match Score</span>
              <span className="featurePill">❌ Skill Gap Analysis</span>
              <span className="featurePill">🏢 Best-Fit Roles</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default ResumeMode;
